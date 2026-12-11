import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Moon, Sun } from 'lucide-react'

const storageKey = 'hampter-theme'
const systemScheme = matchMedia('(prefers-color-scheme: dark)')
const schemeMeta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')!
const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!

function isDark() {
  return schemeMeta.content === 'dark' ||
    (schemeMeta.content === 'light dark' && systemScheme.matches)
}

export function ThemeToggle() {
  const [dark, setDark] = useState(isDark)
  const activeTransition = useRef<ViewTransition | null>(null)

  useEffect(() => {
    function syncAppearance() {
      const dark = isDark()
      themeColor.content = dark ? '#201813' : '#FAF8F4'
      setDark(dark)
    }

    function syncStorage(event: StorageEvent) {
      if (event.key !== storageKey && event.key !== null) return
      const saved = event.newValue
      schemeMeta.content = saved === 'light' || saved === 'dark' ? saved : 'light dark'
      syncAppearance()
    }

    syncAppearance()
    systemScheme.addEventListener('change', syncAppearance)
    window.addEventListener('storage', syncStorage)
    return () => {
      systemScheme.removeEventListener('change', syncAppearance)
      window.removeEventListener('storage', syncStorage)
    }
  }, [])

  async function toggleAppearance(button: HTMLButtonElement) {
    if (activeTransition.current) return
    const root = document.documentElement
    const bounds = button.getBoundingClientRect()
    const x = bounds.left + bounds.width / 2
    const y = bounds.top + bounds.height / 2
    const change = () => {
      const next = !isDark()
      const preference = next === systemScheme.matches ? null : next ? 'dark' : 'light'
      try {
        if (preference) localStorage.setItem(storageKey, preference)
        else localStorage.removeItem(storageKey)
      } catch {
        // Keep the choice for this visit if storage is blocked.
      }
      schemeMeta.content = preference ?? 'light dark'
      themeColor.content = next ? '#201813' : '#FAF8F4'
      flushSync(() => setDark(next))
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      change()
      return
    }
    const frames = {
      // A percentage follows the full snapshot, including space behind mobile browser controls.
      // 150% exceeds its diagonal, so the reveal covers every corner before cleanup.
      clipPath: [`circle(0% at ${x}px ${y}px)`, `circle(150% at ${x}px ${y}px)`],
    }
    const timing = { duration: 780, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' } as const
    if (!document.startViewTransition) {
      change()
      return
    }
    root.style.setProperty('--theme-x', `${x}px`)
    root.style.setProperty('--theme-y', `${y}px`)
    root.classList.add('theme-transition')
    const transition = document.startViewTransition(change)
    activeTransition.current = transition
    try {
      await transition.ready
      await root.animate(frames, { ...timing, pseudoElement: '::view-transition-new(root)' }).finished
      await transition.finished
    } catch {
      // A navigation or a hidden tab may interrupt the snapshot transition.
    } finally {
      root.classList.remove('theme-transition')
      root.style.removeProperty('--theme-x')
      root.style.removeProperty('--theme-y')
      activeTransition.current = null
    }
  }

  const Icon = dark ? Moon : Sun
  return (
    <button
      type="button"
      aria-label="Dark mode"
      aria-pressed={dark}
      title="Change appearance"
      className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line-control text-ink-muted hover:bg-surface-inset hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      onClick={(event) => void toggleAppearance(event.currentTarget)}
    >
      <Icon aria-hidden="true" size={14} />
    </button>
  )
}
