import { useState } from 'react'
import { Check, Copy, Download, ExternalLink } from 'lucide-react'
import { COPY_PROMPT_WITH_REF, REFERENCE_IMAGE_URL } from '../data/prompt'
import {
  copyImageToClipboard,
  downloadBlob,
  urlToPngImage,
} from '../lib/imageUtils'

export function CopyPromptPanel() {
  const [copiedPrompt, setCopiedPrompt] = useState(false)
  const [copiedRef, setCopiedRef] = useState(false)
  const [downloadingRef, setDownloadingRef] = useState(false)
  const [note, setNote] = useState<string | null>(null)

  const handleCopyPrompt = async () => {
    await navigator.clipboard.writeText(COPY_PROMPT_WITH_REF)
    setCopiedPrompt(true)
    setTimeout(() => setCopiedPrompt(false), 2000)
  }

  const handleCopyRef = async () => {
    setNote(null)
    try {
      const ok = await copyImageToClipboard(REFERENCE_IMAGE_URL)
      if (!ok) {
        setNote('Clipboard image copy is not supported here — use Download instead.')
        return
      }
      setCopiedRef(true)
      setTimeout(() => setCopiedRef(false), 2000)
    } catch {
      setNote('Could not copy image to clipboard — use Download instead.')
    }
  }

  const handleDownloadRef = async () => {
    setDownloadingRef(true)
    setNote(null)
    try {
      const png = await urlToPngImage(REFERENCE_IMAGE_URL, 1400)
      downloadBlob(png.blob, 'hampter-style-reference.png')
    } catch {
      setNote('Could not prepare the reference sheet.')
    } finally {
      setDownloadingRef(false)
    }
  }

  return (
    <div className="flex h-full flex-col gap-3.5 overflow-hidden">
      {/* 1. Prompt box — fills available height and truncates overflow cleanly */}
      <div className="flex min-h-0 flex-1 flex-col rounded-2xl border border-[#E8E2D9] bg-[#FAF8F4]/75 p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C8177]">
            1. Prompt
          </p>
          <button
            type="button"
            onClick={handleCopyPrompt}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#1F1A16] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#352E28] active:scale-[0.98]"
          >
            {copiedPrompt ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#F6B47B]" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy prompt
              </>
            )}
          </button>
        </div>

        <div className="relative mt-2.5 min-h-0 flex-1 overflow-hidden">
          <p className="text-xs leading-relaxed whitespace-pre-line text-[#4A423B]">
            {COPY_PROMPT_WITH_REF}
          </p>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-[#FAF8F4] to-transparent" />
        </div>
      </div>

      {/* 2. Style Reference (3x3 grid) */}
      <div className="flex shrink-0 items-center gap-3.5 rounded-2xl border border-[#E8E2D9] bg-[#FAF8F4]/75 p-3.5">
        <img
          src={REFERENCE_IMAGE_URL}
          alt="3x3 hampter style reference grid"
          className="h-24 w-24 shrink-0 rounded-xl border border-[#E8E2D9] bg-white object-cover"
        />

        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C8177]">
            2. Style reference (3×3)
          </p>
          <p className="mt-0.5 text-xs text-[#6E655D]">
            Attach this grid + your photo in ChatGPT or Gemini, then paste the prompt.
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleDownloadRef}
              disabled={downloadingRef}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2D9CE] bg-white px-3 py-1.5 text-xs font-semibold text-[#1F1A16] transition hover:border-[#D97736] hover:text-[#D97736] disabled:opacity-60"
            >
              <Download className="h-3.5 w-3.5" />
              {downloadingRef ? 'Saving…' : 'Download ref'}
            </button>
            <button
              type="button"
              onClick={handleCopyRef}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2D9CE] bg-white px-3 py-1.5 text-xs font-semibold text-[#4A423B] transition hover:border-[#C8BEB2] hover:text-[#1F1A16]"
            >
              {copiedRef ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#D97736]" />
                  Copied ref
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy ref
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {note && (
        <p className="shrink-0 rounded-xl bg-[#FFF4EA] px-3 py-1.5 text-xs text-[#9A5323]">
          {note}
        </p>
      )}

      {/* 3. Quick links */}
      <div className="flex shrink-0 items-center justify-between pt-0.5 text-xs text-[#7D736A]">
        <span>Open in your AI chat:</span>
        <div className="flex items-center gap-3">
          <a
            href="https://chatgpt.com/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-medium text-[#4A423B] transition hover:text-[#D97736]"
          >
            ChatGPT
            <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href="https://gemini.google.com/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-medium text-[#4A423B] transition hover:text-[#D97736]"
          >
            Gemini
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  )
}
