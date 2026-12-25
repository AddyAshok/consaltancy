import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Badge from '../../components/Badge'
import Button from '../../components/Button'
import DataTable, { RowActions } from '../../components/DataTable'
import Details from '../../components/Details'
import { FilterSelect, Textarea } from '../../components/Field'
import { Modal } from '../../components/Modal'
import PageHeader from '../../components/PageHeader'
import { confirm } from '../../store/useConfirm'
import { useStore } from '../../store/useStore'
import { toast } from '../../store/useToast'
import { formatDateTime } from '../../utils/dates'
import { byId } from '../../utils/selectors'
import { useForm } from '../../utils/useForm'
import { required } from '../../utils/validation'

function ComplaintModal({ complaint, onClose }) {
  const { workers, companies, deployments, setComplaintStatus, endDeployment } = useStore()
  const navigate = useNavigate()
  const { bind, submit } = useForm({ resolution: '' }, { resolution: [required('Resolution note')] })
  const worker = byId(workers, complaint.workerId)
  const deployment = byId(deployments, complaint.deploymentId)
  const canReplace = complaint.type === 'Replacement' && deployment?.status === 'Active'

  const resolve = submit(({ resolution }) => {
    setComplaintStatus(complaint.id, 'Resolved', resolution.trim())
    toast.success(`${complaint.id} resolved`)
    onClose()
  })
  const start = () => {
    setComplaintStatus(complaint.id, 'In Progress')
    toast.success(`${complaint.id} is in progress`)
  }
  const replace = async () => {
    const ok = await confirm({
      title: `Release ${worker.name}?`,
      message: 'The assignment ends today and the position reopens, so you can pick a replacement.',
      confirmLabel: 'Release worker',
    })
    if (!ok) return
    endDeployment(deployment.id, 'Replaced')
    setComplaintStatus(complaint.id, 'In Progress')
    toast.success(`${worker.name} released. Choose a replacement.`)
    navigate(`/admin/requirements?open=${deployment.requirementId}`)
  }

  return (
    <Modal
      title={complaint.id}
      onClose={onClose}
      footer={
        complaint.status !== 'Resolved' && (
          <>
            {complaint.status === 'Open' && <Button variant="secondary" onClick={start}>Start progress</Button>}
            <Button type="submit" form="resolve-form">Resolve</Button>
          </>
        )
      }
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-lg font-semibold">{complaint.subject}</p>
        <Badge status={complaint.status} />
      </div>
      <p className="mt-2 text-muted">{complaint.description}</p>
      <div className="my-5">
        <Details
          items={[
            ['Raised by', complaint.raisedBy === 'Worker' ? worker.name : byId(companies, complaint.companyId).name],
            ['Type', complaint.type],
            ['Worker', worker?.name ?? '–'],
            ['Raised on', formatDateTime(complaint.createdAt)],
          ]}
        />
      </div>
      {canReplace && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-raised p-3 text-sm">
          <span>{worker.name} is still on this assignment.</span>
          <Button size="sm" variant="secondary" onClick={replace}>Release and find replacement</Button>
        </div>
      )}
      {complaint.type === 'Attendance dispute' && complaint.status !== 'Resolved' && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-raised p-3 text-sm">
          <span>Correct or approve the record to settle this.</span>
          <Button size="sm" variant="secondary" onClick={() => navigate('/admin/attendance')}>Open attendance</Button>
        </div>
      )}
      {complaint.status === 'Resolved' ? (
        <p className="rounded-lg bg-raised p-3 text-sm"><span className="font-semibold">Resolution:</span> {complaint.resolution}</p>
      ) : (
        <form id="resolve-form" noValidate onSubmit={resolve}>
          <Textarea label="Resolution note" hint="Shown to the person who raised this." {...bind('resolution')} />
        </form>
      )}
    </Modal>
  )
}

export default function Complaints() {
  const { complaints, workers, companies } = useStore()
  const [status, setStatus] = useState('')
  const [openId, setOpenId] = useState(null)
  const raiser = (c) => (c.raisedBy === 'Worker' ? byId(workers, c.workerId).name : byId(companies, c.companyId).name)

  return (
    <>
      <PageHeader title="Complaints" description="Issues and replacement requests from workers and clients." />
      <DataTable
        rows={complaints.filter((c) => !status || c.status === status)}
        onRowClick={(c) => setOpenId(c.id)}
        searchPlaceholder="Search complaints"
        filters={<FilterSelect label="Status" value={status} onChange={setStatus} options={['Open', 'In Progress', 'Resolved']} />}
        empty={{ title: 'No complaints here', message: 'New issues from workers and clients appear in this list.' }}
        columns={[
          { key: 'id', header: 'ID', render: (c) => <span className="whitespace-nowrap text-muted">{c.id}</span> },
          { key: 'subject', header: 'Subject', render: (c) => <span className="font-medium">{c.subject}</span> },
          { key: 'type', header: 'Type' },
          { key: 'raisedBy', header: 'Raised by', value: raiser, render: (c) => <>{raiser(c)}<span className="block text-xs text-muted">{c.raisedBy}</span></> },
          { key: 'createdAt', header: 'Raised on', render: (c) => <span className="whitespace-nowrap">{formatDateTime(c.createdAt)}</span> },
          { key: 'status', header: 'Status', render: (c) => <Badge status={c.status} /> },
          {
            key: 'actions', header: <span className="sr-only">Actions</span>, sortable: false, value: () => '',
            render: (c) => (
              <RowActions>
                <Button size="sm" variant="secondary" onClick={() => setOpenId(c.id)}>{c.status === 'Resolved' ? 'View' : 'Resolve'}</Button>
              </RowActions>
            ),
          },
        ]}
      />
      {openId && <ComplaintModal complaint={byId(complaints, openId)} onClose={() => setOpenId(null)} />}
    </>
  )
}
