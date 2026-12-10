import { isProviderId, type ProviderId } from './providers'
import type { GeneratedItem } from '../types'

const KEY_STORAGE_PREFIX = 'becomehampter:key:'
const RECENT_STORAGE_KEY = 'becomehampter:recent'

export const MAX_RECENT_ITEMS = 6

function isGeneratedItem(value: unknown): value is GeneratedItem {
  if (!value || typeof value !== 'object') return false
  const record = value as Record<string, unknown>
  return (
    typeof record.id === 'string' &&
    typeof record.imageDataUrl === 'string' &&
    (typeof record.originalDataUrl === 'string' || record.originalDataUrl === null) &&
    isProviderId(record.provider) &&
    typeof record.model === 'string' &&
    typeof record.createdAt === 'number'
  )
}

export function readStoredKey(provider: ProviderId): string {
  try {
    return localStorage.getItem(`${KEY_STORAGE_PREFIX}${provider}`) ?? ''
  } catch {
    return ''
  }
}

export function writeStoredKey(provider: ProviderId, value: string): void {
  try {
    const key = `${KEY_STORAGE_PREFIX}${provider}`
    if (value) {
      localStorage.setItem(key, value)
    } else {
      localStorage.removeItem(key)
    }
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

export function readStoredRecent(): GeneratedItem[] {
  try {
    const raw = localStorage.getItem(RECENT_STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isGeneratedItem).slice(0, MAX_RECENT_ITEMS)
  } catch {
    return []
  }
}

export function writeStoredRecent(items: GeneratedItem[]): void {
  try {
    if (items.length === 0) {
      localStorage.removeItem(RECENT_STORAGE_KEY)
    } else {
      localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(items))
    }
  } catch {
    // If quota is tight, keep the 3 most recent items and retry once
    try {
      localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(items.slice(0, 3)))
    } catch {
      // Ignore unrecoverable quota errors
    }
  }
}
