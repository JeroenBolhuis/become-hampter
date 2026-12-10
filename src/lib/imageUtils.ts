export interface PreparedImage {
  blob: Blob
  base64: string
  mimeType: string
  dataUrl: string
  width: number
  height: number
}

export interface StickerResult {
  blob: Blob
  sizeKb: number
}

const ALLOWED_IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp'])
const MAX_UPLOAD_BYTES = 20 * 1024 * 1024
const WHATSAPP_STICKER_SIZE = 512
const WHATSAPP_STICKER_RADIUS = 56
const WHATSAPP_STICKER_MAX_BYTES = 98 * 1024

export function validateImageFile(file: File): string | null {
  if (file.type === 'image/gif' || file.name.toLowerCase().endsWith('.gif')) {
    return 'No GIFs please. Drop a PNG, JPG, or WebP photo instead.'
  }
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return 'Please choose a PNG, JPG, or WebP image.'
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return 'That photo is over 20 MB. Try a slightly smaller image.'
  }
  return null
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Could not decode image.'))
    img.src = src
  })
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result)
      } else {
        reject(new Error('Failed to read image data.'))
      }
    }
    reader.onerror = () => reject(new Error('Failed to read image data.'))
    reader.readAsDataURL(blob)
  })
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality?: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob)
        else reject(new Error('Failed to encode canvas image.'))
      },
      mimeType,
      quality,
    )
  })
}

function renderResizedCanvas(
  img: HTMLImageElement,
  maxDimension: number,
  fallbackDimension = 800,
): { canvas: HTMLCanvasElement; width: number; height: number } {
  const naturalW = img.naturalWidth || fallbackDimension
  const naturalH = img.naturalHeight || fallbackDimension
  const scale = Math.min(1, maxDimension / Math.max(naturalW, naturalH))
  const width = Math.max(1, Math.round(naturalW * scale))
  const height = Math.max(1, Math.round(naturalH * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height

  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D context unavailable.')
  ctx.drawImage(img, 0, 0, width, height)

  return { canvas, width, height }
}

async function encodePreparedImage(
  canvas: HTMLCanvasElement,
  mimeType: string,
  width: number,
  height: number,
  quality?: number,
): Promise<PreparedImage> {
  const blob = await canvasToBlob(canvas, mimeType, quality)
  const dataUrl = await blobToDataUrl(blob)
  const base64 = dataUrl.split(',')[1] ?? ''

  return { blob, base64, mimeType, dataUrl, width, height }
}

export async function prepareImageForApi(
  file: File,
  maxDimension = 512,
): Promise<PreparedImage> {
  const objectUrl = URL.createObjectURL(file)
  try {
    const img = await loadImage(objectUrl)
    const { canvas, width, height } = renderResizedCanvas(img, maxDimension)
    const outputType = file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png'
    const quality = outputType === 'image/jpeg' ? 0.92 : undefined

    return await encodePreparedImage(canvas, outputType, width, height, quality)
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

export async function urlToPngImage(
  url: string,
  maxDimension = 1024,
): Promise<PreparedImage> {
  const img = await loadImage(url)
  const { canvas, width, height } = renderResizedCanvas(img, maxDimension)
  return encodePreparedImage(canvas, 'image/png', width, height)
}

/**
 * Exports a WhatsApp-ready 512x512 WebP sticker compressed under 100 KB.
 */
export async function createWhatsAppSticker(dataUrl: string): Promise<StickerResult> {
  const img = await loadImage(dataUrl)
  const size = WHATSAPP_STICKER_SIZE
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size

  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D context unavailable.')

  // Center-crop to square so stickers fill the 512x512 frame cleanly
  const srcSize = Math.min(img.naturalWidth, img.naturalHeight)
  const sx = (img.naturalWidth - srcSize) / 2
  const sy = (img.naturalHeight - srcSize) / 2

  ctx.clearRect(0, 0, size, size)
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(0, 0, size, size, WHATSAPP_STICKER_RADIUS)
  ctx.clip()
  ctx.drawImage(img, sx, sy, srcSize, srcSize, 0, 0, size, size)
  ctx.restore()

  let quality = 0.9
  let blob = await canvasToBlob(canvas, 'image/webp', quality)

  while (blob.size > WHATSAPP_STICKER_MAX_BYTES && quality > 0.35) {
    quality = Math.max(0.35, Number((quality - 0.08).toFixed(2)))
    blob = await canvasToBlob(canvas, 'image/webp', quality)
  }

  return {
    blob,
    sizeKb: Math.max(1, Math.round(blob.size / 1024)),
  }
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function copyImageToClipboard(dataUrl: string): Promise<boolean> {
  if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
    return false
  }
  const png = await urlToPngImage(dataUrl, 2048)
  await navigator.clipboard.write([
    new ClipboardItem({
      'image/png': png.blob,
    }),
  ])
  return true
}

/**
 * Compresses an image data URL to a lightweight WebP data URL for localStorage history.
 */
export async function compressForStorage(
  dataUrl: string,
  maxDimension = 512,
  quality = 0.8,
): Promise<string> {
  const img = await loadImage(dataUrl)
  const { canvas } = renderResizedCanvas(img, maxDimension)
  const blob = await canvasToBlob(canvas, 'image/webp', quality)
  return blobToDataUrl(blob)
}
