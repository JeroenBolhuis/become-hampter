import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Boolean flag that resets to false after a fixed delay,
 * cancelling any pending timer on re-trigger or unmount.
 */
export function useTransientFlag(durationMs = 2000): [boolean, () => void] {
  const [active, setActive] = useState(false)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  const trigger = useCallback(() => {
    setActive(true)
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
    }
    timerRef.current = window.setTimeout(() => {
      setActive(false)
      timerRef.current = null
    }, durationMs)
  }, [durationMs])

  return [active, trigger]
}
