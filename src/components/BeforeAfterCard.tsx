import { useRef, useState } from 'react'
import { MoveHorizontal } from 'lucide-react'
import type { ExamplePair } from '../data/examples'

interface BeforeAfterCardProps {
  example: ExamplePair
}

export function BeforeAfterCard({ example }: BeforeAfterCardProps) {
  const [split, setSplit] = useState(52)
  const [dragging, setDragging] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const updateFromClientX = (clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0) return
    const pct = ((clientX - rect.left) / rect.width) * 100
    setSplit(Math.min(94, Math.max(6, Math.round(pct))))
  }

  return (
    <div className="group flex flex-col">
      <div
        ref={containerRef}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          setDragging(true)
          updateFromClientX(e.clientX)
        }}
        onPointerMove={(e) => {
          if (!dragging) return
          updateFromClientX(e.clientX)
        }}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        className="relative aspect-square w-full cursor-ew-resize select-none overflow-hidden rounded-2xl border border-[#E8E2D9] bg-white shadow-[0_2px_12px_rgba(31,26,22,0.04)] transition-shadow duration-200 hover:shadow-[0_8px_24px_rgba(31,26,22,0.08)]"
      >
        {/* After (Hampter) base layer */}
        <img
          src={example.afterSrc}
          alt={`${example.label} as a hampter`}
          draggable={false}
          className="h-full w-full object-cover"
        />

        {/* Before layer clipped by split */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
        >
          <img
            src={example.beforeSrc}
            alt={`${example.label} original`}
            draggable={false}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Subtle divider line */}
        <div
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-white/90 shadow-[0_0_8px_rgba(31,26,22,0.25)]"
          style={{ left: `${split}%` }}
        >
          <div className="absolute top-1/2 left-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#E8E2D9] bg-white text-[#1F1A16] shadow-md transition-transform duration-150 group-hover:scale-105">
            <MoveHorizontal className="h-3.5 w-3.5" />
          </div>
        </div>

        {/* Micro pills */}
        <span className="pointer-events-none absolute top-2.5 left-2.5 rounded-full bg-[#1F1A16]/65 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
          Before
        </span>
        <span className="pointer-events-none absolute top-2.5 right-2.5 rounded-full bg-[#D97736]/90 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
          Hampter
        </span>

        {/* Accessible range control */}
        <input
          type="range"
          min={6}
          max={94}
          value={split}
          aria-label={`Compare before and after for ${example.label}`}
          onChange={(e) => setSplit(Number(e.target.value))}
          onPointerDown={(e) => e.stopPropagation()}
          className="sr-only"
        />
      </div>

      <div className="mt-2.5 flex items-baseline justify-between px-0.5">
        <span className="text-sm font-semibold text-[#1F1A16]">{example.label}</span>
        <span className="text-xs text-[#7D736A]">{example.caption}</span>
      </div>
    </div>
  )
}
