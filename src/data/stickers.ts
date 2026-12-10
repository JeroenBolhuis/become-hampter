export interface StickerAsset {
  id: string
  src: string
  alt: string
}

export interface StickerSlotItem extends StickerAsset {
  side: 'left' | 'right'
  rotation: number
  offsetX: string
}

export const ALL_STICKERS: StickerAsset[] = [
  { id: 'hampter-01', src: '/stickers/hampter-01.png', alt: 'Deadpan hampter' },
  { id: 'hampter-02', src: '/stickers/hampter-02.png', alt: 'Puffy cheek hampter' },
  { id: 'hampter-03', src: '/stickers/hampter-03.png', alt: 'Fairy tutu hampter' },
  { id: 'hampter-04', src: '/stickers/hampter-04.png', alt: 'Spider hampter' },
  { id: 'hampter-05', src: '/stickers/hampter-05.png', alt: 'Flowers hampter' },
  { id: 'hampter-06', src: '/stickers/hampter-06.png', alt: 'Dramatic shadow hampter' },
  { id: 'hampter-07', src: '/stickers/hampter-07.png', alt: 'Tipsy hampter' },
  { id: 'hampter-08', src: '/stickers/hampter-08.png', alt: 'Watermelon hampter' },
  { id: 'hampter-09', src: '/stickers/hampter-09.png', alt: 'Chef hampter' },
  { id: 'hampter-10', src: '/stickers/hampter-10.png', alt: 'Smiling hampter' },
  { id: 'hampter-11', src: '/stickers/hampter-11.png', alt: 'Big grin hampter' },
]

const SLOT_LAYOUT: Array<{ side: 'left' | 'right'; rotation: number; offsetX: string }> = [
  { side: 'left', rotation: -7, offsetX: 'translate-x-2' },
  { side: 'left', rotation: 5, offsetX: '-translate-x-3' },
  { side: 'left', rotation: -4, offsetX: 'translate-x-4' },
  { side: 'right', rotation: 6, offsetX: '-translate-x-2' },
  { side: 'right', rotation: -5, offsetX: 'translate-x-3' },
  { side: 'right', rotation: 4, offsetX: '-translate-x-4' },
]

export function getRandomizedStickerSlots(): {
  left: StickerSlotItem[]
  right: StickerSlotItem[]
} {
  const pool = [...ALL_STICKERS]
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }

  const assigned = SLOT_LAYOUT.map((slot, index) => ({
    ...pool[index % pool.length],
    ...slot,
  }))

  return {
    left: assigned.filter((s) => s.side === 'left'),
    right: assigned.filter((s) => s.side === 'right'),
  }
}
