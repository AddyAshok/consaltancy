import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { SERVICES } from '../../data/services'
import CostCalculator from './CostCalculator'
import { PageBanner, PillLink, reveal, SectionTitle, TalkToUs, WIDTH } from './parts'
import Site from './Site'
import Skills from './Skills'

export default function ServicesPage() {
  return (
    <Site title="Services">
      <PageBanner title="Services" text="Five services that share the same records, so nothing has to be typed twice." />
      {SERVICES.map((s, i) => (
        <section key={s.id} id={s.id} className={`scroll-mt-20 ${i % 2 ? 'bg-raised' : 'bg-surface'}`}>
          <div className={`${WIDTH} grid items-center gap-8 py-14 lg:grid-cols-2 lg:gap-16 lg:py-20`}>
            <motion.img {...reveal} src={s.photo} alt="" width="900" height="600" loading={i ? 'lazy' : undefined} className={`h-64 w-full rounded-2xl object-cover sm:h-96 ${i % 2 ? 'lg:order-last' : ''}`} />
            <motion.div {...reveal}>
              <h2 className="text-3xl font-bold">{s.name}</h2>
              <p className="mt-4 text-lg">{s.text}</p>
              <ul className="mt-6 mb-8 space-y-3">{s.points.map((p) => <li key={p} className="flex gap-3"><Check size={20} className="mt-0.5 shrink-0 text-success" aria-hidden />{p}</li>)}</ul>
              <PillLink to={s.cta[1]} small>{s.cta[0]}</PillLink>
            </motion.div>
          </div>
        </section>
      ))}
      <section id="roles" className={`${WIDTH} scroll-mt-20 py-16 lg:py-20`}>
        <SectionTitle title="Six roles, clearly defined" text="Clients and workers see the same duties, safety gear and pay, so nobody is surprised on day one." />
        <Skills />
      </section>
      <section id="cost" className="scroll-mt-20 bg-raised">
        <div className={`${WIDTH} py-16 lg:py-20`}>
          <SectionTitle title="Know the cost before you call" text="Move the sliders. The figures follow the same rules as the invoices and payslips inside the app." />
          <CostCalculator />
        </div>
      </section>
      <TalkToUs />
    </Site>
  )
}
