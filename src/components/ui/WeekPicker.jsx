import { ChevronLeft, ChevronRight } from 'lucide-react'
import { addDays, formatWeek, todayISO, weekStartOf } from '../../utils/dates'
import { IconButton } from './Button'

export default function WeekPicker({ value, onChange }) {
  const isCurrent = value >= weekStartOf(todayISO())
  return (
    <div className="flex h-11 items-center rounded-xl border bg-surface">
      <IconButton icon={ChevronLeft} label="Previous week" onClick={() => onChange(addDays(value, -7))} />
      <span className="px-1 text-center text-sm font-medium tabular-nums" aria-live="polite">{formatWeek(value)}</span>
      <IconButton icon={ChevronRight} label="Next week" disabled={isCurrent} onClick={() => onChange(addDays(value, 7))} />
    </div>
  )
}
