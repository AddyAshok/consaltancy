import { Link } from 'react-router-dom'

export default function KpiCard({ label, value, note, icon: Icon, to }) {
  const Tag = to ? Link : 'div'
  return (
    <Tag to={to} className={`flex min-w-0 flex-col rounded-xl border bg-surface p-4 ${to ? 'transition-colors hover:border-primary' : ''}`}>
      <span className="flex items-start justify-between gap-2 text-sm text-muted">
        {label}
        <Icon size={18} className="shrink-0 text-primary" aria-hidden />
      </span>
      <span className="mt-2 text-2xl font-bold">{value}</span>
      {note && <span className="mt-1 text-xs text-muted">{note}</span>}
    </Tag>
  )
}
