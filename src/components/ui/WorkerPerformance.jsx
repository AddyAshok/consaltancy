import { useStore } from '../../store/useStore'
import { formatDate } from '../../utils/dates'
import { workerStats } from '../../utils/insights'
import { byId } from '../../utils/selectors'
import DayStrip from './DayStrip'
import Metrics from './Metrics'
import Ring from './Ring'
import { Rating } from './StarRating'

/** Track record of one worker: rates, totals, recent days and reviews. forClient hides other clients' names. */
export default function WorkerPerformance({ worker, forClient = false }) {
  const state = useStore()
  const s = workerStats(state, worker.id)
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-2">
        <Ring value={s.attendanceRate} label="Attendance" note="Days turned up" />
        <Ring value={s.onTimeRate} label="On time" note="Within 10 minutes" />
        <Ring value={s.insideRate} label="In geo-fence" note="At check-in" />
      </div>
      <Metrics items={[['Days worked', s.days], ['Hours', s.hours], ['Overtime hours', s.overtime], ['Assignments', s.sites]]} />
      <div>
        <h3 className="mb-3 font-semibold">Last 6 weeks</h3>
        <DayStrip records={s.records} />
      </div>
      <div>
        <h3 className="font-semibold">Client reviews</h3>
        {s.reviews.length ? (
          <ul className="mt-2 divide-y text-sm">
            {s.reviews.map((d) => {
              const requirement = byId(state.requirements, d.requirementId)
              return (
                <li key={d.id} className="py-3">
                  <span className="flex justify-between gap-3"><span className="font-medium">{byId(state.companies, requirement.companyId)[forClient ? 'industry' : 'name']}</span><Rating value={d.rating} /></span>
                  {d.feedback && <span className="mt-1 block">{d.feedback}</span>}
                  <span className="mt-1 block text-xs text-muted">{requirement.title}, ended {formatDate(d.endDate)}</span>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="mt-1 text-sm text-muted">No written reviews yet. Clients can review a worker when an assignment ends.</p>
        )}
      </div>
    </div>
  )
}
