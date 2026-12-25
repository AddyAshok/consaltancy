import { motion } from 'framer-motion'

const ENTER = { initial: { opacity: 0, y: 14 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '0px 0px -30px' }, transition: { duration: 0.35, ease: 'easeOut' } }

/** Rises into place the first time it is scrolled into view. */
export default function Card({ title, description, action, className = '', bodyClassName = 'p-6', children }) {
  return (
    <motion.section {...ENTER} className={`min-w-0 rounded-2xl border bg-surface shadow-card ${className}`}>
      {title && (
        <header className="flex min-h-14 flex-wrap items-center justify-between gap-2 border-b px-6 py-2.5">
          <div>
            <h2 className="text-lg font-semibold">{title}</h2>
            {description && <p className="text-sm text-muted">{description}</p>}
          </div>
          {action}
        </header>
      )}
      <div className={bodyClassName}>{children}</div>
    </motion.section>
  )
}
