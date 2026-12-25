import { Star } from 'lucide-react'

export function Rating({ value }) {
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap">
      <Star size={14} className="fill-hivis text-hivis" aria-hidden />
      <span className="tabular-nums">{value.toFixed(1)}</span>
    </span>
  )
}

export function StarInput({ value, onChange, label }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} ${n === 1 ? 'star' : 'stars'}`}
          onClick={() => onChange(n)}
          className="p-1"
        >
          <Star size={26} className={n <= value ? 'fill-hivis text-hivis' : 'text-muted'} aria-hidden />
        </button>
      ))}
    </div>
  )
}
