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
  customModel: string
  onCustomModelChange: (model: string) => void
  apiKey: string
  onApiKeyChange: (key: string) => void
  rememberKey: boolean
  onRememberKeyChange: (remember: boolean) => void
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
  customModel,
  onCustomModelChange,
  apiKey,
  onApiKeyChange,
  rememberKey,
  onRememberKeyChange,
  onClearKey,
  canGenerate,
  isGenerating,
  loadingStatus,
  onGenerate,
  onCancel,
}: ByokPanelProps) {
  const [showKey, setShowKey] = useState(false)
  const config = PROVIDERS[provider]
  const isCustomModel = model === 'custom'
  const selectedModelMeta = models.find((m) => m.id === model)

  return (
    <div className="space-y-3.5">
      {/* Provider pills */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label className="text-xs font-semibold text-[#5C534B]">Provider</label>
          <span className="text-[11px] text-[#8C8177]">
            Called directly from your browser
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {PROVIDER_LIST.map((item) => {
            const active = item.id === provider
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onProviderChange(item.id)}
                className={`rounded-xl border px-2.5 py-2 text-left transition-all ${
                  active
                    ? 'border-[#D97736] bg-[#FFF4EA] shadow-[0_1px_4px_rgba(217,119,54,0.14)]'
                    : 'border-[#E8E2D9] bg-white hover:border-[#D4CBBF]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <div
                    className={`truncate text-xs font-semibold ${
                      active ? 'text-[#A64E18]' : 'text-[#1F1A16]'
                    }`}
                  >
                    {item.shortName}
                  </div>
                  {item.recommended && (
                    <span className="shrink-0 rounded-full bg-[#D97736]/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-[#B5591C]">
                      Best
                    </span>
                  )}
                </div>
                <div className="mt-0.5 truncate text-[11px] text-[#857A70]">
                  {item.badge}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Model + API key row */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <div className="mb-1 flex items-center justify-between gap-2">
            <label
              htmlFor="model-select"
              className="text-xs font-semibold text-[#5C534B]"
            >
              Model
            </label>
            <span className="truncate text-[11px] font-medium text-[#8C8177]">
              {isDiscoveringModels
                ? 'Refreshing…'
                : selectedModelMeta
                  ? [selectedModelMeta.estimatedCost && `${selectedModelMeta.estimatedCost}/img`, selectedModelMeta.outputSpec]
                      .filter(Boolean)
                      .join(' · ')
                  : ''}
            </span>
          </div>
          <select
            id="model-select"
            value={model}
            onChange={(e) => onModelChange(e.target.value)}
            className="w-full rounded-xl border border-[#E5DED4] bg-white px-3 py-2 text-xs font-medium text-[#1F1A16] outline-none transition focus:border-[#D97736] focus:ring-2 focus:ring-[#D97736]/15"
          >
            {models.map((m) => (
              <option key={m.id} value={m.id}>
                {m.estimatedCost ? `${m.label} (${m.estimatedCost})` : m.label}
              </option>
            ))}
            <option value="custom">Custom model ID…</option>
          </select>
          {isCustomModel && (
            <input
              type="text"
              value={customModel}
              onChange={(e) => onCustomModelChange(e.target.value)}
              placeholder={`e.g. ${config.defaultModel}`}
              className="mt-1.5 w-full rounded-xl border border-[#E5DED4] bg-white px-3 py-1.5 text-xs text-[#1F1A16] outline-none transition focus:border-[#D97736] focus:ring-2 focus:ring-[#D97736]/15"
            />
          )}
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label
              htmlFor="api-key-input"
              className="text-xs font-semibold text-[#5C534B]"
            >
              API key
            </label>
            <a
              href={config.keyUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#D97736] hover:underline"
            >
              Get key
              <ExternalLink className="h-2.5 w-2.5" />
            </a>
          </div>
          <div className="relative flex items-center">
            <KeyRound className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#9B9085]" />
            <input
              id="api-key-input"
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => onApiKeyChange(e.target.value)}
              placeholder={config.keyPlaceholder}
              autoComplete="off"
              spellCheck={false}
              className="w-full rounded-xl border border-[#E5DED4] bg-white py-2 pr-15 pl-8.5 text-xs text-[#1F1A16] outline-none transition focus:border-[#D97736] focus:ring-2 focus:ring-[#D97736]/15"
            />
            <div className="absolute right-1.5 flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => setShowKey((v) => !v)}
                aria-label={showKey ? 'Hide API key' : 'Show API key'}
                className="rounded-lg p-1 text-[#8C8177] transition hover:bg-[#F3EFE8] hover:text-[#1F1A16]"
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
                  className="rounded-lg p-1 text-[#8C8177] transition hover:bg-[#FEF2F0] hover:text-[#B84333]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Remember key checkbox */}
      <div className="flex items-center justify-between text-xs text-[#6E655D]">
        <label className="inline-flex cursor-pointer items-center gap-2 select-none">
          <input
            type="checkbox"
            checked={rememberKey}
            onChange={(e) => onRememberKeyChange(e.target.checked)}
            className="h-3.5 w-3.5 rounded accent-[#D97736]"
          />
          <span>Remember key in this browser</span>
        </label>
      </div>

      {/* Primary Generate CTA */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onGenerate}
          disabled={!canGenerate || isGenerating}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#D97736] px-5 py-3 text-sm font-semibold text-white shadow-[0_2px_10px_rgba(217,119,54,0.28)] transition-all hover:bg-[#C46525] active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-[#DFD7CC] disabled:text-[#8C8177] disabled:shadow-none"
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {loadingStatus}
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Turn Me Hampter
            </>
          )}
        </button>

        {isGenerating && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-2xl border border-[#E5DED4] bg-white px-4 py-3 text-xs font-semibold text-[#5C534B] transition hover:bg-[#FAF8F4] hover:text-[#1F1A16]"
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  )
}
