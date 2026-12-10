import type { ProviderId } from './lib/providers'

export type StudioMode = 'byok' | 'copy'

export type SlideDirection = 'forward' | 'backward'

export interface SelectedPhoto {
  file: File
  previewUrl: string
}

export interface GeneratedItem {
  id: string
  imageDataUrl: string
  originalDataUrl: string | null
  provider: ProviderId
  model: string
  createdAt: number
  isExample?: boolean
}
