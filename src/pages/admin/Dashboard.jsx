import { Link } from 'react-router-dom'
import { Activity, ArrowRight, Banknote, CircleAlert, CircleCheck, Building2, CalendarCheck, ClipboardCheck, ClipboardList, FileText, IndianRupee, MessageSquareWarning, UserRound, UsersRound } from 'lucide-react'
import { AttendanceChart, RevenueChart, SkillChart } from '../../components/charts/Charts'
import Badge from '../../components/ui/Badge'
import BarList from '../../components/ui/BarList'
import Card from '../../components/ui/Card'
import EmptyState from '../../components/ui/EmptyState'
import KpiCard from '../../components/ui/KpiCard'
import PageHeader from '../../components/ui/PageHeader'
import Ring from '../../components/ui/Ring'
import { Rating } from '../../components/ui/StarRating'
import WorkerName from '../../components/ui/WorkerName'
import { SKILLS } from '../../data/constants'
import { useStore } from '../../store/useStore'
import { addDays, formatDayMonth, formatLongDate, formatWeek, formatWeekday, isSameMonth, parseISO, timeAgo, toISO, todayISO, weekDays, weekStartOf } from '../../utils/dates'
import { formatINR, plural } from '../../utils/format'
import { attendanceStats, attentionItems, companyStats, fillRate, requirementPlan, topWorkers } from '../../utils/insights'
import { assignedTo, byId, isApprovable } from '../../utils/selectors'

const ACTIVITY_ICONS = {
  worker: UserRound, company: Building2, requirement: ClipboardList, attendance: CalendarCheck,
  invoice: FileText, payout: Banknote, complaint: MessageSquareWarning,
}

const ATTENTION = {
  overdue: [(i) => `${plural(i.count, 'invoice')} past the due date`, (i) => `${formatINR(i.amount)} to collect. Send a reminder.`, '/admin/invoices'],
  attendance: [(i) => `${plural(i.count, 'attendance record')} to approve`, () => 'Only approved days can be invoiced and paid.', '/admin/attendance'],
  disputes: [(i) => `${plural(i.count, 'disputed day')} to settle`, () => 'A client does not agree with the record.', '/admin/attendance'],
  complaints: [(i) => `${plural(i.count, 'new complaint')}`, () => 'No one has started on these yet.', '/admin/complaints'],
  enquiries: [(i) => `${plural(i.count, 'website enquiry', 'website enquiries')} to answer`, () => 'Sent from the contact form.', '/admin/enquiries'],
  kyc: [(i) => `${plural(i.count, 'worker')} waiting for KYC`, () => 'They cannot be deployed until verified.', '/admin/workers'],
  documents: [(i) => `${plural(i.count, 'worker')} with an expired document`, () => 'Ask for a renewed police verification.', '/admin/workers'],
  vacancies: [(i) => `${plural(i.count, 'position')} still open`, () => 'See who is available and nearby.', '/admin/requirements'],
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
  const state = useStore()
  const { workers, companies, deployments, requirements, invoices, attendance, activity } = state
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

  const attention = attentionItems(state)
  const month = attendanceStats(state, attendance.filter((r) => r.date > addDays(today, -28)))
  const billed = invoices.reduce((t, i) => t + i.total, 0)
  const collected = invoices.filter((i) => i.status === 'Paid').reduce((t, i) => t + i.total, 0)
  const best = topWorkers(state)
  const clients = companies
    .map((c) => ({ company: c, stats: companyStats(state, c.id) }))
    .filter((c) => c.stats.billed)
    .sort((a, b) => b.stats.billed - a.stats.billed)
  const timeline = requirements
    .filter((r) => r.status !== 'Closed')
    .map((r) => ({ requirement: r, plan: requirementPlan(r, state.settings) }))
    .sort((a, b) => (a.plan.startsIn || a.plan.daysLeft) - (b.plan.startsIn || b.plan.daysLeft))
    .slice(0, 5)

  return (
    <>
      <PageHeader title="Dashboard" description={`${formatLongDate(today)}. ${plural(activeNow, 'worker')} deployed across ${plural(new Set(open.concat(requirements.filter((r) => r.status === 'Filled')).map((r) => r.city)).size, 'city', 'cities')}.`} />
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
        <Card title="Needs your attention" description={attention.length ? 'Most urgent first' : undefined} className="lg:col-span-3" bodyClassName="px-3 py-2">
          {attention.length ? (
            <ul>
              {attention.map((item, i) => {
                const [title, detail, to] = ATTENTION[item.id]
                return (
                  <li key={item.id} className="rise" style={{ '--i': i }}>
                    <Link to={to} className="group flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-raised">
                      <CircleAlert size={20} className={`shrink-0 ${['overdue', 'disputes'].includes(item.id) ? 'text-danger' : 'text-warn'}`} aria-hidden />
                      <span className="min-w-0 flex-1 text-sm"><span className="block font-semibold">{title(item)}</span><span className="text-muted">{detail(item)}</span></span>
                      <ArrowRight size={16} className="shrink-0 text-muted transition-transform group-hover:translate-x-1" aria-hidden />
                    </Link>
                  </li>
                )
              })}
            </ul>
          ) : (
            <EmptyState icon={CircleCheck} title="Nothing is waiting on you" message="Approvals, disputes and overdue invoices will show here." />
          )}
        </Card>
        <Card title="Service health" description="Attendance over the last 4 weeks" className="lg:col-span-2">
          <div className="grid grid-cols-2 gap-6">
            <Ring value={month.attendanceRate} label="Attendance" note="Days turned up" />
            <Ring value={month.onTimeRate} label="On-time check-in" note="Within 10 minutes" />
            <Ring value={fillRate(state, requirements)} label="Positions filled" note="Live requirements" />
            <Ring value={billed ? Math.round((collected / billed) * 100) : null} label="Billing collected" note="All invoices" />
          </div>
        </Card>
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

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card title="Top performers" description="Attendance, punctuality and rating" bodyClassName="px-6">
          {best.length ? (
            <ol className="divide-y">
              {best.map((b, i) => (
                <li key={b.worker.id} className="rise" style={{ '--i': i }}>
                  <Link to={`/admin/workers?open=${b.worker.id}`} className="flex items-center justify-between gap-3 py-3 hover:opacity-80">
                    <WorkerName name={b.worker.name} sub={`${b.attendanceRate}% present, ${b.onTimeRate}% on time`} />
                    <Rating value={b.worker.rating} />
                  </Link>
                </li>
              ))}
            </ol>
          ) : (
            <EmptyState title="Not enough data yet" message="Workers appear after two weeks on site." />
          )}
        </Card>
        <Card title="Clients by billing" description="Total invoiced, with GST">
          {clients.length ? (
            <BarList items={clients.map(({ company, stats }) => ({ id: company.id, label: company.name, value: stats.billed, display: formatINR(stats.billed), sub: stats.outstanding ? `${formatINR(stats.outstanding)} still to pay` : 'Fully paid', to: `/admin/companies/${company.id}` }))} />
          ) : (
            <EmptyState title="No billing yet" message="Clients appear after their first invoice." />
          )}
        </Card>
        <Card title="Starting or ending next" description="Plan extensions and new crews" bodyClassName="px-6">
          {timeline.length ? (
            <ul className="divide-y text-sm">
              {timeline.map(({ requirement: r, plan }, i) => (
                <li key={r.id} className="rise" style={{ '--i': i }}>
                  <Link to={`/admin/requirements?open=${r.id}`} className="flex items-start justify-between gap-3 py-3 hover:opacity-80">
                    <span><span className="block font-medium">{r.title}</span><span className="text-xs text-muted">{byId(companies, r.companyId).name}, {assignedTo(state, r).length} of {r.needed} filled</span></span>
                    <Badge tone={plan.startsIn ? 'blue' : plan.daysLeft < 30 ? 'amber' : 'grey'}>{plan.startsIn ? `Starts in ${plural(plan.startsIn, 'day')}` : `${plural(plan.daysLeft, 'day')} left`}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="Nothing scheduled" message="Live requirements appear here with their dates." />
          )}
        </Card>
      </div>
    </>
  )
}
