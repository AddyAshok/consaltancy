import { motion } from 'framer-motion'

/** Circle and tick that draw themselves. */
export default function SuccessCheck({ size = 96 }) {
  const draw = (delay, duration) => ({
    initial: { pathLength: 0, opacity: 0 },
    animate: { pathLength: 1, opacity: 1 },
    transition: { pathLength: { delay, duration, ease: 'easeOut' }, opacity: { delay, duration: 0.01 } },
  })
  return (
    <motion.svg
      width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden className="text-success"
      initial={{ scale: 0.8 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }}
    >
      <circle cx="48" cy="48" r="44" fill="currentColor" opacity="0.12" />
      <motion.circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="5" {...draw(0, 0.45)} />
      <motion.path d="M30 49l13 13 24-27" stroke="currentColor" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" {...draw(0.35, 0.35)} />
    </motion.svg>
  )
}
