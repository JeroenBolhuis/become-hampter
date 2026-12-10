import { useState } from 'react'
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  RefreshCw,
  RotateCcw,
  Sticker,
} from 'lucide-react'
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
  onBack: () => void
  onRegenerate: () => void
  onReset: () => void
}

export function ResultCard({
  item,
  canRegenerate,
  isGenerating,
  onBack,
  onRegenerate,
  onReset,
}: ResultCardProps) {
  const [view, setView] = useState<'hampter' | 'original'>('hampter')
  const [copied, setCopied] = useState(false)
  const [stickerKb, setStickerKb] = useState<number | null>(null)
  const [busy, setBusy] = useState<'png' | 'sticker' | null>(null)
  const [note, setNote] = useState<string | null>(null)

  const showingOriginal = view === 'original' && Boolean(item.originalDataUrl)
  const displaySrc = showingOriginal
    ? (item.originalDataUrl ?? item.imageDataUrl)
    : item.imageDataUrl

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
    <div className="flex h-full flex-col justify-between gap-3.5">
      {/* Top bar: Back + provider badge + Hampter/Original segmented switch */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1 rounded-xl border border-[#E5DED4] bg-white px-2.5 py-1 text-xs font-semibold text-[#4A423B] transition hover:border-[#D4CBBF] hover:text-[#1F1A16]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </button>
          <span className="truncate text-[11px] font-medium text-[#857A70]">
            {PROVIDERS[item.provider].shortName} · {item.model}
          </span>
        </div>

        {item.originalDataUrl && (
          <div className="inline-flex shrink-0 rounded-xl bg-[#F4F0E9] p-0.5 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setView('hampter')}
              className={`rounded-lg px-2.5 py-1 transition ${
                !showingOriginal
                  ? 'bg-white text-[#1F1A16] shadow-2xs'
                  : 'text-[#7D736A] hover:text-[#1F1A16]'
              }`}
            >
              Hampter
            </button>
            <button
              type="button"
              onClick={() => setView('original')}
              className={`rounded-lg px-2.5 py-1 transition ${
                showingOriginal
                  ? 'bg-white text-[#1F1A16] shadow-2xs'
                  : 'text-[#7D736A] hover:text-[#1F1A16]'
              }`}
            >
              Original
            </button>
          </div>
        )}
      </div>

      {/* Sticker Stage */}
      <div className="relative flex flex-1 items-center justify-center rounded-2xl border border-[#ECE6DE] bg-[#FAF8F4] p-4">
        <div className="aspect-square w-full max-w-[228px] overflow-hidden rounded-[24px] border-[5px] border-white bg-white shadow-[0_10px_28px_rgba(31,26,22,0.1)] ring-1 ring-[#E8E2D9] sm:max-w-[244px]">
          <img
            src={displaySrc}
            alt={showingOriginal ? 'Original uploaded photo' : 'Generated hampter'}
            className="h-full w-full object-contain"
          />
        </div>

        <button
          type="button"
          onClick={handleCopy}
          title="Copy image to clipboard"
          className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-xl border border-[#E5DED4] bg-white/95 px-2.5 py-1.5 text-[11px] font-semibold text-[#4A423B] shadow-2xs backdrop-blur-xs transition hover:border-[#D97736] hover:text-[#D97736]"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-[#D97736]" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              Copy
            </>
          )}
        </button>
      </div>

      {/* Primary Exports */}
      <div className="space-y-2">
        <div className="grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={handleDownloadSticker}
            disabled={busy !== null}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D97736] px-4 py-2.5 text-xs font-semibold text-white shadow-[0_2px_8px_rgba(217,119,54,0.24)] transition hover:bg-[#C46525] active:scale-[0.99] disabled:opacity-60"
          >
            <Sticker className="h-3.5 w-3.5" />
            {busy === 'sticker'
              ? 'Packing…'
              : stickerKb
                ? `Sticker (${stickerKb} KB WebP)`
                : 'WhatsApp Sticker'}
          </button>

          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={busy !== null}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1F1A16] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#352E28] active:scale-[0.99] disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5" />
            {busy === 'png' ? 'Saving…' : 'Download PNG'}
          </button>
        </div>

        {/* Secondary Actions */}
        <div className="flex items-center justify-between pt-0.5">
          {canRegenerate ? (
            <button
              type="button"
              onClick={onRegenerate}
              disabled={isGenerating}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5DED4] bg-white px-3 py-1.5 text-xs font-medium text-[#4A423B] transition hover:border-[#D97736] hover:text-[#D97736] disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
              {isGenerating ? 'Generating…' : 'Regenerate'}
            </button>
          ) : (
            <span className="text-[11px] text-[#9B9085]">Saved in this session only</span>
          )}

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[#7D736A] transition hover:bg-[#EFEAE2] hover:text-[#1F1A16]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            New photo
          </button>
        </div>
      </div>

      {note && (
        <p className="rounded-xl bg-[#FFF4EA] px-3 py-1.5 text-xs text-[#9A5323]">
          {note}
        </p>
      )}
    </div>
  )
}
