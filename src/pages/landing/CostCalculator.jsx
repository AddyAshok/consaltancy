import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import CountUp from '../../components/animations/CountUp'
import Button from '../../components/ui/Button'
import { Select } from '../../components/ui/Field'
import { SKILLS } from '../../data/constants'
import { rateRange, SKILL_INFO } from '../../data/skills'
import { calcInvoice, calcPayslip, DEFAULT_SETTINGS } from '../../utils/calculations'
import { formatINR, plural } from '../../utils/format'

const middle = (skill) => Math.round((SKILL_INFO[skill].rate[0] + SKILL_INFO[skill].rate[1]) / 20) * 10

function Slider({ label, display, ...props }) {
  return (
    <label className="block">
      <span className="flex justify-between gap-3 font-medium">{label}<span className="font-bold tabular-nums">{display}</span></span>
      <input type="range" className="mt-3 h-2 w-full cursor-pointer accent-primary" aria-valuetext={display} {...props} />
    </label>
  )
}

/** Uses the same calculations as real invoices and payslips in the app. */
export default function CostCalculator() {
  const navigate = useNavigate()
  const [skill, setSkill] = useState('Helper')
  const [workers, setWorkers] = useState(10)
  const [days, setDays] = useState(26)
  const [rate, setRate] = useState(middle('Helper'))
  const cost = calcInvoice(workers * days * rate, DEFAULT_SETTINGS)
  const takeHome = calcPayslip(rate * 6, DEFAULT_SETTINGS).net

  return (
    <div className="mt-10 grid overflow-hidden rounded-3xl border shadow-card lg:grid-cols-2">
      <div className="space-y-7 p-6 sm:p-10">
        <Select id="calc-skill" label="Who do you need?" value={skill} options={SKILLS.map((s) => [s, SKILL_INFO[s].people])} onChange={(e) => { setSkill(e.target.value); setRate(middle(e.target.value)) }} />
        <Slider label="How many" display={plural(workers, 'worker')} min="1" max="50" value={workers} onChange={(e) => setWorkers(Number(e.target.value))} />
        <Slider label="Days each" display={plural(days, 'day')} min="1" max="26" value={days} onChange={(e) => setDays(Number(e.target.value))} />
        <div>
          <Slider label="Daily rate" display={formatINR(rate)} min="500" max="1500" step="10" value={rate} onChange={(e) => setRate(Number(e.target.value))} />
          <p className="mt-2 text-sm text-muted">Typical rate for this role: ₹{rateRange(skill)}</p>
        </div>
      </div>
      <div className="flex flex-col bg-teal p-6 text-white sm:p-10">
        <p className="text-white/75">Estimated total</p>
        <p className="mt-1 text-4xl font-bold sm:text-5xl"><CountUp value={cost.total} format={formatINR} /></p>
        <dl className="mt-8 divide-y divide-white/15 text-sm">
          {[['Wages', cost.subtotal], [`Service margin (${DEFAULT_SETTINGS.marginPct}%)`, cost.margin], [`GST (${DEFAULT_SETTINGS.gstRate}%)`, cost.gst]].map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 border-white/15 py-3"><dt className="text-white/75">{label}</dt><dd className="font-semibold"><CountUp value={value} format={formatINR} /></dd></div>
          ))}
        </dl>
        <p className="mt-6 rounded-xl bg-white/10 p-4 text-sm">At this rate, each worker takes home about <strong>{formatINR(takeHome)}</strong> for a 6-day week, after PF, ESI and professional tax.</p>
        <Button variant="accent" size="lg" className="mt-8" onClick={() => navigate('/login?role=company')}>Post this requirement</Button>
      </div>
    </div>
  )
}
