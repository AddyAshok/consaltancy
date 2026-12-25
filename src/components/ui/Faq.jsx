import { ChevronDown } from 'lucide-react'

/** items: [question, answer][]. Native details elements, so it works with the keyboard and in-page search. */
export default function Faq({ items }) {
  return (
    <div className="divide-y rounded-2xl border bg-surface">
      {items.map(([q, a]) => (
        <details key={q} name="faq" className="group px-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold [&::-webkit-details-marker]:hidden">
            {q}
            <ChevronDown size={18} className="shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden />
          </summary>
          <p className="fade-in max-w-prose pb-5 text-muted">{a}</p>
        </details>
      ))}
    </div>
  )
}
