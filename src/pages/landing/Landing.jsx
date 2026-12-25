import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Building2, CalendarCheck, Check, ClipboardList, HardHat, Quote, Star, UserCheck } from 'lucide-react'
import CountUp from '../../components/animations/CountUp'
import Avatar from '../../components/ui/Avatar'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Faq from '../../components/ui/Faq'
import Logo from '../../components/ui/Logo'
import { ISSUER } from '../../data/constants'
import { ROLES } from '../../routes/roles'
import { useStore } from '../../store/useStore'
import { formatNumber } from '../../utils/format'

const STEPS = [
  [ClipboardList, 'Post your requirement', 'Tell us the skill, shift, site and daily rate. It takes under two minutes.'],
  [UserCheck, 'We match and deploy', 'We rank KYC-verified workers by skill, distance and rating, then confirm who is coming.'],
  [CalendarCheck, 'Track attendance and pay', 'Workers check in at the site. You approve the days, and one weekly invoice covers everyone.'],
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
  ['What if someone does not work out?', 'Use “Request replacement” next to the worker’s name. They stay on site until we arrange someone else.'],
]
const LINKS = [
  ['For companies', [['Hire workers', '/login?role=company'], ['How it works', '#how'], ['Client stories', '#stories']]],
  ['For workers', [['Find work', '/login?role=worker'], ['Common questions', '#faq']]],
  ['Platform', [['Admin login', '/login?role=admin'], ['Why trust us', '#trust']]],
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
  const start = (role) => navigate(`/login?role=${role}`)

  return (
    <div className="bg-surface">
      <header className="bg-side text-white">
        <div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-4 px-5">
          <Logo className="text-base sm:text-lg" />
          <nav aria-label="Main" className="flex items-center gap-6 text-sm font-medium">
            <a href="#how" className="hidden text-white/80 hover:text-white md:block">How it works</a>
            <a href="#stories" className="hidden text-white/80 hover:text-white md:block">Client stories</a>
            <a href="#faq" className="hidden text-white/80 hover:text-white md:block">Questions</a>
            <Link to={session ? ROLES[session.role].home : '/login'} className="rounded-xl border border-white/30 px-4 py-2 whitespace-nowrap hover:bg-white/10">
              {session ? 'Open dashboard' : 'Log in'}
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="bg-side text-white">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-10 pb-16 lg:grid-cols-[6fr_5fr] lg:pt-16 lg:pb-24">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
              <h1 className="text-4xl leading-[1.1] font-bold sm:text-6xl">Right workers, on time, every shift.</h1>
              <p className="mt-5 max-w-lg text-lg text-white/80">Verified guards, helpers, cooks, electricians and more for your site, with attendance, payroll and billing handled for you.</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button variant="accent" size="lg" icon={Building2} onClick={() => start('company')}>I need workers</Button>
                <Button size="lg" icon={HardHat} className="border border-white/40 bg-transparent! text-white! hover:bg-white/10!" onClick={() => start('worker')}>I want to work with you</Button>
              </div>
            </motion.div>
            <ShiftBoard />
          </div>
        </section>
        <div className="h-2 bg-hivis" />

        <section id="how" className="mx-auto max-w-6xl scroll-mt-6 px-5 py-20">
          <h2 className="text-3xl font-bold">How it works</h2>
          <ol className="mt-10 grid gap-10 md:grid-cols-3">
            {STEPS.map(([Icon, title, text], i) => (
              <motion.li key={title} {...reveal} transition={{ duration: 0.4, delay: i * 0.12 }}>
                <span className="flex items-center gap-4">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-primary-soft text-primary"><Icon size={24} aria-hidden /></span>
                  <span className="text-3xl font-bold text-muted/60">{i + 1}</span>
                </span>
                <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-muted">{text}</p>
              </motion.li>
            ))}
          </ol>
        </section>

        <section id="trust" className="scroll-mt-6 bg-teal text-white">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 lg:grid-cols-[2fr_3fr] lg:items-center">
            <h2 className="text-3xl font-bold">Sites across India already count on us</h2>
            <div className="grid gap-8 sm:grid-cols-3">
              {STATS.map(([value, suffix, label]) => <Stat key={label} value={value} suffix={suffix} label={label} />)}
            </div>
          </div>
        </section>

        <section id="stories" className="mx-auto max-w-6xl scroll-mt-6 px-5 py-20">
          <h2 className="text-3xl font-bold">What site managers say</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map(([quote, name, company], i) => (
              <motion.figure key={name} {...reveal} transition={{ duration: 0.4, delay: i * 0.1 }} className="flex flex-col rounded-2xl border p-6 shadow-card">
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

        <section id="faq" className="scroll-mt-6 bg-page">
          <div className="mx-auto grid max-w-6xl gap-8 px-5 py-20 lg:grid-cols-[2fr_3fr]">
            <div>
              <h2 className="text-3xl font-bold">Questions, answered</h2>
              <p className="mt-3 max-w-sm text-muted">Still unsure? Log in and look around. Everything in this demo is clickable.</p>
              <Button className="mt-6" onClick={() => start('company')}>Post a requirement</Button>
            </div>
            <Faq items={FAQS} />
          </div>
        </section>
      </main>

      <footer className="bg-side text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[2fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm text-white/70">{ISSUER.address}</p>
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
