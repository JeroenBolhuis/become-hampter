import type { StickerSlotItem } from '../data/stickers'

interface StickerSlotProps {
  sticker: StickerSlotItem
}

export function StickerSlot({ sticker }: StickerSlotProps) {
  return (
    <div
      className={`group relative select-none transition-transform duration-200 ease-out hover:z-10 hover:scale-105 ${sticker.offsetX}`}
      style={{ transform: `rotate(${sticker.rotation}deg)` }}
    >
      {/* Die-cut white sticker backing */}
      <div className="aspect-square w-28 overflow-hidden rounded-[26px] border-[5px] border-white bg-white shadow-[0_6px_18px_rgba(31,26,22,0.1),0_1px_3px_rgba(31,26,22,0.06)] ring-1 ring-[#E8E2D9]/90 transition-shadow duration-200 group-hover:shadow-[0_12px_26px_rgba(31,26,22,0.15)] xl:w-36">
        <img
          src={sticker.src}
          alt={sticker.alt}
          draggable={false}
          className="h-full w-full object-cover"
        />
      </div>
    </div>
  )
}
