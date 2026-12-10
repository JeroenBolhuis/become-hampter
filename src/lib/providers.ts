import type { PreparedImage } from './imageUtils'

export type ProviderId = 'google' | 'openai' | 'openrouter'

export interface ModelOption {
  id: string
  label: string
  estimatedCost?: string
  outputSpec?: string
}

export interface ProviderConfig {
  id: ProviderId
  name: string
  shortName: string
  badge: string
  recommended?: boolean
  keyPlaceholder: string
  keyUrl: string
  keyUrlLabel: string
  defaultModel: string
  models: ModelOption[]
}

export const PROVIDERS: Record<ProviderId, ProviderConfig> = {
  google: {
    id: 'google',
    name: 'Google Gemini',
    shortName: 'Nano Banana',
    badge: 'Google AI Studio',
    keyPlaceholder: 'AIzaSy...',
    keyUrl: 'https://aistudio.google.com/apikey',
    keyUrlLabel: 'Get a Gemini API key',
    defaultModel: 'gemini-2.5-flash-image',
    models: [
      {
        id: 'gemini-2.5-flash-image',
        label: 'Nano Banana (2.5 Flash)',
        estimatedCost: '~$0.039',
        outputSpec: '1024px',
      },
      {
        id: 'gemini-3.1-flash-image-preview',
        label: 'Nano Banana 2 (3.1 Flash)',
        estimatedCost: '~$0.045',
        outputSpec: '512px',
      },
      {
        id: 'gemini-3-pro-image-preview',
        label: 'Nano Banana Pro',
        estimatedCost: '~$0.134',
        outputSpec: '1024px',
      },
    ],
  },
  openai: {
    id: 'openai',
    name: 'OpenAI',
    shortName: 'GPT Image',
    badge: 'OpenAI API',
    recommended: true,
    keyPlaceholder: 'sk-proj-...',
    keyUrl: 'https://platform.openai.com/api-keys',
    keyUrlLabel: 'Get an OpenAI API key',
    defaultModel: 'gpt-image-1',
    models: [
      {
        id: 'gpt-image-1',
        label: 'GPT Image 1 ★ Recommended',
        estimatedCost: '~$0.013',
        outputSpec: '1024px · low',
      },
      {
        id: 'gpt-image-1-mini',
        label: 'GPT Image 1 Mini (cheapest)',
        estimatedCost: '~$0.005',
        outputSpec: '1024px · low',
      },
      {
        id: 'chatgpt-image-latest',
        label: 'ChatGPT Image Latest',
        estimatedCost: '~$0.015',
        outputSpec: '1024px · low',
      },
      {
        id: 'gpt-image-2.6-flare',
        label: 'GPT Image 2.6 Flare',
        estimatedCost: '~$0.01',
        outputSpec: '1024px · low',
      },
      {
        id: 'gpt-image-2.6-sunburst',
        label: 'GPT Image 2.6 Sunburst',
        estimatedCost: '~$0.03',
        outputSpec: '1024px · low',
      },
    ],
  },
  openrouter: {
    id: 'openrouter',
    name: 'OpenRouter',
    shortName: 'OpenRouter',
    badge: 'Multi-provider',
    keyPlaceholder: 'sk-or-v1-...',
    keyUrl: 'https://openrouter.ai/keys',
    keyUrlLabel: 'Get an OpenRouter key',
    defaultModel: 'google/gemini-2.5-flash-image',
    models: [
      {
        id: 'google/gemini-2.5-flash-image',
        label: 'Nano Banana (Gemini 2.5 Flash)',
        estimatedCost: '~$0.039',
        outputSpec: '1024px',
      },
      {
        id: 'google/gemini-3.1-flash-image-preview',
        label: 'Nano Banana 2 (Gemini 3.1 Flash)',
        estimatedCost: '~$0.045',
        outputSpec: '1024px',
      },
      {
        id: 'openai/gpt-5-image-mini',
        label: 'GPT-5 Image Mini',
        estimatedCost: '~$0.015',
        outputSpec: '1024px',
      },
      {
        id: 'openai/gpt-5-image',
        label: 'GPT-5 Image',
        estimatedCost: '~$0.04',
        outputSpec: '1024px',
      },
      {
        id: 'black-forest-labs/flux.2-pro',
        label: 'FLUX.2 Pro',
        estimatedCost: '~$0.03',
        outputSpec: '1024px',
      },
      {
        id: 'bytedance-seed/seedream-4.5',
        label: 'Seedream 4.5',
        estimatedCost: '~$0.03',
        outputSpec: '1024px',
      },
    ],
  },
}

export const PROVIDER_LIST: ProviderConfig[] = [
  PROVIDERS.openai,
  PROVIDERS.google,
  PROVIDERS.openrouter,
]

function enrichLiveModels(presets: ModelOption[], discovered: ModelOption[]): ModelOption[] {
  const presetMap = new Map<string, ModelOption>()
  for (const p of presets) {
    presetMap.set(p.id, p)
  }

  return discovered.map((item) => {
    const preset = presetMap.get(item.id)
    if (!preset) return item
    return {
      ...preset,
      estimatedCost: item.estimatedCost ?? preset.estimatedCost,
    }
  })
}

function formatPriceEstimate(usd: number): string | undefined {
  if (!Number.isFinite(usd) || usd <= 0) return undefined
  if (usd < 0.001) return '<$0.001'
  if (usd < 0.01) return `~$${usd.toFixed(3)}`
  return `~$${usd.toFixed(3).replace(/0$/, '')}`
}

/**
 * Discovers live image-to-image models for the given provider.
 * - OpenRouter: public endpoint, no API key required.
 * - Google & OpenAI: requires the user's API key.
 */
export async function discoverImageModels(
  provider: ProviderId,
  apiKey?: string,
  signal?: AbortSignal,
): Promise<ModelOption[]> {
  const presets = PROVIDERS[provider].models

  if (provider === 'openrouter') {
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
          completion?: string
        }
      }>
    }

    const discovered: ModelOption[] = []
    for (const item of json.data ?? []) {
      const inputs = item.architecture?.input_modalities ?? []
      const outputs = item.architecture?.output_modalities ?? []
      if (!inputs.includes('image') || !outputs.includes('image')) continue

      const imagePrice = Number(item.pricing?.image)
      const completionPrice = Number(item.pricing?.completion)
      const est =
        imagePrice > 0
          ? formatPriceEstimate(imagePrice)
          : completionPrice > 0
            ? formatPriceEstimate(completionPrice * 1290)
            : undefined

      discovered.push({
        id: item.id,
        label: item.name ? item.name.replace(/^[^:]+:\s*/, '') : item.id,
        estimatedCost: est,
        outputSpec: 'img→img',
      })
    }

    return discovered.length > 0 ? enrichLiveModels(presets, discovered) : presets
  }

  const trimmedKey = apiKey?.trim()
  if (!trimmedKey) return presets

  if (provider === 'google') {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', {
      headers: { 'x-goog-api-key': trimmedKey },
      signal,
    })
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
      const looksLikeImageGen =
        (id.includes('image') || id.includes('banana')) &&
        !id.startsWith('imagen') &&
        methods.includes('generateContent')
      if (!looksLikeImageGen) continue

      discovered.push({
        id,
        label: item.displayName || id,
        outputSpec: id.includes('3.1-flash-image') ? '512px' : '1024px',
      })
    }

    return discovered.length > 0 ? enrichLiveModels(presets, discovered) : presets
  }

  if (provider === 'openai') {
    const res = await fetch('https://api.openai.com/v1/models', {
      headers: { Authorization: `Bearer ${trimmedKey}` },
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
        outputSpec: '1024px · low',
      })
    }

    return discovered.length > 0 ? enrichLiveModels(presets, discovered) : presets
  }

  return presets
}

export interface GenerateHampterParams {
  provider: ProviderId
  apiKey: string
  model: string
  prompt: string
  userImage: PreparedImage
  referenceImage?: PreparedImage | null
  signal?: AbortSignal
}

export interface GenerateHampterResult {
  imageDataUrl: string
  provider: ProviderId
  model: string
}

async function readErrorMessage(response: Response): Promise<string> {
  const text = await response.text()
  if (!text) return `Request failed (${response.status} ${response.statusText})`
  try {
    const parsed = JSON.parse(text) as {
      error?: { message?: string } | string
      message?: string
    }
    if (typeof parsed.error === 'string') return parsed.error
    if (parsed.error?.message) return parsed.error.message
    if (parsed.message) return parsed.message
  } catch {
    // plain text error
  }
  return text.slice(0, 260)
}

async function generateWithGoogle({
  apiKey,
  model,
  prompt,
  userImage,
  referenceImage,
  signal,
}: GenerateHampterParams): Promise<GenerateHampterResult> {
  const parts: Array<Record<string, unknown>> = [
    {
      text: referenceImage
        ? `${prompt}\n\nImage 1 is the 3x3 hampter style reference grid. Image 2 is the photo to transform into a hampter.`
        : prompt,
    },
  ]

  if (referenceImage) {
    parts.push({
      inlineData: {
        mimeType: referenceImage.mimeType,
        data: referenceImage.base64,
      },
    })
  }

  parts.push({
    inlineData: {
      mimeType: userImage.mimeType,
      data: userImage.base64,
    },
  })

  const imageConfig: Record<string, string> = { aspectRatio: '1:1' }
  if (model.includes('3.1-flash-image')) {
    imageConfig.imageSize = '512px'
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey.trim(),
    },
    body: JSON.stringify({
      contents: [{ parts }],
      generationConfig: {
        responseModalities: ['IMAGE', 'TEXT'],
        imageConfig,
      },
    }),
    signal,
  })

  if (!response.ok) {
    const msg = await readErrorMessage(response)
    if (msg.includes('does not have access to model')) {
      throw new Error(
        `${msg.replace(/\.$/, '')}. Try another model from the dropdown, verify your OpenAI org / project model permissions at platform.openai.com, or switch to OpenRouter.`,
      )
    }
    throw new Error(msg)
  }

  const data = (await response.json()) as {
    candidates?: Array<{
      content?: {
        parts?: Array<{
          inlineData?: { mimeType?: string; data?: string }
          inline_data?: { mime_type?: string; data?: string }
          text?: string
        }>
      }
    }>
  }

  const responseParts = data.candidates?.[0]?.content?.parts ?? []
  for (const part of responseParts) {
    const inline = part.inlineData ?? part.inline_data
    const base64 = inline?.data
    const mime =
      (part.inlineData?.mimeType ?? part.inline_data?.mime_type) || 'image/png'
    if (base64) {
      return {
        imageDataUrl: `data:${mime};base64,${base64}`,
        provider: 'google',
        model,
      }
    }
  }

  const textFallback = responseParts.find((p) => p.text)?.text
  throw new Error(
    textFallback
      ? `Gemini returned text instead of an image: "${textFallback.slice(0, 140)}"`
      : 'Gemini did not return an image. Double-check the selected image model.',
  )
}

async function generateWithOpenAI({
  apiKey,
  model,
  prompt,
  userImage,
  referenceImage,
  signal,
}: GenerateHampterParams): Promise<GenerateHampterResult> {
  const formData = new FormData()
  formData.append('model', model)
  formData.append(
    'prompt',
    referenceImage
      ? `${prompt}\n\nUse the first image as the photo to transform and the second image as the 3x3 hampter style reference grid.`
      : prompt,
  )
  formData.append('size', '1024x1024')
  formData.append('quality', 'low')

  const userExt = userImage.mimeType === 'image/jpeg' ? 'jpg' : 'png'
  formData.append('image[]', userImage.blob, `photo.${userExt}`)
  if (referenceImage) {
    formData.append('image[]', referenceImage.blob, 'hampter-ref.png')
  }

  const response = await fetch('https://api.openai.com/v1/images/edits', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey.trim()}`,
    },
    body: formData,
    signal,
  })

  if (!response.ok) {
    const msg = await readErrorMessage(response)
    if (msg.includes('does not have access to model')) {
      throw new Error(
        `${msg.replace(/\.$/, '')}. Try another model from the dropdown, verify your OpenAI org / project model permissions at platform.openai.com, or switch to OpenRouter.`,
      )
    }
    throw new Error(msg)
  }

  const data = (await response.json()) as {
    data?: Array<{ b64_json?: string; url?: string }>
  }
  const first = data.data?.[0]

  if (first?.b64_json) {
    return {
      imageDataUrl: `data:image/png;base64,${first.b64_json}`,
      provider: 'openai',
      model,
    }
  }

  if (first?.url) {
    return {
      imageDataUrl: first.url,
      provider: 'openai',
      model,
    }
  }

  throw new Error('OpenAI did not return an image payload.')
}

async function generateWithOpenRouter({
  apiKey,
  model,
  prompt,
  userImage,
  referenceImage,
  signal,
}: GenerateHampterParams): Promise<GenerateHampterResult> {
  const content: Array<Record<string, unknown>> = [
    {
      type: 'text',
      text: referenceImage
        ? `${prompt}\n\nThe first attached image is the 3x3 hampter style reference grid. The second attached image is the photo to transform into a hampter.`
        : prompt,
    },
  ]

  if (referenceImage) {
    content.push({
      type: 'image_url',
      image_url: { url: referenceImage.dataUrl },
    })
  }

  content.push({
    type: 'image_url',
    image_url: { url: userImage.dataUrl },
  })

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey.trim()}`,
      'HTTP-Referer': window.location.origin,
      'X-Title': 'Become Hampter',
    },
    body: JSON.stringify({
      model,
      modalities: ['image', 'text'],
      messages: [{ role: 'user', content }],
    }),
    signal,
  })

  if (!response.ok) {
    const msg = await readErrorMessage(response)
    if (msg.includes('does not have access to model')) {
      throw new Error(
        `${msg.replace(/\.$/, '')}. Try another model from the dropdown, verify your OpenAI org / project model permissions at platform.openai.com, or switch to OpenRouter.`,
      )
    }
    throw new Error(msg)
  }

  const data = (await response.json()) as {
    choices?: Array<{
      message?: {
        images?: Array<{ image_url?: { url?: string }; url?: string }>
        content?: string | Array<{ type?: string; image_url?: { url?: string } }>
      }
    }>
  }

  const message = data.choices?.[0]?.message
  const firstImage = message?.images?.[0]
  const imageUrl = firstImage?.image_url?.url ?? firstImage?.url
  if (imageUrl) {
    return { imageDataUrl: imageUrl, provider: 'openrouter', model }
  }

  if (Array.isArray(message?.content)) {
    const imgPart = message.content.find((item) => item.image_url?.url)
    if (imgPart?.image_url?.url) {
      return { imageDataUrl: imgPart.image_url.url, provider: 'openrouter', model }
    }
  }

  if (typeof message?.content === 'string') {
    const match = message.content.match(/data:image\/[a-zA-Z0-9.+-]+;base64,[A-Za-z0-9+/=]+/)
    if (match) {
      return { imageDataUrl: match[0], provider: 'openrouter', model }
    }
  }

  throw new Error('OpenRouter did not return an image. Make sure the selected model supports image output.')
}

export async function generateHampter(
  params: GenerateHampterParams,
): Promise<GenerateHampterResult> {
  if (!params.apiKey.trim()) {
    throw new Error('Please paste your API key first.')
  }
  if (!params.model.trim()) {
    throw new Error('Please choose a model.')
  }

  try {
    switch (params.provider) {
      case 'google':
        return await generateWithGoogle(params)
      case 'openai':
        return await generateWithOpenAI(params)
      case 'openrouter':
        return await generateWithOpenRouter(params)
    }
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new Error('Generation cancelled.')
    }
    if (error instanceof TypeError && error.message.toLowerCase().includes('fetch')) {
      throw new Error(
        'Network or CORS error contacting the API directly from the browser. Check your connection or try Google Gemini / OpenRouter.',
      )
    }
    throw error
  }
}
