import { useEffect, useState } from 'react'
import { ArrowRight, X } from 'lucide-react'
import { EXAMPLE_TRANSFORMS, type ExampleTransform } from '../data/examples'
import type { GeneratedItem } from './ResultCard'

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
          <p className="mb-1 text-center text-[11px] font-semibold uppercase tracking-wider text-[#9A8F84]">
            Recently generated
          </p>

          <div className="flex items-center justify-start gap-4 overflow-x-auto px-3 py-3 sm:justify-center">
            {items.map((item, idx) => {
              const isActive = item.id === activeId
              const tilt = STICKER_TILTS[idx % STICKER_TILTS.length]
              return (
                <div
                  key={item.id}
                  className="relative shrink-0 transition-transform duration-150 hover:z-10 hover:scale-105"
                  style={{ transform: `rotate(${tilt}deg)` }}
                >
                  <button
                    type="button"
                    onClick={() => onSelectRecent(item)}
                    title="View hampter"
                    className={`block h-16 w-16 overflow-hidden rounded-[18px] border-[4px] border-white bg-white shadow-[0_6px_16px_rgba(31,26,22,0.1)] transition ${
                      isActive
                        ? 'ring-2 ring-[#D97736]'
                        : 'ring-1 ring-[#E2D9CE] hover:ring-[#D97736]/70'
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
                    className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-[#E2D9CE] bg-white text-[#7D736A] shadow-xs transition hover:border-[#F0C2BA] hover:bg-[#FEF2F0] hover:text-[#B84333]"
                  >
                    <X className="h-3 w-3 stroke-[2.5]" />
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      ) : (
        <div>
          <p className="mb-1 text-center text-[11px] font-semibold uppercase tracking-wider text-[#9A8F84]">
            Examples · before → after
          </p>

          <div className="flex items-center justify-start gap-4 overflow-x-auto px-2 py-2.5 sm:justify-center">
            {EXAMPLE_TRANSFORMS.map((ex) => {
              const isActive = ex.id === activeId
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => onSelectExample(ex)}
                  title={`${ex.label} — click to preview`}
                  className="group flex shrink-0 items-center gap-1.5 transition-transform duration-150 hover:scale-105"
                >
                  <span className="h-11 w-11 overflow-hidden rounded-xl border-[3px] border-white bg-white shadow-[0_4px_12px_rgba(31,26,22,0.08)] ring-1 ring-[#E2D9CE]">
                    <img
                      src={ex.beforeSrc}
                      alt={`${ex.label} original`}
                      draggable={false}
                      className="h-full w-full object-cover"
                    />
                  </span>

                  <ArrowRight className="h-3 w-3 shrink-0 text-[#B8AEA2] transition-colors group-hover:text-[#D97736]" />

                  <span
                    className={`h-15 w-15 overflow-hidden rounded-[18px] border-[4px] border-white bg-white shadow-[0_6px_16px_rgba(31,26,22,0.1)] transition ${
                      isActive
                        ? 'ring-2 ring-[#D97736]'
                        : 'ring-1 ring-[#E2D9CE] group-hover:ring-[#D97736]/70'
                    }`}
                    style={{ transform: `rotate(${ex.rotation}deg)` }}
                  >
                    <img
                      src={ex.afterSrc}
                      alt={`${ex.label} hampter`}
                      draggable={false}
                      className="h-full w-full object-cover"
                    />
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Minimal Delete Confirmation Modal */}
      {confirmDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-hampter-title"
          onClick={() => setConfirmDelete(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1A16]/35 p-4 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xs rounded-3xl border-2 border-white bg-white p-5 text-center shadow-[0_20px_50px_rgba(31,26,22,0.2)] ring-1 ring-[#E8E2D9]"
          >
            <div className="mx-auto h-20 w-20 overflow-hidden rounded-2xl border-[4px] border-white bg-white shadow-md ring-1 ring-[#E8E2D9]">
              <img
                src={confirmDelete.imageDataUrl}
                alt="Hampter to remove"
                className="h-full w-full object-cover"
              />
            </div>

            <h2
              id="delete-hampter-title"
              className="mt-3 text-sm font-semibold text-[#1F1A16]"
            >
              Remove this hampter?
            </h2>
            <p className="mt-1 text-xs text-[#7D736A]">
              It will be deleted from your browser&apos;s local history.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="rounded-xl border border-[#E5DED4] bg-white px-3 py-2 text-xs font-semibold text-[#4A423B] transition hover:bg-[#FAF8F4]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteRecent(confirmDelete.id)
                  setConfirmDelete(null)
                }}
                className="rounded-xl bg-[#C94433] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#B03626]"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
