import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { FilePlus2, Repeat } from 'lucide-react'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Details from '../../components/ui/Details'
import EmptyState from '../../components/ui/EmptyState'
import { FilterSelect, Textarea } from '../../components/ui/Field'
import { Modal, Presence } from '../../components/ui/Modal'
import PageHeader from '../../components/ui/PageHeader'
import JobBrief from '../../components/ui/JobBrief'
import Metrics from '../../components/ui/Metrics'
import WorkerPerformance from '../../components/ui/WorkerPerformance'
import ProgressBar from '../../components/ui/ProgressBar'
import WorkerName from '../../components/ui/WorkerName'
import { shiftLabel } from '../../data/constants'
import { toast } from '../../store/useToast'
import { formatDate } from '../../utils/dates'
import { formatINR, plural } from '../../utils/format'
import { requirementPlan } from '../../utils/insights'
import { assignedTo, byId } from '../../utils/selectors'
import { useForm } from '../../hooks/useForm'
import { minLength, required } from '../../utils/validation'
import { useCompany } from './useCompany'

function ReplacementModal({ deployment, requirement, worker, onClose }) {
  const { state, company } = useCompany()
  const { bind, submit, submitting } = useForm({ reason: '' }, { reason: [required('Reason'), minLength('Reason', 10)] })
  const send = submit(({ reason }) => {
    state.raiseComplaint({
      raisedBy: 'Company', type: 'Replacement', companyId: company.id, workerId: worker.id, deploymentId: deployment.id,
      subject: `Replace ${worker.name}: ${requirement.title}`, description: reason.trim(),
    })
    toast.success('Replacement request sent to the admin')
    onClose()
  })
  return (
    <Modal
      title={`Replace ${worker.name}`}
      size="sm"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={submitting} form="replacement-form">Send request</Button>
        </>
      }
    >
      <form id="replacement-form" noValidate onSubmit={send}>
        <Textarea label="Reason" placeholder="For example: often late, or not trained for this work" hint={`${worker.name} stays on site until the admin arranges a replacement.`} {...bind('reason')} />
      </form>
    </Modal>
  )
}

/** What a client may see about a worker: track record and verification, never phone or bank details. */
function WorkerModal({ worker, onClose }) {
  return (
    <Modal title={worker.name} onClose={onClose}>
      <p className="mb-6 text-sm text-muted">{worker.skills.join(', ')}. {plural(worker.experience, 'year')} of experience. KYC {worker.kyc.toLowerCase()}.</p>
      <WorkerPerformance worker={worker} forClient />
    </Modal>
  )
}

export default function MyRequirements() {
  const [viewing, setViewing] = useState(null)
  const { state, requirements } = useCompany()
  const navigate = useNavigate()
  const [status, setStatus] = useState('')
  const [replacing, setReplacing] = useState(null)
  const [params] = useSearchParams()
  const focusId = params.get('open')
  // Arriving from search: bring that requirement into view.
  useEffect(() => {
    if (focusId) document.getElementById(focusId)?.scrollIntoView({ block: 'center' })
  }, [focusId])
  const rows = requirements.filter((r) => !status || r.status === status)
  const requested = (d) => state.complaints.some((c) => c.deploymentId === d.id && c.type === 'Replacement' && c.status !== 'Resolved')

  return (
    <>
      <PageHeader title="My requirements" description="Follow how each position is being filled.">
        <FilterSelect label="Status" value={status} onChange={setStatus} options={['Open', 'Partially Filled', 'Filled', 'Closed']} />
        <Button icon={FilePlus2} onClick={() => navigate('/company/post')}>Post requirement</Button>
      </PageHeader>
      {rows.length ? (
        <div className="space-y-5">
          {rows.map((r, i) => {
            const assigned = assignedTo(state, r)
            const plan = requirementPlan(r, state.settings)
            return (
              <div key={r.id} id={r.id} style={{ '--i': i }} className={`rise scroll-mt-20 rounded-2xl ${r.id === focusId ? 'ring-2 ring-hivis' : ''}`}>
              <Card title={r.title} action={<Badge status={r.status} />}>
                <div className="mb-6">
                  <p className="mb-2 text-sm"><strong>{assigned.length} of {r.needed}</strong> {r.status === 'Closed' ? 'served' : 'filled'}</p>
                  <ProgressBar label={`${assigned.length} of ${r.needed} filled`} value={assigned.length} max={r.needed} />
                </div>
                <Details
                  className="grid-cols-2 lg:grid-cols-5"
                  items={[
                    ['Skill', r.skill], ['Shift', shiftLabel(r.shift)], ['Location', `${r.site}, ${r.city}`],
                    ['Dates', `${formatDate(r.startDate)} to ${formatDate(r.endDate)}`], ['Rate per day', formatINR(r.rate)],
                  ]}
                />
                <div className="mt-6">
                  <Metrics items={[
                    [plan.startsIn ? 'Starts in' : 'Time left', r.status === 'Closed' ? 'Ended' : plural(plan.startsIn || plan.daysLeft, 'day')],
                    ['Weekly wages', formatINR(plan.subtotal)], ['Margin and GST', formatINR(plan.margin + plan.gst)], ['Full week cost', formatINR(plan.total)],
                  ]} />
                  <p className="mt-2 text-xs text-muted">Estimated for {plural(r.needed, 'worker')} over 6 days. You are billed only for the days you approve.</p>
                </div>
                <details className="group mt-5 border-t pt-4">
                  <summary className="cursor-pointer text-sm font-semibold text-primary">Duties and safety gear</summary>
                  <div className="rise mt-4"><JobBrief skill={r.skill} gearLabel="Workers bring" /></div>
                </details>
                <h3 className="mt-5 border-t pt-4 text-sm font-semibold">
                  {r.status === 'Closed' ? 'Workers who served' : 'Assigned workers'}
                </h3>
                {assigned.length ? (
                  <ul className="divide-y">
                    {assigned.map((d) => {
                      const worker = byId(state.workers, d.workerId)
                      return (
                        <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                          <WorkerName name={worker.name} sub={`Since ${formatDate(d.startDate)}`} />
                          <span className="flex flex-wrap gap-2">
                          <Button size="sm" variant="ghost" onClick={() => setViewing(worker)}>View record</Button>
                          {d.status === 'Active' && (
                            <Button size="sm" variant="secondary" icon={Repeat} disabled={requested(d)} onClick={() => setReplacing({ deployment: d, requirement: r, worker })}>
                              {requested(d) ? 'Replacement requested' : 'Request replacement'}
                            </Button>
                          )}
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-muted">We are matching workers for you. You will get a notification when someone is assigned.</p>
                )}
              </Card>
              </div>
            )
          })}
        </div>
      ) : (
        <Card>
          <EmptyState title={status ? 'Nothing with this status' : 'No requirements yet'}
            message={status ? 'Choose another status to see more.' : 'Post your first requirement in under 2 minutes.'}
            action={status ? <Button variant="secondary" onClick={() => setStatus('')}>Show all</Button> : <Button onClick={() => navigate('/company/post')}>Post requirement</Button>}
          />
        </Card>
      )}
      <Presence>{viewing && <WorkerModal key={viewing.id} worker={viewing} onClose={() => setViewing(null)} />}</Presence>
      <Presence>{replacing && <ReplacementModal key="replace" {...replacing} onClose={() => setReplacing(null)} />}</Presence>
    </>
  )
}
