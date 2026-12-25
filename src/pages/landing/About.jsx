import { useState } from 'react'
import { motion } from 'framer-motion'
import kitchen from '../../assets/photos/kitchen.webp'
import forklift from '../../assets/photos/forklift.webp'
import CountUp from '../../components/animations/CountUp'
import Avatar from '../../components/ui/Avatar'
import { formatNumber } from '../../utils/format'
import HeroScene from './HeroScene'
import { PageBanner, reveal, SectionTitle, TalkToUs, WIDTH } from './parts'
import Site from './Site'

const STATS = [[2400, '+', 'workers placed'], [140, '', 'active sites'], [98, '%', 'on-time rate']]
const STORIES = [
  ['We used to call six contractors before every festive season. Now I post one requirement and the dock is staffed by Monday.', 'Neha Kulkarni', 'Suryodaya Logistics, Pune'],
  ['Attendance and billing finally match. I approve the week on Friday and the invoice has no surprises.', 'Farah Siddiqui', 'Meridian Tech Park, Hyderabad'],
  ['I saw the pay and the distance before I said yes. My overtime was on the payslip without asking anyone.', 'Ramesh Kumar', 'Forklift operator, Pune'],
]

function Stat({ value, suffix, label }) {
  const [seen, setSeen] = useState(false)
  return (
    <motion.div onViewportEnter={() => setSeen(true)} viewport={{ once: true }} className="flex flex-col-reverse gap-2 text-center">
      <dt className="text-lg">{label}</dt>
      <dd className="text-6xl font-extrabold">{seen ? <CountUp value={value} format={(n) => `${formatNumber(Math.round(n))}${suffix}`} /> : `0${suffix}`}</dd>
    </motion.div>
  )
}

export default function About() {
  return (
    <Site title="About us">
      <PageBanner title="About us" text="We think contract work should be simple to arrange, fairly paid and easy to check." />
      <section className={`${WIDTH} grid items-center gap-10 py-16 lg:grid-cols-2 lg:gap-16 lg:py-20`}>
        <motion.div {...reveal}>
          <h2 className="text-3xl font-bold">One record that everyone can trust</h2>
          <p className="mt-5 text-lg">Contract staffing often runs on phone calls, paper registers and guesswork. Workers are unsure what they will be paid. Site managers are unsure who is coming.</p>
          <p className="mt-4 text-lg">WorkForce Connect replaces that with one shared record. A check-in at the gate becomes an approved day, then a line on an invoice, then money in a worker’s account.</p>
        </motion.div>
        <motion.div {...reveal} className="overflow-hidden rounded-2xl"><HeroScene /></motion.div>
      </section>
      <section aria-label="Our numbers" className="brand-gradient text-white"><dl className={`${WIDTH} grid gap-10 py-14 sm:grid-cols-3`}>{STATS.map(([value, suffix, label]) => <Stat key={label} {...{ value, suffix, label }} />)}</dl></section>
      <section className={`${WIDTH} grid gap-8 py-16 md:grid-cols-2 lg:py-20`}>
        {[[forklift, 'For companies', 'Crews that turn up, attendance you can check, and one clear invoice every week.'], [kitchen, 'For workers', 'Pay shown before you accept, overtime counted, and a payslip every week in English or हिंदी.']].map(([photo, title, text]) => (
          <motion.div key={title} {...reveal}><img src={photo} alt="" width="900" height="600" loading="lazy" className="h-72 w-full rounded-2xl object-cover" /><h2 className="mt-6 text-2xl font-bold">{title}</h2><p className="mt-2 text-lg text-muted">{text}</p></motion.div>
        ))}
      </section>
      <section id="stories" className="scroll-mt-20 bg-raised">
        <div className={`${WIDTH} py-16 lg:py-20`}>
          <SectionTitle center title="What people say" />
          <div className="mt-12 grid gap-8 lg:grid-cols-3">
            {STORIES.map(([quote, name, role], i) => (
              <motion.figure key={name} {...reveal} transition={{ duration: 0.45, delay: i * 0.1 }} className="flex flex-col rounded-2xl bg-surface p-7 shadow-card">
                <blockquote className="flex-1 text-lg">“{quote}”</blockquote>
                <figcaption className="mt-6 flex items-center gap-3"><Avatar name={name} size="md" /><span><span className="block font-bold">{name}</span><span className="text-sm text-muted">{role}</span></span></figcaption>
              </motion.figure>
            ))}
          </div>
        </div>
      </section>
      <TalkToUs />
    </Site>
  )
}
