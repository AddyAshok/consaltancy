import { motion } from 'framer-motion'
import { useId } from 'react'

/** tabs: [value, label][] */
export default function Tabs({ tabs, value, onChange, label }) {
  const id = useId()
  const onKeyDown = (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (!step) return
    const next = (tabs.findIndex(([v]) => v === value) + step + tabs.length) % tabs.length
    onChange(tabs[next][0])
    e.currentTarget.children[next].focus()
  }
  return (
    <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className="flex gap-1 overflow-x-auto border-b">
      {tabs.map(([v, text]) => (
        <button
          key={v} type="button" role="tab" aria-selected={v === value} tabIndex={v === value ? 0 : -1} onClick={() => onChange(v)}
          className={`relative h-11 px-3 text-sm font-semibold whitespace-nowrap ${v === value ? 'text-ink' : 'text-muted hover:text-ink'}`}
        >
          {text}
          {v === value && <motion.span layoutId={id} className="absolute inset-x-0 bottom-0 h-0.5 bg-hivis" transition={{ duration: 0.2 }} />}
        </button>
      ))}
    </div>
  )
}
