export type ProviderId = 'google' | 'openai' | 'openrouter'

export interface ModelOption {
  id: string
  label: string
  estimatedCost?: string
}

export interface ProviderConfig {
  id: ProviderId
  name: string
  shortName: string
  badge: string
  keyPlaceholder: string
  keyUrl: string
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
    defaultModel: 'gemini-nano-banana-3',
    models: [
      {
        id: 'gemini-nano-banana-3',
        label: 'Nano Banana 3',
        estimatedCost: '~$0.034',
      },
      {
        id: 'gemini-3.1-flash-lite-image',
        label: 'Nano Banana 2 Lite (3.1 Flash Lite)',
        estimatedCost: '~$0.034',
      },
      {
        id: 'gemini-3.1-flash-image',
        label: 'Nano Banana 2 (3.1 Flash)',
        estimatedCost: '~$0.067',
      },
      {
        id: 'gemini-3-pro-image',
        label: 'Nano Banana Pro (3 Pro)',
        estimatedCost: '~$0.134',
      },
      {
        id: 'gemini-2.5-flash-image',
        label: 'Nano Banana (2.5 Flash)',
        estimatedCost: '~$0.039',
      },
    ],
  },
  openai: {
    id: 'openai',
    name: 'OpenAI',
    shortName: 'GPT Image',
    badge: 'OpenAI API',
    keyPlaceholder: 'sk-proj-...',
    keyUrl: 'https://platform.openai.com/api-keys',
    defaultModel: 'gpt-image-2.6-flare',
    models: [
      {
        id: 'gpt-image-2.6-flare',
        label: 'GPT Image 2.6 Flare ★ Recommended',
        estimatedCost: '~$0.025',
      },
      {
        id: 'gpt-image-2.6-sunburst',
        label: 'GPT Image 2.6 Sunburst',
        estimatedCost: '~$0.025',
      },
      {
        id: 'gpt-image-2.5-flare',
        label: 'GPT Image 2.5 Flare (cheapest)',
        estimatedCost: '~$0.006',
      },
      {
        id: 'gpt-image-2.5-sunburst',
        label: 'GPT Image 2.5 Sunburst',
        estimatedCost: '~$0.006',
      },
      {
        id: 'gpt-image-2',
        label: 'GPT Image 2',
        estimatedCost: '~$0.006',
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
    defaultModel: 'google/gemini-nano-banana-3',
    models: [
      {
        id: 'google/gemini-nano-banana-3',
        label: 'Nano Banana 3',
        estimatedCost: '~$0.034',
      },
      {
        id: 'google/gemini-3.1-flash-lite-image',
        label: 'Nano Banana 2 Lite (3.1 Flash Lite)',
        estimatedCost: '~$0.034',
      },
      {
        id: 'google/gemini-3.1-flash-image',
        label: 'Nano Banana 2 (3.1 Flash)',
        estimatedCost: '~$0.067',
      },
      {
        id: 'google/gemini-3-pro-image',
        label: 'Nano Banana Pro (3 Pro)',
        estimatedCost: '~$0.134',
      },
      {
        id: 'openai/gpt-5.4-image-2',
        label: 'GPT-5.4 Image 2',
        estimatedCost: '~$0.034',
      },
      {
        id: 'openai/gpt-5-image',
        label: 'GPT-5 Image',
        estimatedCost: '~$0.04',
      },
    ],
  },
}

/**
 * Additional known preview and legacy model metadata used to enrich
 * live-discovered model lists without cluttering the default no-key presets.
 */
export const EXTRA_KNOWN_MODELS: Record<ProviderId, ModelOption[]> = {
  google: [
    {
      id: 'gemini-nano-banana-2.1',
      label: 'Nano Banana 2.1',
      estimatedCost: '~$0.034',
    },
    {
      id: 'gemini-3.1-flash-image-preview',
      label: 'Nano Banana 2 Preview (3.1 Flash)',
      estimatedCost: '~$0.067',
    },
    {
      id: 'gemini-3-pro-image-preview',
      label: 'Nano Banana Pro Preview (3 Pro)',
      estimatedCost: '~$0.134',
    },
  ],
  openai: [
    {
      id: 'gpt-image-1.5',
      label: 'GPT Image 1.5',
      estimatedCost: '~$0.009',
    },
    {
      id: 'gpt-image-1',
      label: 'GPT Image 1',
      estimatedCost: '~$0.011',
    },
    {
      id: 'gpt-image-1-mini',
      label: 'GPT Image 1 Mini',
      estimatedCost: '~$0.005',
    },
    {
      id: 'chatgpt-image-latest',
      label: 'ChatGPT Image Latest',
      estimatedCost: '~$0.011',
    },
  ],
  openrouter: [
    {
      id: 'google/gemini-nano-banana-2.1',
      label: 'Nano Banana 2.1',
      estimatedCost: '~$0.034',
    },
    {
      id: 'google/gemini-3.1-flash-image-preview',
      label: 'Nano Banana 2 Preview (3.1 Flash)',
      estimatedCost: '~$0.067',
    },
    {
      id: 'google/gemini-3-pro-image-preview',
      label: 'Nano Banana Pro Preview (3 Pro)',
      estimatedCost: '~$0.134',
    },
    {
      id: 'google/gemini-2.5-flash-image',
      label: 'Nano Banana (2.5 Flash)',
      estimatedCost: '~$0.039',
    },
  ],
}

export const PROVIDER_LIST: ProviderConfig[] = [
  PROVIDERS.openai,
  PROVIDERS.google,
  PROVIDERS.openrouter,
]

export function isProviderId(value: unknown): value is ProviderId {
  return value === 'google' || value === 'openai' || value === 'openrouter'
}
