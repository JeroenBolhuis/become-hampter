import { useState } from 'react'
import { Check, Copy, Download, RefreshCw, Sticker } from 'lucide-react'
import {
  copyImageToClipboard,
  createWhatsAppSticker,
  dataUrlToBlob,
  downloadBlob,
} from '../lib/imageUtils'
import { PROVIDERS, type ProviderId } from '../lib/providers'

export interface GeneratedItem {
  id: string
  imageDataUrl: string
  originalDataUrl: string | null
  provider: ProviderId
  model: string
  createdAt: number
}

interface ResultCardProps {
  item: GeneratedItem
  canRegenerate: boolean
  isGenerating: boolean
  onRegenerate: () => void
  onMakeAnother: () => void
}

export function ResultCard({
  item,
  canRegenerate,
  isGenerating,
  onRegenerate,
  onMakeAnother,
}: ResultCardProps) {
  const [showOriginal, setShowOriginal] = useState(false)
  const [copied, setCopied] = useState(false)
  const [stickerKb, setStickerKb] = useState<number | null>(null)
  const [busy, setBusy] = useState<'png' | 'sticker' | null>(null)
  const [note, setNote] = useState<string | null>(null)

  const handleDownloadPng = async () => {
    setBusy('png')
    setNote(null)
    try {
      const blob = await dataUrlToBlob(item.imageDataUrl)
      downloadBlob(blob, 'turn-me-hampter.png')
    } catch {
      setNote('Could not download PNG — try right-clicking the image to save.')
    } finally {
      setBusy(null)
    }
  }

  const handleDownloadSticker = async () => {
    setBusy('sticker')
    setNote(null)
    try {
      const sticker = await createWhatsAppSticker(item.imageDataUrl)
      setStickerKb(sticker.sizeKb)
      downloadBlob(sticker.blob, 'hampter-sticker.webp')
      URL.revokeObjectURL(sticker.url)
    } catch {
      setNote('Could not encode WhatsApp WebP sticker.')
    } finally {
      setBusy(null)
    }
  }

  const handleCopy = async () => {
    setNote(null)
    try {
      const ok = await copyImageToClipboard(item.imageDataUrl)
      if (!ok) {
        setNote('Clipboard image copy is not supported in this browser.')
        return
      }
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setNote('Could not copy image to clipboard.')
    }
  }

  return (
    <div className="flex h-full flex-col justify-between gap-3">
      {/* Quiet top meta row + sliding Hampter / Original toggle */}
      <div className="flex shrink-0 items-center justify-between gap-2 px-0.5">
        <span className="truncate text-xs font-medium text-[#857A70]">
          {PROVIDERS[item.provider].shortName} · {item.model}
        </span>

        {item.originalDataUrl && (
          <div
            role="tablist"
            aria-label="Compare generated hampter and original photo"
            className="relative grid shrink-0 grid-cols-2 rounded-full bg-[#F4F0E9] p-0.5"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] rounded-full bg-white shadow-[0_1px_2px_rgba(31,26,22,0.08)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                transform: showOriginal ? 'translateX(100%)' : 'translateX(0%)',
              }}
            />
            <button
              type="button"
              role="tab"
              aria-selected={!showOriginal}
              onClick={() => setShowOriginal(false)}
              className={`relative z-10 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors duration-200 ${
                !showOriginal
                  ? 'text-[#1F1A16]'
                  : 'text-[#7D736A] hover:text-[#1F1A16]'
              }`}
            >
              Hampter
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={showOriginal}
              onClick={() => setShowOriginal(true)}
              className={`relative z-10 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors duration-200 ${
                showOriginal
                  ? 'text-[#1F1A16]'
                  : 'text-[#7D736A] hover:text-[#1F1A16]'
              }`}
            >
              Original
            </button>
          </div>
        )}
      </div>

      {/* Clean sticker showcase with horizontal slide transition — fills exact remaining card height */}
      <div className="relative flex min-h-0 flex-1 items-center justify-center rounded-2xl border border-[#EFE9E0] bg-[#FAF8F4] p-3.5">
        <div className="aspect-square h-full max-h-full max-w-full overflow-hidden rounded-[24px] border-[5px] border-white bg-white shadow-[0_10px_28px_rgba(31,26,22,0.1)] ring-1 ring-[#E8E2D9]">
          <div
            className="flex h-full w-full transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
            style={{
              transform:
                showOriginal && item.originalDataUrl
                  ? 'translateX(-100%)'
                  : 'translateX(0%)',
            }}
          >
            <div className="h-full w-full shrink-0">
              <img
                src={item.imageDataUrl}
                alt="Generated hampter"
                draggable={false}
                className="h-full w-full object-contain"
              />
            </div>
            {item.originalDataUrl && (
              <div className="h-full w-full shrink-0">
                <img
                  src={item.originalDataUrl}
                  alt="Original uploaded photo"
                  draggable={false}
                  className="h-full w-full object-cover"
                />
              </div>
            )}
          </div>
        </div>

        {note && (
          <p className="animate-fade-in absolute inset-x-3 bottom-2.5 rounded-xl bg-[#FFF4EA]/95 px-3 py-1.5 text-center text-xs text-[#9A5323] shadow-xs ring-1 ring-[#F2D9C2]">
            {note}
          </p>
        )}
      </div>

      {/* Clear 1-primary + 2-quiet-secondary export bar */}
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={handleDownloadSticker}
          disabled={busy !== null}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#D97736] px-4 py-3 text-xs font-semibold text-white shadow-[0_2px_10px_rgba(217,119,54,0.26)] transition hover:bg-[#C46525] active:scale-[0.99] disabled:opacity-60 sm:text-sm"
        >
          <Sticker className="h-4 w-4" />
          {busy === 'sticker'
            ? 'Packing…'
            : stickerKb
              ? `WhatsApp Sticker (${stickerKb} KB)`
              : 'WhatsApp Sticker'}
        </button>

        <button
          type="button"
          onClick={handleDownloadPng}
          disabled={busy !== null}
          title="Download full PNG"
          className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-[#E5DED4] bg-white px-3.5 py-3 text-xs font-semibold text-[#3B332C] transition hover:border-[#C8BEB2] hover:bg-[#FAF8F4] disabled:opacity-60"
        >
          <Download className="h-4 w-4" />
          <span>PNG</span>
        </button>

        <button
          type="button"
          onClick={handleCopy}
          title="Copy image"
          aria-label="Copy image to clipboard"
          className="inline-flex items-center justify-center rounded-2xl border border-[#E5DED4] bg-white p-3 text-[#4A423B] transition hover:border-[#C8BEB2] hover:bg-[#FAF8F4] hover:text-[#1F1A16]"
        >
          {copied ? (
            <Check className="h-4 w-4 text-[#D97736]" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Subtle text-only footer actions */}
      <div className="flex shrink-0 items-center justify-between px-1 text-xs">
        {canRegenerate ? (
          <button
            type="button"
            onClick={onRegenerate}
            disabled={isGenerating}
            className="inline-flex items-center gap-1.5 font-medium text-[#7D736A] transition hover:text-[#D97736] disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
            {isGenerating ? 'Regenerating…' : 'Regenerate'}
          </button>
        ) : (
          <span className="text-[11px] text-[#9B9085]">Saved locally in browser</span>
        )}

        <button
          type="button"
          onClick={onMakeAnother}
          className="font-semibold text-[#1F1A16] transition hover:text-[#D97736]"
        >
          Make another →
        </button>
      </div>
    </div>
  )
}
