import { motion } from 'framer-motion'
import CountUp from '../animations/CountUp'

const R = 34

/** Percentage gauge that draws itself. value: 0 to 100, or null when there is no data yet. */
export default function Ring({ value, label, note }) {
  const known = value !== null && value !== undefined
  return (
    <div className="flex flex-col items-center text-center">
      <div className="relative size-22">
        <svg viewBox="0 0 80 80" className="size-full -rotate-90" aria-hidden>
          <circle cx="40" cy="40" r={R} fill="none" stroke="var(--line)" strokeWidth="7" />
          {known && value > 0 && (
            <motion.circle
              cx="40" cy="40" r={R} fill="none" stroke="var(--primary)" strokeWidth="7" strokeLinecap="round"
              initial={{ pathLength: 0 }} whileInView={{ pathLength: value / 100 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: 'easeOut' }}
            />
          )}
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-lg font-bold">
          {known ? <CountUp value={value} format={(n) => `${Math.round(n)}%`} /> : '–'}
        </span>
      </div>
      <p className="mt-2 text-sm font-medium">{label}</p>
      {note && <p className="text-xs text-muted">{note}</p>}
    </div>
  )
}
