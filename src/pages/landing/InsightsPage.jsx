import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { INSIGHTS } from '../../data/insights'
import InsightCover from './InsightCover'
import { PageBanner, reveal, TalkToUs, WIDTH } from './parts'
import Site from './Site'

export default function InsightsPage() {
  return (
    <Site title="Insights">
      <PageBanner title="Insights" text="Short, practical guides on hiring, pay and staying safe." />
      <section className={`${WIDTH} grid gap-8 py-16 md:grid-cols-3 lg:py-20`}>
        {INSIGHTS.map((a, i) => (
          <motion.article key={a.slug} {...reveal} transition={{ duration: 0.45, delay: i * 0.1 }} className="group relative flex flex-col overflow-hidden rounded-2xl border transition-shadow hover:shadow-xl">
            <div className="overflow-hidden"><InsightCover kind={a.cover} className="h-52 transition-transform duration-500 group-hover:scale-105" /></div>
            <div className="flex flex-1 flex-col p-6">
              <p className="text-sm text-muted">{a.topic}, {a.minutes} minute read</p>
              <h2 className="mt-2 text-xl font-bold"><Link to={`/insights/${a.slug}`} className="after:absolute after:inset-0">{a.title}</Link></h2>
              <p className="mt-3 text-muted">{a.summary}</p>
              <span className="mt-auto inline-flex items-center gap-2 pt-6 font-bold text-primary" aria-hidden>Read the guide<ArrowRight size={18} className="transition-transform group-hover:translate-x-1.5" /></span>
            </div>
          </motion.article>
        ))}
      </section>
      <TalkToUs />
    </Site>
  )
}
