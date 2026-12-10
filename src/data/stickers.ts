export interface StickerItem {
  id: string
  /** Put your sticker files in `public/stickers/` and set e.g. `'/stickers/hampter-01.png'`. Leave `null` for an empty placeholder. */
  src: string | null
  alt: string
  side: 'left' | 'right'
  rotation: number
  offsetX: string
}

export const STICKER_PACK: StickerItem[] = [
  {
    id: 'sticker-01',
    src: null,
    alt: 'Hampter sticker 1',
    side: 'left',
    rotation: -7,
    offsetX: 'translate-x-2',
  },
  {
    id: 'sticker-02',
    src: null,
    alt: 'Hampter sticker 2',
    side: 'left',
    rotation: 5,
    offsetX: '-translate-x-3',
  },
  {
    id: 'sticker-03',
    src: null,
    alt: 'Hampter sticker 3',
    side: 'left',
    rotation: -4,
    offsetX: 'translate-x-4',
  },
  {
    id: 'sticker-04',
    src: null,
    alt: 'Hampter sticker 4',
    side: 'right',
    rotation: 6,
    offsetX: '-translate-x-2',
  },
  {
    id: 'sticker-05',
    src: null,
    alt: 'Hampter sticker 5',
    side: 'right',
    rotation: -5,
    offsetX: 'translate-x-3',
  },
  {
    id: 'sticker-06',
    src: null,
    alt: 'Hampter sticker 6',
    side: 'right',
    rotation: 4,
    offsetX: '-translate-x-4',
  },
]
