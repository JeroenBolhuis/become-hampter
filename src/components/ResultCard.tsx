import { useEffect, useRef, useState } from 'react'
import { Check, Copy, Download, RefreshCw, Sticker } from 'lucide-react'
import {
  copyImageToClipboard,
  createWhatsAppSticker,
  downloadBlob,
  urlToPngImage,
} from '../lib/imageUtils'
import { PROVIDERS } from '../lib/providers'
import type { GeneratedItem, SlideDirection } from '../types'

interface ResultCardProps {
  item: GeneratedItem
  prevItem?: GeneratedItem | null
  slideDir?: SlideDirection | null
  slideSeq?: number
  onSlideEnd?: (seq: number) => void
  canRegenerate: boolean
  isGenerating: boolean
  onRegenerate: () => void
  onMakeAnother: () => void
}

function StickerFrame({
  item,
  showOriginal,
}: {
  item: GeneratedItem
  showOriginal: boolean
}) {
  return (
    <div className="aspect-square h-full max-h-full max-w-full overflow-hidden rounded-[24px] border-[5px] border-white bg-white shadow-[0_10px_28px_rgba(31,26,22,0.1)] ring-1 ring-[#E8E2D9]">
      <div
        className="flex h-full w-full gap-2 transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
        style={{
          transform:
            item.originalDataUrl && !showOriginal
              ? 'translate3d(calc(-100% - 8px), 0, 0)'
              : 'translate3d(0, 0, 0)',
        }}
      >
        {item.originalDataUrl && (
          <div className="h-full w-full shrink-0 overflow-hidden">
            <img
              src={item.originalDataUrl}
              alt="Original uploaded photo"
              draggable={false}
              className="h-full w-full object-cover"
            />
          </div>
        )}
        <div className="h-full w-full shrink-0 overflow-hidden">
          <img
            src={item.imageDataUrl}
            alt="Generated hampter"
            draggable={false}
            className="h-full w-full object-contain"
          />
        </div>
      </div>
    </div>
  )
}

export function ResultCard({
  item,
  prevItem = null,
  slideDir = null,
  slideSeq = 0,
  onSlideEnd,
  canRegenerate,
  isGenerating,
  onRegenerate,
  onMakeAnother,
}: ResultCardProps) {
  const [originalForId, setOriginalForId] = useState<string | null>(null)
  const [copiedForId, setCopiedForId] = useState<string | null>(null)
  const [stickerMeta, setStickerMeta] = useState<{
    id: string
    kb: number
  } | null>(null)
  const [busy, setBusy] = useState<'png' | 'sticker' | null>(null)
  const [noteState, setNoteState] = useState<{
    id: string
    text: string
  } | null>(null)
  const copyTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  const showOriginal = originalForId === item.id
  const copied = copiedForId === item.id
  const stickerKb = stickerMeta?.id === item.id ? stickerMeta.kb : null
  const note = noteState?.id === item.id ? noteState.text : null

  const metaLabel = item.isExample
    ? `Example · ${item.model}`
    : `${PROVIDERS[item.provider].shortName} · ${item.model}`

  const handleDownloadPng = async () => {
    setBusy('png')
    setNoteState(null)
    try {
      const png = await urlToPngImage(item.imageDataUrl, 2048)
      downloadBlob(png.blob, 'become-hampter.png')
    } catch {
      setNoteState({
        id: item.id,
        text: 'Could not download PNG. Try right-clicking the image to save.',
      })
    } finally {
      setBusy(null)
    }
  }

  const handleDownloadSticker = async () => {
    setBusy('sticker')
    setNoteState(null)
    try {
      const sticker = await createWhatsAppSticker(item.imageDataUrl)
      setStickerMeta({ id: item.id, kb: sticker.sizeKb })
      downloadBlob(sticker.blob, 'hampter-sticker.webp')
    } catch {
      setNoteState({
        id: item.id,
        text: 'Could not encode WhatsApp WebP sticker.',
      })
    } finally {
      setBusy(null)
    }
  }

  const handleCopy = async () => {
    setNoteState(null)
    try {
      const ok = await copyImageToClipboard(item.imageDataUrl)
      if (!ok) {
        setNoteState({
          id: item.id,
          text: 'Clipboard image copy is not supported in this browser.',
        })
        return
      }
      setCopiedForId(item.id)
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedForId((curr) => (curr === item.id ? null : curr))
        copyTimerRef.current = null
      }, 2000)
    } catch {
      setNoteState({
        id: item.id,
        text: 'Could not copy image to clipboard.',
      })
    }
  }

  return (
    <div className="flex h-full flex-col justify-between gap-3">
      {/* Top meta row + sliding Original / Hampter toggle */}
      <div className="flex shrink-0 items-center justify-between gap-2 px-0.5">
        <span
          key={metaLabel}
          className="animate-fade-in min-w-0 truncate text-xs font-medium text-[#857A70]"
        >
          {metaLabel}
        </span>

        {item.originalDataUrl && (
          <div
            role="tablist"
            aria-label="Compare original photo and generated hampter"
            className="relative grid shrink-0 grid-cols-2 rounded-full bg-[#F4F0E9] p-0.5"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] rounded-full bg-white shadow-[0_1px_2px_rgba(31,26,22,0.08)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                transform: showOriginal ? 'translateX(0%)' : 'translateX(100%)',
              }}
            />
            <button
              type="button"
              role="tab"
              aria-selected={showOriginal}
              onClick={() => setOriginalForId(item.id)}
              className={`relative z-10 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors duration-200 ${
                showOriginal
                  ? 'text-[#1F1A16]'
                  : 'text-[#7D736A] hover:text-[#1F1A16]'
              }`}
            >
              Original
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!showOriginal}
              onClick={() => setOriginalForId(null)}
              className={`relative z-10 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors duration-200 ${
                !showOriginal
                  ? 'text-[#1F1A16]'
                  : 'text-[#7D736A] hover:text-[#1F1A16]'
              }`}
            >
              Hampter
            </button>
          </div>
        )}
      </div>

      {/* Sticker showcase: slides horizontally when switching recent items */}
      <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-2xl border border-[#EFE9E0] bg-[#FAF8F4] p-3.5">
        {prevItem && slideDir && (
          <div
            key={`out-${slideSeq}-${prevItem.id}`}
            aria-hidden="true"
            onAnimationEnd={() => onSlideEnd?.(slideSeq)}
            className={`pointer-events-none absolute inset-0 flex items-center justify-center p-3.5 ${
              slideDir === 'forward'
                ? 'animate-slide-out-left'
                : 'animate-slide-out-right'
            }`}
          >
            <StickerFrame item={prevItem} showOriginal={false} />
          </div>
        )}

        <div
          key={`in-${slideSeq}-${item.id}`}
          className={`flex h-full w-full items-center justify-center ${
            slideDir === 'forward'
              ? 'animate-slide-in-right'
              : slideDir === 'backward'
                ? 'animate-slide-in-left'
                : ''
          }`}
        >
          <StickerFrame item={item} showOriginal={showOriginal} />
        </div>

        {note && (
          <p className="animate-fade-in absolute inset-x-3 bottom-2.5 rounded-xl bg-[#FFF4EA]/95 px-3 py-1.5 text-center text-xs text-[#9A5323] shadow-xs ring-1 ring-[#F2D9C2]">
            {note}
          </p>
        )}
      </div>

      {/* Primary WhatsApp sticker + secondary PNG / copy actions */}
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={handleDownloadSticker}
          disabled={busy !== null}
          className="inline-flex h-11 min-w-0 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl bg-[#D97736] px-3 text-xs font-semibold text-white shadow-[0_2px_10px_rgba(217,119,54,0.26)] transition hover:bg-[#C46525] active:scale-[0.99] disabled:opacity-60 sm:gap-2 sm:px-4 sm:text-sm"
        >
          <Sticker className="h-4 w-4 shrink-0" />
          <span className="truncate">
            {busy === 'sticker'
              ? 'Packing…'
              : stickerKb
                ? `WhatsApp Sticker (${stickerKb} KB)`
                : 'WhatsApp Sticker'}
          </span>
        </button>

        <button
          type="button"
          onClick={handleDownloadPng}
          disabled={busy !== null}
          title="Download full PNG"
          className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl border border-[#E5DED4] bg-white px-3 text-xs font-semibold text-[#3B332C] transition hover:border-[#C8BEB2] hover:bg-[#FAF8F4] disabled:opacity-60 sm:px-3.5"
        >
          <Download className="h-4 w-4 shrink-0" />
          <span>PNG</span>
        </button>

        <button
          type="button"
          onClick={handleCopy}
          title="Copy image"
          aria-label="Copy image to clipboard"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#E5DED4] bg-white text-[#4A423B] transition hover:border-[#C8BEB2] hover:bg-[#FAF8F4] hover:text-[#1F1A16]"
        >
          {copied ? (
            <Check className="h-4 w-4 text-[#D97736]" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Footer actions */}
      <div className="flex shrink-0 items-center justify-between gap-2 px-1 text-xs">
        {canRegenerate ? (
          <button
            type="button"
            onClick={onRegenerate}
            disabled={isGenerating}
            className="inline-flex items-center gap-1.5 whitespace-nowrap font-medium text-[#7D736A] transition hover:text-[#D97736] disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 shrink-0 ${isGenerating ? 'animate-spin' : ''}`} />
            {isGenerating ? 'Regenerating…' : 'Regenerate'}
          </button>
        ) : (
          <span className="truncate text-[11px] text-[#9B9085]">
            {item.isExample ? 'Example preview' : 'Saved locally in browser'}
          </span>
        )}

        <button
          type="button"
          onClick={onMakeAnother}
          className="shrink-0 whitespace-nowrap font-semibold text-[#1F1A16] transition hover:text-[#D97736]"
        >
          Make another →
        </button>
      </div>
    </div>
  )
}
