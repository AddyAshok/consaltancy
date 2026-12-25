import { useState } from 'react'
import { Check, CheckCheck, ChevronLeft, ChevronRight, Flag } from 'lucide-react'
import AttendanceDetails from '../../components/AttendanceDetails'
import Badge from '../../components/Badge'
import Button, { IconButton } from '../../components/Button'
import DataTable, { RowActions } from '../../components/DataTable'
import { Textarea } from '../../components/Field'
import { Modal } from '../../components/Modal'
import PageHeader from '../../components/PageHeader'
import WorkerName from '../../components/WorkerName'
import { toast } from '../../store/useToast'
import { addDays, formatLongDate, todayISO } from '../../utils/dates'
import { plural } from '../../utils/format'
import { byId, isApprovable, isLocked } from '../../utils/selectors'
import { useForm } from '../../utils/useForm'
import { minLength, required } from '../../utils/validation'
import { useCompany } from './useCompany'

function DisputeModal({ record, name, onClose }) {
  const { state } = useCompany()
  const { bind, submit } = useForm({ reason: '' }, { reason: [required('Reason'), minLength('Reason', 10)] })
  const send = submit(({ reason }) => {
    state.disputeAttendance(record.id, reason.trim())
    toast.success('Dispute sent to the admin')
    onClose()
  })
  return (
    <Modal
      title={`Dispute attendance: ${name}`}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="dispute-form">Send dispute</Button>
        </>
      }
    >
      <AttendanceDetails record={record} />
      <form id="dispute-form" noValidate onSubmit={send} className="mt-5">
        <Textarea label="What is wrong with this record?" hint="Disputed days are not billed until the admin settles them." {...bind('reason')} />
      </form>
    </Modal>
  )
}

export default function Attendance() {
  const { state, attendance, requirements } = useCompany()
  const [date, setDate] = useState(todayISO())
  const [disputeId, setDisputeId] = useState(null)
  const rows = attendance.filter((r) => r.date === date)
  const approvable = rows.filter(isApprovable)
  const nameOf = (r) => byId(state.workers, r.workerId).name
  const siteOf = (r) => byId(requirements, r.requirementId).site

  const approve = (list) => {
    state.approveAttendance(list.map((r) => r.id))
    toast.success(`${plural(list.length, 'record')} approved`)
  }

  return (
    <>
      <PageHeader title="Attendance" description={formatLongDate(date)}>
        <div className="flex h-10 items-center rounded-lg border bg-surface">
          <IconButton icon={ChevronLeft} label="Previous day" onClick={() => setDate(addDays(date, -1))} />
          <input
            type="date" aria-label="Date" value={date} max={todayISO()}
            onChange={(e) => e.target.value && setDate(e.target.value)}
            className="bg-transparent text-sm"
          />
          <IconButton icon={ChevronRight} label="Next day" disabled={date >= todayISO()} onClick={() => setDate(addDays(date, 1))} />
        </div>
        <Button icon={CheckCheck} disabled={!approvable.length} onClick={() => approve(approvable)}>Approve all ({approvable.length})</Button>
      </PageHeader>
      <DataTable
        rows={rows}
        searchPlaceholder="Search workers"
        empty={{ title: 'No attendance for this day', message: 'Records appear when your deployed workers check in. Sunday is the weekly off.' }}
        columns={[
          { key: 'worker', header: 'Worker', value: nameOf, render: (r) => <WorkerName name={nameOf(r)} sub={siteOf(r)} /> },
          { key: 'checkIn', header: 'In', render: (r) => r.checkIn ?? '–' },
          { key: 'checkOut', header: 'Out', render: (r) => r.checkOut ?? (r.checkIn ? <Badge status="On shift" /> : '–') },
          { key: 'geo', header: 'Location', render: (r) => (r.geo ? <Badge status={r.geo} /> : '–') },
          { key: 'selfie', header: 'Selfie', value: (r) => (r.selfie ? 'Yes' : 'No'), render: (r) => (r.selfie ? 'Yes' : 'No') },
          { key: 'status', header: 'Status', render: (r) => <Badge status={r.status} /> },
          { key: 'approval', header: 'Approval', render: (r) => <Badge status={r.approval} /> },
          {
            key: 'actions', header: <span className="sr-only">Actions</span>, sortable: false, value: () => '',
            render: (r) =>
              isLocked(r) ? (
                <span className="block text-right text-xs whitespace-nowrap text-muted">{r.invoiceId ? 'Invoiced' : 'Paid out'}</span>
              ) : (
                <RowActions>
                  {isApprovable(r) && <Button size="sm" icon={Check} onClick={() => approve([r])}>Approve</Button>}
                  {r.approval !== 'Disputed' && <Button size="sm" variant="dangerGhost" icon={Flag} onClick={() => setDisputeId(r.id)}>Dispute</Button>}
                </RowActions>
              ),
          },
        ]}
      />
      {disputeId && <DisputeModal record={byId(attendance, disputeId)} name={nameOf(byId(attendance, disputeId))} onClose={() => setDisputeId(null)} />}
    </>
  )
}
