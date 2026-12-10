import { useState } from 'react'
import { Check, Copy, Download, ExternalLink, Layers } from 'lucide-react'
import { COPY_PROMPT_WITH_REF, REFERENCE_IMAGE_URL } from '../data/prompt'
import {
  copyImageToClipboard,
  createCombinedReferenceSheet,
  downloadBlob,
  urlToPngImage,
} from '../lib/imageUtils'
import type { SelectedPhoto } from './PhotoDropzone'

interface CopyPromptPanelProps {
  photo: SelectedPhoto | null
}

export function CopyPromptPanel({ photo }: CopyPromptPanelProps) {
  const [copiedPrompt, setCopiedPrompt] = useState(false)
  const [copiedRef, setCopiedRef] = useState(false)
  const [busyAction, setBusyAction] = useState<'ref' | 'combined' | null>(null)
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
        setNote('Clipboard image copy is not supported in this browser — use Download instead.')
        return
      }
      setCopiedRef(true)
      setTimeout(() => setCopiedRef(false), 2000)
    } catch {
      setNote('Could not copy image to clipboard — use Download instead.')
    }
  }

  const handleDownloadRef = async () => {
    setBusyAction('ref')
    setNote(null)
    try {
      const png = await urlToPngImage(REFERENCE_IMAGE_URL, 1024)
      downloadBlob(png.blob, 'hampter-style-reference.png')
    } catch {
      setNote('Could not prepare the reference sheet.')
    } finally {
      setBusyAction(null)
    }
  }

  const handleDownloadCombined = async () => {
    if (!photo) return
    setBusyAction('combined')
    setNote(null)
    try {
      const blob = await createCombinedReferenceSheet(
        REFERENCE_IMAGE_URL,
        photo.previewUrl,
      )
      downloadBlob(blob, 'turn-me-hampter-sheet.png')
    } catch {
      setNote('Could not combine images.')
    } finally {
      setBusyAction(null)
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[#E8E2D9] bg-[#FAF8F4]/70 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#8C8177]">
              1. Prompt
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#4A423B] whitespace-pre-line">
              {COPY_PROMPT_WITH_REF}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyPrompt}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#1F1A16] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#352E28] active:scale-[0.98]"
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
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-[#E8E2D9] bg-[#FAF8F4]/70 p-4 sm:flex-row sm:items-center">
        <img
          src={REFERENCE_IMAGE_URL}
          alt="Hampter style reference sheet"
          className="h-24 w-24 shrink-0 rounded-xl border border-[#E8E2D9] bg-white object-cover"
        />
        <div className="flex-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#8C8177]">
            2. Style reference
          </p>
          <p className="mt-1 text-xs text-[#6E655D]">
            Attach this alongside your photo in ChatGPT, Gemini, or any AI chat.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleDownloadRef}
              disabled={busyAction !== null}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2D9CE] bg-white px-3 py-1.5 text-xs font-semibold text-[#1F1A16] transition hover:border-[#D97736] hover:text-[#D97736] disabled:opacity-60"
            >
              <Download className="h-3.5 w-3.5" />
              {busyAction === 'ref' ? 'Preparing…' : 'Download ref PNG'}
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
            {photo && (
              <button
                type="button"
                onClick={handleDownloadCombined}
                disabled={busyAction !== null}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#D97736] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#C46525] disabled:opacity-60"
              >
                <Layers className="h-3.5 w-3.5" />
                {busyAction === 'combined'
                  ? 'Combining…'
                  : 'Download ref + your photo'}
              </button>
            )}
          </div>
        </div>
      </div>

      {note && (
        <p className="rounded-xl bg-[#FFF4EA] px-3 py-2 text-xs text-[#9A5323]">
          {note}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[#7D736A]">
        <span>Paste directly into your favorite AI chat:</span>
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
