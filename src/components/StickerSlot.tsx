import type { StickerItem } from '../data/stickers'

interface StickerSlotProps {
  sticker: StickerItem
}

export function StickerSlot({ sticker }: StickerSlotProps) {
  return (
    <div
      className={`group relative select-none transition-transform duration-200 ease-out hover:z-10 hover:scale-105 ${sticker.offsetX}`}
      style={{ transform: `rotate(${sticker.rotation}deg)` }}
    >
      {/* Die-cut white sticker backing */}
      <div className="aspect-square w-28 rounded-[26px] border-[5px] border-white bg-[#FAF8F4] shadow-[0_6px_18px_rgba(31,26,22,0.09),0_1px_3px_rgba(31,26,22,0.06)] ring-1 ring-[#E8E2D9]/80 transition-shadow duration-200 group-hover:shadow-[0_12px_26px_rgba(31,26,22,0.14)] xl:w-36">
        {sticker.src ? (
          <img
            src={sticker.src}
            alt={sticker.alt}
            draggable={false}
            className="h-full w-full rounded-[20px] object-contain p-1"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center rounded-[20px] border border-dashed border-[#DDD4C8] bg-[#F7F3EC]/70 text-center">
            <span className="text-[10px] font-semibold tracking-wide text-[#B3A79A]">
              {sticker.id}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
