import { useCallback, useEffect, useRef, useState } from 'react'
import { Copy, ShieldCheck, Sparkles } from 'lucide-react'
import { BeforeAfterCard } from './components/BeforeAfterCard'
import { ByokPanel } from './components/ByokPanel'
import { CopyPromptPanel } from './components/CopyPromptPanel'
import { PhotoDropzone, type SelectedPhoto } from './components/PhotoDropzone'
import { ResultCard } from './components/ResultCard'
import { EXAMPLE_PAIRS } from './data/examples'
import { HAMPTER_PROMPT, REFERENCE_IMAGE_URL } from './data/prompt'
import {
  prepareImageForApi,
  urlToPngImage,
  validateImageFile,
} from './lib/imageUtils'
import {
  generateHampter,
  PROVIDERS,
  type GenerateHampterResult,
  type ProviderId,
} from './lib/providers'

type Mode = 'byok' | 'copy'

const STORAGE_PREFIX = 'tmh:key:'
const LOADING_LINES = [
  'Puffing cheeks…',
  'Adding tiny paws…',
  'Rounding the ears…',
  'Almost hampter…',
]

function readStoredKey(provider: ProviderId): string {
  try {
    return localStorage.getItem(`${STORAGE_PREFIX}${provider}`) ?? ''
  } catch {
    return ''
  }
}

function writeStoredKey(provider: ProviderId, value: string) {
  try {
    if (value) {
      localStorage.setItem(`${STORAGE_PREFIX}${provider}`, value)
    } else {
      localStorage.removeItem(`${STORAGE_PREFIX}${provider}`)
    }
  } catch {
    // ignore storage quota / private mode restrictions
  }
}

function App() {
  const [mode, setMode] = useState<Mode>('byok')
  const [photo, setPhoto] = useState<SelectedPhoto | null>(null)
  const [photoError, setPhotoError] = useState<string | null>(null)

  const [provider, setProvider] = useState<ProviderId>('google')
  const [model, setModel] = useState<string>(PROVIDERS.google.defaultModel)
  const [customModel, setCustomModel] = useState<string>('')
  const [apiKeys, setApiKeys] = useState<Record<ProviderId, string>>(() => ({
    google: readStoredKey('google'),
    openai: readStoredKey('openai'),
    openrouter: readStoredKey('openrouter'),
  }))
  const [rememberKey, setRememberKey] = useState<boolean>(() =>
    Boolean(
      readStoredKey('google') ||
        readStoredKey('openai') ||
        readStoredKey('openrouter'),
    ),
  )
  const [includeReference, setIncludeReference] = useState(true)

  const [isGenerating, setIsGenerating] = useState(false)
  const [loadingIdx, setLoadingIdx] = useState(0)
  const [generateError, setGenerateError] = useState<string | null>(null)
  const [result, setResult] = useState<GenerateHampterResult | null>(null)

  const abortRef = useRef<AbortController | null>(null)

  // Clean up object URL when photo changes or unmounts
  useEffect(() => {
    const currentUrl = photo?.previewUrl
    return () => {
      if (currentUrl) URL.revokeObjectURL(currentUrl)
    }
  }, [photo])

  // Rotate playful loading copy while generating
  useEffect(() => {
    if (!isGenerating) return
    const id = window.setInterval(() => {
      setLoadingIdx((prev) => (prev + 1) % LOADING_LINES.length)
    }, 2200)
    return () => window.clearInterval(id)
  }, [isGenerating])

  // Allow pasting an image directly with Ctrl+V / Cmd+V
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items
      if (!items) return
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile()
          if (!file) continue
          const err = validateImageFile(file)
          if (err) {
            setPhotoError(err)
            return
          }
          setPhotoError(null)
          setResult(null)
          setPhoto({ file, previewUrl: URL.createObjectURL(file) })
          return
        }
      }
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [])

  const currentApiKey = apiKeys[provider]
  const resolvedModel = model === 'custom' ? customModel.trim() : model

  const handleProviderChange = (next: ProviderId) => {
    setProvider(next)
    setModel(PROVIDERS[next].defaultModel)
    setCustomModel('')
    setGenerateError(null)
  }

  const handleApiKeyChange = (value: string) => {
    setApiKeys((prev) => ({ ...prev, [provider]: value }))
    if (rememberKey) {
      writeStoredKey(provider, value)
    }
  }

  const handleRememberKeyChange = (remember: boolean) => {
    setRememberKey(remember)
    ;(['google', 'openai', 'openrouter'] as ProviderId[]).forEach((p) => {
      writeStoredKey(p, remember ? apiKeys[p] : '')
    })
  }

  const handleClearKey = () => {
    setApiKeys((prev) => ({ ...prev, [provider]: '' }))
    writeStoredKey(provider, '')
  }

  const handleGenerate = useCallback(async () => {
    if (!photo) return
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setIsGenerating(true)
    setLoadingIdx(0)
    setGenerateError(null)

    try {
      const [preparedUser, preparedRef] = await Promise.all([
        prepareImageForApi(photo.file),
        includeReference ? urlToPngImage(REFERENCE_IMAGE_URL, 1024) : Promise.resolve(null),
      ])

      const generated = await generateHampter({
        provider,
        apiKey: currentApiKey,
        model: resolvedModel,
        prompt: HAMPTER_PROMPT,
        userImage: preparedUser,
        referenceImage: preparedRef,
        signal: controller.signal,
      })

      setResult(generated)
    } catch (err) {
      setGenerateError(
        err instanceof Error ? err.message : 'Something went wrong generating your hampter.',
      )
    } finally {
      setIsGenerating(false)
    }
  }, [photo, includeReference, provider, currentApiKey, resolvedModel])

  const handleCancel = () => {
    abortRef.current?.abort()
    setIsGenerating(false)
  }

  const handleReset = () => {
    setResult(null)
    setPhoto(null)
    setGenerateError(null)
    setPhotoError(null)
  }

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-3xl">
        {/* Minimal Header */}
        <header className="flex items-center justify-between">
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault()
              handleReset()
            }}
            className="group inline-flex items-center gap-2.5"
          >
            <img
              src="/favicon.svg"
              alt=""
              className="h-9 w-9 rounded-xl shadow-[0_2px_8px_rgba(217,119,54,0.18)] transition-transform duration-200 group-hover:-rotate-6"
            />
            <span
              className="text-lg font-bold tracking-tight text-[#1F1A16]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Turn Me Hampter
            </span>
          </a>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E2D9] bg-white/80 px-3 py-1 text-xs font-medium text-[#6E655D]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#D97736]" />
            <span>Nothing saved</span>
          </div>
        </header>

        {/* Hero */}
        <section className="mt-10 text-center sm:mt-14">
          <h1
            className="text-4xl font-semibold tracking-tight text-[#1F1A16] sm:text-5xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Drop a photo.{' '}
            <span className="text-[#D97736]">Become hampter.</span>
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#6E655D] sm:text-base">
            Bring your own API key (Nano Banana, GPT Image, OpenRouter) or copy the
            prompt &amp; style reference for free.
          </p>
        </section>

        {/* Main Studio Card */}
        <main className="mt-8 rounded-3xl border border-[#E8E2D9] bg-white p-5 shadow-[0_8px_32px_rgba(31,26,22,0.05)] sm:p-7">
          {result && photo ? (
            <ResultCard
              originalUrl={photo.previewUrl}
              resultUrl={result.imageDataUrl}
              provider={result.provider}
              model={result.model}
              isGenerating={isGenerating}
              onRegenerate={handleGenerate}
              onReset={handleReset}
            />
          ) : (
            <div className="space-y-6">
              {/* Step 1: Upload Photo */}
              <PhotoDropzone
                photo={photo}
                onSelect={(selected) => {
                  setResult(null)
                  setGenerateError(null)
                  setPhoto(selected)
                }}
                onClear={() => {
                  setPhoto(null)
                  setResult(null)
                  setGenerateError(null)
                }}
                error={photoError}
                onError={setPhotoError}
              />

              {/* Mode Switcher */}
              <div className="grid grid-cols-2 rounded-2xl bg-[#F4F0E9] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setMode('byok')
                    setGenerateError(null)
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all ${
                    mode === 'byok'
                      ? 'bg-white text-[#1F1A16] shadow-xs'
                      : 'text-[#6E655D] hover:text-[#1F1A16]'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#D97736]" />
                  Generate with API key
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('copy')
                    setGenerateError(null)
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all ${
                    mode === 'copy'
                      ? 'bg-white text-[#1F1A16] shadow-xs'
                      : 'text-[#6E655D] hover:text-[#1F1A16]'
                  }`}
                >
                  <Copy className="h-3.5 w-3.5 text-[#D97736]" />
                  Copy prompt + ref
                </button>
              </div>

              {/* Active Panel */}
              {mode === 'byok' ? (
                <ByokPanel
                  provider={provider}
                  onProviderChange={handleProviderChange}
                  model={model}
                  onModelChange={setModel}
                  customModel={customModel}
                  onCustomModelChange={setCustomModel}
                  apiKey={currentApiKey}
                  onApiKeyChange={handleApiKeyChange}
                  rememberKey={rememberKey}
                  onRememberKeyChange={handleRememberKeyChange}
                  onClearKey={handleClearKey}
                  includeReference={includeReference}
                  onIncludeReferenceChange={setIncludeReference}
                  canGenerate={Boolean(photo && currentApiKey.trim() && resolvedModel)}
                  isGenerating={isGenerating}
                  loadingStatus={LOADING_LINES[loadingIdx]}
                  onGenerate={handleGenerate}
                  onCancel={handleCancel}
                />
              ) : (
                <CopyPromptPanel photo={photo} />
              )}

              {generateError && (
                <div className="rounded-2xl border border-[#F5D2CC] bg-[#FEF2F0] px-4 py-3 text-xs leading-relaxed text-[#A33829]">
                  {generateError}
                </div>
              )}
            </div>
          )}
        </main>

        {/* Before & After Showcase */}
        <section className="mt-14 sm:mt-16">
          <div className="flex items-end justify-between">
            <div>
              <h2
                className="text-xl font-semibold tracking-tight text-[#1F1A16]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Before &amp; after
              </h2>
              <p className="mt-0.5 text-xs text-[#7D736A]">
                Drag any card to peek at the hampter transformation.
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-3">
            {EXAMPLE_PAIRS.map((example) => (
              <BeforeAfterCard key={example.id} example={example} />
            ))}
          </div>
        </section>

        {/* Minimal Footer */}
        <footer className="mt-16 border-t border-[#EAE4DB] pt-6 text-center text-xs text-[#8C8177]">
          <p>
            Zero backend, zero tracking. Your photos &amp; keys stay in your browser and
            go straight to your chosen AI provider.
          </p>
          <p className="mt-2 flex items-center justify-center gap-3">
            <a
              href="https://jeroen-bolhuis.nl"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-[#5C534B] transition hover:text-[#D97736]"
            >
              jeroen-bolhuis.nl
            </a>
            <span>·</span>
            <a
              href="https://github.com/JeroenBolhuis/turn-me-hampter"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-[#5C534B] transition hover:text-[#D97736]"
            >
              GitHub
            </a>
          </p>
        </footer>
      </div>
    </div>
  )
}

export default App
