import { Link, useNavigate } from 'react-router-dom'
import { ClipboardList, FilePlus2, FileText, HardHat, IndianRupee } from 'lucide-react'
import { SpendChart } from '../../components/charts/Charts'
import Avatar from '../../components/ui/Avatar'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import EmptyState from '../../components/ui/EmptyState'
import KpiCard from '../../components/ui/KpiCard'
import ProgressBar from '../../components/ui/ProgressBar'
import Ring from '../../components/ui/Ring'
import PageHeader from '../../components/ui/PageHeader'
import { formatDate, formatMonth, isSameMonth, todayISO } from '../../utils/dates'
import { formatINR, formatINR2, formatNumber, plural } from '../../utils/format'
import { companyStats, requirementPlan } from '../../utils/insights'
import { assignedTo, byId, isApprovable } from '../../utils/selectors'
import { useCompany } from './useCompany'

export default function Dashboard() {
  const { state, company, requirements, invoices, attendance, deployments } = useCompany()
  const navigate = useNavigate()
  const today = attendance.filter((r) => r.date === todayISO() && r.status !== 'Absent')
  const deployed = deployments.filter((d) => d.status === 'Active').length
  const open = requirements.filter((r) => ['Open', 'Partially Filled'].includes(r.status))
  const pending = invoices.filter((i) => i.status === 'Pending').sort((a, b) => a.dueDate.localeCompare(b.dueDate))
  const toReview = attendance.filter(isApprovable).length

  const stats = companyStats(state, company.id)
  const live = requirements.filter((r) => r.status !== 'Closed')

  const byMonth = {}
  for (const i of invoices) byMonth[i.issueDate.slice(0, 7)] = (byMonth[i.issueDate.slice(0, 7)] ?? 0) + i.total
  const spend = Object.keys(byMonth).sort().slice(-6).map((m) => ({ month: formatMonth(`${m}-01`), amount: Math.round(byMonth[m]) }))

  return (
    <>
      <PageHeader title={company.name} description={`Welcome back, ${company.contact}. Here is how your sites look today.`}>
        <Button icon={FilePlus2} onClick={() => navigate('/company/post')}>Post requirement</Button>
      </PageHeader>
      {pending.length > 0 && (
        <div className="rise mb-6 flex flex-wrap items-center gap-4 rounded-2xl border border-hivis bg-hivis/15 p-5">
          <FileText size={24} className="shrink-0" aria-hidden />
          <p className="min-w-52 flex-1">
            <span className="block font-semibold">{plural(pending.length, 'invoice')} waiting for payment</span>
            <span className="text-sm text-muted">{formatINR2(pending.reduce((t, i) => t + i.total, 0))} in total. The next is due on {formatDate(pending[0].dueDate)}.</span>
          </p>
          <Button onClick={() => navigate('/company/invoices')}>Review and pay</Button>
        </div>
      )}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard index={0} label="On site today" value={today.length} note={`${deployed} deployed in total`} icon={HardHat} to="/company/attendance" />
        <KpiCard index={1} label="Open requirements" value={open.length} note="Still being filled" icon={ClipboardList} to="/company/requirements" />
        <KpiCard index={2} label="Spend this month" value={invoices.filter((i) => isSameMonth(i.issueDate)).reduce((t, i) => t + i.total, 0)} format={formatINR} note="Invoiced, with GST" icon={IndianRupee} to="/company/invoices" />
        <KpiCard index={3} label="Pending invoices" value={pending.length} note={pending.length ? 'Payment due' : 'All paid'} icon={FileText} to="/company/invoices" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Card title="How your team is doing" description="Since your first shift with us" className="lg:col-span-2">
          <div className="grid grid-cols-3 gap-3">
            <Ring value={stats.attendanceRate} label="Attendance" />
            <Ring value={stats.onTimeRate} label="On time" />
            <Ring value={stats.fill} label="Filled" />
          </div>
          <p className="mt-6 border-t pt-4 text-sm text-muted"><strong className="text-ink">{formatNumber(stats.hours)} hours</strong> worked so far, including {plural(stats.overtime, 'hour')} of overtime. On time means within 10 minutes of the shift start.</p>
        </Card>
        <Card title="Requirements at a glance" className="lg:col-span-3" bodyClassName="px-6">
          {live.length ? (
            <ul className="divide-y">
              {live.map((r, i) => {
                const filled = assignedTo(state, r).length
                const plan = requirementPlan(r, state.settings)
                return (
                  <li key={r.id} className="rise" style={{ '--i': i }}>
                    <Link to={`/company/requirements?open=${r.id}`} className="block py-4 text-sm hover:opacity-80">
                      <span className="flex items-start justify-between gap-3"><span className="font-semibold">{r.title}</span><Badge status={r.status} /></span>
                      <span className="mt-0.5 mb-2.5 block text-muted">{filled} of {r.needed} filled, {plan.startsIn ? `starts in ${plural(plan.startsIn, 'day')}` : `${plural(plan.daysLeft, 'day')} left`}, about {formatINR(plan.total)} a week</span>
                      <ProgressBar label={`${r.title}: positions filled`} value={filled} max={r.needed} />
                    </Link>
                  </li>
                )
              })}
            </ul>
          ) : (
            <EmptyState title="No live requirements" message="Post your first requirement in under 2 minutes." action={<Button onClick={() => navigate('/company/post')}>Post requirement</Button>} />
          )}
        </Card>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Monthly spend" description="Invoices raised, with GST">
          {spend.length ? <SpendChart data={spend} /> : <EmptyState title="No spend yet" message="Your monthly billing appears here after your first invoice." />}
        </Card>
        <Card
          title="On site today"
          action={toReview > 0 && <Link to="/company/attendance" className="text-sm font-semibold text-primary hover:underline">{plural(toReview, 'record')} to review</Link>}
        >
          {today.length ? (
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {today.map((r, i) => {
                const name = byId(state.workers, r.workerId).name
                return (
                  <li key={r.id} style={{ '--i': i }} className="rise flex flex-col items-center gap-2 rounded-xl bg-raised p-4 text-center text-sm">
                    <span className={r.checkOut ? '' : 'bob'} style={{ '--i': i }}><Avatar name={name} size="lg" /></span>
                    <span className="font-semibold">{name}<span className="block text-xs font-normal text-muted">In at {r.checkIn}</span></span>
                    <Badge status={r.checkOut ? 'Completed' : 'On shift'} />
                  </li>
                )
              })}
            </ul>
          ) : (
            <EmptyState icon={HardHat} title="No one has checked in yet" message="Workers appear here as soon as their shift starts and they check in." />
          )}
        </Card>
      </div>
    </>
  )
}
