import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react'
import { Link } from 'react-router-dom'
import CountUp from '../animations/CountUp'

/** trend: { current, previous, label }. Hidden when there is nothing to compare with. */
function Trend({ current, previous, label }) {
  if (!previous) return null
  const pct = Math.round(((current - previous) / previous) * 100)
  const [Icon, color] = pct > 0 ? [ArrowUpRight, 'text-success'] : pct < 0 ? [ArrowDownRight, 'text-danger'] : [Minus, 'text-muted']
  return (
    <span className="mt-2 flex flex-wrap items-center gap-x-1 text-xs text-muted">
      <span className={`inline-flex items-center gap-0.5 font-semibold ${color}`}><Icon size={14} aria-hidden />{pct > 0 ? '+' : ''}{pct}%</span>
      {label}
    </span>
  )
}

export default function KpiCard({ label, value, format, note, trend, icon: Icon, to, index = 0 }) {
  const Tag = to ? Link : 'div'
  return (
    <Tag
      to={to}
      style={{ '--i': index }}
      className={`group rise flex min-w-0 flex-col rounded-2xl border bg-surface p-4 shadow-card sm:p-5 ${to ? 'transition duration-200 hover:-translate-y-1 hover:border-primary hover:shadow-lg' : ''}`}
    >
      <span className="flex items-start justify-between gap-2 text-sm text-muted">
        {label}
        <Icon size={18} className="shrink-0 text-primary transition-transform duration-200 group-hover:scale-125" aria-hidden />
      </span>
      <span className="mt-2 text-2xl font-bold"><CountUp value={value} format={format} /></span>
      {trend && <Trend {...trend} />}
      {note && <span className="mt-1 text-xs text-muted">{note}</span>}
    </Tag>
  )
}
