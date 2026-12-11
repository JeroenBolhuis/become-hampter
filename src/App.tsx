import { useCallback, useEffect, useRef, useState } from 'react'
import { Copy, Sparkles } from 'lucide-react'
import { AnimatedPhrase } from './components/AnimatedPhrase'
import { ByokPanel } from './components/ByokPanel'
import { CopyPromptPanel } from './components/CopyPromptPanel'
import { PhotoDropzone } from './components/PhotoDropzone'
import { RecentTray } from './components/RecentTray'
import { ResultCard } from './components/ResultCard'
import { StickerSlot } from './components/StickerSlot'
import { ThemeToggle } from './components/ThemeToggle'
import type { ExampleTransform } from './data/examples'
import { HAMPTER_PROMPT, REFERENCE_IMAGE_URL } from './data/prompt'
import { getRandomizedStickerSlots } from './data/stickers'
import { useModelDiscovery } from './hooks/useModelDiscovery'
import {
  compressForStorage,
  prepareImageForApi,
  urlToPngImage,
  validateImageFile,
} from './lib/imageUtils'
import { generateHampter, PROVIDERS, type ProviderId } from './lib/providers'
import {
  MAX_RECENT_ITEMS,
  readStoredKey,
  readStoredRecent,
  writeStoredKey,
  writeStoredRecent,
} from './lib/storage'
import type {
  GeneratedItem,
  SelectedPhoto,
  SlideDirection,
  StudioMode,
} from './types'

interface ResultViewState {
  item: GeneratedItem
  prevItem: GeneratedItem | null
  slideDir: SlideDirection | null
  slideSeq: number
  open: boolean
}

const LOADING_LINES = [
  'Puffing cheeks…',
  'Adding tiny paws…',
  'Drawing MS-Paint lines…',
  'Almost hampter…',
]

function App() {
  const [stickers] = useState(() => getRandomizedStickerSlots())
  const [mode, setMode] = useState<StudioMode>('byok')
  const [photo, setPhoto] = useState<SelectedPhoto | null>(null)
  const [photoError, setPhotoError] = useState<string | null>(null)

  const [provider, setProvider] = useState<ProviderId>('openai')
  const [model, setModel] = useState<string>(PROVIDERS.openai.defaultModel)
  const [apiKeys, setApiKeys] = useState<Record<ProviderId, string>>(() => ({
    google: readStoredKey('google'),
    openai: readStoredKey('openai'),
    openrouter: readStoredKey('openrouter'),
  }))

  const [isGenerating, setIsGenerating] = useState(false)
  const [loadingIdx, setLoadingIdx] = useState(0)
  const [generateError, setGenerateError] = useState<string | null>(null)
  const [resultView, setResultView] = useState<ResultViewState | null>(null)
  const [recentResults, setRecentResults] = useState<GeneratedItem[]>(() =>
    readStoredRecent(),
  )

  const abortRef = useRef<AbortController | null>(null)
  const currentApiKey = apiKeys[provider]
  const activeResult = resultView?.open ? resultView.item : null

  const { modelsByProvider, isDiscovering } = useModelDiscovery(
    provider,
    currentApiKey,
    setModel,
  )

  const openResult = useCallback(
    (item: GeneratedItem, direction?: SlideDirection) => {
      setResultView((prev) => {
        if (prev?.open && prev.item.id === item.id) return prev
        const shouldSlide = Boolean(prev?.open && prev.item.id !== item.id)
        return {
          item,
          prevItem: shouldSlide && prev ? prev.item : null,
          slideDir: shouldSlide ? (direction ?? 'forward') : null,
          slideSeq: (prev?.slideSeq ?? 0) + 1,
          open: true,
        }
      })
    },
    [],
  )

  const closeResult = useCallback(() => {
    setResultView((prev) =>
      prev ? { ...prev, prevItem: null, slideDir: null, open: false } : null,
    )
  }, [])

  const selectPhotoFile = useCallback(
    (file: File) => {
      const validationError = validateImageFile(file)
      if (validationError) {
        setPhotoError(validationError)
        return
      }
      setPhotoError(null)
      setGenerateError(null)
      closeResult()
      setMode('byok')
      setPhoto({ file, previewUrl: URL.createObjectURL(file) })
    },
    [closeResult],
  )

  useEffect(() => {
    writeStoredRecent(recentResults)
  }, [recentResults])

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
        if (!item.type.startsWith('image/')) continue
        const file = item.getAsFile()
        if (file) {
          selectPhotoFile(file)
          return
        }
      }
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [selectPhotoFile])

  const handleProviderChange = (next: ProviderId) => {
    setProvider(next)
    setModel(modelsByProvider[next][0]?.id ?? PROVIDERS[next].defaultModel)
    setGenerateError(null)
  }

  const handleApiKeyChange = (value: string) => {
    setApiKeys((prev) => ({ ...prev, [provider]: value }))
    writeStoredKey(provider, value)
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

      openResult(entry, 'backward')
      setRecentResults((prev) => [entry, ...prev].slice(0, MAX_RECENT_ITEMS))
    } catch (err) {
      if (controller.signal.aborted) return
      setGenerateError(
        err instanceof Error
          ? err.message
          : 'Something went wrong generating your hampter.',
      )
    } finally {
      if (abortRef.current === controller) {
        setIsGenerating(false)
      }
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

  const handleSelectRecent = (item: GeneratedItem) => {
    const prevIdx = activeResult
      ? recentResults.findIndex((r) => r.id === activeResult.id)
      : -1
    const nextIdx = recentResults.findIndex((r) => r.id === item.id)
    const dir: SlideDirection =
      prevIdx !== -1 && nextIdx !== -1 && nextIdx < prevIdx
        ? 'backward'
        : 'forward'
    openResult(item, dir)
    setGenerateError(null)
  }

  const handleDeleteRecent = (id: string) => {
    setRecentResults((prev) => prev.filter((item) => item.id !== id))
    setResultView((curr) =>
      curr?.item.id === id
        ? { ...curr, prevItem: null, slideDir: null, open: false }
        : curr,
    )
  }

  const handleSelectExample = (example: ExampleTransform) => {
    openResult({
      id: example.id,
      imageDataUrl: example.afterSrc,
      originalDataUrl: example.beforeSrc,
      provider: 'openai',
      model: example.label,
      createdAt: 0,
      isExample: true,
    })
    setGenerateError(null)
  }

  return (
    <div className="flex min-h-dvh w-full flex-col overflow-x-hidden px-3.5 py-4 sm:px-6 sm:py-7">
      {/* Centered sticker pack stage */}
      <div className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center gap-6 py-2 lg:gap-10 xl:gap-14">
        {/* Left sticker column (elevated above flying cards) */}
        <aside
          aria-label="Hampter sticker examples"
          className="relative z-30 hidden shrink-0 flex-col items-center justify-center gap-6 lg:flex"
        >
          {stickers.left.map((sticker, idx) => (
            <StickerSlot
              key={sticker.id}
              sticker={sticker}
              delayMs={1150 + idx * 280}
            />
          ))}
        </aside>

        {/* Center studio */}
        <div className="flex w-full max-w-lg flex-col items-center">
          <div className="mb-3.5 w-full text-center [container-type:inline-size] sm:mb-4">
            <h1
              aria-label="Drop a photo. Become hampter."
              className="whitespace-nowrap text-[clamp(1.25rem,7.1cqi,2.25rem)] leading-tight font-semibold tracking-tight text-ink"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              <AnimatedPhrase text="Drop a photo." startDelayMs={0} stepMs={16} />{' '}
              <AnimatedPhrase
                text="Become hampter."
                startDelayMs={250}
                stepMs={16}
                className="text-accent"
              />
            </h1>
            <p
              className="animate-intro-rise mt-1.5 text-balance text-xs text-ink-subtle sm:text-sm"
              style={{ animationDelay: '380ms' }}
            >
              Use your own API key or copy the prompt &amp; style reference.
            </p>
          </div>

          {/* Shared-height card stage: sits below side stickers (z-10 < z-30) so thrown cards glide underneath */}
          <div className="relative z-10 w-full">
            {/* Card A: Studio (Generate + Copy), sets exact height */}
            <main
              aria-hidden={Boolean(activeResult)}
              inert={Boolean(activeResult)}
              className={`w-full rounded-[24px] border-2 border-surface bg-surface/95 p-3.5 shadow-[0_12px_36px_rgba(31,26,22,0.08),0_2px_6px_rgba(31,26,22,0.04)] ring-1 ring-line-card backdrop-blur-xs sm:rounded-[28px] sm:p-5 ${
                resultView
                  ? resultView.open
                    ? 'animate-card-throw-out pointer-events-none'
                    : 'animate-card-throw-in'
                  : 'animate-intro-card'
              }`}
            >
              <div className="space-y-3.5 sm:space-y-4">
                {/* Mode switcher */}
                <div
                  role="tablist"
                  aria-label="Generation mode"
                  className="relative grid grid-cols-2 rounded-2xl bg-surface-track p-1"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-xl bg-surface shadow-[0_1px_3px_rgba(31,26,22,0.08)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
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
                    className={`relative z-10 inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-2 text-xs font-semibold transition-colors duration-200 sm:px-3 ${
                      mode === 'byok'
                        ? 'text-ink'
                        : 'text-ink-subtle hover:text-ink'
                    }`}
                  >
                    <Sparkles
                      className={`h-3.5 w-3.5 shrink-0 transition-colors duration-200 ${
                        mode === 'byok' ? 'text-accent' : 'text-ink-faint'
                      }`}
                    />
                    <span className="sm:hidden">Use API key</span>
                    <span className="hidden sm:inline">Generate with API key</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'copy'}
                    onClick={() => {
                      setMode('copy')
                      setGenerateError(null)
                    }}
                    className={`relative z-10 inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-2 text-xs font-semibold transition-colors duration-200 sm:px-3 ${
                      mode === 'copy'
                        ? 'text-ink'
                        : 'text-ink-subtle hover:text-ink'
                    }`}
                  >
                    <Copy
                      className={`h-3.5 w-3.5 shrink-0 transition-colors duration-200 ${
                        mode === 'copy' ? 'text-accent' : 'text-ink-faint'
                      }`}
                    />
                    <span className="sm:hidden">Copy prompt</span>
                    <span className="hidden sm:inline">Copy prompt + ref</span>
                  </button>
                </div>

                {/* Sliding mode panels: Generate sets height, Copy slides in from the right */}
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
                        onSelectFile={selectPhotoFile}
                        onClear={() => {
                          setPhoto(null)
                          closeResult()
                          setGenerateError(null)
                        }}
                        error={photoError}
                      />

                      <ByokPanel
                        provider={provider}
                        onProviderChange={handleProviderChange}
                        models={modelsByProvider[provider]}
                        isDiscoveringModels={isDiscovering}
                        model={model}
                        onModelChange={setModel}
                        apiKey={currentApiKey}
                        onApiKeyChange={handleApiKeyChange}
                        onClearKey={handleClearKey}
                        canGenerate={Boolean(photo && currentApiKey.trim() && model)}
                        isGenerating={isGenerating}
                        loadingStatus={LOADING_LINES[loadingIdx]}
                        onGenerate={handleGenerate}
                        onCancel={handleCancel}
                      />

                      {generateError && (
                        <div className="animate-fade-in rounded-xl border border-line-danger bg-surface-danger px-3.5 py-2.5 text-xs leading-relaxed text-ink-danger">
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
            </main>

            {/* Card B: Results, exact same height as Card A */}
            {resultView && (
              <section
                aria-label="Generated hampter result"
                aria-hidden={!resultView.open}
                inert={!resultView.open}
                className={`absolute inset-0 w-full rounded-[24px] border-2 border-surface bg-surface/95 p-3.5 shadow-[0_12px_36px_rgba(31,26,22,0.08),0_2px_6px_rgba(31,26,22,0.04)] ring-1 ring-line-card backdrop-blur-xs sm:rounded-[28px] sm:p-5 ${
                  resultView.open
                    ? 'animate-card-throw-in'
                    : 'animate-card-throw-out pointer-events-none'
                }`}
              >
                <ResultCard
                  item={resultView.item}
                  prevItem={resultView.prevItem}
                  slideDir={resultView.slideDir}
                  slideSeq={resultView.slideSeq}
                  onSlideEnd={(finishedSeq) => {
                    setResultView((curr) =>
                      curr && curr.slideSeq === finishedSeq
                        ? { ...curr, prevItem: null, slideDir: null }
                        : curr,
                    )
                  }}
                  canRegenerate={Boolean(
                    photo &&
                      currentApiKey.trim() &&
                      model &&
                      !resultView.item.isExample,
                  )}
                  isGenerating={isGenerating}
                  onRegenerate={handleGenerate}
                  onMakeAnother={handleMakeAnother}
                />
              </section>
            )}
          </div>

          {/* Floating stickers tray (recently generated or example preview) */}
          <div
            className="animate-intro-rise w-full"
            style={{ animationDelay: '760ms' }}
          >
            <RecentTray
              items={recentResults}
              activeId={activeResult?.id ?? null}
              onSelectRecent={handleSelectRecent}
              onDeleteRecent={handleDeleteRecent}
              onSelectExample={handleSelectExample}
            />
          </div>
        </div>

        {/* Right sticker column (elevated above flying cards) */}
        <aside
          aria-label="Hampter sticker examples"
          className="relative z-30 hidden shrink-0 flex-col items-center justify-center gap-6 lg:flex"
        >
          {stickers.right.map((sticker, idx) => (
            <StickerSlot
              key={sticker.id}
              sticker={sticker}
              delayMs={1290 + idx * 280}
            />
          ))}
        </aside>
      </div>

      {/* Footer */}
      <footer
        className="animate-intro-rise mx-auto mt-4 flex w-full max-w-6xl shrink-0 flex-col items-center justify-center gap-y-1 text-center text-[11px] text-ink-quiet sm:mt-6 sm:flex-row sm:gap-x-3"
        style={{ animationDelay: '880ms' }}
      >
        <span>Zero backend · Photos &amp; keys stay in your browser</span>
        <span aria-hidden="true" className="hidden sm:inline">
          ·
        </span>
        <div className="flex items-center justify-center gap-x-2.5 sm:gap-x-3">
          <a
            href="https://jeroen-bolhuis.nl"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-ink-muted transition hover:text-accent"
          >
            jeroen-bolhuis.nl
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="https://github.com/JeroenBolhuis/become-hampter"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-ink-muted transition hover:text-accent"
          >
            GitHub
          </a>
          <ThemeToggle />
        </div>
      </footer>
    </div>
  )
}

export default App
