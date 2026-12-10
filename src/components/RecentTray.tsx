import { Trash2 } from 'lucide-react'
import type { GeneratedItem } from './ResultCard'

interface RecentTrayProps {
  items: GeneratedItem[]
  activeId: string | null
  onSelect: (item: GeneratedItem) => void
  onClear: () => void
}

export function RecentTray({
  items,
  activeId,
  onSelect,
  onClear,
}: RecentTrayProps) {
  if (items.length === 0) return null

  return (
    <div className="mt-3 w-full rounded-2xl border border-[#E8E2D9] bg-white/85 px-3.5 py-2.5 shadow-[0_4px_16px_rgba(31,26,22,0.04)] backdrop-blur-xs">
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#7D736A]">
            Recently generated
          </span>
          <span className="rounded-full bg-[#F4F0E9] px-1.5 py-0.5 text-[10px] font-semibold text-[#6E655D]">
            {items.length}
          </span>
        </div>

        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-1 rounded-lg px-1.5 py-0.5 text-[11px] font-medium text-[#8C8177] transition hover:bg-[#FEF2F0] hover:text-[#B84333]"
        >
          <Trash2 className="h-3 w-3" />
          Clear
        </button>
      </div>

      <div className="flex items-center gap-2.5 overflow-x-auto pb-0.5">
        {items.map((item) => {
          const isActive = item.id === activeId
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item)}
              title="View generated hampter"
              className={`group relative h-13 w-13 shrink-0 overflow-hidden rounded-xl border-[3px] border-white bg-white shadow-xs transition-all duration-150 ${
                isActive
                  ? 'scale-[1.03] ring-2 ring-[#D97736]'
                  : 'ring-1 ring-[#E2D9CE] hover:-translate-y-0.5 hover:ring-[#D97736]/70'
              }`}
            >
              <img
                src={item.imageDataUrl}
                alt="Recent hampter"
                className="h-full w-full object-cover"
              />
            </button>
          )
        })}
      </div>
    </div>
  )
}
