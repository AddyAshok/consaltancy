import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Clock, Gift, LogIn, LogOut, MapPin, Phone, UserRound } from 'lucide-react'
import CountUp from '../../components/animations/CountUp'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import EmptyState from '../../components/ui/EmptyState'
import JobBrief from '../../components/ui/JobBrief'
import Metrics from '../../components/ui/Metrics'
import Ring from '../../components/ui/Ring'
import { Modal, Presence } from '../../components/ui/Modal'
import ProgressBar from '../../components/ui/ProgressBar'
import SiteMap from '../../components/ui/SiteMap'
import Tooltip, { TERMS } from '../../components/ui/Tooltip'
import { shiftLabel } from '../../data/constants'
import { toastResult } from '../../store/useToast'
import { grossOf, totalDays } from '../../utils/calculations'
import { addDays, formatDate, formatLongDate, formatWeek, isInWeek, todayISO, weekStartOf } from '../../utils/dates'
import { formatINR } from '../../utils/format'
import { attendanceStats } from '../../utils/insights'
import { openRecord, recordFor } from '../../utils/selectors'
import { useWorker } from './useWorker'

const DAYS_PER_WEEK = 6

const greeting = () => {
  const h = new Date().getHours()
  return h < 12 ? 'goodMorning' : h < 17 ? 'goodAfternoon' : 'goodEvening'
}

function CheckOutModal({ onClose }) {
  const { t, state, worker } = useWorker()
  const [choice, setChoice] = useState('full')
  const [hours, setHours] = useState(1)
  const checkOut = () => {
    const result = state.checkOut(worker.id, choice === 'half' ? 'Half-day' : 'Present', choice === 'overtime' ? hours : 0)
    toastResult(result, t('checkedOutAt', { time: result.time }))
    onClose()
  }
  return (
    <Modal
      title={t('checkOut')}
      size="sm"
      onClose={onClose}
      footer={<Button simulate icon={LogOut} size="lg" className="w-full" onClick={checkOut}>{t('checkOutNow')}</Button>}
    >
      <fieldset>
        <legend className="mb-3 font-medium">{t('howMuch')}</legend>
        <div className="space-y-2">
          {[['full', 'fullShift', t('oneDay')], ['half', 'halfShift', t('halfDay')], ['overtime', 'fullOvertime', '1.5×']].map(([value, label, note]) => (
            <label key={value} className="flex cursor-pointer items-center gap-3 rounded-xl border p-4 has-checked:border-primary has-checked:bg-primary-soft">
              <input type="radio" name="worked" checked={choice === value} onChange={() => setChoice(value)} className="size-4 accent-primary" />
              <span className="flex-1 font-medium">{t(label)}</span>
              <span className="text-sm text-muted">{note}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {choice === 'overtime' && (
        <label className="mt-4 flex items-center justify-between gap-3">
          <span className="font-medium">{t('extraHours')}</span>
          <select value={hours} onChange={(e) => setHours(Number(e.target.value))} className="h-11 w-24 rounded-xl border bg-surface px-3">
            {[1, 2, 3, 4].map((n) => <option key={n}>{n}</option>)}
          </select>
        </label>
      )}
    </Modal>
  )
}

export default function Home() {
  const { t, state, worker, deployment, requirement, company } = useWorker()
  const [checkingOut, setCheckingOut] = useState(false)
  const navigate = useNavigate()
  const today = todayISO()
  const week = weekStartOf(today)
  const onShift = openRecord(state, worker.id)
  const todayRecord = recordFor(state, worker.id)
  const upcoming = deployment && deployment.startDate > today
  const records = state.attendance.filter((r) => r.workerId === worker.id && isInWeek(r.date, week) && r.approval !== 'Disputed')
  const earned = grossOf(records)
  const approved = grossOf(records.filter((r) => r.approval === 'Approved'))
  const target = requirement ? requirement.rate * DAYS_PER_WEEK : 0
  const recent = attendanceStats(state, state.attendance.filter((r) => r.workerId === worker.id && r.date > addDays(today, -28)))
  const offers = state.offers.filter((o) => o.workerId === worker.id && o.status === 'Pending').length

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[1.75rem] leading-tight font-semibold">{t(greeting())}, {worker.name.split(' ')[0]}</h1>
        <p className="mt-1 text-muted">{formatLongDate(today)}</p>
      </div>

      <Card title={t('todaysAssignment')} action={upcoming ? <Badge status="Upcoming">{t('Upcoming')}</Badge> : onShift ? <Badge status="On shift">{t('On shift')}</Badge> : null}>
        {deployment ? (
          <>
            <SiteMap label={`${t('siteMap')}: ${requirement.site}`} />
            <p className="mt-4 text-lg font-semibold">{requirement.title}</p>
            <p className="text-sm text-muted">{company.name}</p>
            <ul className="mt-4 space-y-2 text-sm">
              <li className="flex gap-2.5"><MapPin size={18} className="shrink-0 text-primary" aria-hidden />{requirement.site}, {requirement.city}</li>
              <li className="flex gap-2.5"><Clock size={18} className="shrink-0 text-primary" aria-hidden />{shiftLabel(requirement.shift)}</li>
              <li className="flex gap-2.5">
                <UserRound size={18} className="shrink-0 text-primary" aria-hidden />
                <span className="flex-1">{t('supervisor')}: {company.contact}</span>
                <a href={`tel:+91${company.phone}`} aria-label={`${t('callSite')} ${company.contact}`} className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"><Phone size={15} aria-hidden />{t('callSite')}</a>
              </li>
            </ul>
          </>
        ) : (
          <EmptyState title={t('noAssignment')} message={t('noAssignmentHelp')} action={<Button onClick={() => navigate('/worker/offers')}>{t('seeOffers')}</Button>} />
        )}
        {onShift ? (
          <div className="mt-6">
            <Button size="lg" variant="danger" icon={LogOut} className="w-full" onClick={() => setCheckingOut(true)}>{t('checkOut')}</Button>
            <p className="mt-3 text-center text-sm text-muted">{t('checkedInAt', { time: onShift.checkIn })}{onShift.date !== today && ` (${formatDate(onShift.date)})`}</p>
          </div>
        ) : todayRecord ? (
          <p className="mt-6 rounded-xl bg-raised p-4 text-center text-sm font-medium">
            {todayRecord.status === 'Absent' ? t('markedAbsent') : t('shiftDone', { from: todayRecord.checkIn, to: todayRecord.checkOut })}
          </p>
        ) : (
          deployment && (
            <div className="mt-6">
              <div className={upcoming ? '' : 'pulse-ring rounded-xl'}>
                <Button size="lg" variant="accent" icon={LogIn} className="w-full" disabled={upcoming} onClick={() => navigate('/worker/check-in')}>{t('checkIn')}</Button>
              </div>
              {upcoming && <p className="mt-3 text-center text-sm text-muted">{t('startsOn', { date: formatDate(deployment.startDate) })}</p>}
            </div>
          )
        )}
      </Card>

      {offers > 0 && (
        <Link to="/worker/offers" className="flex items-center gap-3 rounded-2xl border bg-surface p-5 font-medium shadow-card transition hover:border-primary">
          <Gift size={20} className="text-primary" aria-hidden />
          <span className="flex-1">{t(offers === 1 ? 'offerWaiting' : 'offersWaiting', { n: offers })}</span>
          <span className="text-sm font-semibold text-primary">{t('view')}</span>
        </Link>
      )}

      <Card title={t('thisWeek')} action={<span className="text-sm text-muted">{formatWeek(week)}</span>}>
        <p className="text-3xl font-bold"><CountUp value={earned} format={formatINR} /></p>
        <p className="mt-1 text-sm text-muted">{t('daysRecorded', { n: totalDays(records) })} <Tooltip text={TERMS.grossNet} /></p>
        {target > 0 && (
          <div className="mt-4">
            <ProgressBar label={t('thisWeek')} value={earned} max={target} />
            <p className="mt-1.5 text-sm text-muted">{t('ofTarget', { amount: formatINR(target) })}</p>
          </div>
        )}
        <dl className="mt-5 grid grid-cols-2 gap-4 border-t pt-4 text-sm">
          <div><dt className="text-muted">{t('approved')}</dt><dd className="font-semibold">{formatINR(approved)}</dd></div>
          <div><dt className="text-muted">{t('awaiting')}</dt><dd className="font-semibold">{formatINR(earned - approved)}</dd></div>
        </dl>
        <Link to="/worker/earnings" className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">{t('viewPayslips')}</Link>
      </Card>
      <Card title={t('yourRecord')} action={<span className="text-sm text-muted">{t('last4Weeks')}</span>}>
        <div className="mb-6 grid grid-cols-3 gap-2">
          <Ring value={recent.attendanceRate} label={t('attendance')} />
          <Ring value={recent.onTimeRate} label={t('onTime')} />
          <Ring value={recent.insideRate} label={t('insideRate')} />
        </div>
        <Metrics items={[[t('daysWorked'), recent.days], [t('hoursWorked'), recent.hours], [t('overtimeHrs'), recent.overtime], [t('grossEarned'), formatINR(recent.earned)]]} />
      </Card>

      {requirement && (
        <Card title={requirement.skill}>
          <JobBrief skill={requirement.skill} hindi={state.language === 'hi'} dutiesLabel={t('whatYouDo')} gearLabel={t('carry')} />
        </Card>
      )}
      <Presence>{checkingOut && <CheckOutModal key="out" onClose={() => setCheckingOut(false)} />}</Presence>
    </div>
  )
}
