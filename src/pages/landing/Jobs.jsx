import { useState } from 'react'
import { CalendarDays, Clock, MapPin, Users } from 'lucide-react'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import { FilterSelect } from '../../components/ui/Field'
import { CITIES, shiftLabel, SKILLS } from '../../data/constants'
import { SKILL_INFO } from '../../data/skills'
import { useStore } from '../../store/useStore'
import { formatDate, todayISO } from '../../utils/dates'
import { formatINR, plural } from '../../utils/format'
import { activeFor, byId, hasVacancy } from '../../utils/selectors'
import { PageBanner, PillLink, WIDTH } from './parts'
import Site from './Site'

/** Public list of the live requirements that still have open positions. */
export default function Jobs() {
  const state = useStore()
  const [skill, setSkill] = useState('')
  const [city, setCity] = useState('')
  const jobs = state.requirements.filter((r) => hasVacancy(state, r) && (!skill || r.skill === skill) && (!city || r.city === city))
  return (
    <Site title="Open jobs">
      <PageBanner title="Open jobs" text="See the pay, the place and the shift before you apply. Applying is always free." />
      <section className="bg-raised">
        <div className={`${WIDTH} py-12 lg:py-16`}>
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <p className="mr-auto text-lg font-bold" role="status">{plural(jobs.length, 'open job')}</p>
            <FilterSelect label="Role" value={skill} onChange={setSkill} options={SKILLS} />
            <FilterSelect label="City" value={city} onChange={setCity} options={CITIES} />
          </div>
          {jobs.length ? (
            <ul className="space-y-4">
              {jobs.map((r, i) => {
                const Icon = SKILL_INFO[r.skill].icon
                const started = r.startDate <= todayISO()
                return (
                  <li key={r.id} style={{ '--i': i }} className="rise grid gap-5 rounded-2xl border bg-surface p-6 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg md:grid-cols-[1fr_auto] md:items-center">
                    <div className="flex gap-4">
                      <Icon size={30} className="mt-1 shrink-0 text-primary" aria-hidden />
                      <div>
                        <h2 className="text-xl font-bold">{r.title}</h2>
                        <p className="text-muted">{byId(state.companies, r.companyId).name}</p>
                        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                          {[[MapPin, `${r.site}, ${r.city}`], [Clock, shiftLabel(r.shift)], [CalendarDays, started ? 'Start now' : `Starts ${formatDate(r.startDate)}`], [Users, `${plural(r.needed - activeFor(state, r.id).length, 'position')} open`]].map(([I, text]) => <li key={text} className="flex items-center gap-2"><I size={16} className="shrink-0 text-primary" aria-hidden />{text}</li>)}
                        </ul>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-6 md:flex-col md:items-end md:gap-4">
                      <p className="text-2xl font-bold">{formatINR(r.rate)}<span className="block text-sm font-normal text-muted md:text-right">per day</span></p>
                      <PillLink to="/login?role=worker" small>Apply<span className="sr-only"> for {r.title}</span></PillLink>
                    </div>
                  </li>
                )
              })}
            </ul>
          ) : (
            <div className="rounded-2xl border bg-surface"><EmptyState title="No open jobs match" message="Try another role or city. New jobs are added every week." action={<Button variant="secondary" onClick={() => { setSkill(''); setCity('') }}>Show all jobs</Button>} /></div>
          )}
        </div>
      </section>
    </Site>
  )
}
