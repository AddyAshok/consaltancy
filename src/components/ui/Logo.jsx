export default function Logo({ className = 'text-lg', compact = false }) {
  return (
    <span className={`flex items-center gap-2.5 font-bold whitespace-nowrap ${className}`}>
      <img src="/favicon.svg" alt={compact ? 'WorkForce Connect' : ''} width="32" height="32" className="size-8" />
      {!compact && 'WorkForce Connect'}
    </span>
  )
}
