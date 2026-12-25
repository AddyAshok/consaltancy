import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { MapPin, UserPlus, Wrench } from 'lucide-react'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import DataTable, { RowActions } from '../../components/ui/DataTable'
import Details from '../../components/ui/Details'
import EmptyState from '../../components/ui/EmptyState'
import JobBrief from '../../components/ui/JobBrief'
import Metrics from '../../components/ui/Metrics'
import ProgressBar from '../../components/ui/ProgressBar'
import { FilterSelect } from '../../components/ui/Field'
import ExportMenu from '../../components/ui/ExportMenu'
import { Drawer, Presence } from '../../components/ui/Modal'
import PageHeader from '../../components/ui/PageHeader'
import { Rating } from '../../components/ui/StarRating'
import WorkerName from '../../components/ui/WorkerName'
import { shiftLabel } from '../../data/constants'
import { confirm } from '../../store/useConfirm'
import { useStore } from '../../store/useStore'
import { toast, toastResult } from '../../store/useToast'
import { formatDate } from '../../utils/dates'
import { formatINR, plural } from '../../utils/format'
import { requirementPlan } from '../../utils/insights'
import { suggestWorkers } from '../../utils/matching'
import { assignedTo, byId, hasVacancy } from '../../utils/selectors'

function Suggestion({ match, requirement, index }) {
  const { offers, assignWorker, sendOffer } = useStore()
  const { worker, skillMatch, distance, score, parts } = match
  const verified = worker.kyc === 'Verified'
  const offered = offers.some((o) => o.workerId === worker.id && o.requirementId === requirement.id && o.status === 'Pending')

  const assign = async () => {
    const ok = await confirm({
      title: `Assign ${worker.name}?`,
      message: `They will join ${requirement.title} at ${requirement.site}, and both the worker and the client will be notified.`,
      confirmLabel: 'Assign worker',
      danger: false,
    })
    if (ok) toastResult(assignWorker(worker.id, requirement.id), `${worker.name} assigned`)
  }

  return (
    <li className="rise py-4" style={{ '--i': index }}>
      <div className="flex items-start justify-between gap-3">
        <WorkerName name={worker.name} sub={`${worker.skills.join(', ')}, ${worker.experience} yr`} />
        <span className="text-right">
          <span className={`block text-lg leading-tight font-bold ${score >= 80 ? 'text-success' : ''}`}>{score}%</span>
          <span className="text-xs text-muted">match</span>
        </span>
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-3 text-xs">
        {parts.map(([label, points, max]) => (
          <div key={label}>
            <div className="mb-1 flex justify-between"><dt className="text-muted">{label}</dt><dd className="font-semibold tabular-nums">{points}/{max}</dd></div>
            <ProgressBar label={`${label} score`} value={points} max={max} />
          </div>
        ))}
      </dl>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Badge tone={{ primary: 'green', secondary: 'amber', none: 'grey' }[skillMatch]}>
          {{ primary: 'Primary skill', secondary: 'Secondary skill', none: 'Different skill' }[skillMatch]}
        </Badge>
        <Badge tone={distance < 25 ? 'green' : 'grey'}>{distance} km away</Badge>
        {!verified && <Badge status={worker.kyc}>KYC {worker.kyc.toLowerCase()}</Badge>}
        <Rating value={worker.rating} />
        <span className="ml-auto flex gap-1.5">
          <Button
            size="sm"
            variant="secondary"
            simulate
            disabled={!verified || offered}
            onClick={() => toastResult(sendOffer(worker.id, requirement.id), `Offer sent to ${worker.name}`)}
          >
            {offered ? 'Offer sent' : 'Send offer'}
          </Button>
          <Button
            size="sm"
            icon={UserPlus}
            disabled={!verified}
            title={verified ? undefined : 'KYC must be verified first'}
            onClick={assign}
          >
            Assign
          </Button>
        </span>
      </div>
    </li>
  )
}

function RequirementDrawer({ requirement, onClose }) {
  const state = useStore()
  const company = byId(state.companies, requirement.companyId)
  const assigned = assignedTo(state, requirement)
  const suggestions = hasVacancy(state, requirement) ? suggestWorkers(state.workers, requirement) : []
  const closed = requirement.status === 'Closed'
  const plan = requirementPlan(requirement, state.settings)

  const release = async (deployment, name) => {
    const ok = await confirm({
      title: `Remove ${name}?`,
      message: 'They will be removed from this requirement today and the position will reopen. Their recorded attendance is kept.',
      confirmLabel: 'Remove worker',
      cancelLabel: 'Keep worker',
    })
    if (!ok) return
    state.endDeployment(deployment.id)
    toast.success(`${name} removed`)
  }
  const close = async () => {
    const ok = await confirm({
      title: 'Close this requirement?',
      message: assigned.length ? `${plural(assigned.length, 'active assignment')} will end today. This cannot be undone.` : 'No more workers can be assigned. This cannot be undone.',
      confirmLabel: 'Close requirement',
    })
    if (!ok) return
    state.closeRequirement(requirement.id)
    toast.success('Requirement closed')
  }

  return (
    <Drawer
      title={requirement.title}
      onClose={onClose}
      footer={!closed && <Button variant="dangerGhost" onClick={close}>Close requirement</Button>}
    >
      <div className="mb-5 flex items-center justify-between gap-3">
        <span className="text-sm text-muted">{company.name}</span>
        <Badge status={requirement.status} />
      </div>
      <Details
        items={[
          ['Skill', <span key="s" className="inline-flex items-center gap-1.5"><Wrench size={14} aria-hidden />{requirement.skill}</span>],
          ['Location', <span key="l" className="inline-flex items-start gap-1.5"><MapPin size={14} className="mt-1 shrink-0" aria-hidden />{requirement.site}, {requirement.city}</span>],
          ['Shift', shiftLabel(requirement.shift)],
          ['Rate per day', formatINR(requirement.rate)],
          ['Starts', formatDate(requirement.startDate)],
          ['Ends', formatDate(requirement.endDate)],
        ]}
      />

      <div className="mt-6">
        <p className="mb-2 flex justify-between text-sm">
          <span className="font-medium">{plan.startsIn ? `Starts in ${plural(plan.startsIn, 'day')}` : `Day ${plan.elapsed} of ${plan.length}`}</span>
          <span className="text-muted">{closed ? 'Closed' : `${plural(plan.daysLeft, 'day')} left`}</span>
        </p>
        <ProgressBar label="Contract progress" value={plan.elapsed} max={plan.length} />
      </div>

      <h3 className="mt-8 font-semibold">Value per full week</h3>
      <p className="mt-1 mb-3 text-sm text-muted">With all {requirement.needed} positions filled for 6 days, before overtime.</p>
      <Metrics items={[['Wages', formatINR(plan.subtotal)], ['Our margin', formatINR(plan.margin)], ['GST', formatINR(plan.gst)], ['Client pays', formatINR(plan.total)]]} />

      <div className="mt-8"><JobBrief skill={requirement.skill} /></div>

      <h3 className="mt-8 font-semibold">{closed ? 'Workers who served' : 'Assigned workers'} ({assigned.length} of {requirement.needed})</h3>
      {assigned.length ? (
        <ul className="divide-y">
          {assigned.map((d) => {
            const worker = byId(state.workers, d.workerId)
            return (
              <li key={d.id} className="flex items-center justify-between gap-3 py-3">
                <WorkerName name={worker.name} sub={`Since ${formatDate(d.startDate)}`} />
                {!closed && <Button size="sm" variant="dangerGhost" onClick={() => release(d, worker.name)}>Remove</Button>}
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-muted">No one assigned yet.</p>
      )}

      {!closed && (
        <>
          <h3 className="mt-8 font-semibold">Suggested workers</h3>
          {requirement.status === 'Filled' ? (
            <p className="mt-2 text-sm text-muted">All positions are filled.</p>
          ) : suggestions.length ? (
            <>
              <p className="mt-1 text-sm text-muted">Available workers ranked by skill, distance and rating.</p>
              <ul className="divide-y">
                {suggestions.map((m, i) => <Suggestion key={m.worker.id} index={i} match={m} requirement={requirement} />)}
              </ul>
            </>
          ) : (
            <EmptyState title="No matching workers available" message={`Nobody available has ${requirement.skill} skills or is based in ${requirement.city}.`} />
          )}
        </>
      )}
    </Drawer>
  )
}

export default function Requirements() {
  const state = useStore()
  const [params, setParams] = useSearchParams()
  const [status, setStatus] = useState('live')
  const [company, setCompany] = useState('')
  const selected = byId(state.requirements, params.get('open'))
  const open = (r) => setParams({ open: r.id })

  const rows = state.requirements.filter(
    (r) => (status === 'live' ? r.status !== 'Closed' : !status || r.status === status) && (!company || r.companyId === company),
  )
  const columns = [
    {
      key: 'title', header: 'Requirement',
      render: (r) => <><span className="block font-medium">{r.title}</span><span className="text-xs text-muted">{byId(state.companies, r.companyId).name}</span></>,
      value: (r) => `${r.title} ${byId(state.companies, r.companyId).name}`,
    },
    { key: 'skill', header: 'Skill' },
    { key: 'city', header: 'City' },
    { key: 'shift', header: 'Shift' },
    { key: 'rate', header: 'Rate / day', align: 'right', render: (r) => formatINR(r.rate) },
    { key: 'assigned', header: 'Assigned', align: 'right', value: (r) => assignedTo(state, r).length, render: (r) => `${assignedTo(state, r).length} of ${r.needed}` },
    { key: 'status', header: 'Status', render: (r) => <Badge status={r.status} /> },
    {
      key: 'actions', header: <span className="sr-only">Actions</span>, sortable: false, value: () => '',
      render: (r) => (
        <RowActions>
          <Button size="sm" variant={hasVacancy(state, r) ? 'primary' : 'secondary'} onClick={() => open(r)}>
            {hasVacancy(state, r) ? 'Suggest workers' : 'View'}
          </Button>
        </RowActions>
      ),
    },
  ]

  return (
    <>
      <PageHeader title="Requirements and matching" description="Fill client positions from the workers who are available now.">
        <ExportMenu
          name="requirements" title="Requirements" rows={rows}
          columns={[
            { header: 'ID', value: (r) => r.id }, { header: 'Requirement', value: (r) => r.title }, { header: 'Company', value: (r) => byId(state.companies, r.companyId).name },
            { header: 'Skill', value: (r) => r.skill }, { header: 'City', value: (r) => r.city }, { header: 'Shift', value: (r) => r.shift }, { header: 'Rate', value: (r) => r.rate },
            { header: 'Needed', value: (r) => r.needed }, { header: 'Assigned', value: (r) => assignedTo(state, r).length }, { header: 'Status', value: (r) => r.status },
          ]}
        />
      </PageHeader>
      <DataTable
        columns={columns}
        rows={rows}
        onRowClick={open}
        searchPlaceholder="Search requirements"
        empty={{ title: 'No requirements found', message: 'Change the filters to see other requirements.' }}
        filters={
          <>
            <FilterSelect label="Status" value={status} onChange={setStatus} options={[['live', 'Not closed'], 'Open', 'Partially Filled', 'Filled', 'Closed']} />
            <FilterSelect label="Company" value={company} onChange={setCompany} options={state.companies.map((c) => [c.id, c.name])} />
          </>
        }
      />
      <Presence>{selected && <RequirementDrawer key={selected.id} requirement={selected} onClose={() => setParams({})} />}</Presence>
    </>
  )
}
