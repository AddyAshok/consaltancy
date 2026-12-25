import { Link, useNavigate } from 'react-router-dom'
import { ClipboardList, FilePlus2, FileText, HardHat, IndianRupee } from 'lucide-react'
import Badge from '../../components/Badge'
import Button from '../../components/Button'
import Card from '../../components/Card'
import { BillingChart } from '../../components/Charts'
import EmptyState from '../../components/EmptyState'
import KpiCard from '../../components/KpiCard'
import PageHeader from '../../components/PageHeader'
import WorkerName from '../../components/WorkerName'
import { formatDayMonth, formatMonth, isSameMonth, todayISO } from '../../utils/dates'
import { formatINR, plural } from '../../utils/format'
import { byId, isApprovable } from '../../utils/selectors'
import { useCompany } from './useCompany'

export default function Dashboard() {
  const { state, company, requirements, invoices, attendance, deployments } = useCompany()
  const navigate = useNavigate()
  const today = attendance.filter((r) => r.date === todayISO() && r.status !== 'Absent')
  const deployed = deployments.filter((d) => d.status === 'Active').length
  const open = requirements.filter((r) => ['Open', 'Partially Filled'].includes(r.status))
  const pending = invoices.filter((i) => i.status === 'Pending')
  const toReview = attendance.filter(isApprovable).length

  const byWeek = {}
  for (const i of invoices) byWeek[i.weekStart] = (byWeek[i.weekStart] ?? 0) + i.total
  const billing = Object.keys(byWeek).sort().slice(-8).map((w) => ({ week: formatDayMonth(w), amount: byWeek[w] }))

  return (
    <>
      <PageHeader title={company.name} description={`Welcome, ${company.contact}`}>
        <Button icon={FilePlus2} onClick={() => navigate('/company/post')}>Post requirement</Button>
      </PageHeader>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard label="On site today" value={today.length} note={`${deployed} deployed in total`} icon={HardHat} to="/company/attendance" />
        <KpiCard label="Open requirements" value={open.length} note="Still being filled" icon={ClipboardList} to="/company/requirements" />
        <KpiCard label="Spend this month" value={formatINR(invoices.filter((i) => isSameMonth(i.issueDate)).reduce((t, i) => t + i.total, 0))} note={`Invoiced in ${formatMonth(todayISO())}, with GST`} icon={IndianRupee} to="/company/invoices" />
        <KpiCard label="Pending invoices" value={pending.length} note={`${formatINR(pending.reduce((t, i) => t + i.total, 0))} due`} icon={FileText} to="/company/invoices" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Billed by service week">
          {billing.length ? <BillingChart data={billing} /> : <EmptyState title="No invoices yet" message="Weekly billing appears here after your first invoice." />}
        </Card>
        <Card
          title="On site today"
          bodyClassName="px-5"
          action={toReview > 0 && <Link to="/company/attendance" className="text-sm font-semibold text-primary hover:underline">{plural(toReview, 'record')} to review</Link>}
        >
          {today.length ? (
            <ul className="divide-y">
              {today.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-3 py-3">
                  <WorkerName name={byId(state.workers, r.workerId).name} sub={`${byId(requirements, r.requirementId).site}, in at ${r.checkIn}`} />
                  <Badge status={r.checkOut ? 'Completed' : 'On shift'} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={HardHat} title="No one has checked in yet" message="Workers appear here once their shift starts and they check in." />
          )}
        </Card>
      </div>
    </>
  )
}
