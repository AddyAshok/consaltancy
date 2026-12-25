import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { GripVertical } from 'lucide-react'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Details from '../../components/ui/Details'
import ExportMenu from '../../components/ui/ExportMenu'
import { Textarea } from '../../components/ui/Field'
import { Modal, Presence } from '../../components/ui/Modal'
import PageHeader from '../../components/ui/PageHeader'
import Timeline from '../../components/ui/Timeline'
import { useForm } from '../../hooks/useForm'
import { confirm } from '../../store/useConfirm'
import { useStore } from '../../store/useStore'
import { toast } from '../../store/useToast'
import { formatDateTime, timeAgo } from '../../utils/dates'
import { byId } from '../../utils/selectors'
import { required } from '../../utils/validation'

const COLUMNS = [
  ['Open', 'Nothing waiting. Nice work.'],
  ['In Progress', 'Drag a card here when you start on it.'],
  ['Resolved', 'Solved issues land here.'],
]
const DEFAULT_RESOLUTION = 'Reviewed and settled by the support team.'

function ComplaintModal({ complaint, onClose }) {
  const { workers, companies, deployments, setComplaintStatus, endDeployment } = useStore()
  const navigate = useNavigate()
  const { bind, submit, submitting } = useForm({ resolution: '' }, { resolution: [required('Resolution note')] })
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
      title: `Remove ${worker.name}?`,
      message: 'They will be removed from this requirement today and the position will reopen, so you can pick a replacement.',
      confirmLabel: 'Remove worker',
      cancelLabel: 'Keep worker',
    })
    if (!ok) return
    endDeployment(deployment.id, 'Replaced')
    if (complaint.status === 'Open') setComplaintStatus(complaint.id, 'In Progress')
    toast.success(`${worker.name} removed. Choose a replacement.`)
    navigate(`/admin/requirements?open=${deployment.requirementId}`)
  }

  return (
    <Modal
      title={complaint.id}
      onClose={onClose}
      footer={
        complaint.status !== 'Resolved' && (
          <>
            {complaint.status === 'Open' && <Button variant="secondary" simulate onClick={start}>Start progress</Button>}
            <Button type="submit" loading={submitting} form="resolve-form">Resolve</Button>
          </>
        )
      }
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-lg font-semibold">{complaint.subject}</p>
        <Badge status={complaint.status} />
      </div>
      <p className="mt-2 text-muted">{complaint.description}</p>
      <div className="my-6">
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
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-raised p-4 text-sm">
          <span>{worker.name} is still on this assignment.</span>
          <Button size="sm" variant="secondary" onClick={replace}>Remove and find replacement</Button>
        </div>
      )}
      {complaint.type === 'Attendance dispute' && complaint.status !== 'Resolved' && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-raised p-4 text-sm">
          <span>Correct or approve the record to settle this.</span>
          <Button size="sm" variant="secondary" onClick={() => navigate('/admin/attendance')}>Open attendance</Button>
        </div>
      )}
      <div className="mb-6"><Timeline complaint={complaint} /></div>
      {complaint.status === 'Resolved' ? (
        <p className="rounded-xl bg-raised p-4 text-sm"><span className="font-semibold">Resolution:</span> {complaint.resolution}</p>
      ) : (
        <form id="resolve-form" noValidate onSubmit={resolve}>
          <Textarea label="Resolution note" placeholder="What did you do to fix this?" hint="The person who raised this will see your note." {...bind('resolution')} />
        </form>
      )}
    </Modal>
  )
}

export default function Complaints() {
  const { complaints, workers, companies, setComplaintStatus } = useStore()
  const [openId, setOpenId] = useState(null)
  const [dragId, setDragId] = useState(null)
  const [over, setOver] = useState(null)
  const raiser = (c) => (c.raisedBy === 'Worker' ? byId(workers, c.workerId).name : byId(companies, c.companyId).name)

  const move = (id, status) => {
    const complaint = byId(complaints, id)
    if (!complaint || complaint.status === status) return
    setComplaintStatus(id, status, status === 'Resolved' ? DEFAULT_RESOLUTION : '')
    toast.success(`${id} moved to ${status}`)
  }
  const drop = (e, status) => {
    e.preventDefault()
    move(e.dataTransfer.getData('text/plain'), status)
    setOver(null)
    setDragId(null)
  }

  return (
    <>
      <PageHeader title="Complaints" description="Drag a card between columns, or use its menu to move it.">
        <ExportMenu
          name="complaints" title="Complaints" rows={complaints}
          columns={[
            { header: 'ID', value: (c) => c.id }, { header: 'Subject', value: (c) => c.subject }, { header: 'Type', value: (c) => c.type },
            { header: 'Raised by', value: raiser }, { header: 'Status', value: (c) => c.status }, { header: 'Resolution', value: (c) => c.resolution },
          ]}
        />
      </PageHeader>
      <div className="grid gap-5 md:grid-cols-3">
        {COLUMNS.map(([status, emptyText]) => {
          const cards = complaints.filter((c) => c.status === status)
          return (
            <section
              key={status}
              aria-label={status}
              onDragOver={(e) => {
                e.preventDefault()
                setOver(status)
              }}
              onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget) && setOver(null)}
              onDrop={(e) => drop(e, status)}
              className={`min-w-0 rounded-2xl border-2 p-3 transition-colors md:min-h-96 ${over === status ? 'border-hivis bg-hivis/10' : 'border-transparent bg-raised'}`}
            >
              <h2 className="flex items-center justify-between px-1 pb-3 font-semibold">
                <Badge status={status} /> <span className="text-sm text-muted">{cards.length}</span>
              </h2>
              <ul className="space-y-3">
                <AnimatePresence initial={false} mode="popLayout">
                  {cards.map((c) => (
                    <motion.li key={c.id} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                      <article
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData('text/plain', c.id)
                          e.dataTransfer.effectAllowed = 'move'
                          setDragId(c.id)
                        }}
                        onDragEnd={() => {
                          setDragId(null)
                          setOver(null)
                        }}
                        className={`cursor-grab rounded-xl border bg-surface p-4 shadow-card active:cursor-grabbing ${dragId === c.id ? 'opacity-50' : ''}`}
                      >
                        <div className="flex items-start gap-2">
                          <button type="button" onClick={() => setOpenId(c.id)} className="min-w-0 flex-1 text-left font-semibold hover:underline">{c.subject}</button>
                          <GripVertical size={16} className="mt-1 shrink-0 text-muted" aria-hidden />
                        </div>
                        <p className="mt-1 text-sm text-muted">{raiser(c)}</p>
                        <p className="mt-0.5 text-xs text-muted">{c.type}, {timeAgo(c.createdAt)}</p>
                        <select
                          aria-label={`Move ${c.id}`} value={c.status} onChange={(e) => move(c.id, e.target.value)}
                          className="mt-3 h-9 w-full rounded-lg border bg-surface px-2 text-sm"
                        >
                          {COLUMNS.map(([s]) => <option key={s}>{s}</option>)}
                        </select>
                      </article>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
              {!cards.length && <p className="px-2 py-8 text-center text-sm text-muted">{emptyText}</p>}
            </section>
          )
        })}
      </div>
      <Presence>{openId && <ComplaintModal key={openId} complaint={byId(complaints, openId)} onClose={() => setOpenId(null)} />}</Presence>
    </>
  )
}
