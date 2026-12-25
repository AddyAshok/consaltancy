import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'

export const reveal = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: 0.45, ease: 'easeOut' } }
export const WIDTH = 'mx-auto max-w-7xl px-5 lg:px-10'

const TONES = { amber: 'bg-hivis text-[#0a2e2e] hover:bg-[#ffc344]', teal: 'bg-[#0f6b62] text-white hover:bg-[#0b554e]', white: 'bg-white text-[#0a2e2e] hover:bg-[#e8f3ef]' }

/** Rounded call to action with an arrow, used across the public site. */
export function PillLink({ to, tone = 'amber', small = false, children }) {
  return (
    <Link to={to} className={`group inline-flex items-center justify-center gap-3 rounded-full font-bold tracking-wide uppercase transition duration-200 hover:-translate-y-0.5 hover:shadow-lg ${small ? 'px-6 py-3 text-sm' : 'px-8 py-4 text-base'} ${TONES[tone]}`}>
      {children}<ArrowRight size={small ? 17 : 20} className="shrink-0 transition-transform group-hover:translate-x-1.5" aria-hidden />
    </Link>
  )
}

const BARS = [[-60, 40, 420, '#0f6b62', 24], [-20, 150, 300, '#7cc36a', 24], [900, -80, 520, '#5aa845', 62], [1010, -60, 460, '#0f6b62', 90], [1330, -120, 560, '#f5b324', 118]]

/** Large rounded bands that slide in behind a section. Decorative. */
export function Bands({ opacity = 0.18, className = '' }) {
  return (
    <svg viewBox="0 0 1280 360" preserveAspectRatio="xMidYMid slice" className={`pointer-events-none absolute inset-0 size-full ${className}`} style={{ opacity }} aria-hidden>
      {BARS.map(([x, y, w, fill, angle], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${angle})`}>
          <motion.rect width={w} height="92" rx="46" fill={fill} initial={{ x: -160, opacity: 0 }} whileInView={{ x: 0, opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.9, delay: i * 0.1, ease: 'easeOut' }} />
        </g>
      ))}
    </svg>
  )
}

/** Title band at the top of every inner page. */
export function PageBanner({ title, text }) {
  return (
    <section className="brand-gradient relative overflow-hidden text-white">
      <Bands opacity={0.22} />
      <motion.div className={`relative ${WIDTH} py-14 lg:py-20`} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <h1 className="max-w-3xl text-4xl font-bold sm:text-5xl">{title}</h1>
        <p className="mt-4 max-w-xl text-lg">{text}</p>
      </motion.div>
    </section>
  )
}

export const SectionTitle = ({ title, text, center = false }) => (
  <motion.div {...reveal} className={center ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'}>
    <h2 className="text-2xl font-bold sm:text-3xl">{title}</h2>
    {text && <p className="mt-4 text-lg text-muted">{text}</p>}
  </motion.div>
)

/** Closing band that leads to the contact page. */
export function TalkToUs() {
  return (
    <section className="relative overflow-hidden bg-primary-soft">
      <Bands opacity={0.5} className="max-md:opacity-20!" />
      <motion.div {...reveal} className="relative mx-auto max-w-xl px-5 py-20 text-center">
        <h2 className="text-2xl font-bold sm:text-3xl">Let’s plan your next crew</h2>
        <p className="mt-4 mb-8 text-lg">Tell us about your site and your shifts. We will suggest the people, the rate and a start date.</p>
        <PillLink to="/contact" tone="teal">Get in touch</PillLink>
      </motion.div>
    </section>
  )
}
