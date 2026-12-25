import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import JobBrief from '../../components/ui/JobBrief'
import { SKILLS } from '../../data/constants'
import { rateRange, SKILL_INFO } from '../../data/skills'

export default function Skills() {
  const [skill, setSkill] = useState(SKILLS[0])
  const info = SKILL_INFO[skill]
  return (
    <div className="mt-10 grid gap-6 lg:grid-cols-[2fr_3fr]">
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-1" role="group" aria-label="Choose a role">
        {SKILLS.map((s) => {
          const { icon: Icon, people } = SKILL_INFO[s]
          return (
            <button key={s} type="button" aria-pressed={s === skill} onClick={() => setSkill(s)} className={`relative flex items-center gap-3 rounded-xl px-4 py-3.5 text-left font-semibold transition-colors ${s === skill ? 'text-teal' : 'hover:bg-raised'}`}>
              {s === skill && <motion.span layoutId="skill-pill" className="absolute inset-0 rounded-xl bg-hivis" transition={{ type: 'spring', stiffness: 400, damping: 34 }} aria-hidden />}
              <Icon size={22} className="relative shrink-0" aria-hidden /><span className="relative">{people}</span>
            </button>
          )
        })}
      </div>
      <div className="rounded-3xl border bg-surface p-6 shadow-card sm:p-8" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={skill} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.2 }}>
            <h3 className="text-2xl font-bold">{info.people}</h3>
            <p className="mt-2 text-muted">{info.summary}</p>
            <p className="my-6 border-y py-4"><span className="text-2xl font-bold">₹{rateRange(skill)}</span> <span className="text-muted">per 8-hour day, typical</span></p>
            <JobBrief skill={skill} gearLabel="Workers bring" />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
