import { addDays, formatDate, parseISO, todayISO, weekStartOf } from '../../utils/dates'

const COLOR = { Present: 'bg-[var(--good)]', 'Half-day': 'bg-[var(--warning)]', Absent: 'bg-[var(--critical)]' }

/** Last few weeks of attendance as one square per working day, Monday to Saturday. */
export default function DayStrip({ records, weeks = 6, label = (s) => s }) {
  const today = todayISO()
  const first = addDays(weekStartOf(today), -7 * (weeks - 1))
  const days = Array.from({ length: weeks * 7 }, (_, i) => addDays(first, i)).filter((d) => parseISO(d).getDay() !== 0)
  const byDate = new Map(records.map((r) => [r.date, r]))
  return (
    <div>
      <ul className="grid grid-flow-col grid-rows-6 justify-start gap-1.5">
        {days.map((date, i) => {
          const status = byDate.get(date)?.status
          const text = `${formatDate(date)}: ${status ? label(status) : '–'}`
          return <li key={date} title={text} style={{ '--i': i / 3 }} className={`rise h-4 w-8 rounded ${date > today ? 'border border-dashed' : COLOR[status] ?? 'bg-line'}`}><span className="sr-only">{text}</span></li>
        })}
      </ul>
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted" aria-hidden>
        {Object.keys(COLOR).map((s) => <span key={s} className="inline-flex items-center gap-1.5"><span className={`size-2.5 rounded-sm ${COLOR[s]}`} />{label(s)}</span>)}
      </p>
    </div>
  )
}
