import { useState } from 'react'
import { Check, Copy, Download, ExternalLink, Loader2 } from 'lucide-react'
import { COPY_PROMPT_WITH_REF, REFERENCE_IMAGE_URL } from '../data/prompt'
import { useTransientFlag } from '../hooks/useTransientFlag'
import {
  copyImageToClipboard,
  downloadBlob,
  urlToPngImage,
} from '../lib/imageUtils'

function StepBadge({ step, done }: { step: number; done?: boolean }) {
  return (
    <span
      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold transition-all duration-200 ${
        done
          ? 'bg-[#D97736] text-white'
          : 'border border-[#E2D9CE] bg-[#FAF8F4] text-[#6E655D]'
      }`}
    >
      {done ? <Check className="h-3.5 w-3.5 stroke-[2.5]" /> : step}
    </span>
  )
}

export function CopyPromptPanel() {
  const [copiedPrompt, markPromptCopied] = useTransientFlag(2000)
  const [copiedRef, markRefCopied] = useTransientFlag(2000)
  const [doneStep1, setDoneStep1] = useState(false)
  const [doneStep2, setDoneStep2] = useState(false)
  const [downloadingRef, setDownloadingRef] = useState(false)
  const [note, setNote] = useState<string | null>(null)

  const handleCopyPrompt = async () => {
    setNote(null)
    try {
      await navigator.clipboard.writeText(COPY_PROMPT_WITH_REF)
      markPromptCopied()
      setDoneStep1(true)
    } catch {
      setNote('Could not copy prompt to clipboard. Select and copy it manually.')
    }
  }

  const handleCopyRef = async () => {
    setNote(null)
    try {
      const ok = await copyImageToClipboard(REFERENCE_IMAGE_URL)
      if (!ok) {
        setNote('Clipboard image copy is not supported here. Use Download instead.')
        return
      }
      markRefCopied()
      setDoneStep2(true)
    } catch {
      setNote('Could not copy image to clipboard. Use Download instead.')
    }
  }

  const handleDownloadRef = async () => {
    setDownloadingRef(true)
    setNote(null)
    try {
      const png = await urlToPngImage(REFERENCE_IMAGE_URL, 1400)
      downloadBlob(png.blob, 'hampter-style-reference.png')
      setDoneStep2(true)
    } catch {
      setNote('Could not prepare the reference sheet.')
    } finally {
      setDownloadingRef(false)
    }
  }

  return (
    <div className="relative flex h-full flex-col gap-3 py-0.5">
      {/* Subtle vertical step connector */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-4 bottom-4 left-[11.5px] w-px bg-[#EAE4DC]"
      />

      {/* Step 1: Copy prompt */}
      <div className="relative flex min-h-0 flex-1 items-start gap-3">
        <StepBadge step={1} done={doneStep1} />
        <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col">
          <span className="shrink-0 text-xs font-semibold text-[#1F1A16]">
            Copy prompt
          </span>

          <div className="relative mt-1 flex min-h-0 flex-1 items-start gap-2 overflow-hidden rounded-xl border border-[#EFE9E0] bg-[#FAF8F4]/80 py-2 pr-2 pl-3">
            <div className="relative h-full min-h-0 min-w-0 flex-1 overflow-y-auto pr-1">
              <p className="text-[11px] leading-relaxed whitespace-pre-line text-[#5C534B]">
                {COPY_PROMPT_WITH_REF}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyPrompt}
              aria-label="Copy prompt"
              title={copiedPrompt ? 'Copied' : 'Copy prompt'}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E5DED4] bg-white text-[#5C534B] transition duration-150 hover:border-[#C8BEB2] hover:bg-[#FAF8F4] hover:text-[#1F1A16] active:scale-95"
            >
              {copiedPrompt ? (
                <Check className="h-3.5 w-3.5 text-[#D97736]" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Step 2: Style reference */}
      <div className="relative flex min-h-0 flex-1 items-start gap-3">
        <StepBadge step={2} done={doneStep2} />
        <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col">
          <span className="shrink-0 text-xs font-semibold text-[#1F1A16]">
            Grab style reference
          </span>

          <div className="mt-1 flex min-h-0 flex-1 items-center justify-between gap-3 rounded-xl border border-[#EFE9E0] bg-[#FAF8F4]/80 p-2">
            <img
              src={REFERENCE_IMAGE_URL}
              alt="3x3 hampter style reference grid"
              className="aspect-square h-full max-h-full shrink-0 rounded-lg border border-[#E8E2D9] bg-white object-cover"
            />
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={handleDownloadRef}
                disabled={downloadingRef}
                aria-label="Download style reference"
                title="Download reference"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5DED4] bg-white text-[#5C534B] transition duration-150 hover:border-[#C8BEB2] hover:bg-[#FAF8F4] hover:text-[#1F1A16] active:scale-95 disabled:opacity-60"
              >
                {downloadingRef ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Download className="h-3.5 w-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={handleCopyRef}
                aria-label="Copy style reference"
                title={copiedRef ? 'Copied' : 'Copy reference'}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5DED4] bg-white text-[#5C534B] transition duration-150 hover:border-[#C8BEB2] hover:bg-[#FAF8F4] hover:text-[#1F1A16] active:scale-95"
              >
                {copiedRef ? (
                  <Check className="h-3.5 w-3.5 text-[#D97736]" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>

          {note && (
            <p className="animate-fade-in mt-1 shrink-0 text-[11px] text-[#9A5323]">
              {note}
            </p>
          )}
        </div>
      </div>

      {/* Step 3: Open AI chat */}
      <div className="relative flex shrink-0 items-center gap-3">
        <StepBadge step={3} />
        <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
          <span className="shrink-0 whitespace-nowrap text-xs font-semibold text-[#1F1A16]">
            Open AI chat
          </span>

          <div className="flex shrink-0 items-center gap-1.5">
            <a
              href="https://chatgpt.com/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-7 items-center gap-1 whitespace-nowrap rounded-xl border border-[#E5DED4] bg-white px-2 text-xs font-semibold text-[#1F1A16] transition duration-150 hover:border-[#C8BEB2] hover:bg-[#FAF8F4] active:scale-[0.98] sm:px-2.5"
            >
              ChatGPT
              <ExternalLink className="h-3 w-3 shrink-0 text-[#8C8177]" />
            </a>
            <a
              href="https://gemini.google.com/app"
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-7 items-center gap-1 whitespace-nowrap rounded-xl border border-[#E5DED4] bg-white px-2 text-xs font-semibold text-[#1F1A16] transition duration-150 hover:border-[#C8BEB2] hover:bg-[#FAF8F4] active:scale-[0.98] sm:px-2.5"
            >
              Gemini
              <ExternalLink className="h-3 w-3 shrink-0 text-[#8C8177]" />
            </a>
          </div>
        </div>
      </div>

      {/* Step 4: Send prompt + ref + photo */}
      <div className="relative flex shrink-0 items-center gap-3">
        <StepBadge step={4} />
        <p className="text-xs leading-snug font-semibold text-[#1F1A16]">
          Send the prompt, style ref, and the photo to hampterize
        </p>
      </div>
    </div>
  )
}
