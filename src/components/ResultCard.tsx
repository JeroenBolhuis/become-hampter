import { useState } from 'react'
import { Check, Copy, Download, RefreshCw, RotateCcw, Sticker } from 'lucide-react'
import {
  copyImageToClipboard,
  createWhatsAppSticker,
  dataUrlToBlob,
  downloadBlob,
} from '../lib/imageUtils'
import { PROVIDERS, type ProviderId } from '../lib/providers'

interface ResultCardProps {
  originalUrl: string
  resultUrl: string
  provider: ProviderId
  model: string
  isGenerating: boolean
  onRegenerate: () => void
  onReset: () => void
}

export function ResultCard({
  originalUrl,
  resultUrl,
  provider,
  model,
  isGenerating,
  onRegenerate,
  onReset,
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
      const blob = await dataUrlToBlob(resultUrl)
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
      const sticker = await createWhatsAppSticker(resultUrl)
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
      const ok = await copyImageToClipboard(resultUrl)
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
      <div className="flex items-center justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF3E6] px-2.5 py-0.5 text-xs font-semibold text-[#B5591C]">
            Fresh hampter
          </span>
          <span className="ml-2 text-xs text-[#857A70]">
            {PROVIDERS[provider].shortName} · {model}
          </span>
        </div>

        <button
          type="button"
          onPointerDown={() => setShowOriginal(true)}
          onPointerUp={() => setShowOriginal(false)}
          onPointerLeave={() => setShowOriginal(false)}
          onClick={() => setShowOriginal((v) => !v)}
          className="rounded-lg border border-[#E5DED4] bg-white px-2.5 py-1 text-xs font-medium text-[#5C534B] transition hover:border-[#D4CBBF] hover:text-[#1F1A16]"
        >
          {showOriginal ? 'Showing original' : 'Compare original'}
        </button>
      </div>

      <div className="relative mx-auto aspect-square w-full max-w-md overflow-hidden rounded-2xl border border-[#E8E2D9] bg-[#FAF8F4] shadow-[0_6px_24px_rgba(31,26,22,0.06)]">
        <img
          src={showOriginal ? originalUrl : resultUrl}
          alt={showOriginal ? 'Original uploaded photo' : 'Generated hampter'}
          className="h-full w-full object-contain"
        />
        <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-[#1F1A16]/70 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
          {showOriginal ? 'Original' : 'Hampter'}
        </span>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={handleDownloadPng}
          disabled={busy !== null}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1F1A16] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#352E28] active:scale-[0.99] disabled:opacity-60"
        >
          <Download className="h-3.5 w-3.5" />
          {busy === 'png' ? 'Saving…' : 'Download PNG'}
        </button>

        <button
          type="button"
          onClick={handleDownloadSticker}
          disabled={busy !== null}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D97736] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#C46525] active:scale-[0.99] disabled:opacity-60"
        >
          <Sticker className="h-3.5 w-3.5" />
          {busy === 'sticker'
            ? 'Packing sticker…'
            : stickerKb
              ? `WhatsApp Sticker (${stickerKb} KB WebP)`
              : 'WhatsApp Sticker (512×512)'}
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5DED4] bg-white px-3 py-1.5 text-xs font-medium text-[#4A423B] transition hover:border-[#D4CBBF] hover:text-[#1F1A16]"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#D97736]" />
              Copied image
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Copy image
            </>
          )}
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRegenerate}
            disabled={isGenerating}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5DED4] bg-white px-3 py-1.5 text-xs font-medium text-[#4A423B] transition hover:border-[#D97736] hover:text-[#D97736] disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
            Regenerate
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-[#7D736A] transition hover:bg-[#EFEAE2] hover:text-[#1F1A16]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            New photo
          </button>
        </div>
      </div>

      {note && (
        <p className="rounded-xl bg-[#FFF4EA] px-3 py-2 text-xs text-[#9A5323]">
          {note}
        </p>
      )}
    </div>
  )
}
