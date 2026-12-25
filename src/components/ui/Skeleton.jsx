const Block = ({ className }) => <div className={`animate-pulse rounded-xl bg-line/70 ${className}`} />

export default function PageSkeleton() {
  return (
    <div role="status" aria-label="Loading">
      <Block className="mb-6 h-8 w-48" />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => <Block key={i} className="h-24" />)}
      </div>
      <Block className="h-80" />
    </div>
  )
}
