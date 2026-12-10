import { useCallback, useEffect, useRef, useState } from 'react'
import { Copy, Sparkles } from 'lucide-react'
import { ByokPanel } from './components/ByokPanel'
import { CopyPromptPanel } from './components/CopyPromptPanel'
import { PhotoDropzone, type SelectedPhoto } from './components/PhotoDropzone'
import { RecentTray } from './components/RecentTray'
import { ResultCard, type GeneratedItem } from './components/ResultCard'
import { StickerSlot } from './components/StickerSlot'
import { HAMPTER_PROMPT, REFERENCE_IMAGE_URL } from './data/prompt'
import type { ExampleTransform } from './data/examples'
import { getRandomizedStickerSlots } from './data/stickers'
import {
  compressForStorage,
  prepareImageForApi,
  urlToPngImage,
  validateImageFile,
} from './lib/imageUtils'
import {
  discoverImageModels,
  generateHampter,
  PROVIDERS,
  type ModelOption,
  type ProviderId,
} from './lib/providers'

type Mode = 'byok' | 'copy'

const STORAGE_PREFIX = 'tmh:key:'
const RECENT_STORAGE_KEY = 'tmh:recent'
const MAX_RECENT = 6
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

function readStoredRecent(): GeneratedItem[] {
  try {
    const raw = localStorage.getItem(RECENT_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.slice(0, MAX_RECENT)
  } catch {
    return []
  }
}

function writeStoredRecent(items: GeneratedItem[]) {
  try {
    if (items.length === 0) {
      localStorage.removeItem(RECENT_STORAGE_KEY)
    } else {
      localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(items))
    }
  } catch {
    // If quota is tight, drop oldest and retry once
    try {
      localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(items.slice(0, 3)))
    } catch {
      // ignore
    }
  }
}

function App() {
  const [stickers] = useState(() => getRandomizedStickerSlots())
  const [mode, setMode] = useState<Mode>('byok')
  const [photo, setPhoto] = useState<SelectedPhoto | null>(null)
  const [photoError, setPhotoError] = useState<string | null>(null)

  const [provider, setProvider] = useState<ProviderId>('openai')
  const [model, setModel] = useState<string>(PROVIDERS.openai.defaultModel)
  const [modelsByProvider, setModelsByProvider] = useState<
    Record<ProviderId, ModelOption[]>
  >(() => ({
    google: PROVIDERS.google.models,
    openai: PROVIDERS.openai.models,
    openrouter: PROVIDERS.openrouter.models,
  }))
  const [discoveringProvider, setDiscoveringProvider] = useState<ProviderId | null>(null)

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
  const [resultView, setResultView] = useState<{
    item: GeneratedItem
    open: boolean
  } | null>(null)
  const activeResult = resultView?.open ? resultView.item : null
  const [recentResults, setRecentResults] = useState<GeneratedItem[]>(() =>
    readStoredRecent(),
  )

  const openResult = useCallback((item: GeneratedItem) => {
    setResultView({ item, open: true })
  }, [])

  const closeResult = useCallback(() => {
    setResultView((prev) => (prev ? { ...prev, open: false } : null))
  }, [])

  const abortRef = useRef<AbortController | null>(null)

  // Persist recent results to localStorage whenever they change
  useEffect(() => {
    writeStoredRecent(recentResults)
  }, [recentResults])

  // Auto-discover OpenRouter's full image-to-image model catalog on mount (public, no key needed)
  useEffect(() => {
    const controller = new AbortController()
    discoverImageModels('openrouter', undefined, controller.signal)
      .then((list) => {
        setModelsByProvider((prev) => ({ ...prev, openrouter: list }))
      })
      .catch(() => {
        // fallback to curated presets silently
      })
    return () => controller.abort()
  }, [])

  // Auto-discover Google / OpenAI image models when the user enters a key for the active provider
  const activeKey = apiKeys[provider]
  useEffect(() => {
    if (provider === 'openrouter') return
    const trimmed = activeKey.trim()
    if (trimmed.length < 16) return

    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      setDiscoveringProvider(provider)
      discoverImageModels(provider, trimmed, controller.signal)
        .then((list) => {
          setModelsByProvider((prev) => ({ ...prev, [provider]: list }))
          setModel((current) => {
            if (list.some((m) => m.id === current)) return current
            return list[0]?.id ?? current
          })
        })
        .catch(() => {
          // keep presets on error
        })
        .finally(() => {
          setDiscoveringProvider((curr) => (curr === provider ? null : curr))
        })
    }, 450)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [provider, activeKey])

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
          closeResult()
          setMode('byok')
          setPhoto({ file, previewUrl: URL.createObjectURL(file) })
          return
        }
      }
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [closeResult])

  const currentApiKey = apiKeys[provider]

  const handleProviderChange = (next: ProviderId) => {
    setProvider(next)
    setModel(modelsByProvider[next][0]?.id ?? PROVIDERS[next].defaultModel)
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
        model,
        prompt: HAMPTER_PROMPT,
        userImage: preparedUser,
        referenceImage: preparedRef,
        signal: controller.signal,
      })

      // Compress lightweight WebP thumbnails so recent history persists cleanly in localStorage
      const [storedImage, storedOriginal] = await Promise.all([
        compressForStorage(generated.imageDataUrl, 512, 0.85).catch(
          () => generated.imageDataUrl,
        ),
        compressForStorage(preparedUser.dataUrl, 384, 0.78).catch(
          () => preparedUser.dataUrl,
        ),
      ])

      const entry: GeneratedItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        imageDataUrl: storedImage,
        originalDataUrl: storedOriginal,
        provider: generated.provider,
        model: generated.model,
        createdAt: Date.now(),
      }

      openResult(entry)
      setRecentResults((prev) => [entry, ...prev].slice(0, MAX_RECENT))
    } catch (err) {
      setGenerateError(
        err instanceof Error ? err.message : 'Something went wrong generating your hampter.',
      )
    } finally {
      setIsGenerating(false)
    }
  }, [photo, provider, currentApiKey, model, openResult])

  const handleCancel = () => {
    abortRef.current?.abort()
    setIsGenerating(false)
  }

  const handleMakeAnother = () => {
    closeResult()
    setGenerateError(null)
    setPhotoError(null)
  }

  return (
    <div className="flex min-h-dvh w-full flex-col overflow-x-hidden px-4 py-5 sm:px-6 sm:py-7">
      {/* Centered Sticker Pack Stage (scroll allowed so Recent tray is never cut off) */}
      <div className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center gap-6 py-2 lg:gap-10 xl:gap-14">
        {/* Left Sticker Pack Column */}
        <aside
          aria-label="Hampter sticker examples"
          className="hidden shrink-0 flex-col items-center justify-center gap-6 lg:flex"
        >
          {stickers.left.map((sticker) => (
            <StickerSlot key={sticker.id} sticker={sticker} />
          ))}
        </aside>

        {/* Center Studio */}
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

          <main className="w-full overflow-hidden rounded-[28px] border-2 border-white bg-white/95 p-4 shadow-[0_12px_36px_rgba(31,26,22,0.08),0_2px_6px_rgba(31,26,22,0.04)] ring-1 ring-[#E8E2D9] backdrop-blur-xs sm:p-5">
            {/* Shared-height stage: Studio form sets exact height; ResultCard layers smoothly on top */}
            <div className="relative">
              <div
                aria-hidden={Boolean(activeResult)}
                inert={Boolean(activeResult)}
                className={`space-y-4 transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  activeResult
                    ? 'pointer-events-none scale-[0.96] opacity-0 blur-[2px]'
                    : 'scale-100 opacity-100 blur-0'
                }`}
              >
                {/* Mode Switcher */}
                <div
                  role="tablist"
                  aria-label="Generation mode"
                  className="relative grid grid-cols-2 rounded-2xl bg-[#F4F0E9] p-1"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-xl bg-white shadow-[0_1px_3px_rgba(31,26,22,0.08)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{
                      transform:
                        mode === 'byok' ? 'translateX(0%)' : 'translateX(100%)',
                    }}
                  />
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'byok'}
                    onClick={() => {
                      setMode('byok')
                      setGenerateError(null)
                    }}
                    className={`relative z-10 inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors duration-200 ${
                      mode === 'byok'
                        ? 'text-[#1F1A16]'
                        : 'text-[#6E655D] hover:text-[#1F1A16]'
                    }`}
                  >
                    <Sparkles
                      className={`h-3.5 w-3.5 transition-colors duration-200 ${
                        mode === 'byok' ? 'text-[#D97736]' : 'text-[#9A8F84]'
                      }`}
                    />
                    Generate with API key
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'copy'}
                    onClick={() => {
                      setMode('copy')
                      setGenerateError(null)
                    }}
                    className={`relative z-10 inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors duration-200 ${
                      mode === 'copy'
                        ? 'text-[#1F1A16]'
                        : 'text-[#6E655D] hover:text-[#1F1A16]'
                    }`}
                  >
                    <Copy
                      className={`h-3.5 w-3.5 transition-colors duration-200 ${
                        mode === 'copy' ? 'text-[#D97736]' : 'text-[#9A8F84]'
                      }`}
                    />
                    Copy prompt + ref
                  </button>
                </div>

                {/* Side-by-side sliding panels: Generate sets height, Copy slides in from the right */}
                <div className="-mx-1 overflow-hidden">
                  <div
                    className="relative transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
                    style={{
                      transform:
                        mode === 'byok' ? 'translateX(0%)' : 'translateX(-100%)',
                    }}
                  >
                    <div
                      aria-hidden={mode !== 'byok'}
                      inert={mode !== 'byok'}
                      className="w-full space-y-3.5 px-1 py-0.5"
                    >
                      <PhotoDropzone
                        photo={photo}
                        onSelect={(selected) => {
                          closeResult()
                          setGenerateError(null)
                          setPhoto(selected)
                        }}
                        onClear={() => {
                          setPhoto(null)
                          closeResult()
                          setGenerateError(null)
                        }}
                        error={photoError}
                        onError={setPhotoError}
                      />

                      <ByokPanel
                        provider={provider}
                        onProviderChange={handleProviderChange}
                        models={modelsByProvider[provider]}
                        isDiscoveringModels={discoveringProvider === provider}
                        model={model}
                        onModelChange={setModel}
                        apiKey={currentApiKey}
                        onApiKeyChange={handleApiKeyChange}
                        rememberKey={rememberKey}
                        onRememberKeyChange={handleRememberKeyChange}
                        onClearKey={handleClearKey}
                        canGenerate={Boolean(photo && currentApiKey.trim() && model)}
                        isGenerating={isGenerating}
                        loadingStatus={LOADING_LINES[loadingIdx]}
                        onGenerate={handleGenerate}
                        onCancel={handleCancel}
                      />

                      {generateError && (
                        <div className="animate-fade-in rounded-xl border border-[#F5D2CC] bg-[#FEF2F0] px-3.5 py-2.5 text-xs leading-relaxed text-[#A33829]">
                          {generateError}
                        </div>
                      )}
                    </div>

                    <div
                      aria-hidden={mode !== 'copy'}
                      inert={mode !== 'copy'}
                      className="absolute inset-y-0 left-full w-full px-1 py-0.5"
                    >
                      <CopyPromptPanel />
                    </div>
                  </div>
                </div>
              </div>

              {resultView && (
                <div
                  aria-hidden={!resultView.open}
                  inert={!resultView.open}
                  className={`absolute inset-0 transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    resultView.open
                      ? 'translate-y-0 scale-100 opacity-100'
                      : 'pointer-events-none translate-y-2 scale-[1.03] opacity-0'
                  }`}
                >
                  <ResultCard
                    key={resultView.item.id}
                    item={resultView.item}
                    canRegenerate={Boolean(
                      photo &&
                        currentApiKey.trim() &&
                        model &&
                        !resultView.item.id.startsWith('example-'),
                    )}
                    isGenerating={isGenerating}
                    onRegenerate={handleGenerate}
                    onMakeAnother={handleMakeAnother}
                  />
                </div>
              )}
            </div>
          </main>

          {/* Floating Stickers Tray (Recently generated or Examples from → to) */}
          <RecentTray
            items={recentResults}
            activeId={activeResult?.id ?? null}
            onSelectRecent={(item) => {
              openResult(item)
              setGenerateError(null)
            }}
            onDeleteRecent={(id) => {
              setRecentResults((prev) => prev.filter((item) => item.id !== id))
              setResultView((curr) =>
                curr?.item.id === id ? { ...curr, open: false } : curr,
              )
            }}
            onSelectExample={(ex: ExampleTransform) => {
              openResult({
                id: ex.id,
                imageDataUrl: ex.afterSrc,
                originalDataUrl: ex.beforeSrc,
                provider: 'openai',
                model: 'Example',
                createdAt: 0,
              })
              setGenerateError(null)
            }}
          />
        </div>

        {/* Right Sticker Pack Column */}
        <aside
          aria-label="Hampter sticker examples"
          className="hidden shrink-0 flex-col items-center justify-center gap-6 lg:flex"
        >
          {stickers.right.map((sticker) => (
            <StickerSlot key={sticker.id} sticker={sticker} />
          ))}
        </aside>
      </div>

      {/* Slim Single-Line Footer */}
      <footer className="mx-auto mt-6 flex w-full max-w-6xl shrink-0 flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-[11px] text-[#8C8177]">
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
