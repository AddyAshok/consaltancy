import { Activity, Banknote, Building2, CalendarCheck, ClipboardCheck, ClipboardList, FileText, IndianRupee, MessageSquareWarning, UserRound, UsersRound } from 'lucide-react'
import Card from '../../components/Card'
import { AttendanceChart, SkillChart } from '../../components/Charts'
import EmptyState from '../../components/EmptyState'
import KpiCard from '../../components/KpiCard'
import PageHeader from '../../components/PageHeader'
import { SKILLS } from '../../data/constants'
import { useStore } from '../../store/useStore'
import { formatLongDate, formatMonth, formatWeek, formatWeekday, isSameMonth, timeAgo, todayISO, weekDays, weekStartOf } from '../../utils/dates'
import { formatINR, formatNumber } from '../../utils/format'
import { isApprovable } from '../../utils/selectors'

const ACTIVITY_ICONS = {
  worker: UserRound, company: Building2, requirement: ClipboardList, attendance: CalendarCheck,
  invoice: FileText, payout: Banknote, complaint: MessageSquareWarning,
}

export default function Dashboard() {
  const { workers, deployments, requirements, invoices, attendance, activity } = useStore()
  const week = weekStartOf(todayISO())

  const open = requirements.filter((r) => ['Open', 'Partially Filled'].includes(r.status))
  const vacancies = open.reduce(
    (t, r) => t + r.needed - deployments.filter((d) => d.requirementId === r.id && d.status === 'Active').length, 0)
  const monthInvoices = invoices.filter((i) => isSameMonth(i.issueDate))
  const kycPending = workers.filter((w) => w.kyc === 'Pending').length
  const attendancePending = attendance.filter(isApprovable).length

  const perDay = weekDays(week).map((date) => {
    const count = (status) => attendance.filter((r) => r.date === date && r.status === status).length
    return { day: formatWeekday(date), Present: count('Present'), 'Half-day': count('Half-day'), Absent: count('Absent') }
  })
  const bySkill = SKILLS.map((name) => ({ name, value: workers.filter((w) => w.skills[0] === name).length }))

  return (
    <>
      <PageHeader title="Dashboard" description={formatLongDate(todayISO())} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <KpiCard label="Total workers" value={formatNumber(workers.length)} note={`${workers.filter((w) => w.availability === 'Available').length} available`} icon={UsersRound} to="/admin/workers" />
        <KpiCard label="Active deployments" value={formatNumber(deployments.filter((d) => d.status === 'Active').length)} note="Workers on assignment" icon={Activity} to="/admin/requirements" />
        <KpiCard label="Open requirements" value={formatNumber(open.length)} note={`${vacancies} positions to fill`} icon={ClipboardList} to="/admin/requirements" />
        <KpiCard label="Revenue this month" value={formatINR(monthInvoices.reduce((t, i) => t + i.taxable, 0))} note={`Invoiced in ${formatMonth(todayISO())}, before GST`} icon={IndianRupee} to="/admin/invoices" />
        <KpiCard label="Pending approvals" value={formatNumber(kycPending + attendancePending)} note={`${attendancePending} attendance, ${kycPending} KYC`} icon={ClipboardCheck} to="/admin/attendance" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Card title="Attendance this week" action={<span className="text-sm text-muted">{formatWeek(week)}</span>} className="lg:col-span-3">
          <AttendanceChart data={perDay} />
        </Card>
        <Card title="Workers by primary skill" className="lg:col-span-2">
          <SkillChart data={bySkill} />
        </Card>
      </div>

      <Card title="Recent activity" className="mt-6" bodyClassName="px-5">
        {activity.length ? (
          <ul className="divide-y">
            {activity.slice(0, 8).map((a) => {
              const Icon = ACTIVITY_ICONS[a.type]
              return (
                <li key={a.id} className="flex items-center gap-3 py-3 text-sm">
                  <Icon size={18} className="shrink-0 text-primary" aria-hidden />
                  <span className="min-w-0 flex-1">{a.text}</span>
                  <time className="shrink-0 text-xs text-muted">{timeAgo(a.at)}</time>
                </li>
              )
            })}
          </ul>
        ) : (
          <EmptyState title="No activity yet" />
        )}
      </Card>
    </>
  )
}
