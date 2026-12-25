import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FilePlus2, Repeat } from 'lucide-react'
import Badge from '../../components/Badge'
import Button from '../../components/Button'
import Card from '../../components/Card'
import Details from '../../components/Details'
import EmptyState from '../../components/EmptyState'
import { FilterSelect, Textarea } from '../../components/Field'
import { Modal } from '../../components/Modal'
import PageHeader from '../../components/PageHeader'
import WorkerName from '../../components/WorkerName'
import { shiftLabel } from '../../data/constants'
import { toast } from '../../store/useToast'
import { formatDate } from '../../utils/dates'
import { formatINR } from '../../utils/format'
import { assignedTo, byId } from '../../utils/selectors'
import { useForm } from '../../utils/useForm'
import { minLength, required } from '../../utils/validation'
import { useCompany } from './useCompany'

function ReplacementModal({ deployment, requirement, worker, onClose }) {
  const { state, company } = useCompany()
  const { bind, submit } = useForm({ reason: '' }, { reason: [required('Reason'), minLength('Reason', 10)] })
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
          <Button type="submit" form="replacement-form">Send request</Button>
        </>
      }
    >
      <form id="replacement-form" noValidate onSubmit={send}>
        <Textarea label="Reason" hint={`${worker.name} stays on site until the admin arranges a replacement.`} {...bind('reason')} />
      </form>
    </Modal>
  )
}

export default function MyRequirements() {
  const { state, requirements } = useCompany()
  const navigate = useNavigate()
  const [status, setStatus] = useState('')
  const [replacing, setReplacing] = useState(null)
  const rows = requirements.filter((r) => !status || r.status === status)
  const requested = (d) => state.complaints.some((c) => c.deploymentId === d.id && c.type === 'Replacement' && c.status !== 'Resolved')

  return (
    <>
      <PageHeader title="My requirements">
        <FilterSelect label="Status" value={status} onChange={setStatus} options={['Open', 'Partially Filled', 'Filled', 'Closed']} />
        <Button icon={FilePlus2} onClick={() => navigate('/company/post')}>Post requirement</Button>
      </PageHeader>
      {rows.length ? (
        <div className="space-y-5">
          {rows.map((r) => {
            const assigned = assignedTo(state, r)
            return (
              <Card key={r.id} title={r.title} action={<Badge status={r.status} />}>
                <Details
                  className="grid-cols-2 lg:grid-cols-5"
                  items={[
                    ['Skill', r.skill], ['Shift', shiftLabel(r.shift)], ['Location', `${r.site}, ${r.city}`],
                    ['Dates', `${formatDate(r.startDate)} to ${formatDate(r.endDate)}`], ['Rate per day', formatINR(r.rate)],
                  ]}
                />
                <h3 className="mt-5 border-t pt-4 text-sm font-semibold">
                  {r.status === 'Closed' ? 'Workers who served' : 'Assigned workers'} ({assigned.length} of {r.needed})
                </h3>
                {assigned.length ? (
                  <ul className="divide-y">
                    {assigned.map((d) => {
                      const worker = byId(state.workers, d.workerId)
                      return (
                        <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                          <WorkerName name={worker.name} sub={`Since ${formatDate(d.startDate)}`} />
                          {d.status === 'Active' && (
                            <Button size="sm" variant="secondary" icon={Repeat} disabled={requested(d)} onClick={() => setReplacing({ deployment: d, requirement: r, worker })}>
                              {requested(d) ? 'Replacement requested' : 'Request replacement'}
                            </Button>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-muted">We are matching workers for this requirement.</p>
                )}
              </Card>
            )
          })}
        </div>
      ) : (
        <Card>
          <EmptyState title="No requirements here" message={status ? 'Choose another status to see more.' : 'Post your first requirement to get workers matched.'} />
        </Card>
      )}
      {replacing && <ReplacementModal {...replacing} onClose={() => setReplacing(null)} />}
    </>
  )
}
