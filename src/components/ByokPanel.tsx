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
  const activeProviderIndex = Math.max(
    0,
    PROVIDER_LIST.findIndex((item) => item.id === provider),
  )

  return (
    <div className="space-y-3.5">
      {/* Provider segmented selector */}
      <div>
        <label className="mb-1.5 block text-xs font-medium text-[#6E655D]">
          Provider
        </label>
        <div className="relative grid grid-cols-3 rounded-2xl bg-[#F4F0E9] p-1">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-1 left-1 w-[calc((100%-8px)/3)] rounded-xl bg-white shadow-[0_1px_3px_rgba(31,26,22,0.08)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: `translateX(${activeProviderIndex * 100}%)` }}
          />
          {PROVIDER_LIST.map((item) => {
            const active = item.id === provider
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onProviderChange(item.id)}
                className="relative z-10 rounded-xl px-2.5 py-2 text-left transition-colors duration-200"
              >
                <div
                  className={`truncate text-xs font-semibold transition-colors duration-200 ${
                    active
                      ? 'text-[#1F1A16]'
                      : 'text-[#6E655D] hover:text-[#1F1A16]'
                  }`}
                >
                  {item.shortName}
                </div>
                <div
                  className={`mt-0.5 truncate text-[11px] transition-colors duration-200 ${
                    active ? 'text-[#7D736A]' : 'text-[#9A8F84]'
                  }`}
                >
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
              className="text-xs font-medium text-[#6E655D]"
            >
              Model
            </label>
            {isDiscoveringModels && (
              <span className="text-[11px] text-[#9A8F84]">Refreshing…</span>
            )}
          </div>
          <select
            id="model-select"
            value={model}
            onChange={(e) => onModelChange(e.target.value)}
            className="w-full rounded-xl border border-[#E5DED4] bg-white px-3 py-2 text-xs font-medium text-[#1F1A16] outline-none transition duration-150 focus:border-[#BFB5A8] focus:ring-2 focus:ring-[#1F1A16]/5"
          >
            {models.map((m) => (
              <option key={m.id} value={m.id}>
                {m.estimatedCost ? `${m.label} (${m.estimatedCost})` : m.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label
              htmlFor="api-key-input"
              className="text-xs font-medium text-[#6E655D]"
            >
              API key
            </label>
            <a
              href={config.keyUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#8C8177] transition-colors hover:text-[#1F1A16]"
            >
              Get key
              <ExternalLink className="h-2.5 w-2.5" />
            </a>
          </div>
          <div className="relative flex items-center">
            <KeyRound className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#A3988E]" />
            <input
              id="api-key-input"
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => onApiKeyChange(e.target.value)}
              placeholder={config.keyPlaceholder}
              autoComplete="off"
              spellCheck={false}
              className="w-full rounded-xl border border-[#E5DED4] bg-white py-2 pr-15 pl-8.5 text-xs text-[#1F1A16] outline-none transition duration-150 focus:border-[#BFB5A8] focus:ring-2 focus:ring-[#1F1A16]/5"
            />
            <div className="absolute right-1.5 flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => setShowKey((v) => !v)}
                aria-label={showKey ? 'Hide API key' : 'Show API key'}
                className="rounded-lg p-1 text-[#8C8177] transition duration-150 hover:bg-[#F3EFE8] hover:text-[#1F1A16]"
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
                  className="rounded-lg p-1 text-[#8C8177] transition duration-150 hover:bg-[#FEF2F0] hover:text-[#B84333]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Remember key checkbox */}
      <div className="flex items-center justify-between text-xs text-[#7D736A]">
        <label className="inline-flex cursor-pointer items-center gap-2 select-none transition-colors hover:text-[#4A423B]">
          <input
            type="checkbox"
            checked={rememberKey}
            onChange={(e) => onRememberKeyChange(e.target.checked)}
            className="h-3.5 w-3.5 rounded accent-[#1F1A16]"
          />
          <span>Remember key in this browser</span>
        </label>
      </div>

      {/* Primary Generate CTA */}
      <div className="flex items-center gap-2 pt-0.5">
        <button
          type="button"
          onClick={onGenerate}
          disabled={!canGenerate || isGenerating}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#D97736] px-5 py-3 text-sm font-semibold text-white shadow-[0_2px_10px_rgba(217,119,54,0.25)] transition-all duration-200 hover:bg-[#C46525] active:scale-[0.985] disabled:cursor-not-allowed disabled:bg-[#E5DED4] disabled:text-[#9A8F84] disabled:shadow-none"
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
            className="animate-fade-in rounded-2xl border border-[#E5DED4] bg-white px-4 py-3 text-xs font-semibold text-[#5C534B] transition duration-150 hover:bg-[#FAF8F4] hover:text-[#1F1A16] active:scale-[0.98]"
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  )
}
