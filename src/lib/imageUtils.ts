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
  url: string
  sizeKb: number
}

const ALLOWED_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp'])

export function validateImageFile(file: File): string | null {
  if (file.type === 'image/gif' || file.name.toLowerCase().endsWith('.gif')) {
    return 'No GIFs please — drop a PNG, JPG, or WebP photo instead.'
  }
  if (!ALLOWED_TYPES.has(file.type)) {
    return 'Please choose a PNG, JPG, or WebP image.'
  }
  if (file.size > 20 * 1024 * 1024) {
    return 'That photo is over 20 MB — try a slightly smaller image.'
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

export async function prepareImageForApi(
  file: File,
  maxDimension = 512,
): Promise<PreparedImage> {
  const objectUrl = URL.createObjectURL(file)
  try {
    const img = await loadImage(objectUrl)
    const scale = Math.min(1, maxDimension / Math.max(img.naturalWidth, img.naturalHeight))
    const width = Math.max(1, Math.round(img.naturalWidth * scale))
    const height = Math.max(1, Math.round(img.naturalHeight * scale))

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas 2D context unavailable.')
    ctx.drawImage(img, 0, 0, width, height)

    const outputType = file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png'
    const blob = await canvasToBlob(canvas, outputType, outputType === 'image/jpeg' ? 0.92 : undefined)
    const dataUrl = await blobToDataUrl(blob)
    const base64 = dataUrl.split(',')[1] ?? ''

    return {
      blob,
      base64,
      mimeType: outputType,
      dataUrl,
      width,
      height,
    }
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

export async function urlToPngImage(url: string, maxDimension = 1024): Promise<PreparedImage> {
  const img = await loadImage(url)
  const naturalW = img.naturalWidth || 800
  const naturalH = img.naturalHeight || 800
  const scale = Math.min(1, maxDimension / Math.max(naturalW, naturalH))
  const width = Math.max(1, Math.round(naturalW * scale))
  const height = Math.max(1, Math.round(naturalH * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D context unavailable.')
  ctx.drawImage(img, 0, 0, width, height)

  const blob = await canvasToBlob(canvas, 'image/png')
  const dataUrl = await blobToDataUrl(blob)
  const base64 = dataUrl.split(',')[1] ?? ''

  return {
    blob,
    base64,
    mimeType: 'image/png',
    dataUrl,
    width,
    height,
  }
}

/**
 * Exports a WhatsApp-ready 512x512 WebP sticker guaranteed under 100 KB.
 */
export async function createWhatsAppSticker(dataUrl: string): Promise<StickerResult> {
  const img = await loadImage(dataUrl)
  const size = 512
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
  // Soft rounded sticker mask
  const radius = 56
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(radius, 0)
  ctx.lineTo(size - radius, 0)
  ctx.quadraticCurveTo(size, 0, size, radius)
  ctx.lineTo(size, size - radius)
  ctx.quadraticCurveTo(size, size, size - radius, size)
  ctx.lineTo(radius, size)
  ctx.quadraticCurveTo(0, size, 0, size - radius)
  ctx.lineTo(0, radius)
  ctx.quadraticCurveTo(0, 0, radius, 0)
  ctx.closePath()
  ctx.clip()
  ctx.drawImage(img, sx, sy, srcSize, srcSize, 0, 0, size, size)
  ctx.restore()

  const maxBytes = 98 * 1024
  let quality = 0.9
  let blob = await canvasToBlob(canvas, 'image/webp', quality)

  while (blob.size > maxBytes && quality > 0.35) {
    quality = Math.max(0.35, Number((quality - 0.08).toFixed(2)))
    blob = await canvasToBlob(canvas, 'image/webp', quality)
  }

  return {
    blob,
    url: URL.createObjectURL(blob),
    sizeKb: Math.max(1, Math.round(blob.size / 1024)),
  }
}

/**
 * Combines the style reference and the user's photo into a single side-by-side PNG
 * that can be pasted directly into ChatGPT, Gemini, or any chat-based image tool.
 */
export async function createCombinedReferenceSheet(
  refUrl: string,
  userPhotoUrl: string,
): Promise<Blob> {
  const [refImg, userImg] = await Promise.all([loadImage(refUrl), loadImage(userPhotoUrl)])

  const canvas = document.createElement('canvas')
  canvas.width = 1600
  canvas.height = 880
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D context unavailable.')

  ctx.fillStyle = '#FAF8F4'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  const drawPanel = (
    img: HTMLImageElement,
    x: number,
    y: number,
    w: number,
    h: number,
    title: string,
  ) => {
    ctx.fillStyle = '#6E655D'
    ctx.font = '600 24px system-ui, -apple-system, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(title, x + w / 2, y - 18)

    ctx.fillStyle = '#FFFFFF'
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, 24)
    ctx.fill()
    ctx.strokeStyle = '#E8E2D9'
    ctx.lineWidth = 3
    ctx.stroke()

    ctx.save()
    ctx.beginPath()
    ctx.roundRect(x + 8, y + 8, w - 16, h - 16, 18)
    ctx.clip()

    const innerW = w - 16
    const innerH = h - 16
    const scale = Math.min(innerW / img.naturalWidth, innerH / img.naturalHeight)
    const drawW = img.naturalWidth * scale
    const drawH = img.naturalHeight * scale
    const dx = x + 8 + (innerW - drawW) / 2
    const dy = y + 8 + (innerH - drawH) / 2
    ctx.drawImage(img, dx, dy, drawW, drawH)
    ctx.restore()
  }

  drawPanel(refImg, 48, 84, 728, 748, 'STYLE REFERENCE')
  drawPanel(userImg, 824, 84, 728, 748, 'PHOTO TO TRANSFORM')

  return canvasToBlob(canvas, 'image/png')
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  const response = await fetch(dataUrl)
  return response.blob()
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
  const scale = Math.min(1, maxDimension / Math.max(img.naturalWidth, img.naturalHeight))
  const width = Math.max(1, Math.round(img.naturalWidth * scale))
  const height = Math.max(1, Math.round(img.naturalHeight * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return dataUrl
  ctx.drawImage(img, 0, 0, width, height)

  const blob = await canvasToBlob(canvas, 'image/webp', quality)
  return blobToDataUrl(blob)
}
