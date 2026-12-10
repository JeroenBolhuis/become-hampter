import { useEffect, useState } from 'react'
import {
  discoverImageModels,
  PROVIDERS,
  type ModelOption,
  type ProviderId,
} from '../lib/providers'

const DISCOVERY_DEBOUNCE_MS = 450
const MIN_KEY_LENGTH_FOR_DISCOVERY = 16

export function useModelDiscovery(
  provider: ProviderId,
  activeKey: string,
  onSyncModel: (updater: (current: string) => string) => void,
) {
  const [modelsByProvider, setModelsByProvider] = useState<
    Record<ProviderId, ModelOption[]>
  >(() => ({
    google: PROVIDERS.google.models,
    openai: PROVIDERS.openai.models,
    openrouter: PROVIDERS.openrouter.models,
  }))
  const [discoveringProvider, setDiscoveringProvider] = useState<ProviderId | null>(null)

  // OpenRouter exposes a public model catalog without an API key
  useEffect(() => {
    const controller = new AbortController()
    discoverImageModels('openrouter', undefined, controller.signal)
      .then((list) => {
        setModelsByProvider((prev) => ({ ...prev, openrouter: list }))
      })
      .catch(() => {
        // Keep curated presets if discovery fails
      })
    return () => controller.abort()
  }, [])

  // Discover Google or OpenAI models once the user supplies a key
  useEffect(() => {
    if (provider === 'openrouter') return
    const trimmed = activeKey.trim()
    if (trimmed.length < MIN_KEY_LENGTH_FOR_DISCOVERY) return

    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      setDiscoveringProvider(provider)
      discoverImageModels(provider, trimmed, controller.signal)
        .then((list) => {
          setModelsByProvider((prev) => ({ ...prev, [provider]: list }))
          onSyncModel((current) => {
            if (list.some((m) => m.id === current)) return current
            return list[0]?.id ?? current
          })
        })
        .catch(() => {
          // Keep curated presets on error
        })
        .finally(() => {
          setDiscoveringProvider((curr) => (curr === provider ? null : curr))
        })
    }, DISCOVERY_DEBOUNCE_MS)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [provider, activeKey, onSyncModel])

  return {
    modelsByProvider,
    isDiscovering: discoveringProvider === provider,
  }
}
