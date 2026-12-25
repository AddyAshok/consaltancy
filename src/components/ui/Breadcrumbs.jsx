import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'

/** items: [label, to?][]; the last one is the current page. */
export default function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-2">
      <ol className="flex flex-wrap items-center gap-1 text-sm text-muted">
        {items.map(([label, to], i) => (
          <li key={label} className="flex items-center gap-1">
            {i > 0 && <ChevronRight size={14} aria-hidden />}
            {to ? <Link to={to} className="hover:text-ink hover:underline">{label}</Link> : <span aria-current="page" className="font-medium text-ink">{label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  )
}
