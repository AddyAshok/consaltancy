import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Pencil, Plus } from 'lucide-react'
import Button from '../../components/Button'
import DataTable, { RowActions } from '../../components/DataTable'
import PageHeader from '../../components/PageHeader'
import { useStore } from '../../store/useStore'
import CompanyForm from './CompanyForm'

export default function Companies() {
  const { companies, requirements } = useStore()
  const [editing, setEditing] = useState(null) // null, 'new' or a company
  const navigate = useNavigate()
  const openCount = (c) => requirements.filter((r) => r.companyId === c.id && r.status !== 'Closed').length

  const columns = [
    { key: 'name', header: 'Company', render: (c) => <span className="font-medium">{c.name}</span> },
    { key: 'industry', header: 'Industry' },
    { key: 'gst', header: 'GSTIN', sortable: false, render: (c) => <span className="tabular-nums">{c.gst}</span> },
    { key: 'contact', header: 'Contact' },
    { key: 'city', header: 'City' },
    { key: 'paymentTerms', header: 'Terms', render: (c) => <span className="whitespace-nowrap">Net {c.paymentTerms} days</span> },
    { key: 'open', header: 'Live requirements', align: 'right', value: openCount, render: openCount },
    {
      key: 'actions', header: <span className="sr-only">Actions</span>, sortable: false, value: () => '',
      render: (c) => <RowActions><Button size="sm" variant="ghost" icon={Pencil} onClick={() => setEditing(c)}>Edit</Button></RowActions>,
    },
  ]

  return (
    <>
      <PageHeader title="Companies" description="Client companies, their requirements and billing.">
        <Button icon={Plus} onClick={() => setEditing('new')}>Add company</Button>
      </PageHeader>
      <DataTable columns={columns} rows={companies} searchPlaceholder="Search companies" onRowClick={(c) => navigate(`/admin/companies/${c.id}`)} />
      {editing && <CompanyForm company={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
    </>
  )
}
