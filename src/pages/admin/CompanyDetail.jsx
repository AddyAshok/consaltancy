import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { FileText, HardHat, IndianRupee, Pencil, Star } from 'lucide-react'
import { SpendChart } from '../../components/charts/Charts'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import DataTable from '../../components/ui/DataTable'
import Details from '../../components/ui/Details'
import EmptyState from '../../components/ui/EmptyState'
import { Presence } from '../../components/ui/Modal'
import InvoiceModal from '../../components/ui/InvoiceModal'
import KpiCard from '../../components/ui/KpiCard'
import Ring from '../../components/ui/Ring'
import WorkerName from '../../components/ui/WorkerName'
import PageHeader from '../../components/ui/PageHeader'
import { useStore } from '../../store/useStore'
import { formatDate, formatDayMonth, formatWeek } from '../../utils/dates'
import { formatINR, formatINR2, formatPhone } from '../../utils/format'
import { companyStats } from '../../utils/insights'
import { assignedTo, byId } from '../../utils/selectors'
import CompanyForm from './CompanyForm'

export default function CompanyDetail() {
  const state = useStore()
  const { id } = useParams()
  const navigate = useNavigate()
  const [editing, setEditing] = useState(false)
  const [invoiceId, setInvoiceId] = useState(null)
  const company = byId(state.companies, id)

  if (!company) {
    return <EmptyState title="Company not found" action={<Button onClick={() => navigate('/admin/companies')}>All companies</Button>} />
  }
  const requirements = state.requirements.filter((r) => r.companyId === id)
  const invoices = state.invoices.filter((i) => i.companyId === id)
  const stats = companyStats(state, id)
  const billing = invoices.slice(-8).map((i) => ({ month: formatDayMonth(i.weekStart), amount: Math.round(i.total) }))

  return (
    <>
      <PageHeader title={company.name} description={company.industry} breadcrumbs={[['Companies', '/admin/companies'], [company.name]]}>
        <Badge status={company.status} />
        <Button variant="secondary" icon={Pencil} onClick={() => setEditing(true)}>Edit</Button>
      </PageHeader>
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard index={0} label="Workers deployed" value={stats.active.length} note={`${stats.fill ?? 0}% of positions filled`} icon={HardHat} />
        <KpiCard index={1} label="Billed so far" value={stats.billed} format={formatINR} note={`${formatINR(stats.paid)} received`} icon={IndianRupee} />
        <KpiCard index={2} label="Outstanding" value={stats.outstanding} format={formatINR} note={`Net ${company.paymentTerms} days`} icon={FileText} />
        <KpiCard index={3} label="Rating they give" value={stats.averageRating ?? 0} format={(n) => (stats.averageRating ? n.toFixed(1) : '–')} note="Average for our workers" icon={Star} />
      </div>
      <Card title="Company details">
        <Details
          className="grid-cols-2 lg:grid-cols-5"
          items={[
            ['GSTIN', company.gst], ['Contact', company.contact], ['Phone', formatPhone(company.phone)], ['City', company.city],
          ]}
        />
      </Card>
      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Card title="Weekly billing" description="By service week, with GST" className="lg:col-span-3">
          {billing.length ? <SpendChart data={billing} name="Invoice total" /> : <EmptyState title="No billing yet" message="The first invoice starts this chart." />}
        </Card>
        <Card title="Team on site" className="lg:col-span-2">
          <div className="grid grid-cols-2 gap-4"><Ring value={stats.attendanceRate} label="Attendance" /><Ring value={stats.onTimeRate} label="On time" /></div>
          {stats.active.length ? (
            <ul className="mt-5 divide-y border-t">
              {stats.active.map((d) => (
                <li key={d.id} className="py-3"><button type="button" className="text-left hover:opacity-80" onClick={() => navigate(`/admin/workers?open=${d.workerId}`)}><WorkerName name={byId(state.workers, d.workerId).name} sub={byId(state.requirements, d.requirementId).title} /></button></li>
              ))}
            </ul>
          ) : (
            <p className="mt-5 border-t pt-4 text-sm text-muted">No one is deployed here yet.</p>
          )}
        </Card>
      </div>

      <h2 className="mt-8 mb-3 text-lg font-semibold">Requirements</h2>
      <DataTable
        rows={requirements}
        onRowClick={(r) => navigate(`/admin/requirements?open=${r.id}`)}
        empty={{ title: 'No requirements yet', message: 'Requirements posted by this company appear here.' }}
        columns={[
          { key: 'title', header: 'Requirement', render: (r) => <span className="font-medium">{r.title}</span> },
          { key: 'skill', header: 'Skill' },
          { key: 'rate', header: 'Rate / day', align: 'right', render: (r) => formatINR(r.rate) },
          { key: 'assigned', header: 'Assigned', align: 'right', value: (r) => assignedTo(state, r).length, render: (r) => `${assignedTo(state, r).length} of ${r.needed}` },
          { key: 'endDate', header: 'Ends', render: (r) => <span className="whitespace-nowrap">{formatDate(r.endDate)}</span> },
          { key: 'status', header: 'Status', render: (r) => <Badge status={r.status} /> },
        ]}
      />

      <h2 className="mt-8 mb-3 text-lg font-semibold">Invoices</h2>
      <DataTable
        rows={invoices}
        onRowClick={(i) => setInvoiceId(i.id)}
        initialSort={{ key: 'number', desc: true }}
        empty={{ title: 'No invoices yet', message: 'Generate one from Invoicing once attendance is approved.' }}
        columns={[
          { key: 'number', header: 'Invoice', render: (i) => <span className="font-medium">{i.number}</span> },
          { key: 'weekStart', header: 'Service week', render: (i) => <span className="whitespace-nowrap">{formatWeek(i.weekStart)}</span> },
          { key: 'total', header: 'Total', align: 'right', render: (i) => formatINR2(i.total) },
          { key: 'status', header: 'Status', render: (i) => <Badge status={i.status} /> },
        ]}
      />
      <Presence>{editing && <CompanyForm key="edit" company={company} onClose={() => setEditing(false)} />}</Presence>
      <Presence>{invoiceId && <InvoiceModal key={invoiceId} invoice={byId(invoices, invoiceId)} onClose={() => setInvoiceId(null)} />}</Presence>
    </>
  )
}
