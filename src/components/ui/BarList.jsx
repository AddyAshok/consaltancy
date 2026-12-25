import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

/** Ranked horizontal bars. items: { id, label, sub, value, display, to }[] */
export default function BarList({ items, max = Math.max(...items.map((i) => i.value), 1) }) {
  return (
    <ul className="space-y-4 text-sm">
      {items.map((item, i) => {
        const body = (
          <>
            <span className="flex items-baseline justify-between gap-3">
              <span className="min-w-0 truncate font-medium group-hover:underline">{item.label}</span>
              <span className="shrink-0 font-semibold tabular-nums">{item.display}</span>
            </span>
            <span className="mt-1.5 block h-2 overflow-hidden rounded-full bg-line">
              <motion.span
                className="block h-full rounded-full bg-primary" initial={{ width: 0 }} whileInView={{ width: `${(item.value / max) * 100}%` }}
                viewport={{ once: true }} transition={{ duration: 0.7, delay: i * 0.07, ease: 'easeOut' }}
              />
            </span>
            {item.sub && <span className="mt-1 block text-xs text-muted">{item.sub}</span>}
          </>
        )
        return <li key={item.id}>{item.to ? <Link to={item.to} className="group block">{body}</Link> : body}</li>
      })}
    </ul>
  )
}
