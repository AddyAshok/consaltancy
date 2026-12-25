import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Flag, Phone, ShieldAlert, ShieldCheck, TriangleAlert } from 'lucide-react'
import Button from '../../components/ui/Button'

// [what happened, is it a certain sign of fraud?]
const SIGNS = [
  ['They asked for a fee, deposit or “registration” payment', true],
  ['They asked for an OTP, PIN or card number', true],
  ['They sent an offer letter without asking about my skills', false],
  ['They only use a personal number or a free email address', false],
  ['They cannot name the site, shift or daily pay', false],
  ['They say I must decide today', false],
]

function verdict(picked) {
  if (picked.some((i) => SIGNS[i][1])) return ['bad', 'Stop. This is almost certainly a scam.', 'Do not pay and do not share anything else. Report it to us, and call 1930 if you have already sent money.']
  if (picked.length) return ['careful', 'Be careful with this one.', 'These are common warning signs. Contact the company through its own website before you reply.']
  return ['none', 'Tick anything that has happened to you.', 'We will tell you what to do next. Your answers stay on this page.']
}
const TONE = { bad: ['bg-[#b3282d] text-white', ShieldAlert], careful: ['bg-hivis text-teal', TriangleAlert], none: ['bg-raised', ShieldCheck] }

export default function Safety({ onReport }) {
  const [picked, setPicked] = useState([])
  const navigate = useNavigate()
  const [tone, title, text] = verdict(picked)
  const [color, Icon] = TONE[tone]
  const report = () => {
    onReport()
    navigate('/#contact')
  }
  return (
    <section id="safety" aria-labelledby="safety-title" className="mx-auto max-w-7xl scroll-mt-18 px-5 py-20">
      <motion.div className="overflow-hidden rounded-3xl border-2 border-[#0a2e2e] bg-surface dark:border-hivis" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.45 }}>
        <div className="hazard h-5" aria-hidden />
        <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-2 lg:p-14">
          <div>
            <TriangleAlert size={44} className="text-warn" aria-hidden />
            <h2 id="safety-title" className="mt-5 text-3xl font-extrabold sm:text-5xl">We never charge you for a job.</h2>
            <p className="mt-5 max-w-lg text-lg">Some people pretend to recruit for well-known companies and ask for money. If anyone using our name asks you to pay for registration, training, a uniform or an interview, it is not us.</p>
            <ul className="mt-6 space-y-3">
              {['Real offers from us appear inside the worker app.', 'You always see the site, shift and daily pay before you accept.', 'We will never ask for an OTP, PIN or card number.'].map((line) => <li key={line} className="flex gap-3"><ShieldCheck size={20} className="mt-0.5 shrink-0 text-success" aria-hidden />{line}</li>)}
            </ul>
            <p className="mt-8 flex gap-3 border-t pt-6"><Phone size={20} className="mt-0.5 shrink-0 text-primary" aria-hidden /><span>Already lost money? Call the national cybercrime helpline: <a href="tel:1930" className="text-lg font-bold text-primary underline">1930</a></span></p>
          </div>
          <div>
            <fieldset>
              <legend className="mb-4 text-lg font-semibold">Got an offer you are not sure about? Check it here.</legend>
              <div className="space-y-2">
                {SIGNS.map(([label], i) => (
                  <label key={label} className="flex cursor-pointer items-center gap-3 rounded-xl border bg-surface px-4 py-3 transition hover:border-primary has-checked:border-primary has-checked:bg-primary-soft">
                    <input type="checkbox" className="size-5 shrink-0 accent-primary" checked={picked.includes(i)} onChange={() => setPicked(picked.includes(i) ? picked.filter((p) => p !== i) : [...picked, i])} />{label}
                  </label>
                ))}
              </div>
            </fieldset>
            <div role="status" className={`mt-4 rounded-xl p-5 transition-colors duration-300 ${color}`}>
              <p className="flex items-center gap-2.5 text-lg font-bold"><Icon size={22} className="shrink-0" aria-hidden />{title}</p>
              <p className="mt-1.5">{text}</p>
            </div>
            <Button variant="secondary" icon={Flag} className="mt-4" onClick={report}>Report a fake offer</Button>
          </div>
        </div>
      </motion.div>
    </section>
  )
}
