export default function Card({ title, action, className = '', bodyClassName = 'p-5', children }) {
  return (
    <section className={`min-w-0 rounded-xl border bg-surface ${className}`}>
      {title && (
        <header className="flex min-h-14 flex-wrap items-center justify-between gap-2 border-b px-5 py-2">
          <h2 className="font-semibold">{title}</h2>
          {action}
        </header>
      )}
      <div className={bodyClassName}>{children}</div>
    </section>
  )
}
