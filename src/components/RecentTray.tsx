import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowRight, X } from 'lucide-react'
import { EXAMPLE_TRANSFORMS, type ExampleTransform } from '../data/examples'
import type { GeneratedItem } from '../types'

interface RecentTrayProps {
  items: GeneratedItem[]
  activeId: string | null
  onSelectRecent: (item: GeneratedItem) => void
  onDeleteRecent: (id: string) => void
  onSelectExample: (example: ExampleTransform) => void
}

const STICKER_TILTS = [-2.5, 2, -1.5, 2.5, -2, 1.5]

export function RecentTray({
  items,
  activeId,
  onSelectRecent,
  onDeleteRecent,
  onSelectExample,
}: RecentTrayProps) {
  const [confirmDelete, setConfirmDelete] = useState<GeneratedItem | null>(null)
  const [randomExample] = useState<ExampleTransform>(
    () =>
      EXAMPLE_TRANSFORMS[Math.floor(Math.random() * EXAMPLE_TRANSFORMS.length)],
  )

  useEffect(() => {
    if (!confirmDelete) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setConfirmDelete(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [confirmDelete])

  return (
    <div className="mt-5 w-full">
      {items.length > 0 ? (
        <div>
          <p className="mb-1 text-center text-[11px] font-semibold uppercase tracking-wider text-ink-faint">
            Recently generated
          </p>

          <div className="mx-auto flex w-fit max-w-full items-center gap-3.5 overflow-x-auto px-3 py-3 sm:gap-4">
            {items.map((item, idx) => {
              const isActive = item.id === activeId
              const tilt = STICKER_TILTS[idx % STICKER_TILTS.length]
              return (
                <div
                  key={item.id}
                  className="relative shrink-0 transition-transform duration-200 ease-out hover:z-10 hover:scale-105"
                  style={{ transform: `rotate(${tilt}deg)` }}
                >
                  <button
                    type="button"
                    onClick={() => onSelectRecent(item)}
                    title="View hampter"
                    className={`block h-16 w-16 overflow-hidden rounded-[18px] border-[4px] border-surface bg-surface shadow-[0_6px_16px_rgba(31,26,22,0.1)] transition duration-200 active:scale-95 ${
                      isActive
                        ? 'ring-2 ring-accent'
                        : 'ring-1 ring-line-control hover:ring-accent/70'
                    }`}
                  >
                    <img
                      src={item.imageDataUrl}
                      alt="Recently generated hampter"
                      draggable={false}
                      className="h-full w-full object-cover"
                    />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setConfirmDelete(item)
                    }}
                    aria-label="Remove hampter"
                    title="Remove"
                    className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-line-control bg-surface text-ink-tertiary shadow-xs transition duration-150 hover:scale-105 hover:border-line-danger-hover hover:bg-surface-danger hover:text-ink-danger-soft active:scale-95"
                  >
                    <X className="h-3 w-3 stroke-[2.5]" />
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center">
          <p className="mb-2 text-center text-[11px] font-medium uppercase tracking-wider text-ink-faint">
            Example
          </p>

          <button
            type="button"
            onClick={() => onSelectExample(randomExample)}
            title="Preview example"
            className={`group inline-flex items-center gap-2.5 rounded-2xl border bg-surface/85 p-2 shadow-[0_4px_14px_rgba(31,26,22,0.05)] backdrop-blur-xs transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_8px_22px_rgba(31,26,22,0.09)] active:scale-[0.98] ${
              randomExample.id === activeId
                ? 'border-accent/60 ring-1 ring-accent/30'
                : 'border-line-soft hover:border-line-hover-soft'
            }`}
          >
            <span className="h-12 w-12 overflow-hidden rounded-xl bg-surface-soft ring-1 ring-line-card">
              <img
                src={randomExample.beforeSrc}
                alt={`${randomExample.label} original`}
                draggable={false}
                className="h-full w-full object-cover"
              />
            </span>

            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-divider transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-ink-subtle" />

            <span className="h-12 w-12 overflow-hidden rounded-xl bg-surface ring-1 ring-line-card">
              <img
                src={randomExample.afterSrc}
                alt={`${randomExample.label} hampter`}
                draggable={false}
                className="h-full w-full object-cover"
              />
            </span>
          </button>
        </div>
      )}

      {/* Minimal Delete Confirmation Modal */}
      {confirmDelete &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-hampter-title"
            onClick={() => setConfirmDelete(null)}
            className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-scrim/35 p-4 backdrop-blur-[2px]"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="animate-pop-in w-full max-w-xs rounded-3xl border-2 border-surface bg-surface p-5 text-center shadow-[0_20px_50px_rgba(31,26,22,0.2)] ring-1 ring-line-card"
            >
              <div className="mx-auto h-20 w-20 overflow-hidden rounded-2xl border-[4px] border-surface bg-surface shadow-md ring-1 ring-line-card">
                <img
                  src={confirmDelete.imageDataUrl}
                  alt="Hampter to remove"
                  className="h-full w-full object-cover"
                />
              </div>

              <h2
                id="delete-hampter-title"
                className="mt-3 text-sm font-semibold text-ink"
              >
                Remove this hampter?
              </h2>
              <p className="mt-1 text-xs text-ink-tertiary">
                It will be deleted from your browser&apos;s local history.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(null)}
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-line bg-surface px-3 text-xs font-semibold text-ink-soft transition hover:bg-surface-soft active:scale-[0.98]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteRecent(confirmDelete.id)
                    setConfirmDelete(null)
                  }}
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-action-danger px-3 text-xs font-semibold text-white transition hover:bg-action-danger-hover active:scale-[0.98]"
                >
                  Remove
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
