import { useEffect, useState } from 'react'

const seen = new Set()

/** True for a moment the first time a page is opened, so its skeleton can show as it would with a real API. */
export function useFirstLoad(key) {
  const [loading, setLoading] = useState(() => !seen.has(key))
  useEffect(() => {
    if (!loading) return
    const timer = setTimeout(() => {
      seen.add(key)
      setLoading(false)
    }, 450)
    return () => clearTimeout(timer)
  }, [key, loading])
  return loading
}
