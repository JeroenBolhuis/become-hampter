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

  const displaySrc =
    showOriginal && item.originalDataUrl ? item.originalDataUrl : item.imageDataUrl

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
    <div className="space-y-4">
      {/* Quiet top meta row */}
      <div className="flex items-center justify-between gap-2 px-0.5">
        <span className="truncate text-xs font-medium text-[#857A70]">
          {PROVIDERS[item.provider].shortName} · {item.model}
        </span>

        {item.originalDataUrl && (
          <button
            type="button"
            onClick={() => setShowOriginal((v) => !v)}
            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
              showOriginal
                ? 'bg-[#1F1A16] text-white'
                : 'bg-[#F4F0E9] text-[#5C534B] hover:text-[#1F1A16]'
            }`}
          >
            {showOriginal ? 'Viewing original' : 'Compare original'}
          </button>
        )}
      </div>

      {/* Clean sticker showcase */}
      <div className="flex items-center justify-center rounded-2xl border border-[#EFE9E0] bg-[#FAF8F4] p-5">
        <div className="aspect-square w-full max-w-[280px] overflow-hidden rounded-[28px] border-[6px] border-white bg-white shadow-[0_12px_32px_rgba(31,26,22,0.1)] ring-1 ring-[#E8E2D9]">
          <img
            src={displaySrc}
            alt={showOriginal ? 'Original uploaded photo' : 'Generated hampter'}
            className="h-full w-full object-contain"
          />
        </div>
      </div>

      {/* Clear 1-primary + 2-quiet-secondary export bar */}
      <div className="flex items-center gap-2">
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
      <div className="flex items-center justify-between px-1 text-xs">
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

      {note && (
        <p className="rounded-xl bg-[#FFF4EA] px-3 py-1.5 text-xs text-[#9A5323]">
          {note}
        </p>
      )}
    </div>
  )
}
