import { useState } from 'react'
import {
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Sparkles,
  Trash2,
} from 'lucide-react'
import {
  PROVIDER_LIST,
  PROVIDERS,
  type ModelOption,
  type ProviderId,
} from '../lib/providers'

interface ByokPanelProps {
  provider: ProviderId
  onProviderChange: (provider: ProviderId) => void
  models: ModelOption[]
  isDiscoveringModels: boolean
  model: string
  onModelChange: (model: string) => void
  apiKey: string
  onApiKeyChange: (key: string) => void
  onClearKey: () => void
  canGenerate: boolean
  isGenerating: boolean
  loadingStatus: string
  onGenerate: () => void
  onCancel: () => void
}

export function ByokPanel({
  provider,
  onProviderChange,
  models,
  isDiscoveringModels,
  model,
  onModelChange,
  apiKey,
  onApiKeyChange,
  onClearKey,
  canGenerate,
  isGenerating,
  loadingStatus,
  onGenerate,
  onCancel,
}: ByokPanelProps) {
  const [showKey, setShowKey] = useState(false)
  const config = PROVIDERS[provider]
  const activeProviderIndex = Math.max(
    0,
    PROVIDER_LIST.findIndex((item) => item.id === provider),
  )

  return (
    <div className="space-y-3.5">
      {/* Provider segmented selector */}
      <div>
        <label className="mb-1.5 block text-xs font-medium text-ink-subtle">
          Provider
        </label>
        <div className="relative grid grid-cols-3 rounded-2xl bg-surface-track p-1">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-1 left-1 w-[calc((100%-8px)/3)] rounded-xl bg-surface shadow-[0_1px_3px_rgba(31,26,22,0.08)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: `translateX(${activeProviderIndex * 100}%)` }}
          />
          {PROVIDER_LIST.map((item) => {
            const active = item.id === provider
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onProviderChange(item.id)}
                className="relative z-10 min-w-0 rounded-xl px-2 py-2 text-left transition-colors duration-200 sm:px-2.5"
              >
                <div
                  className={`truncate text-xs font-semibold transition-colors duration-200 ${
                    active
                      ? 'text-ink'
                      : 'text-ink-subtle hover:text-ink'
                  }`}
                >
                  {item.shortName}
                </div>
                <div
                  className={`mt-0.5 truncate text-[11px] transition-colors duration-200 ${
                    active ? 'text-ink-tertiary' : 'text-ink-faint'
                  }`}
                >
                  {item.badge}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* API key + Model row (API key first since entering it discovers available models) */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label
              htmlFor="api-key-input"
              className="text-xs font-medium text-ink-subtle"
            >
              API key
            </label>
            <a
              href={config.keyUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-0.5 text-[11px] font-medium text-ink-quiet transition-colors hover:text-ink"
            >
              Get key
              <ExternalLink className="h-2.5 w-2.5" />
            </a>
          </div>
          <div className="relative flex items-center">
            <KeyRound className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-ink-icon" />
            <input
              id="api-key-input"
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => onApiKeyChange(e.target.value)}
              placeholder={config.keyPlaceholder}
              autoComplete="off"
              spellCheck={false}
              className="h-10 w-full rounded-xl border border-line bg-surface pr-15 pl-8.5 text-sm text-ink outline-none transition duration-150 focus:border-line-strong focus:ring-2 focus:ring-ink/5 sm:h-9 sm:text-xs"
            />
            <div className="absolute right-1.5 flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => setShowKey((v) => !v)}
                aria-label={showKey ? 'Hide API key' : 'Show API key'}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-ink-quiet transition duration-150 hover:bg-surface-inset hover:text-ink"
              >
                {showKey ? (
                  <EyeOff className="h-3.5 w-3.5" />
                ) : (
                  <Eye className="h-3.5 w-3.5" />
                )}
              </button>
              {apiKey && (
                <button
                  type="button"
                  onClick={onClearKey}
                  aria-label="Clear saved API key"
                  title="Clear key"
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-ink-quiet transition duration-150 hover:bg-surface-danger hover:text-ink-danger-soft"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between gap-2">
            <label
              htmlFor="model-select"
              className="text-xs font-medium text-ink-subtle"
            >
              Model
            </label>
            {isDiscoveringModels && (
              <span className="text-[11px] text-ink-faint">Refreshing…</span>
            )}
          </div>
          <select
            id="model-select"
            value={model}
            onChange={(e) => onModelChange(e.target.value)}
            className="h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm font-medium text-ink outline-none transition duration-150 focus:border-line-strong focus:ring-2 focus:ring-ink/5 sm:h-9 sm:text-xs"
          >
            {models.map((m) => (
              <option key={m.id} value={m.id}>
                {m.estimatedCost ? `${m.label} (${m.estimatedCost})` : m.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Primary Generate CTA */}
      <div className="flex items-center gap-2 pt-0.5">
        <button
          type="button"
          onClick={onGenerate}
          disabled={!canGenerate || isGenerating}
          className="inline-flex h-11 min-w-0 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-action px-4 text-sm font-semibold text-white shadow-[0_2px_10px_rgba(217,119,54,0.25)] transition-all duration-200 hover:bg-action-hover active:scale-[0.985] disabled:cursor-not-allowed disabled:bg-surface-disabled disabled:text-ink-faint disabled:shadow-none sm:h-12 sm:px-5"
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
              <span className="truncate">{loadingStatus}</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4 shrink-0" />
              <span>Become Hampter</span>
            </>
          )}
        </button>

        {isGenerating && (
          <button
            type="button"
            onClick={onCancel}
            className="animate-fade-in inline-flex h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-2xl border border-line bg-surface px-4 text-xs font-semibold text-ink-muted transition duration-150 hover:bg-surface-soft hover:text-ink active:scale-[0.98] sm:h-12"
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  )
}
