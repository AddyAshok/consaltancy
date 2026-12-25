/** Row of headline figures inside a card or drawer. items: [label, value][] */
export default function Metrics({ items, className = 'grid-cols-2 sm:grid-cols-4' }) {
  return (
    <dl className={`grid gap-px overflow-hidden rounded-xl border bg-line ${className}`}>
      {items.map(([label, value], i) => (
        <div key={label} style={{ '--i': i }} className="bg-surface p-4">
          <dt className="text-xs text-muted">{label}</dt>
          <dd className="rise mt-1 text-lg font-bold tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
