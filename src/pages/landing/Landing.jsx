import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Building2, Check, HardHat, Pause, Play } from 'lucide-react'
import CountUp from '../../components/animations/CountUp'
import Avatar from '../../components/ui/Avatar'
import Button from '../../components/ui/Button'
import Faq from '../../components/ui/Faq'
import { FAKE_OFFER_TOPIC } from '../../data/constants'
import { INSIGHTS } from '../../data/insights'
import { formatNumber } from '../../utils/format'
import Contact from './Contact'
import CostCalculator from './CostCalculator'
import HeroScene from './HeroScene'
import InsightCover from './InsightCover'
import Safety from './Safety'
import Services from './Services'
import Site from './Site'
import Skills from './Skills'
import WorkingDay from './WorkingDay'

const TAPE = ['3 of 3 forklift operators on site, Chakan', 'Night guards checked in, Gachibowli Tower B', '2 cooks deployed, Peenya canteen', 'Weekly payslips released to 11 workers', 'Electrician assigned in 4 hours, Oragadam', 'Replacement on site next morning, Andheri East']
const STATS = [[2400, '+', 'workers placed', 'in six skilled and general roles'], [140, '', 'active sites', 'from warehouses to hospital wards'], [98, '%', 'on-time rate', 'crews at the gate when the shift starts']]
const TESTIMONIALS = [
  ['We used to call six contractors before every festive season. Now I post one requirement and the dock is staffed by Monday.', 'Neha Kulkarni', 'Suryodaya Logistics, Pune'],
  ['Attendance and billing finally match. I approve the week on Friday and the invoice has no surprises.', 'Farah Siddiqui', 'Meridian Tech Park, Hyderabad'],
  ['I saw the pay and the distance before I said yes. My overtime was on the payslip without asking anyone.', 'Ramesh Kumar', 'Forklift operator, Pune'],
]
const FAQS = [
  ['How quickly can workers start?', 'Most requirements in our active cities are filled within 48 hours. You can see each worker as soon as they are assigned.'],
  ['Do workers pay anything to join?', 'No. Joining, training and job offers are free for workers. Anyone asking for a fee in our name is not from WorkForce Connect.'],
  ['What do companies pay for?', 'Approved days and overtime at the daily rate you set, plus a service margin and GST. There are no joining fees.'],
  ['How do workers get paid?', 'Every week, straight to their bank account, with a payslip that shows PF, ESI and every deduction.'],
  ['What if I disagree with an attendance record?', 'Dispute it with a reason. It stays off your invoice until our team has settled it.'],
  ['What if someone does not work out?', 'Use “Request replacement” next to the worker’s name. They stay on site until we arrange someone else.'],
]
const reveal = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: 0.45, ease: 'easeOut' } }

const Heading = ({ title, text }) => (
  <motion.div {...reveal}>
    <h2 className="max-w-3xl text-3xl font-extrabold sm:text-5xl">{title}</h2>
    {text && <p className="mt-5 max-w-2xl text-lg text-muted">{text}</p>}
  </motion.div>
)

/** Hi-vis tape with recent activity. Can be paused, since it moves for longer than five seconds. */
function Tape() {
  const [paused, setPaused] = useState(false)
  return (
    <div className={`flex items-center bg-[#0a2e2e] text-white ${paused ? 'tape-paused' : ''}`}>
      <div className="min-w-0 flex-1 overflow-hidden">
        <div className="tape flex w-max py-3.5 text-sm font-semibold">
          {[0, 1].map((copy) => (
            <ul key={copy} className="flex" aria-hidden={copy === 1 || undefined}>
              {TAPE.map((text) => <li key={text} className="flex items-center gap-2.5 pr-12 whitespace-nowrap"><Check size={16} className="text-hivis" aria-hidden />{text}</li>)}
            </ul>
          ))}
        </div>
      </div>
      <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? 'Play the activity strip' : 'Pause the activity strip'} className="mx-2 flex size-9 shrink-0 items-center justify-center rounded-full hover:bg-white/15">{paused ? <Play size={16} aria-hidden /> : <Pause size={16} aria-hidden />}</button>
    </div>
  )
}

function Stat({ value, suffix, label, note }) {
  const [seen, setSeen] = useState(false)
  return (
    <motion.div onViewportEnter={() => setSeen(true)} viewport={{ once: true }} className="flex flex-col gap-3 border-t-4 border-[#0a2e2e] pt-5">
      <dt className="text-xl font-bold">{label}<span className="mt-1 block text-base font-normal">{note}</span></dt>
      <dd className="display order-first text-6xl font-extrabold sm:text-7xl">{seen ? <CountUp value={value} format={(n) => `${formatNumber(Math.round(n))}${suffix}`} /> : `0${suffix}`}</dd>
    </motion.div>
  )
}

export default function Landing() {
  const navigate = useNavigate()
  const [topic, setTopic] = useState('')
  const start = (role) => navigate(`/login?role=${role}`)
  return (
    <Site>
      <section className="mx-auto grid max-w-7xl items-end gap-10 px-5 pt-12 lg:grid-cols-[6fr_5fr] lg:gap-14 lg:pt-16">
        <motion.div className="self-center lg:pb-16" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h1 className="text-[2.6rem] leading-[1.03] font-extrabold text-primary sm:text-6xl xl:text-7xl">The right crew, at the gate, on time.</h1>
          <p className="mt-6 max-w-xl text-lg">We place verified guards, helpers, cooks, electricians and more at sites across India. Companies get crews they can count on. Workers see the pay before they say yes.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button size="lg" icon={Building2} onClick={() => start('company')}>I need workers</Button>
            <Button size="lg" variant="accent" icon={HardHat} onClick={() => start('worker')}>Find work</Button>
          </div>
          <p className="mt-6 text-muted">Free for workers, always. <Link to="/#safety" className="font-semibold text-primary underline underline-offset-4">Check a job offer</Link></p>
        </motion.div>
        <HeroScene />
      </section>
      <Tape />

      <Safety onReport={() => setTopic(FAKE_OFFER_TOPIC)} />

      <section aria-label="Our numbers" className="bg-hivis text-[#0a2e2e]">
        <dl className="mx-auto grid max-w-7xl gap-10 px-5 py-16 md:grid-cols-3 lg:py-20">{STATS.map(([value, suffix, label, note]) => <Stat key={label} {...{ value, suffix, label, note }} />)}</dl>
      </section>

      <section id="services" className="mx-auto max-w-7xl scroll-mt-18 px-5 py-20 lg:py-28">
        <Heading title="Everything between “we need people” and “everyone is paid”" text="Use one service or all five. They share the same records, so nothing has to be typed twice." />
        <Services />
      </section>

      <section id="how" className="scroll-mt-18 border-y bg-surface">
        <div className="mx-auto max-w-7xl px-5 py-20 lg:py-28">
          <Heading title="How it works: follow one shift" text="You post a requirement and we match verified workers. From there, every day of work moves through the same five steps." />
          <WorkingDay />
        </div>
      </section>

      <section id="roles" className="mx-auto max-w-7xl scroll-mt-18 px-5 pt-20 lg:pt-28">
        <Heading title="Six roles, clearly defined" text="Clients and workers see the same duties, safety gear and pay, so nobody is surprised on day one." />
        <Skills />
      </section>

      <section id="cost" className="mx-auto max-w-7xl scroll-mt-18 px-5 py-20 lg:py-28">
        <Heading title="Know the cost before you call" text="Move the sliders. The figures follow the same rules as the invoices and payslips inside the app." />
        <CostCalculator />
      </section>

      <section id="insights" className="scroll-mt-18 border-y bg-raised">
        <div className="mx-auto max-w-7xl px-5 py-20 lg:py-28">
          <Heading title="Worth knowing before your next shift" />
          <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-[3fr_2fr]">
            {INSIGHTS.map((a, i) => (
              <motion.article key={a.slug} {...reveal} className={`group relative flex overflow-hidden rounded-3xl bg-surface transition-shadow hover:shadow-xl ${i ? 'flex-col sm:flex-row md:flex-col lg:flex-row' : 'flex-col md:col-span-2 lg:col-span-1 lg:row-span-2'}`}>
                <div className={`shrink-0 overflow-hidden ${i ? 'h-44 sm:h-auto sm:w-44 md:h-44 md:w-auto lg:h-auto lg:w-44' : 'h-56 sm:h-80'}`}><InsightCover kind={a.cover} className="h-full transition-transform duration-500 group-hover:scale-105" /></div>
                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <p className="text-sm text-muted">{a.topic}, {a.minutes} minute read</p>
                  <h3 className={`mt-2 font-bold ${i ? 'text-xl' : 'text-2xl sm:text-3xl'}`}><Link to={`/insights/${a.slug}`} className="after:absolute after:inset-0">{a.title}</Link></h3>
                  <p className="mt-2 text-muted">{a.summary}</p>
                  <span className="mt-auto inline-flex items-center gap-2 pt-5 font-semibold text-primary" aria-hidden>Read it<ArrowRight size={18} className="transition-transform group-hover:translate-x-1.5" /></span>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section id="stories" className="mx-auto max-w-7xl scroll-mt-18 px-5 py-20 lg:py-28">
        <h2 className="sr-only">What people say</h2>
        <div className="grid gap-12 lg:grid-cols-[3fr_2fr] lg:gap-20">
          {[TESTIMONIALS.slice(0, 1), TESTIMONIALS.slice(1)].map((group, column) => (
            <div key={column} className={column ? 'divide-y border-y' : ''}>
              {group.map(([quote, name, role]) => (
                <motion.figure key={name} {...reveal} className={column ? 'py-8' : ''}>
                  <blockquote className={column ? 'text-xl' : 'display text-3xl leading-tight font-bold text-primary sm:text-5xl'}>“{quote}”</blockquote>
                  <figcaption className="mt-6 flex items-center gap-3"><Avatar name={name} size="md" /><span><span className="block font-semibold">{name}</span><span className="text-sm text-muted">{role}</span></span></figcaption>
                </motion.figure>
              ))}
            </div>
          ))}
        </div>
      </section>

      <section id="faq" className="mx-auto grid max-w-7xl scroll-mt-18 gap-8 px-5 pb-20 lg:grid-cols-[2fr_3fr] lg:pb-28">
        <Heading title="Good questions" text="If yours is not here, send us a message below." />
        <Faq items={FAQS} />
      </section>

      <Contact topic={topic} />
    </Site>
  )
}
