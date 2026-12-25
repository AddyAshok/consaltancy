import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Pencil } from 'lucide-react'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import DataTable from '../../components/ui/DataTable'
import Details from '../../components/ui/Details'
import EmptyState from '../../components/ui/EmptyState'
import { Presence } from '../../components/ui/Modal'
import InvoiceModal from '../../components/ui/InvoiceModal'
import PageHeader from '../../components/ui/PageHeader'
import { useStore } from '../../store/useStore'
import { formatDate, formatWeek } from '../../utils/dates'
import { formatINR, formatINR2, formatPhone } from '../../utils/format'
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
  const outstanding = invoices.filter((i) => i.status === 'Pending').reduce((t, i) => t + i.total, 0)

  return (
    <>
      <PageHeader title={company.name} description={company.industry} breadcrumbs={[['Companies', '/admin/companies'], [company.name]]}>
        <Badge status={company.status} />
        <Button variant="secondary" icon={Pencil} onClick={() => setEditing(true)}>Edit</Button>
      </PageHeader>
      <Card>
        <Details
          className="grid-cols-2 lg:grid-cols-6"
          items={[
            ['GSTIN', company.gst], ['Contact', company.contact], ['Phone', formatPhone(company.phone)], ['City', company.city],
            ['Payment terms', `Net ${company.paymentTerms} days`], ['Outstanding', formatINR(outstanding)],
          ]}
        />
      </Card>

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
