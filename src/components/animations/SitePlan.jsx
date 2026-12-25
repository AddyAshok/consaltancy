import { motion } from 'framer-motion'

const WALLS = ['M40 60H330V230H40Z', 'M330 110H560V330H330', 'M40 230V420H250V330H560', 'M150 60V160H330', 'M430 110V210H560', 'M620 40H860V200H620Z', 'M620 200V420H860V200', 'M720 40V120', 'M250 420V520H700V420', 'M900 90H1120V360H900Z', 'M900 230H1010V360', 'M860 300H900', 'M560 270H620']
const PINS = [[600, 60], [1120, 505], [250, 508], [640, 500]] // kept to the edges, clear of any text

/** Background drawing: a site plan that sketches itself, with crew positions pulsing. Decorative. */
export default function SitePlan({ className = '' }) {
  return (
    <svg viewBox="0 0 1160 560" preserveAspectRatio="xMidYMid slice" className={`pointer-events-none absolute inset-0 size-full ${className}`} aria-hidden>
      <g fill="none" stroke="#fff" strokeOpacity="0.09" strokeWidth="2">
        {WALLS.map((d, i) => <motion.path key={d} d={d} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6, delay: i * 0.09, ease: 'easeInOut' }} />)}
      </g>
      {PINS.map(([x, y], i) => (
        <g key={x} fill="#f5b324">
          <circle className="ping" style={{ '--i': i, transformOrigin: `${x}px ${y}px` }} cx={x} cy={y} r="7" />
          <circle cx={x} cy={y} r="4" />
        </g>
      ))}
    </svg>
  )
}
