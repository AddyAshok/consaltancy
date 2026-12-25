import { Check } from 'lucide-react'
import { useT } from '../../hooks/useT'
import { formatDateTime } from '../../utils/dates'

const STEPS = ['Open', 'In Progress', 'Resolved']

/** Where a complaint stands. Steps that were skipped show as done without a time. */
export default function Timeline({ complaint }) {
  const t = useT()
  const current = STEPS.indexOf(complaint.status)
  return (
    <ol className="grid grid-cols-3">
      {STEPS.map((step, i) => {
        const done = i <= current
        const entry = complaint.history.findLast((h) => h.status === step)
        return (
          <li key={step} className="relative text-center text-xs" aria-current={i === current ? 'step' : undefined}>
            {i > 0 && <span className={`absolute top-3 right-1/2 h-0.5 w-full ${done ? 'bg-hivis' : 'bg-line'}`} aria-hidden />}
            <span className={`relative z-10 mx-auto flex size-6 items-center justify-center rounded-full ${done ? 'bg-hivis text-teal' : 'border-2 bg-surface'}`}>{done && <Check size={14} aria-hidden />}</span>
            <span className={`mt-1.5 block ${done ? 'font-semibold' : 'text-muted'}`}>{t(step)}</span>
            {done && entry && <span className="block text-muted">{formatDateTime(entry.at)}</span>}
          </li>
        )
      })}
    </ol>
  )
}
