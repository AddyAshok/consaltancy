/** Label/value pairs. items: [label, value][] */
export default function Details({ items, className = 'grid-cols-2' }) {
  return (
    <dl className={`grid gap-x-6 gap-y-4 text-sm ${className}`}>
      {items.map(([label, value], i) => (
        <div key={i} className="min-w-0">
          <dt className="text-muted">{label}</dt>
          <dd className="mt-0.5 font-medium break-words">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
