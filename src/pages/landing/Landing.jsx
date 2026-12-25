import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useScroll, useSpring } from 'framer-motion'
import { ArrowRight, Building2, Check, FileBadge, FileCheck2, HardHat, HeartPulse, Landmark, MapPin, Pause, PiggyBank, Play, Quote, ShieldCheck, Star } from 'lucide-react'
import CountUp from '../../components/animations/CountUp'
import SitePlan from '../../components/animations/SitePlan'
import Avatar from '../../components/ui/Avatar'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Faq from '../../components/ui/Faq'
import Logo from '../../components/ui/Logo'
import { CITIES, ISSUER } from '../../data/constants'
import { ROLES } from '../../routes/roles'
import { useStore } from '../../store/useStore'
import { formatNumber } from '../../utils/format'
import CostCalculator from './CostCalculator'
import Skills from './Skills'
import WorkingDay from './WorkingDay'

const TAPE = ['3 of 3 forklift operators on site, Chakan', 'Night guards checked in, Gachibowli Tower B', '2 cooks deployed, Peenya canteen', 'Weekly payslips released to 11 workers', 'Electrician assigned in 4 hours, Oragadam', 'Replacement on site next morning, Andheri East']
const PORTALS = [
  ['company', Building2, 'For companies', 'Staff a site without chasing contractors.', ['Post a requirement in three short steps', 'See who is coming, with their attendance and punctuality', 'Approve or dispute any day before it is billed', 'Ask for a replacement in one tap', 'Pay one weekly GST invoice and keep the receipt'], 'Hire workers'],
  ['worker', HardHat, 'For workers', 'Know the job and the pay before you say yes.', ['Offers show distance, duties and weekly take-home pay', 'Check in from your phone with location and selfie', 'Overtime is counted automatically', 'Download a payslip every week', 'Use the whole app in English or हिंदी'], 'Find work'],
  ['admin', ShieldCheck, 'For our operations team', 'Every site, shift and rupee in one view.', ['A daily list of what needs attention', 'Match scores that show their working', 'Attendance by week, with location and photo', 'Invoices, payouts, PDF and Excel exports', 'A complaints board with full history'], 'See the admin view'],
]
const CHECKS = [
  [FileBadge, 'Aadhaar and PAN', 'Identity is confirmed before a worker can be assigned.'],
  [ShieldCheck, 'Police verification', 'Tracked with its status, so an expired record is easy to spot.'],
  [Landmark, 'Bank account', 'Wages go to the worker’s own account, never through a middleman.'],
  [PiggyBank, 'Provident fund', '12% of basic pay is set aside, with the UAN on every payslip.'],
  [HeartPulse, 'ESI health cover', '0.75% of gross pay, for workers under the ₹21,000 limit.'],
  [FileCheck2, 'GST invoice', 'Wages, margin and tax are shown on separate lines.'],
]
const STATS = [[2400, '+', 'verified workers'], [18, '', 'cities'], [98, '%', 'on-time deployment']]
const TESTIMONIALS = [
  ['We used to call six contractors before every festive season. Now I post one requirement and the dock is staffed by Monday.', 'Neha Kulkarni', 'Suryodaya Logistics, Pune'],
  ['Attendance and billing finally match. I approve the week on Friday and the invoice has no surprises.', 'Farah Siddiqui', 'Meridian Tech Park, Hyderabad'],
  ['When a cook fell ill, we had a verified replacement in the canteen the next morning.', 'Prasad Shetty', 'Nilgiri Fresh Foods, Bengaluru'],
]
const FAQS = [
  ['How quickly can workers start?', 'Most requirements in our active cities are filled within 48 hours. You can see each worker as soon as they are assigned.'],
  ['Are the workers verified?', 'Yes. We check Aadhaar, PAN, bank details and police verification before anyone is deployed.'],
  ['What do I pay for?', 'Approved days and overtime at the daily rate you set, plus a service margin and GST. There are no joining fees.'],
  ['How do workers get paid?', 'Every week, straight to their bank account, with a payslip that shows PF, ESI and every deduction.'],
  ['How is overtime charged?', 'Hours above 8 in a day are paid at 1.5 times the hourly rate. They appear on their own line in the invoice and the payslip.'],
  ['What if I disagree with an attendance record?', 'Dispute it with a reason. It stays off your invoice until our team has settled it.'],
  ['What if someone does not work out?', 'Use “Request replacement” next to the worker’s name. They stay on site until we arrange someone else.'],
]
const LINKS = [
  ['For companies', [['Hire workers', '/login?role=company'], ['How it works', '#how'], ['Cost calculator', '#cost'], ['Client stories', '#stories']]],
  ['For workers', [['Find work', '/login?role=worker'], ['Roles and pay', '#roles'], ['Common questions', '#faq']]],
  ['Platform', [['Admin login', '/login?role=admin'], ['Checks and compliance', '#compliance'], ['Our numbers', '#trust']]],
]

const reveal = { initial: { opacity: 0, y: 16 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: 0.4 } }

function Stat({ value, suffix, label }) {
  const [seen, setSeen] = useState(false)
  return (
    <motion.div onViewportEnter={() => setSeen(true)} viewport={{ once: true }}>
      <p className="text-4xl font-bold text-hivis sm:text-5xl">
        {seen ? <CountUp value={value} format={(n) => `${formatNumber(Math.round(n))}${suffix}`} /> : `0${suffix}`}
      </p>
      <p className="mt-1 text-white/75">{label}</p>
    </motion.div>
  )
}

/** Hi-vis tape with recent activity. Can be paused, since it moves for longer than five seconds. */
function Tape() {
  const [paused, setPaused] = useState(false)
  return (
    <div className={`flex items-center bg-hivis text-teal ${paused ? 'tape-paused' : ''}`}>
      <div className="min-w-0 flex-1 overflow-hidden">
        <div className="tape flex w-max py-3 text-sm font-semibold">
          {[0, 1].map((copy) => (
            <ul key={copy} className="flex" aria-hidden={copy === 1 || undefined}>
              {TAPE.map((text) => <li key={text} className="flex items-center gap-2.5 pr-12 whitespace-nowrap"><Check size={16} aria-hidden />{text}</li>)}
            </ul>
          ))}
        </div>
      </div>
      <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? 'Play the activity strip' : 'Pause the activity strip'} className="mx-2 flex size-9 shrink-0 items-center justify-center rounded-full hover:bg-teal/10">
        {paused ? <Play size={16} aria-hidden /> : <Pause size={16} aria-hidden />}
      </button>
    </div>
  )
}

/** Hero picture: one shift being filled, in the product's own visual language. */
function ShiftBoard() {
  const crew = [['Ramesh Kumar', '05:52'], ['Sandeep Jadhav', '05:57'], ['Vijay Pawar', '06:00']]
  return (
    <div className="rounded-3xl bg-surface p-5 text-ink shadow-2xl sm:p-6" aria-hidden>
      <div className="flex items-start justify-between gap-3">
        <div><p className="text-lg font-semibold">Forklift crew, Gate 2</p><p className="text-sm text-muted">Morning shift, 06:00 to 14:00</p></div>
        <Badge status="Filled" />
      </div>
      <div className="mt-5 h-2 overflow-hidden rounded-full bg-line">
        <motion.div className="h-full rounded-full bg-hivis" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 1.4, delay: 0.4 }} />
      </div>
      <ul className="mt-2 divide-y">
        {crew.map(([name, time], i) => (
          <motion.li key={name} className="flex items-center gap-3 py-3" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 + i * 0.35 }}>
            <Avatar name={name} size="md" />
            <span className="flex-1 font-medium">{name}<span className="block text-xs font-normal text-muted">Checked in at {time}</span></span>
            <span className="flex size-7 items-center justify-center rounded-full bg-emerald-100 text-emerald-800"><Check size={16} /></span>
          </motion.li>
        ))}
      </ul>
    </div>
  )
}

export default function Landing() {
  const session = useStore((s) => s.session)
  const navigate = useNavigate()
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28 })
  const start = (role) => navigate(`/login?role=${role}`)

  return (
    <div className="bg-surface">
      <motion.div className="fixed inset-x-0 top-0 z-30 h-1 origin-left bg-hivis" style={{ scaleX: progress }} aria-hidden />
      <header className="sticky top-0 z-20 bg-side/95 text-white backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-4 px-5">
          <Logo className="text-base sm:text-lg" />
          <nav aria-label="Main" className="flex items-center gap-6 text-sm font-medium">
            <a href="#how" className="hidden text-white/80 hover:text-white md:block">How it works</a>
            <a href="#roles" className="hidden text-white/80 hover:text-white md:block">Roles and rates</a>
            <a href="#cost" className="hidden text-white/80 hover:text-white md:block">Cost</a>
            <a href="#compliance" className="hidden text-white/80 hover:text-white lg:block">Compliance</a>
            <a href="#faq" className="hidden text-white/80 hover:text-white md:block">Questions</a>
            <Link to={session ? ROLES[session.role].home : '/login'} className="rounded-xl border border-white/30 px-4 py-2 whitespace-nowrap hover:bg-white/10">
              {session ? 'Open dashboard' : 'Log in'}
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden bg-side text-white">
          <SitePlan />
          <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 pt-10 pb-16 lg:grid-cols-[6fr_5fr] lg:pt-16 lg:pb-24">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
              <h1 className="text-4xl leading-[1.1] font-bold sm:text-6xl">Right workers, on time, every shift.</h1>
              <p className="mt-5 max-w-lg text-lg text-white/80">Verified guards, helpers, cooks, electricians and more for your site, with attendance, payroll and billing handled for you.</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button variant="accent" size="lg" icon={Building2} onClick={() => start('company')}>I need workers</Button>
                <Button size="lg" icon={HardHat} className="border border-white/40 bg-transparent! text-white! hover:bg-white/10!" onClick={() => start('worker')}>I want to work with you</Button>
              </div>
              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/80">
                {['KYC-verified workers', 'PF and ESI included', 'No joining fee'].map((text) => <li key={text} className="flex items-center gap-2"><Check size={16} className="text-hivis" aria-hidden />{text}</li>)}
              </ul>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 40, rotate: 2 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ duration: 0.6, delay: 0.15, ease: 'easeOut' }}><ShiftBoard /></motion.div>
          </div>
        </section>
        <Tape />

        <section id="how" className="scroll-mt-18 bg-page">
          <div className="mx-auto max-w-6xl px-5 py-20">
            <h2 className="max-w-2xl text-3xl font-bold sm:text-4xl">Follow one shift, from the gate to the bank</h2>
            <p className="mt-4 max-w-2xl text-lg text-muted">Post a requirement and we match verified workers by skill, distance and rating. From there, every day of work moves through the same five steps.</p>
            <WorkingDay />
          </div>
        </section>

        <section id="roles" className="mx-auto max-w-6xl scroll-mt-18 px-5 py-20">
          <h2 className="text-3xl font-bold sm:text-4xl">Six roles, clearly defined</h2>
          <p className="mt-4 max-w-2xl text-lg text-muted">Clients and workers see the same duties, safety gear and pay, so nobody is surprised on day one.</p>
          <Skills />
        </section>

        <section id="trust" className="scroll-mt-18 bg-teal text-white">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 lg:grid-cols-[2fr_3fr] lg:items-center">
            <h2 className="text-3xl font-bold">Sites across India already count on us</h2>
            <div className="grid gap-8 sm:grid-cols-3">
              {STATS.map(([value, suffix, label]) => <Stat key={label} value={value} suffix={suffix} label={label} />)}
            </div>
          </div>
        </section>

        <section id="cost" className="mx-auto max-w-6xl scroll-mt-18 px-5 py-20">
          <h2 className="text-3xl font-bold sm:text-4xl">Work out the cost before you call</h2>
          <p className="mt-4 max-w-2xl text-lg text-muted">Move the sliders. The figures use the same rules as the invoices and payslips inside the app.</p>
          <CostCalculator />
        </section>

        <section className="bg-page">
          <div className="mx-auto max-w-6xl px-5 py-20">
            <h2 className="text-3xl font-bold sm:text-4xl">Three views of the same record</h2>
            <div className="mt-10 divide-y border-y">
              {PORTALS.map(([role, Icon, title, line, points, cta]) => (
                <motion.article key={role} {...reveal} className="grid gap-6 py-10 lg:grid-cols-[2fr_3fr]">
                  <div>
                    <Icon size={32} className="text-primary" aria-hidden />
                    <h3 className="mt-4 text-2xl font-bold">{title}</h3>
                    <p className="mt-2 max-w-sm text-muted">{line}</p>
                    <button type="button" onClick={() => start(role)} className="group mt-5 inline-flex items-center gap-2 font-semibold text-primary hover:underline">{cta}<ArrowRight size={18} className="transition-transform group-hover:translate-x-1" aria-hidden /></button>
                  </div>
                  <ul className="grid content-center gap-3 sm:grid-cols-2">
                    {points.map((point) => <li key={point} className="flex gap-3"><Check size={18} className="mt-0.5 shrink-0 text-success" aria-hidden />{point}</li>)}
                  </ul>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        <section id="compliance" className="mx-auto max-w-6xl scroll-mt-18 px-5 py-20">
          <h2 className="text-3xl font-bold sm:text-4xl">Checked before the first shift</h2>
          <p className="mt-4 max-w-2xl text-lg text-muted">Documents, statutory deductions and tax are part of every deployment, not an extra.</p>
          <dl className="mt-10 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {CHECKS.map(([Icon, title, text], i) => (
              <motion.div key={title} {...reveal} transition={{ duration: 0.4, delay: (i % 3) * 0.1 }} className="flex gap-4">
                <Icon size={26} className="mt-0.5 shrink-0 text-primary" aria-hidden />
                <div><dt className="font-semibold">{title}</dt><dd className="mt-1 text-muted">{text}</dd></div>
              </motion.div>
            ))}
          </dl>
        </section>

        <section id="stories" className="mx-auto max-w-6xl scroll-mt-18 px-5 pb-20">
          <h2 className="text-3xl font-bold sm:text-4xl">What site managers say</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map(([quote, name, company], i) => (
              <motion.figure key={name} {...reveal} transition={{ duration: 0.4, delay: i * 0.1 }} whileHover={{ y: -6 }} className="flex flex-col rounded-2xl border p-6 shadow-card">
                <Quote size={24} className="text-hivis" aria-hidden />
                <blockquote className="mt-4 flex-1">{quote}</blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <Avatar name={name} size="md" />
                  <span className="text-sm"><span className="block font-semibold">{name}</span><span className="text-muted">{company}</span></span>
                  <span className="ml-auto flex items-center gap-1 text-sm font-semibold"><Star size={14} className="fill-hivis text-hivis" aria-hidden />5.0</span>
                </figcaption>
              </motion.figure>
            ))}
          </div>
        </section>

        <section id="faq" className="scroll-mt-18 bg-page">
          <div className="mx-auto grid max-w-6xl gap-8 px-5 py-20 lg:grid-cols-[2fr_3fr]">
            <div>
              <h2 className="text-3xl font-bold">Questions, answered</h2>
              <p className="mt-3 max-w-sm text-muted">Still unsure? Log in and look around. Everything in this demo is clickable.</p>
              <Button className="mt-6" onClick={() => start('company')}>Post a requirement</Button>
            </div>
            <Faq items={FAQS} />
          </div>
        </section>

        <section className="relative overflow-hidden bg-teal text-white">
          <SitePlan className="opacity-70" />
          <motion.div {...reveal} className="relative mx-auto flex max-w-6xl flex-col items-start gap-8 px-5 py-20 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="max-w-xl text-3xl font-bold sm:text-4xl">Your next shift could be filled by Monday</h2>
              <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-white/80">{CITIES.map((city) => <span key={city} className="inline-flex items-center gap-1.5"><MapPin size={16} className="text-hivis" aria-hidden />{city}</span>)}<span>and 13 more cities</span></p>
            </div>
            <Button variant="accent" size="lg" icon={Building2} onClick={() => start('company')}>Post a requirement</Button>
          </motion.div>
        </section>
      </main>

      <footer className="bg-side text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[2fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm text-white/70">{ISSUER.address}</p>
            <p className="mt-2 text-sm text-white/70">{ISSUER.email}</p>
          </div>
          {LINKS.map(([title, links]) => (
            <nav key={title} aria-label={title}>
              <h2 className="text-sm font-semibold">{title}</h2>
              <ul className="mt-3 space-y-2 text-sm text-white/70">
                {links.map(([label, to]) => (
                  <li key={label}>{to.startsWith('#') ? <a href={to} className="hover:text-white">{label}</a> : <Link to={to} className="hover:text-white">{label}</Link>}</li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="border-t border-white/15 px-5 py-5 text-center text-sm text-white/60">Demo website. The companies, people, quotes and figures are fictional.</p>
      </footer>
    </div>
  )
}
