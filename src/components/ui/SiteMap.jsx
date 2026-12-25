import { MapPin } from 'lucide-react'

/** Decorative map placeholder with the geo-fence drawn around the pin. */
export default function SiteMap({ label }) {
  return (
    <div role="img" aria-label={label} className="relative h-32 overflow-hidden rounded-xl border bg-primary-soft">
      <svg viewBox="0 0 400 130" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
        <g fill="none" stroke="var(--surface)" strokeWidth="9">
          <path d="M-10 95 C90 70 150 120 410 60" /><path d="M70 -10 L120 140" /><path d="M300 -10 L265 140" /><path d="M-10 28 L410 14" strokeWidth="5" />
        </g>
        <rect x="140" y="28" width="46" height="28" rx="4" fill="var(--line)" /><rect x="312" y="80" width="52" height="30" rx="4" fill="var(--line)" /><rect x="16" y="42" width="40" height="28" rx="4" fill="var(--line)" />
        <circle cx="200" cy="66" r="42" fill="var(--color-hivis)" fillOpacity="0.2" stroke="var(--color-hivis)" strokeWidth="2" strokeDasharray="5 4" />
      </svg>
      <MapPin size={30} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-full fill-hivis text-teal" aria-hidden />
    </div>
  )
}
