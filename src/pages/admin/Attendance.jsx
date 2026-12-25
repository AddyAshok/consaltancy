import { useState } from 'react'
import { Check, CheckCheck, Clock, MapPinOff, TriangleAlert } from 'lucide-react'
import AttendanceDetails from '../../components/ui/AttendanceDetails'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import { FilterSelect } from '../../components/ui/Field'
import ExportMenu from '../../components/ui/ExportMenu'
import { Modal, Presence } from '../../components/ui/Modal'
import Tooltip, { TERMS } from '../../components/ui/Tooltip'
import PageHeader from '../../components/ui/PageHeader'
import WeekPicker from '../../components/ui/WeekPicker'
import WorkerName from '../../components/ui/WorkerName'
import { useStore } from '../../store/useStore'
import { toast, toastResult } from '../../store/useToast'
import { totalDays } from '../../utils/calculations'
import { formatDayMonth, formatWeekday, isInWeek, todayISO, weekDays, weekStartOf } from '../../utils/dates'
import { plural } from '../../utils/format'
import { byId, isApprovable, isLocked } from '../../utils/selectors'

const CELL = {
  Present: ['P', 'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-200'],
  'Half-day': ['½', 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-200'],
  Absent: ['A', 'bg-red-100 text-red-900 dark:bg-red-500/20 dark:text-red-200'],
}

function approvalIcon(record) {
  if (record.approval === 'Approved') return [Check, 'approved']
  if (record.approval === 'Disputed') return [TriangleAlert, 'disputed']
  if (record.checkIn && !record.checkOut) return [Clock, 'on shift']
  return [null, 'awaiting approval']
}

function Cell({ record, onClick }) {
  if (!record) return <span className="text-muted" aria-label="No shift">–</span>
  const [letter, color] = CELL[record.status]
  const [Icon, approval] = approvalIcon(record)
  const outside = record.geo === 'Outside'
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${record.status}, ${approval}${record.overtime ? `, ${record.overtime} hours overtime` : ''}${outside ? ', outside geo-fence' : ''}`}
      className={`relative inline-flex h-10 min-w-14 items-center px-1.5 justify-center gap-1 rounded-lg font-semibold hover:brightness-95 ${color} ${record.approval === 'Pending' ? 'border border-dashed border-current' : ''}`}
    >
      {letter}
      {record.overtime > 0 && <span className="text-[0.6875rem]">+{record.overtime}h</span>}
      {Icon && <Icon size={13} aria-hidden />}
      {outside && (
        <span className="absolute -top-1.5 -right-1.5 rounded-full bg-[#b3282d] p-1 text-white">
          <MapPinOff size={11} aria-hidden />
        </span>
      )}
    </button>
  )
}

function RecordModal({ record, onClose }) {
  const { workers, correctAttendance, approveAttendance } = useStore()
  const locked = isLocked(record)
  const correct = (status) => {
    correctAttendance(record.id, status)
    toast.success(`Marked ${status} and approved`)
  }
  return (
    <Modal
      title={byId(workers, record.workerId).name}
      onClose={onClose}
      footer={
        !locked && record.approval !== 'Approved' && (record.checkOut || record.status === 'Absent') && (
          <Button
            icon={Check}
            onClick={() => {
              approveAttendance([record.id])
              toast.success('Record approved')
              onClose()
            }}
          >
            Approve as {record.status}
          </Button>
        )
      }
    >
      <AttendanceDetails record={record} />
      <div className="mt-6 border-t pt-4">
        {locked ? (
          <p className="text-sm text-muted">This record is part of an invoice or payout, so it can no longer be changed.</p>
        ) : (
          <>
            <p className="mb-2 text-sm font-medium">Correct the status (this also approves the record)</p>
            <div className="flex flex-wrap gap-2">
              {Object.keys(CELL).filter((s) => s !== record.status || !record.checkOut && s !== 'Absent').map((s) => (
                <Button key={s} size="sm" variant="secondary" onClick={() => correct(s)}>{s}</Button>
              ))}
            </div>
          </>
        )}
      </div>
    </Modal>
  )
}

export default function Attendance() {
  const { workers, companies, attendance, approveWeek } = useStore()
  const [week, setWeek] = useState(weekStartOf(todayISO()))
  const [company, setCompany] = useState('')
  const [flaggedOnly, setFlaggedOnly] = useState(false)
  const [recordId, setRecordId] = useState(null)

  const records = attendance.filter((r) => isInWeek(r.date, week) && (!company || r.companyId === company))
  const flagged = records.filter((r) => r.geo === 'Outside')
  const shown = new Set((flaggedOnly ? flagged : records).map((r) => r.workerId))
  const rows = workers.filter((w) => shown.has(w.id))
  const days = weekDays(week)
  const forWorker = (id) => records.filter((r) => r.workerId === id)
  const approvable = records.filter((r) => shown.has(r.workerId) && isApprovable(r))

  const approve = (ids) => {
    const result = approveWeek(ids, week)
    toastResult(result, `${plural(result.count, 'record')} approved`)
  }

  return (
    <>
      <PageHeader title="Attendance and timesheets" description="Only approved days flow into invoices and payouts. Select a day to see details or correct it.">
        <Button icon={CheckCheck} simulate disabled={!approvable.length} onClick={() => approve(rows.map((w) => w.id))}>
          Approve week ({approvable.length})
        </Button>
      </PageHeader>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <WeekPicker value={week} onChange={setWeek} />
        <FilterSelect label="Company" value={company} onChange={setCompany} options={companies.map((c) => [c.id, c.name])} />
        <Button variant={flaggedOnly ? 'primary' : 'secondary'} icon={MapPinOff} aria-pressed={flaggedOnly} onClick={() => setFlaggedOnly(!flaggedOnly)}>
          Outside geo-fence ({flagged.length})
        </Button>
        <Tooltip text={TERMS.geofence} label="What is a geo-fence?" />
        <span className="sm:ml-auto">
          <ExportMenu
            name={`attendance-${week}`} title="Attendance" rows={records}
            columns={[
              { header: 'Date', value: (r) => r.date }, { header: 'Worker', value: (r) => byId(workers, r.workerId).name },
              { header: 'Company', value: (r) => byId(companies, r.companyId).name }, { header: 'Status', value: (r) => r.status },
              { header: 'In', value: (r) => r.checkIn ?? '' }, { header: 'Out', value: (r) => r.checkOut ?? '' },
              { header: 'Overtime hrs', value: (r) => r.overtime }, { header: 'Location', value: (r) => r.geo ?? '' }, { header: 'Approval', value: (r) => r.approval },
            ]}
          />
        </span>
      </div>

      <div className="rounded-2xl border bg-surface shadow-card">
        {rows.length ? (
          <div className="relative overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b bg-raised text-muted">
                <tr>
                  <th scope="col" className="px-4 py-2.5 text-left font-medium">Worker</th>
                  {days.map((d) => (
                    <th key={d} scope="col" className={`px-2 py-2.5 text-center font-medium whitespace-nowrap ${d === todayISO() ? 'text-primary' : ''}`}>
                      {formatWeekday(d)}<span className="block text-xs font-normal">{formatDayMonth(d)}</span>
                    </th>
                  ))}
                  <th scope="col" className="px-3 py-2.5 text-right font-medium">Days</th>
                  <th scope="col" className="px-4 py-2.5 text-right font-medium">Timesheet</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((w, i) => {
                  const own = forWorker(w.id)
                  const pending = own.filter(isApprovable).length
                  return (
                    <tr key={w.id} style={{ '--i': i }} className="rise border-b last:border-0">
                      <td className="min-w-48 px-4 py-2.5"><WorkerName name={w.name} sub={w.skills[0]} /></td>
                      {days.map((d) => {
                        const record = own.find((r) => r.date === d)
                        return <td key={d} className="px-2 py-2.5 text-center"><Cell record={record} onClick={() => setRecordId(record.id)} /></td>
                      })}
                      <td className="px-3 py-2.5 text-right font-semibold tabular-nums">{totalDays(own)}</td>
                      <td className="px-4 py-2.5 text-right">
                        {pending ? (
                          <Button size="sm" variant="secondary" onClick={() => approve([w.id])}>Approve {pending}</Button>
                        ) : (
                          <span className="text-xs whitespace-nowrap text-muted">
                            {own.every((r) => r.approval === 'Approved') ? 'Approved' : own.some((r) => r.approval === 'Disputed') ? 'In dispute' : 'On shift'}
                          </span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="No attendance for this selection" message="Pick another week, or clear the filters to see everyone." action={<Button variant="secondary" onClick={() => { setCompany(''); setFlaggedOnly(false); setWeek(weekStartOf(todayISO())) }}>Show this week</Button>} />
        )}
      </div>

      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted" aria-label="Legend">
        {Object.entries(CELL).map(([status, [letter, color]]) => (
          <li key={status} className="flex items-center gap-1.5"><span className={`inline-flex size-6 items-center justify-center rounded font-semibold ${color}`}>{letter}</span>{status}</li>
        ))}
        <li className="flex items-center gap-1.5"><span className="h-6 w-6 rounded border border-dashed border-muted" />Awaiting approval</li>
        <li className="flex items-center gap-1.5"><Check size={14} aria-hidden />Approved</li>
        <li className="flex items-center gap-1.5"><span className="font-semibold">+2h</span>Overtime</li>
        <li className="flex items-center gap-1.5"><Clock size={14} aria-hidden />On shift</li>
        <li className="flex items-center gap-1.5"><TriangleAlert size={14} aria-hidden />Disputed</li>
        <li className="flex items-center gap-1.5"><MapPinOff size={14} aria-hidden />Outside geo-fence</li>
      </ul>
      <Presence>{recordId && <RecordModal key={recordId} record={byId(attendance, recordId)} onClose={() => setRecordId(null)} />}</Presence>
    </>
  )
}
