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
          ? 'bg-action text-white'
          : 'border border-line-control bg-surface-soft text-ink-subtle'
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
        className="pointer-events-none absolute top-4 bottom-4 left-[11.5px] w-px bg-surface-divider"
      />

      {/* Step 1: Copy prompt */}
      <div className="relative flex min-h-0 flex-1 items-start gap-3">
        <StepBadge step={1} done={doneStep1} />
        <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col">
          <span className="shrink-0 text-xs font-semibold text-ink">
            Copy prompt
          </span>

          <div className="relative mt-1 flex min-h-0 flex-1 items-start gap-2 overflow-hidden rounded-xl border border-line-faint bg-surface-soft/80 py-2 pr-2 pl-3">
            <div className="relative h-full min-h-0 min-w-0 flex-1 overflow-y-auto pr-1">
              <p className="text-[11px] leading-relaxed whitespace-pre-line text-ink-muted">
                {COPY_PROMPT_WITH_REF}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyPrompt}
              aria-label="Copy prompt"
              title={copiedPrompt ? 'Copied' : 'Copy prompt'}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-ink-muted transition duration-150 hover:border-line-hover hover:bg-surface-soft hover:text-ink active:scale-95"
            >
              {copiedPrompt ? (
                <Check className="h-3.5 w-3.5 text-accent" />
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
          <span className="shrink-0 text-xs font-semibold text-ink">
            Grab style reference
          </span>

          <div className="mt-1 flex min-h-0 flex-1 items-center justify-between gap-3 rounded-xl border border-line-faint bg-surface-soft/80 p-2">
            <img
              src={REFERENCE_IMAGE_URL}
              alt="3x3 hampter style reference grid"
              className="aspect-square h-full max-h-full shrink-0 rounded-lg border border-line-card bg-surface object-cover"
            />
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={handleDownloadRef}
                disabled={downloadingRef}
                aria-label="Download style reference"
                title="Download reference"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-ink-muted transition duration-150 hover:border-line-hover hover:bg-surface-soft hover:text-ink active:scale-95 disabled:opacity-60"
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
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-ink-muted transition duration-150 hover:border-line-hover hover:bg-surface-soft hover:text-ink active:scale-95"
              >
                {copiedRef ? (
                  <Check className="h-3.5 w-3.5 text-accent" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>

          {note && (
            <p className="animate-fade-in mt-1 shrink-0 text-[11px] text-ink-accent">
              {note}
            </p>
          )}
        </div>
      </div>

      {/* Step 3: Open AI chat */}
      <div className="relative flex shrink-0 items-center gap-3">
        <StepBadge step={3} />
        <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
          <span className="shrink-0 whitespace-nowrap text-xs font-semibold text-ink">
            Open AI chat
          </span>

          <div className="flex shrink-0 items-center gap-1.5">
            <a
              href="https://chatgpt.com/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-7 items-center gap-1 whitespace-nowrap rounded-xl border border-line bg-surface px-2 text-xs font-semibold text-ink transition duration-150 hover:border-line-hover hover:bg-surface-soft active:scale-[0.98] sm:px-2.5"
            >
              ChatGPT
              <ExternalLink className="h-3 w-3 shrink-0 text-ink-quiet" />
            </a>
            <a
              href="https://gemini.google.com/app"
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-7 items-center gap-1 whitespace-nowrap rounded-xl border border-line bg-surface px-2 text-xs font-semibold text-ink transition duration-150 hover:border-line-hover hover:bg-surface-soft active:scale-[0.98] sm:px-2.5"
            >
              Gemini
              <ExternalLink className="h-3 w-3 shrink-0 text-ink-quiet" />
            </a>
          </div>
        </div>
      </div>

      {/* Step 4: Send prompt + ref + photo */}
      <div className="relative flex shrink-0 items-center gap-3">
        <StepBadge step={4} />
        <p className="text-xs leading-snug font-semibold text-ink">
          Send the prompt, style ref, and the photo to hampterize
        </p>
      </div>
    </div>
  )
}
