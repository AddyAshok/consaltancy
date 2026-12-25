import { Activity, Banknote, Building2, CalendarCheck, ClipboardCheck, ClipboardList, FileText, IndianRupee, MessageSquareWarning, UserRound, UsersRound } from 'lucide-react'
import { AttendanceChart, RevenueChart, SkillChart } from '../../components/charts/Charts'
import Card from '../../components/ui/Card'
import EmptyState from '../../components/ui/EmptyState'
import KpiCard from '../../components/ui/KpiCard'
import PageHeader from '../../components/ui/PageHeader'
import { SKILLS } from '../../data/constants'
import { useStore } from '../../store/useStore'
import { addDays, formatDayMonth, formatLongDate, formatWeek, formatWeekday, isSameMonth, parseISO, timeAgo, toISO, todayISO, weekDays, weekStartOf } from '../../utils/dates'
import { formatINR } from '../../utils/format'
import { isApprovable } from '../../utils/selectors'

const ACTIVITY_ICONS = {
  worker: UserRound, company: Building2, requirement: ClipboardList, attendance: CalendarCheck,
  invoice: FileText, payout: Banknote, complaint: MessageSquareWarning,
}

/** The same day last month, or that month's last day when it is shorter. */
function lastMonth(today) {
  const d = parseISO(today)
  const end = new Date(d.getFullYear(), d.getMonth(), 0)
  const day = Math.min(d.getDate(), end.getDate())
  const to = toISO(new Date(end.getFullYear(), end.getMonth(), day))
  return { from: `${to.slice(0, 7)}-01`, to }
}

export default function Dashboard() {
  const { workers, deployments, requirements, invoices, attendance, activity } = useStore()
  const today = todayISO()
  const week = weekStartOf(today)
  const weekAgo = addDays(today, -7)

  const activeOn = (date) => deployments.filter((d) => d.startDate <= date && (d.status === 'Active' || d.endDate > date)).length
  const activeNow = deployments.filter((d) => d.status === 'Active').length
  const open = requirements.filter((r) => ['Open', 'Partially Filled'].includes(r.status))
  const vacancies = open.reduce(
    (t, r) => t + r.needed - deployments.filter((d) => d.requirementId === r.id && d.status === 'Active').length, 0)
  const revenue = (list) => list.reduce((t, i) => t + i.taxable, 0)
  const previous = lastMonth(today)
  const kycPending = workers.filter((w) => w.kyc === 'Pending').length
  const attendancePending = attendance.filter(isApprovable).length

  const perDay = weekDays(week).map((date) => {
    const count = (status) => attendance.filter((r) => r.date === date && r.status === status).length
    return { day: formatWeekday(date), Present: count('Present'), 'Half-day': count('Half-day'), Absent: count('Absent') }
  })
  const bySkill = SKILLS.map((name) => ({ name, value: workers.filter((w) => w.skills[0] === name).length }))
  const weeks = [...new Set(invoices.map((i) => i.weekStart))].sort().slice(-8)
  const revenueByWeek = weeks.map((w) => ({ week: formatDayMonth(w), amount: Math.round(revenue(invoices.filter((i) => i.weekStart === w))) }))

  return (
    <>
      <PageHeader title="Dashboard" description={formatLongDate(today)} />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        <KpiCard index={0} label="Total workers" value={workers.length} icon={UsersRound} to="/admin/workers"
          trend={{ current: workers.length, previous: workers.filter((w) => w.joinedAt <= weekAgo).length, label: 'vs last week' }} />
        <KpiCard index={1} label="Active deployments" value={activeNow} icon={Activity} to="/admin/requirements"
          trend={{ current: activeNow, previous: activeOn(weekAgo), label: 'vs last week' }} />
        <KpiCard index={2} label="Open requirements" value={open.length} note={`${vacancies} positions to fill`} icon={ClipboardList} to="/admin/requirements" />
        <KpiCard index={3} label="Revenue this month" value={revenue(invoices.filter((i) => isSameMonth(i.issueDate)))} format={formatINR} icon={IndianRupee} to="/admin/invoices"
          trend={{
            current: revenue(invoices.filter((i) => isSameMonth(i.issueDate))),
            previous: revenue(invoices.filter((i) => i.issueDate >= previous.from && i.issueDate <= previous.to)),
            label: 'vs same days last month',
          }}
        />
        <KpiCard index={4} label="Pending approvals" value={kycPending + attendancePending} note={`${attendancePending} attendance, ${kycPending} KYC`} icon={ClipboardCheck} to="/admin/attendance" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Card title="Attendance this week" action={<span className="text-sm text-muted">{formatWeek(week)}</span>} className="lg:col-span-3">
          <AttendanceChart data={perDay} />
        </Card>
        <Card title="Workers by primary skill" className="lg:col-span-2"><SkillChart data={bySkill} /></Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Card title="Revenue by service week" action={<span className="text-sm text-muted">Before GST</span>} className="lg:col-span-3">
          {revenueByWeek.length ? <RevenueChart data={revenueByWeek} /> : <EmptyState title="No invoices yet" message="Generate your first invoice to see revenue here." />}
        </Card>
        <Card title="Recent activity" className="lg:col-span-2" bodyClassName="px-6">
          {activity.length ? (
            <ul className="divide-y">
              {activity.slice(0, 6).map((a, i) => {
                const Icon = ACTIVITY_ICONS[a.type]
                return (
                  <li key={a.id} style={{ '--i': i }} className="rise flex items-start gap-3 py-3 text-sm">
                    <Icon size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden />
                    <span className="min-w-0 flex-1">{a.text}<time className="block text-xs text-muted">{timeAgo(a.at)}</time></span>
                  </li>
                )
              })}
            </ul>
          ) : (
            <EmptyState title="All quiet so far" message="Approvals, assignments and payments will show up here." />
          )}
        </Card>
      </div>
    </>
  )
}
