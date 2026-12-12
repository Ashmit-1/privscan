import { useCallback, useEffect, useRef, useState } from 'react'

/** Copy text to the clipboard, with feedback and a fallback for old browsers. */
export function useCopy(resetAfterMs = 1800) {
  const [copied, setCopied] = useState(false)
  const [failed, setFailed] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  const copy = useCallback(
    async (text: string) => {
      let ok = false
      try {
        await navigator.clipboard.writeText(text)
        ok = true
      } catch {
        // Clipboard API can be unavailable (insecure context, permissions).
        const area = document.createElement('textarea')
        area.value = text
        area.setAttribute('readonly', '')
        area.style.position = 'fixed'
        area.style.opacity = '0'
        document.body.appendChild(area)
        area.select()
        try {
          ok = document.execCommand('copy')
        } catch {
          ok = false
        }
        area.remove()
      }

      setCopied(ok)
      setFailed(!ok)
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => {
        setCopied(false)
        setFailed(false)
      }, resetAfterMs)
    },
    [resetAfterMs],
  )

  return { copy, copied, failed }
}
