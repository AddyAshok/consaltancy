import { useEffect, useRef } from 'react'
import { animate, useReducedMotion } from 'framer-motion'

/** Counts from the previous value to the new one. Writes to the DOM directly to avoid a render per frame. */
export default function CountUp({ value, format = (n) => String(Math.round(n)) }) {
  const ref = useRef(null)
  const from = useRef(0)
  const formatRef = useRef(format)
  const reduced = useReducedMotion()
  useEffect(() => {
    formatRef.current = format
  })
  useEffect(() => {
    if (reduced) {
      ref.current.textContent = formatRef.current(value)
      from.current = value
      return
    }
    const controls = animate(from.current, value, {
      duration: 0.9,
      ease: 'easeOut',
      onUpdate: (n) => {
        from.current = n
        if (ref.current) ref.current.textContent = formatRef.current(n)
      },
    })
    return () => controls.stop()
  }, [value, reduced])
  return <span ref={ref} className="tabular-nums" />
}
