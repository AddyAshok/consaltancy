export default function Card({ title, action, className = '', bodyClassName = 'p-6', children }) {
  return (
    <section className={`min-w-0 rounded-2xl border bg-surface shadow-card ${className}`}>
      {title && (
        <header className="flex min-h-14 flex-wrap items-center justify-between gap-2 border-b px-6 py-2">
          <h2 className="text-lg font-semibold">{title}</h2>
          {action}
        </header>
      )}
      <div className={bodyClassName}>{children}</div>
    </section>
  )
}
