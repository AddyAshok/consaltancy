import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import hero from '../../assets/photos/hero.webp'
import laptop from '../../assets/photos/laptop.webp'
import CountUp from '../../components/animations/CountUp'
import { INSIGHTS } from '../../data/insights'
import { SERVICES } from '../../data/services'
import InsightCover from './InsightCover'
import { Bands, PillLink, reveal, SectionTitle, TalkToUs, WIDTH } from './parts'
import Site from './Site'

const Arrow = ({ icon: Icon, label, ...props }) => (
  <button type="button" aria-label={label} className="flex size-12 items-center justify-center rounded-full border-2 text-primary transition hover:border-primary hover:bg-primary hover:text-on-primary" {...props}><Icon size={22} aria-hidden /></button>
)

function Hero() {
  return (
    <section className="brand-gradient relative overflow-hidden text-white">
      <div className={`${WIDTH} grid items-center gap-8 lg:min-h-[31rem] lg:grid-cols-[11fr_9fr]`}>
        <motion.div className="relative z-1 pt-12 lg:py-16" initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.55, ease: 'easeOut' }}>
          <h1 className="text-4xl leading-tight font-bold sm:text-5xl">The right crew for your site. The right job for your skills.</h1>
          <p className="mt-5 max-w-xl text-lg">WorkForce Connect places verified guards, helpers, cooks, electricians and more at sites across India, and looks after attendance, pay and billing every week.</p>
          <div className="mt-8 flex flex-wrap gap-4"><PillLink to="/login?role=company">I need workers</PillLink><PillLink to="/jobs" tone="white">Find work</PillLink></div>
        </motion.div>
        <div className="relative h-80 sm:h-96 lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[46%]">
          <motion.div className="absolute -inset-x-5 top-0 bottom-0 overflow-hidden rounded-t-[46%] border-t-8 border-hivis lg:inset-x-0 lg:-top-24 lg:-bottom-24 lg:rounded-t-none lg:rounded-l-[50%] lg:border-t-0 lg:border-l-[10px]" initial={{ opacity: 0, x: 80 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, ease: 'easeOut' }}>
            <motion.img src={hero} alt="A site worker in a white hard hat and orange safety vest looks over a construction site" width="1024" height="683" className="size-full object-cover object-[72%_50%]" initial={{ scale: 1.15 }} animate={{ scale: 1 }} transition={{ duration: 2.4, ease: 'easeOut' }} />
          </motion.div>
        </div>
      </div>
    </section>
  )
}

function ScamNotice() {
  return (
    <section className="bg-raised">
      <div className={`${WIDTH} py-16 lg:py-20`}>
        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
          <motion.div {...reveal} className="relative overflow-hidden rounded-2xl">
            <img src={laptop} alt="Two people check an offer together on a laptop" width="900" height="587" loading="lazy" className="h-72 w-full object-cover sm:h-80" />
            <div className="hazard absolute inset-x-0 bottom-0 h-4" aria-hidden />
          </motion.div>
          <motion.div {...reveal}>
            <h2 className="text-2xl font-bold sm:text-3xl">Fake job offers: please read this first</h2>
            <p className="mt-4 text-lg">Some people pretend to recruit for well-known companies. They send convincing letters, then ask for money. We never charge anyone for a job, at any step.</p>
            <div className="mt-7"><PillLink to="/stay-safe" small>Check a job offer</PillLink></div>
          </motion.div>
        </div>
        <motion.div {...reveal} className="mt-10 grid gap-8 md:grid-cols-2">
          {[
            ['How we work', ['Joining, training, uniforms and interviews are free.', 'Real offers appear inside the worker app.', 'You see the site, shift and daily pay before you accept.', 'We never ask for an OTP, PIN or card number.']],
            ['If an offer looks wrong', ['Do not pay, and do not send your documents.', 'Keep the messages, numbers and payment details.', 'Report it to us from the contact page.', 'If you have lost money, call the cybercrime helpline on 1930.']],
          ].map(([title, points]) => (
            <div key={title}><h3 className="text-lg font-bold">{title}</h3><ul className="mt-3 list-disc space-y-2 pl-5 marker:text-warn">{points.map((p) => <li key={p}>{p}</li>)}</ul></div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

function BigNumber() {
  const [seen, setSeen] = useState(false)
  return (
    <motion.section className="relative overflow-hidden bg-surface" onViewportEnter={() => setSeen(true)} viewport={{ once: true, margin: '-100px' }}>
      <Bands opacity={0.13} />
      <div className={`relative ${WIDTH} grid items-center gap-10 py-20 lg:grid-cols-2 lg:py-28`}>
        <h2 className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <span className="text-8xl font-extrabold text-primary sm:text-9xl">{seen ? <CountUp value={98} format={(n) => `${Math.round(n)}%`} /> : '0%'}</span>
          <span className="max-w-64 text-3xl leading-tight font-bold sm:text-4xl">of our crews start on time</span>
        </h2>
        <motion.div {...reveal}>
          <p className="text-lg">More than 2,400 workers placed at 140 active sites, from warehouses to hospital wards. Every check-in records the time and place, so you always know who is there.</p>
          <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row lg:flex-col xl:flex-row"><PillLink to="/login?role=company">Find workers</PillLink><PillLink to="/jobs">Find work</PillLink></div>
        </motion.div>
      </div>
    </motion.section>
  )
}

function ServiceCarousel() {
  const track = useRef(null)
  const move = (direction) => {
    const el = track.current
    const step = el.firstElementChild.getBoundingClientRect().width + 32
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4
    const left = direction > 0 && atEnd ? 0 : direction < 0 && el.scrollLeft < 4 ? el.scrollWidth : el.scrollLeft + direction * step
    el.scrollTo({ left, behavior: 'smooth' })
  }
  return (
    <section aria-label="Our services" className="bg-raised">
      <div className={`${WIDTH} py-16 lg:py-20`}>
        <SectionTitle center title="Everything your site needs to stay staffed" text="From the first requirement to the weekly payslip. Use one service or all five." />
        <ul ref={track} tabIndex={0} aria-label="Services, scroll sideways" className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-8 overflow-x-auto pb-4">
          {SERVICES.map((s, i) => (
            <motion.li key={s.id} {...reveal} transition={{ duration: 0.45, delay: Math.min(i, 2) * 0.12 }} className="group relative flex w-[82%] shrink-0 snap-start flex-col text-center sm:w-[46%] lg:w-[calc((100%-4rem)/3)]">
              <div className="relative overflow-hidden rounded-2xl">
                <img src={s.photo} alt="" width="900" height="600" loading="lazy" className="h-52 w-full object-cover transition-transform duration-500 group-hover:scale-107" />
                <svg viewBox="0 0 300 160" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden><path d={i % 2 ? 'M300 34H150a46 46 0 0 0 0 92h30' : 'M0 34h170a46 46 0 0 1 46 46v80'} fill="none" stroke="#f5b324" strokeWidth="7" vectorEffect="non-scaling-stroke" /></svg>
              </div>
              <h3 className="mt-7 text-xl font-bold text-primary">{s.name}</h3>
              <p className="mt-3 mb-6 px-4 text-muted">{s.line}</p>
              <Link to={`/services#${s.id}`} className="mt-auto inline-flex items-center justify-center gap-2 font-bold tracking-wide text-primary uppercase after:absolute after:inset-0">Learn more<span className="sr-only"> about {s.name.toLowerCase()}</span><ArrowRight size={18} className="transition-transform group-hover:translate-x-1.5" aria-hidden /></Link>
            </motion.li>
          ))}
        </ul>
        <div className="mt-8 flex justify-center gap-3"><Arrow icon={ChevronLeft} label="Previous services" onClick={() => move(-1)} /><Arrow icon={ChevronRight} label="Next services" onClick={() => move(1)} /></div>
      </div>
    </section>
  )
}

function InsightSlider() {
  const [index, setIndex] = useState(0)
  const article = INSIGHTS[index]
  const move = (step) => setIndex((index + step + INSIGHTS.length) % INSIGHTS.length)
  return (
    <section aria-label="Insights" className="bg-surface">
      <div className={`${WIDTH} py-16 lg:py-20`}>
        <SectionTitle center title="Useful reading for sites and workers" text="Short, practical guides on hiring, pay and staying safe." />
        <div className="mx-auto mt-10 max-w-5xl">
          <div className="mb-5 flex items-center justify-between gap-4">
            <Link to="/insights" className="font-bold text-primary underline underline-offset-4">See all insights</Link>
            <div className="flex items-center gap-3"><span className="text-sm text-muted">{index + 1} of {INSIGHTS.length}</span><Arrow icon={ChevronLeft} label="Previous article" onClick={() => move(-1)} /><Arrow icon={ChevronRight} label="Next article" onClick={() => move(1)} /></div>
          </div>
          <div className="overflow-hidden rounded-2xl border shadow-lg" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.article key={article.slug} className="grid md:grid-cols-2" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} transition={{ duration: 0.22 }}>
                <InsightCover kind={article.cover} className="h-60 md:h-96" />
                <div className="flex flex-col items-start justify-center p-7 sm:p-10">
                  <p className="text-sm text-muted">{article.topic}, {article.minutes} minute read</p>
                  <h3 className="mt-2 text-2xl font-bold sm:text-3xl">{article.title}</h3>
                  <p className="mt-4 mb-8 text-lg text-muted">{article.summary}</p>
                  <PillLink to={`/insights/${article.slug}`} tone="teal" small>Read the guide</PillLink>
                </div>
              </motion.article>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function Landing() {
  return (
    <Site>
      <Hero />
      <ScamNotice />
      <BigNumber />
      <ServiceCarousel />
      <InsightSlider />
      <TalkToUs />
    </Site>
  )
}
