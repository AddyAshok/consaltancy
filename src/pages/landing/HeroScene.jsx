import { motion } from 'framer-motion'

const DARK = '#0a2e2e'
const TEAL = '#0d3b3b'
const MID = '#1d6b66'
const PALE = '#a9cfc6'
const AMBER = '#f5b324'
const CREAM = '#fff8ea'

/** Someone in a hard hat and hi-vis vest, standing on y = 0. */
function Person({ x, skin, vest, hat, delay, label, wave = false }) {
  return (
    <g transform={`translate(${x} 508)`}>
      <motion.g initial={{ x: -70, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay, duration: 0.7, ease: 'easeOut' }}>
        <path d="M-17 -72h14V0h-16zM3 -72h14L19 0H3z" fill={DARK} />
        <path d="M-22 -4h20v8h-20zM3 -4h20v8H3z" fill="#5b3a1e" />
        <motion.path
          d="M22 -128l14 34" stroke={skin} strokeWidth="11" strokeLinecap="round" style={{ transformOrigin: '22px -128px' }}
          animate={wave ? { rotate: [0, -120, -100, -120, -100, 0] } : undefined} transition={{ delay: delay + 0.8, duration: 2.4 }}
        />
        <path d="M-22 -128l-9 42" stroke={skin} strokeWidth="11" strokeLinecap="round" />
        <rect x="-26" y="-140" width="52" height="74" rx="14" fill={vest} />
        <path d="M-26 -92h52M-13 -140v74M13 -140v74" stroke={CREAM} strokeWidth="6" />
        <rect x="-6" y="-152" width="12" height="16" fill={skin} />
        <circle cy="-166" r="18" fill={skin} />
        <path d="M-21 -170a21 21 0 0 1 42 0z" fill={hat} /><rect x="-25" y="-172" width="50" height="6" rx="3" fill={hat} />
      </motion.g>
      <motion.g initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: delay + 1, type: 'spring', stiffness: 260, damping: 15 }} style={{ transformOrigin: '0px -204px' }}>
        <rect x="-41" y="-233" width="82" height="28" rx="14" fill={CREAM} />
        <circle cx="-26" cy="-219" r="8" fill="#15803d" /><path d="M-30 -219l3 3 5-6" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <text x="11" y="-214" textAnchor="middle" fontSize="14" fontWeight="700" fill={TEAL} fontFamily="inherit">{label}</text>
      </motion.g>
    </g>
  )
}

function Forklift() {
  return (
    <motion.g initial={{ x: 330 }} animate={{ x: 0 }} transition={{ delay: 1.1, duration: 2.2, ease: 'easeOut' }}>
      <g transform="translate(470 508)">
        <motion.g initial={{ y: 0 }} animate={{ y: -34 }} transition={{ delay: 3.4, duration: 1.1, ease: 'easeInOut' }}>
          <rect x="-62" y="-12" width="66" height="6" fill={DARK} />
          <rect x="-60" y="-56" width="42" height="44" rx="3" fill="#c98a3c" /><path d="M-39 -56v44M-60 -38h42" stroke="#a56b25" strokeWidth="3" />
        </motion.g>
        <rect x="2" y="-122" width="8" height="118" fill={DARK} />
        <path d="M18 -14v-40h26l10 -8h38a10 10 0 0 1 10 10v38z" fill={AMBER} />
        <path d="M30 -54v-54h46l12 46" fill="none" stroke={DARK} strokeWidth="7" strokeLinejoin="round" />
        <circle cx="55" cy="-88" r="11" fill="#8d5a34" /><path d="M42 -90a13 13 0 0 1 26 0z" fill={CREAM} /><path d="M45 -56v-12a10 10 0 0 1 20 0v12z" fill={MID} />
        {[32, 84].map((cx) => (
          <motion.g key={cx} style={{ transformOrigin: `${cx}px -13px` }} initial={{ rotate: 0 }} animate={{ rotate: -900 }} transition={{ delay: 1.1, duration: 2.2, ease: 'easeOut' }}>
            <circle cx={cx} cy="-13" r="15" fill={DARK} /><path d={`M${cx - 7} -13h14M${cx} -20v14`} stroke={PALE} strokeWidth="3" />
          </motion.g>
        ))}
      </g>
    </motion.g>
  )
}

/** Hero illustration: a site at the start of a shift. Every movement plays once and settles. */
export default function HeroScene() {
  const windows = [0, 1, 2, 3, 4].flatMap((row) => [0, 1, 2].map((col) => [row, col]))
  return (
    <svg viewBox="0 0 640 580" role="img" aria-label="A building site at sunrise. Three workers in hard hats have checked in, a crane lowers a beam and a forklift brings a crate." className="block w-full">
      <defs><clipPath id="scene"><path d="M0 40a40 40 0 0 1 40-40h560a40 40 0 0 1 40 40v540H0z" /></clipPath></defs>
      <g clipPath="url(#scene)">
        <rect width="640" height="580" fill={TEAL} />
        <motion.g initial={{ y: 240 }} animate={{ y: 0 }} transition={{ duration: 1.8, ease: 'easeOut' }}>
          <circle cx="250" cy="236" r="172" fill={AMBER} opacity="0.16" /><circle cx="250" cy="236" r="122" fill={AMBER} />
        </motion.g>
        {/* Skyline */}
        <path d="M0 508V350h70v-46h62v60h52v144zM560 508V300h80v208z" fill={MID} opacity="0.55" />
        <rect x="372" y="196" width="150" height="312" fill={MID} />
        <path d="M372 196h150v14H372z" fill={PALE} opacity="0.5" />
        {windows.map(([row, col], i) => (
          <motion.rect key={i} x={390 + col * 42} y={230 + row * 44} width="28" height="26" rx="2" initial={{ fill: DARK }} animate={{ fill: (row * 2 + col) % 4 === 1 ? DARK : '#ffd98a' }} transition={{ delay: 0.7 + ((i * 7) % 15) * 0.12, duration: 0.3 }} />
        ))}
        {/* Tower crane */}
        <g stroke={CREAM} strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M92 508V84M116 508V84" /><path d="M92 484l24-34-24-34 24-34-24-34 24-34-24-34 24-34-24-34 24-34-24-34" strokeWidth="3" />
          <path d="M30 100H400M104 48L30 100M104 48L330 100M104 48v36" />
        </g>
        <rect x="26" y="100" width="44" height="30" fill={AMBER} /><rect x="86" y="84" width="38" height="28" rx="3" fill={AMBER} />
        <motion.g style={{ transformOrigin: '318px 102px' }} animate={{ rotate: [0, 7, -5, 3, -1.5, 0] }} transition={{ duration: 6, ease: 'easeInOut' }}>
          <motion.g initial={{ y: -56 }} animate={{ y: 0 }} transition={{ duration: 3, ease: 'easeInOut' }}>
            <path d="M318 40V158M318 158l-44 30M318 158l44 30" stroke={CREAM} strokeWidth="3" fill="none" /><rect x="262" y="188" width="112" height="14" rx="2" fill="#d9653b" />
          </motion.g>
        </motion.g>
        <rect x="302" y="94" width="32" height="12" rx="3" fill={DARK} />
        {/* Ground */}
        <rect y="508" width="640" height="72" fill={DARK} />
        <path d="M0 544h640" stroke={AMBER} strokeWidth="5" strokeDasharray="34 24" />
        <Forklift />
        <Person x={150} skin="#8d5a34" vest={AMBER} hat={CREAM} delay={0.5} label="05:52" />
        <Person x={238} skin="#c68a5c" vest="#e8743b" hat="#c8452f" delay={0.8} label="05:57" wave />
        <Person x={326} skin="#6f4526" vest={AMBER} hat="#4fb3a5" delay={1.1} label="06:00" />
      </g>
    </svg>
  )
}
