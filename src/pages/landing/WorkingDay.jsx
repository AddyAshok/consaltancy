import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Camera, Check, Clock, MapPin } from 'lucide-react'
import Avatar from '../../components/ui/Avatar'
import Badge from '../../components/ui/Badge'
import SiteMap from '../../components/ui/SiteMap'
import { calcInvoice, calcPayslip, DEFAULT_SETTINGS, overtimePay } from '../../utils/calculations'
import { formatINR2 } from '../../utils/format'

// One real example carried through every step, using the app's own calculations.
const RATE = 950
const OVERTIME_HOURS = 2
const overtime = overtimePay(OVERTIME_HOURS, RATE)
const gross = RATE * 6 + overtime
const invoice = calcInvoice(gross, DEFAULT_SETTINGS)
const slip = calcPayslip(gross, { ...DEFAULT_SETTINGS, overtime })

const Lines = ({ rows, total }) => (
  <dl className="text-sm">
    {rows.map(([label, value], i) => (
      <motion.div key={label} className="flex justify-between gap-4 border-b py-2.5" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.12 + i * 0.09 }}>
        <dt className="text-muted">{label}</dt><dd className="font-medium tabular-nums">{value}</dd>
      </motion.div>
    ))}
    <div className="flex justify-between gap-4 pt-4 text-lg font-bold"><dt>{total[0]}</dt><dd className="tabular-nums">{total[1]}</dd></div>
  </dl>
)
const Who = ({ note, badge }) => (
  <div className="mb-5 flex items-center gap-3">
    <Avatar name="Ramesh Kumar" size="md" />
    <span className="flex-1"><span className="block font-semibold">Ramesh Kumar</span><span className="text-sm text-muted">{note}</span></span>
    {badge}
  </div>
)
const Tick = ({ icon: Icon, children, delay }) => (
  <motion.li className="flex items-center gap-3 rounded-xl bg-raised px-4 py-3 text-sm font-medium" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}>
    <Icon size={18} className="text-primary" aria-hidden /><span className="flex-1">{children}</span><Check size={18} className="text-success" aria-hidden />
  </motion.li>
)

const STEPS = [
  {
    time: '05:52', title: 'The worker checks in at the gate',
    text: 'The app compares their location with the site’s geo-fence and takes a selfie. A check-in from outside the boundary is still recorded, but it is flagged for you.',
    scene: () => <><Who note="Forklift operator" badge={<Badge status="On shift" />} /><SiteMap label="Site map" /><ul className="mt-4 space-y-2"><Tick icon={MapPin} delay={0.2}>Inside the site boundary</Tick><Tick icon={Camera} delay={0.35}>Selfie taken</Tick></ul></>,
  },
  {
    time: '16:00', title: 'Overtime is counted, not argued about',
    text: 'The shift is 8 hours. The two hours after it are logged as overtime and paid at 1.5 times the hourly rate. Half days count as 50%.',
    scene: () => <><Who note="06:00 to 16:00" badge={<Badge status="Completed" />} /><div className="mb-5 flex h-12 gap-1 overflow-hidden rounded-xl text-sm font-semibold"><motion.span className="flex items-center justify-center bg-primary text-on-primary" initial={{ width: 0 }} animate={{ width: '80%' }} transition={{ duration: 0.6 }}>8 h</motion.span><motion.span className="flex items-center justify-center bg-hivis text-teal" initial={{ width: 0 }} animate={{ width: '20%' }} transition={{ duration: 0.3, delay: 0.6 }}>2 h</motion.span></div><Lines rows={[['Full day', formatINR2(RATE)], ['Overtime, 2 hours at 1.5x', formatINR2(overtime)]]} total={['Earned today', formatINR2(RATE + overtime)]} /></>,
  },
  {
    time: '17:30', title: 'You approve the day',
    text: 'See the time, the place and the photo behind every record. Approve one day or the whole week, or dispute a record with a reason. Nothing is billed until you approve it.',
    scene: () => <ul className="space-y-3">{[['Ramesh Kumar', '05:52 to 16:00'], ['Sandeep Jadhav', '05:57 to 14:03'], ['Vijay Pawar', '06:00 to 14:05']].map(([name, time], i) => <motion.li key={name} className="flex items-center gap-3 rounded-xl border p-3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.15 }}><Avatar name={name} size="md" /><span className="flex-1 text-sm"><span className="block font-semibold">{name}</span><span className="text-muted">{time}</span></span><motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.5 + i * 0.2, type: 'spring', stiffness: 320, damping: 18 }}><Badge status="Approved" /></motion.span></motion.li>)}</ul>,
  },
  {
    time: 'Monday', title: 'One invoice covers the week',
    text: 'Approved days and overtime become a GST invoice, with the service margin on its own line. Pay it and download the receipt.',
    scene: () => <Lines rows={[['6 days at ₹950', formatINR2(RATE * 6)], ['Overtime', formatINR2(overtime)], [`Service margin, ${DEFAULT_SETTINGS.marginPct}%`, formatINR2(invoice.margin)], [`GST, ${DEFAULT_SETTINGS.gstRate}%`, formatINR2(invoice.gst)]]} total={['You pay', formatINR2(invoice.total)]} />,
  },
  {
    time: 'Tuesday', title: 'The worker is paid, with a payslip',
    text: 'Pay goes out from the same approved days. The payslip shows every earning and deduction, and it can be downloaded as a PDF.',
    scene: () => <Lines rows={[['Gross pay', formatINR2(slip.gross)], ['Provident fund', `- ${formatINR2(slip.pf)}`], ['State insurance (ESI)', `- ${formatINR2(slip.esi)}`], ['Professional tax', `- ${formatINR2(slip.professionalTax)}`]]} total={['In their account', formatINR2(slip.net)]} />,
  },
]

const Panel = ({ step }) => <div className="rounded-3xl border bg-surface p-6 shadow-xl" aria-hidden>{step.scene()}</div>

/** Scroll-driven story: the panel follows whichever step is in the middle of the screen. */
export default function WorkingDay() {
  const [active, setActive] = useState(0)
  return (
    <div className="mt-12 grid gap-12 lg:grid-cols-2">
      <ol className="relative border-l-2">
        {STEPS.map((step, i) => (
          <motion.li key={step.time} onViewportEnter={() => setActive(i)} viewport={{ margin: '-48% 0px -48% 0px' }} className="relative pb-14 pl-8 last:pb-0 lg:flex lg:min-h-[46vh] lg:flex-col lg:justify-center lg:pb-0">
            <p className="relative flex items-center gap-2 text-sm font-semibold text-muted">
              <span className={`absolute top-0.5 -left-[41px] size-4 rounded-full border-2 transition-colors duration-300 ${i <= active ? 'border-hivis bg-hivis' : 'bg-page'}`} aria-hidden />
              <Clock size={15} aria-hidden />{step.time}</p>
            <h3 className={`mt-2 text-2xl font-bold transition-opacity duration-300 ${i === active ? '' : 'lg:opacity-45'}`}>{step.title}</h3>
            <p className={`mt-3 max-w-md text-muted transition-opacity duration-300 ${i === active ? '' : 'lg:opacity-60'}`}>{step.text}</p>
            <motion.div className="mt-6 lg:hidden" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}><Panel step={step} /></motion.div>
          </motion.li>
        ))}
      </ol>
      <div className="hidden lg:block">
        <div className="sticky top-[24vh]">
          <AnimatePresence mode="wait">
            <motion.div key={active} initial={{ opacity: 0, y: 24, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.25 }}><Panel step={STEPS[active]} /></motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
