import {
  EXTRA_KNOWN_MODELS,
  PROVIDERS,
  type ModelOption,
  type ProviderId,
} from './catalog'

const SNAPSHOT_DATE_SUFFIX = /-(\d{4}-\d{2}-\d{2})$/

function enrichLiveModels(
  knownModels: ModelOption[],
  discovered: ModelOption[],
): ModelOption[] {
  const knownMap = new Map(knownModels.map((model) => [model.id, model]))

  return discovered.map((item) => {
    const exactMatch = knownMap.get(item.id)
    if (exactMatch) {
      return {
        ...exactMatch,
        estimatedCost: item.estimatedCost ?? exactMatch.estimatedCost,
      }
    }

    const dateMatch = item.id.match(SNAPSHOT_DATE_SUFFIX)
    if (dateMatch) {
      const baseId = item.id.slice(0, -dateMatch[0].length)
      const baseMatch = knownMap.get(baseId)
      if (baseMatch) {
        return {
          id: item.id,
          label: `${baseMatch.label} (${dateMatch[1]})`,
          estimatedCost: item.estimatedCost ?? baseMatch.estimatedCost,
        }
      }
    }

    return item
  })
}

function formatPriceEstimate(usd: number): string | undefined {
  if (!Number.isFinite(usd) || usd <= 0) return undefined
  if (usd < 0.001) return '<$0.001'
  if (usd < 0.01) return `~$${usd.toFixed(3)}`
  return `~$${usd.toFixed(3).replace(/0$/, '')}`
}

async function discoverOpenRouterModels(
  presets: ModelOption[],
  knownModels: ModelOption[],
  signal?: AbortSignal,
): Promise<ModelOption[]> {
  const res = await fetch('https://openrouter.ai/api/v1/models', { signal })
  if (!res.ok) return presets

  const json = (await res.json()) as {
    data?: Array<{
      id: string
      name?: string
      architecture?: {
        input_modalities?: string[]
        output_modalities?: string[]
      }
      pricing?: {
        image?: string
        image_output?: string
        completion?: string
      }
    }>
  }

  const discovered: ModelOption[] = []
  for (const item of json.data ?? []) {
    const inputs = item.architecture?.input_modalities ?? []
    const outputs = item.architecture?.output_modalities ?? []
    if (!inputs.includes('image') || !outputs.includes('image')) continue

    const imageOutputTokenPrice = Number(item.pricing?.image_output)
    const imagePrice = Number(item.pricing?.image)
    const completionPrice = Number(item.pricing?.completion)
    const estimatedCost =
      imageOutputTokenPrice > 0
        ? formatPriceEstimate(imageOutputTokenPrice * 1120)
        : imagePrice > 0
          ? formatPriceEstimate(imagePrice)
          : completionPrice > 0
            ? formatPriceEstimate(completionPrice * 1290)
            : undefined

    discovered.push({
      id: item.id,
      label: item.name ? item.name.replace(/^[^:]+:\s*/, '') : item.id,
      estimatedCost,
    })
  }

  return discovered.length > 0 ? enrichLiveModels(knownModels, discovered) : presets
}

async function discoverGoogleModels(
  presets: ModelOption[],
  knownModels: ModelOption[],
  apiKey: string,
  signal?: AbortSignal,
): Promise<ModelOption[]> {
  const res = await fetch(
    'https://generativelanguage.googleapis.com/v1beta/models?pageSize=200',
    {
      headers: { 'x-goog-api-key': apiKey },
      signal,
    },
  )
  if (!res.ok) return presets

  const json = (await res.json()) as {
    models?: Array<{
      name: string
      displayName?: string
      supportedGenerationMethods?: string[]
    }>
  }

  const discovered: ModelOption[] = []
  for (const item of json.models ?? []) {
    const id = item.name.replace(/^models\//, '')
    const methods = item.supportedGenerationMethods ?? []
    const isImageModel =
      (id.includes('image') || id.includes('banana')) &&
      !id.startsWith('imagen') &&
      methods.includes('generateContent')

    if (!isImageModel) continue

    discovered.push({
      id,
      label: item.displayName || id,
    })
  }

  return discovered.length > 0 ? enrichLiveModels(knownModels, discovered) : presets
}

async function discoverOpenAIModels(
  presets: ModelOption[],
  knownModels: ModelOption[],
  apiKey: string,
  signal?: AbortSignal,
): Promise<ModelOption[]> {
  const res = await fetch('https://api.openai.com/v1/models', {
    headers: { Authorization: `Bearer ${apiKey}` },
    signal,
  })
  if (!res.ok) return presets

  const json = (await res.json()) as {
    data?: Array<{ id: string }>
  }

  const discovered: ModelOption[] = []
  for (const item of json.data ?? []) {
    if (!item.id.includes('image')) continue
    discovered.push({
      id: item.id,
      label: item.id,
    })
  }

  return discovered.length > 0 ? enrichLiveModels(knownModels, discovered) : presets
}

/**
 * Discovers live image-to-image models for the given provider.
 * OpenRouter uses a public catalog endpoint; Google and OpenAI require an API key.
 */
export async function discoverImageModels(
  provider: ProviderId,
  apiKey?: string,
  signal?: AbortSignal,
): Promise<ModelOption[]> {
  const presets = PROVIDERS[provider].models
  const knownModels = [...presets, ...EXTRA_KNOWN_MODELS[provider]]

  if (provider === 'openrouter') {
    return discoverOpenRouterModels(presets, knownModels, signal)
  }

  const trimmedKey = apiKey?.trim()
  if (!trimmedKey) return presets

  if (provider === 'google') {
    return discoverGoogleModels(presets, knownModels, trimmedKey, signal)
  }

  return discoverOpenAIModels(presets, knownModels, trimmedKey, signal)
}
