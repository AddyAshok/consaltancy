import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Clock, Gift, LogIn, LogOut, MapPin } from 'lucide-react'
import Badge from '../../components/Badge'
import Button from '../../components/Button'
import Card from '../../components/Card'
import EmptyState from '../../components/EmptyState'
import { Modal } from '../../components/Modal'
import { shiftLabel } from '../../data/constants'
import { toastResult } from '../../store/useToast'
import { grossOf, totalDays } from '../../utils/calculations'
import { formatDate, formatLongDate, formatWeek, isInWeek, todayISO, weekStartOf } from '../../utils/dates'
import { formatINR, plural } from '../../utils/format'
import { openRecord, recordFor } from '../../utils/selectors'
import { useWorker } from './useWorker'

const greeting = () => {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

function CheckOutModal({ onClose }) {
  const { state, worker } = useWorker()
  const [status, setStatus] = useState('Present')
  const checkOut = () => {
    const result = state.checkOut(worker.id, status)
    toastResult(result, `Checked out at ${result.time}`)
    onClose()
  }
  return (
    <Modal
      title="Check out"
      size="sm"
      onClose={onClose}
      footer={<Button icon={LogOut} size="lg" className="w-full" onClick={checkOut}>Check out now</Button>}
    >
      <fieldset>
        <legend className="mb-3 text-sm font-medium">How much of the shift did you work?</legend>
        <div className="space-y-2">
          {[['Present', 'Full shift', 'Counts as 1 day'], ['Half-day', 'Half day', 'Counts as 0.5 day']].map(([value, label, note]) => (
            <label key={value} className="flex cursor-pointer items-center gap-3 rounded-lg border p-4 has-checked:border-primary has-checked:bg-primary-soft">
              <input type="radio" name="worked" checked={status === value} onChange={() => setStatus(value)} className="size-4 accent-primary" />
              <span className="flex-1 font-medium">{label}</span>
              <span className="text-sm text-muted">{note}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </Modal>
  )
}

export default function Home() {
  const { state, worker, deployment, requirement, company } = useWorker()
  const [checkingOut, setCheckingOut] = useState(false)
  const navigate = useNavigate()
  const today = todayISO()
  const week = weekStartOf(today)
  const onShift = openRecord(state, worker.id)
  const todayRecord = recordFor(state, worker.id)
  const upcoming = deployment && deployment.startDate > today
  const records = state.attendance.filter((r) => r.workerId === worker.id && isInWeek(r.date, week) && r.approval !== 'Disputed')
  const approved = records.filter((r) => r.approval === 'Approved')
  const offers = state.offers.filter((o) => o.workerId === worker.id && o.status === 'Pending').length

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">{greeting()}, {worker.name.split(' ')[0]}</h1>
        <p className="text-muted">{formatLongDate(today)}</p>
      </div>

      <Card title="Today's assignment" action={upcoming ? <Badge status="Upcoming" /> : onShift ? <Badge status="On shift" /> : null}>
        {deployment ? (
          <>
            <p className="text-lg font-semibold">{requirement.title}</p>
            <p className="text-sm text-muted">{company.name}</p>
            <ul className="mt-4 space-y-2 text-sm">
              <li className="flex gap-2.5"><MapPin size={18} className="shrink-0 text-primary" aria-hidden />{requirement.site}, {requirement.city}</li>
              <li className="flex gap-2.5"><Clock size={18} className="shrink-0 text-primary" aria-hidden />{shiftLabel(requirement.shift)}</li>
            </ul>
          </>
        ) : (
          <EmptyState title="No assignment right now" message="Accept a job offer to get started." action={<Button onClick={() => navigate('/worker/offers')}>See job offers</Button>} />
        )}
        {onShift ? (
          <div className="mt-5">
            <Button size="lg" variant="danger" icon={LogOut} className="w-full" onClick={() => setCheckingOut(true)}>Check out</Button>
            <p className="mt-2 text-center text-sm text-muted">Checked in at {onShift.checkIn}{onShift.date !== today && ` on ${formatDate(onShift.date)}`}</p>
          </div>
        ) : todayRecord ? (
          <p className="mt-5 rounded-lg bg-raised p-4 text-center text-sm font-medium">
            {todayRecord.status === 'Absent' ? 'Marked absent today' : `Shift done: ${todayRecord.checkIn} to ${todayRecord.checkOut}`}
          </p>
        ) : (
          deployment && (
            <div className="mt-5">
              <Button size="lg" icon={LogIn} className="w-full" disabled={upcoming} onClick={() => navigate('/worker/check-in')}>Check in</Button>
              {upcoming && <p className="mt-2 text-center text-sm text-muted">Starts on {formatDate(deployment.startDate)}</p>}
            </div>
          )
        )}
      </Card>

      {offers > 0 && (
        <Link to="/worker/offers" className="flex items-center gap-3 rounded-xl border bg-surface p-4 font-medium hover:border-primary">
          <Gift size={20} className="text-primary" aria-hidden />
          <span className="flex-1">{plural(offers, 'job offer')} waiting for you</span>
          <span className="text-sm font-semibold text-primary">View</span>
        </Link>
      )}

      <Card title="This week's earnings" action={<span className="text-sm text-muted">{formatWeek(week)}</span>}>
        <p className="text-3xl font-bold">{formatINR(grossOf(records))}</p>
        <p className="mt-1 text-sm text-muted">{totalDays(records)} days recorded, before deductions</p>
        <dl className="mt-4 grid grid-cols-2 gap-4 border-t pt-4 text-sm">
          <div><dt className="text-muted">Approved</dt><dd className="font-semibold">{formatINR(grossOf(approved))}</dd></div>
          <div><dt className="text-muted">Awaiting approval</dt><dd className="font-semibold">{formatINR(grossOf(records) - grossOf(approved))}</dd></div>
        </dl>
        <Link to="/worker/earnings" className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">View payslips</Link>
      </Card>
      {checkingOut && <CheckOutModal onClose={() => setCheckingOut(false)} />}
    </div>
  )
}
