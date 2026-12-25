import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import AttendanceDetails from '../../components/AttendanceDetails'
import Badge from '../../components/Badge'
import { IconButton } from '../../components/Button'
import Card from '../../components/Card'
import EmptyState from '../../components/EmptyState'
import { Modal } from '../../components/Modal'
import PageHeader from '../../components/PageHeader'
import { formatDate, formatMonth, formatWeekday, parseISO, toISO, todayISO, weekDays, weekStartOf } from '../../utils/dates'
import { byId } from '../../utils/selectors'
import { useWorker } from './useWorker'

const DAY_COLOR = {
  Present: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-200',
  'Half-day': 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-200',
  Absent: 'bg-red-100 text-red-900 dark:bg-red-500/20 dark:text-red-200',
}

export default function AttendanceHistory() {
  const { state, worker } = useWorker()
  const today = todayISO()
  const [month, setMonth] = useState(`${today.slice(0, 7)}-01`)
  const [openId, setOpenId] = useState(null)

  const first = parseISO(month)
  const shiftMonth = (n) => setMonth(toISO(new Date(first.getFullYear(), first.getMonth() + n, 1)))
  const dayCount = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  const blanks = (first.getDay() + 6) % 7
  const days = Array.from({ length: dayCount }, (_, i) => `${month.slice(0, 8)}${String(i + 1).padStart(2, '0')}`)

  const records = state.attendance
    .filter((r) => r.workerId === worker.id && r.date.startsWith(month.slice(0, 7)))
    .sort((a, b) => b.date.localeCompare(a.date))
  const count = (status) => records.filter((r) => r.status === status).length

  return (
    <>
      <PageHeader title="Attendance history" />
      <Card>
        <div className="mb-3 flex items-center justify-between">
          <IconButton icon={ChevronLeft} label="Previous month" onClick={() => shiftMonth(-1)} />
          <h2 className="font-semibold">{formatMonth(month)}</h2>
          <IconButton icon={ChevronRight} label="Next month" disabled={month.slice(0, 7) >= today.slice(0, 7)} onClick={() => shiftMonth(1)} />
        </div>
        <div className="grid grid-cols-7 gap-1.5 text-center text-sm">
          {weekDays(weekStartOf(today)).map((d) => <span key={d} className="pb-1 text-xs text-muted">{formatWeekday(d)}</span>)}
          {Array.from({ length: blanks }, (_, i) => <span key={`b${i}`} />)}
          {days.map((d) => {
            const record = records.find((r) => r.date === d)
            const style = `flex h-10 items-center justify-center rounded-lg tabular-nums ${d === today ? 'ring-2 ring-primary' : ''}`
            return record ? (
              <button key={d} type="button" aria-label={`${formatDate(d)}: ${record.status}`} onClick={() => setOpenId(record.id)} className={`${style} font-semibold ${DAY_COLOR[record.status]}`}>
                {parseISO(d).getDate()}
              </button>
            ) : (
              <span key={d} className={`${style} text-muted`}>{parseISO(d).getDate()}</span>
            )
          })}
        </div>
        <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t pt-4 text-sm">
          {Object.keys(DAY_COLOR).map((s) => (
            <li key={s} className="flex items-center gap-2"><span className={`size-4 rounded ${DAY_COLOR[s]}`} aria-hidden />{s}: <strong>{count(s)}</strong></li>
          ))}
        </ul>
      </Card>

      <Card title="Day by day" className="mt-5" bodyClassName="px-5">
        {records.length ? (
          <ul className="divide-y">
            {records.map((r) => (
              <li key={r.id}>
                <button type="button" onClick={() => setOpenId(r.id)} className="flex w-full items-center justify-between gap-3 py-3 text-left text-sm">
                  <span>
                    <span className="block font-medium">{formatWeekday(r.date)}, {formatDate(r.date)}</span>
                    <span className="text-muted">{r.checkIn ? `${r.checkIn} to ${r.checkOut ?? 'now'}` : 'No check-in'}</span>
                  </span>
                  <span className="flex flex-col items-end gap-1">
                    <Badge status={r.status} />
                    <span className="text-xs text-muted">{r.approval}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="No attendance this month" message="Days you check in will show here." />
        )}
      </Card>
      {openId && <Modal title="Attendance details" onClose={() => setOpenId(null)}><AttendanceDetails record={byId(records, openId)} /></Modal>}
    </>
  )
}
