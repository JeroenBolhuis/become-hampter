import { useCallback, useEffect, useRef, useState } from 'react'
import { Copy, ShieldCheck, Sparkles } from 'lucide-react'
import { ByokPanel } from './components/ByokPanel'
import { CopyPromptPanel } from './components/CopyPromptPanel'
import { PhotoDropzone, type SelectedPhoto } from './components/PhotoDropzone'
import { ResultCard } from './components/ResultCard'
import { StickerSlot } from './components/StickerSlot'
import { HAMPTER_PROMPT, REFERENCE_IMAGE_URL } from './data/prompt'
import { getRandomizedStickerSlots } from './data/stickers'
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
  'Drawing MS-Paint lines…',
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
  const [stickers] = useState(() => getRandomizedStickerSlots())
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

  const [isGenerating, setIsGenerating] = useState(false)
  const [loadingIdx, setLoadingIdx] = useState(0)
  const [generateError, setGenerateError] = useState<string | null>(null)
  const [result, setResult] = useState<GenerateHampterResult | null>(null)

  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    const currentUrl = photo?.previewUrl
    return () => {
      if (currentUrl) URL.revokeObjectURL(currentUrl)
    }
  }, [photo])

  useEffect(() => {
    if (!isGenerating) return
    const id = window.setInterval(() => {
      setLoadingIdx((prev) => (prev + 1) % LOADING_LINES.length)
    }, 2200)
    return () => window.clearInterval(id)
  }, [isGenerating])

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
          setMode('byok')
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
        prepareImageForApi(photo.file, 512),
        urlToPngImage(REFERENCE_IMAGE_URL, 768).catch(() => null),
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
  }, [photo, provider, currentApiKey, resolvedModel])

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
    <div className="flex h-dvh w-screen flex-col overflow-x-hidden overflow-y-auto px-4 py-4 sm:px-6 sm:py-5 lg:overflow-hidden">
      {/* Slim Header */}
      <header className="mx-auto flex w-full max-w-6xl shrink-0 items-center justify-between">
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault()
            handleReset()
          }}
          className="inline-flex items-center gap-2.5"
        >
          <span
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#E8DED2] bg-[#FFF3E6] text-base font-bold text-[#D97736] shadow-xs"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            H
          </span>
          <span
            className="text-base font-bold tracking-tight text-[#1F1A16] sm:text-lg"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Turn Me Hampter
          </span>
        </a>

        <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DDD2] bg-white/90 px-3 py-1 text-xs font-medium text-[#6E655D] shadow-2xs">
          <ShieldCheck className="h-3.5 w-3.5 text-[#D97736]" />
          <span>Nothing saved</span>
        </div>
      </header>

      {/* Top-Aligned Single-Viewport Sticker Pack Stage */}
      <div className="mx-auto flex w-full max-w-6xl flex-1 items-start justify-center gap-6 pt-5 pb-3 sm:pt-8 lg:gap-10 xl:gap-14">
        {/* Left Sticker Pack Column */}
        <aside
          aria-label="Hampter sticker examples"
          className="hidden shrink-0 flex-col items-center justify-center gap-6 pt-4 lg:flex"
        >
          {stickers.left.map((sticker) => (
            <StickerSlot key={sticker.id} sticker={sticker} />
          ))}
        </aside>

        {/* Center Studio (top-aligned so it never shifts up/down) */}
        <div className="flex w-full max-w-lg flex-col items-center">
          <div className="mb-4 text-center">
            <h1
              className="text-3xl font-semibold tracking-tight text-[#1F1A16] sm:text-4xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Drop a photo.{' '}
              <span className="text-[#D97736]">Become hampter.</span>
            </h1>
            <p className="mt-1.5 text-xs text-[#6E655D] sm:text-sm">
              Use your own API key or copy the prompt &amp; style reference.
            </p>
          </div>

          <main className="w-full rounded-[28px] border-2 border-white bg-white/95 p-4 shadow-[0_12px_36px_rgba(31,26,22,0.08),0_2px_6px_rgba(31,26,22,0.04)] ring-1 ring-[#E8E2D9] backdrop-blur-xs sm:p-5">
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
              <div className="space-y-4">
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

                {/* Equal-height grid overlay so switching tabs has zero height shift */}
                <div className="grid grid-cols-1">
                  {/* Tab 1: BYOK (Dropzone + API controls) */}
                  <div
                    aria-hidden={mode !== 'byok'}
                    className={`col-start-1 row-start-1 space-y-4 ${
                      mode === 'byok'
                        ? 'visible'
                        : 'pointer-events-none invisible select-none'
                    }`}
                  >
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
                      canGenerate={Boolean(photo && currentApiKey.trim() && resolvedModel)}
                      isGenerating={isGenerating}
                      loadingStatus={LOADING_LINES[loadingIdx]}
                      onGenerate={handleGenerate}
                      onCancel={handleCancel}
                    />
                  </div>

                  {/* Tab 2: Copy prompt + ref (matches BYOK exact height) */}
                  <div
                    aria-hidden={mode !== 'copy'}
                    className={`col-start-1 row-start-1 h-full overflow-hidden ${
                      mode === 'copy'
                        ? 'visible'
                        : 'pointer-events-none invisible select-none'
                    }`}
                  >
                    <CopyPromptPanel />
                  </div>
                </div>

                {generateError && mode === 'byok' && (
                  <div className="rounded-xl border border-[#F5D2CC] bg-[#FEF2F0] px-3.5 py-2.5 text-xs leading-relaxed text-[#A33829]">
                    {generateError}
                  </div>
                )}
              </div>
            )}
          </main>
        </div>

        {/* Right Sticker Pack Column */}
        <aside
          aria-label="Hampter sticker examples"
          className="hidden shrink-0 flex-col items-center justify-center gap-6 pt-4 lg:flex"
        >
          {stickers.right.map((sticker) => (
            <StickerSlot key={sticker.id} sticker={sticker} />
          ))}
        </aside>
      </div>

      {/* Slim Single-Line Footer */}
      <footer className="mx-auto flex w-full max-w-6xl shrink-0 flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-[11px] text-[#8C8177]">
        <span>Zero backend · Photos &amp; keys stay in your browser</span>
        <span aria-hidden="true">·</span>
        <a
          href="https://jeroen-bolhuis.nl"
          target="_blank"
          rel="noreferrer"
          className="font-medium text-[#5C534B] transition hover:text-[#D97736]"
        >
          jeroen-bolhuis.nl
        </a>
        <span aria-hidden="true">·</span>
        <a
          href="https://github.com/JeroenBolhuis/turn-me-hampter"
          target="_blank"
          rel="noreferrer"
          className="font-medium text-[#5C534B] transition hover:text-[#D97736]"
        >
          GitHub
        </a>
      </footer>
    </div>
  )
}

export default App
