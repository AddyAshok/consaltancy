import { Check } from 'lucide-react'
import { SKILL_INFO } from '../../data/skills'
import Chip from './Chip'

/** Duties and what to carry for a skill. */
export default function JobBrief({ skill, hindi = false, dutiesLabel = 'What the job involves', gearLabel = 'Bring to site' }) {
  const { duties, gear } = SKILL_INFO[skill]
  const pick = (pair) => pair[hindi ? 1 : 0]
  return (
    <div className="grid gap-5 text-sm sm:grid-cols-2">
      <div>
        <h3 className="font-semibold">{dutiesLabel}</h3>
        <ul className="mt-2 space-y-1.5">
          {duties.map((d) => <li key={d[0]} className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-success" aria-hidden />{pick(d)}</li>)}
        </ul>
      </div>
      <div>
        <h3 className="font-semibold">{gearLabel}</h3>
        <p className="mt-2 flex flex-wrap gap-1.5">{gear.map((g) => <Chip key={g[0]}>{pick(g)}</Chip>)}</p>
      </div>
    </div>
  )
}
