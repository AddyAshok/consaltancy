import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Pencil, Plus, Search } from 'lucide-react'
import Avatar from '../../components/ui/Avatar'
import Badge from '../../components/ui/Badge'
import Button, { IconButton } from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import ExportMenu from '../../components/ui/ExportMenu'
import { Presence } from '../../components/ui/Modal'
import PageHeader from '../../components/ui/PageHeader'
import { useStore } from '../../store/useStore'
import { formatINR } from '../../utils/format'
import { activeFor } from '../../utils/selectors'
import CompanyForm from './CompanyForm'

export default function Companies() {
  const state = useStore()
  const { companies, requirements, invoices } = state
  const [editing, setEditing] = useState(null) // null, 'new' or a company
  const [query, setQuery] = useState('')

  const own = (c) => requirements.filter((r) => r.companyId === c.id)
  const openCount = (c) => own(c).filter((r) => ['Open', 'Partially Filled'].includes(r.status)).length
  const deployed = (c) => own(c).reduce((t, r) => t + activeFor(state, r.id).length, 0)
  const due = (c) => invoices.filter((i) => i.companyId === c.id && i.status === 'Pending').reduce((t, i) => t + i.total, 0)
  const needle = query.trim().toLowerCase()
  const rows = companies.filter((c) => `${c.name} ${c.industry} ${c.city} ${c.contact}`.toLowerCase().includes(needle))

  return (
    <>
      <PageHeader title="Companies" description="Your clients, what they need now and what they owe.">
        <ExportMenu
          name="companies" title="Companies" rows={rows}
          columns={[
            { header: 'Company', value: (c) => c.name }, { header: 'Industry', value: (c) => c.industry }, { header: 'GSTIN', value: (c) => c.gst },
            { header: 'Contact', value: (c) => c.contact }, { header: 'City', value: (c) => c.city }, { header: 'Status', value: (c) => c.status }, { header: 'Amount due', value: due },
          ]}
        />
        <Button icon={Plus} onClick={() => setEditing('new')}>Add company</Button>
      </PageHeader>
      <label className="relative mb-5 block max-w-md">
        <Search size={16} className="absolute top-3.5 left-3 text-muted" aria-hidden />
        <input type="search" aria-label="Search companies" placeholder="Search by name, city or industry" value={query} onChange={(e) => setQuery(e.target.value)} className="h-11 w-full rounded-xl border bg-surface pr-3 pl-9 text-sm placeholder:text-muted" />
      </label>
      {rows.length ? (
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((c, i) => (
            <li key={c.id} style={{ '--i': i }} className="rise relative flex flex-col rounded-2xl border bg-surface p-6 shadow-card transition hover:-translate-y-0.5 hover:border-primary">
              <div className="flex items-start gap-3">
                <Avatar name={c.name} size="md" />
                <div className="min-w-0 flex-1">
                  {/* The stretched link makes the whole card clickable. */}
                  <Link to={`/admin/companies/${c.id}`} className="font-semibold after:absolute after:inset-0 after:rounded-2xl">{c.name}</Link>
                  <p className="text-sm text-muted">{c.industry}</p>
                </div>
                <IconButton icon={Pencil} label={`Edit ${c.name}`} className="relative -mt-2 -mr-2" onClick={() => setEditing(c)} />
              </div>
              <div className="mt-4 flex items-center justify-between gap-2 text-sm">
                <span className="flex items-center gap-1.5 text-muted"><MapPin size={14} aria-hidden />{c.city}, {c.contact}</span>
                <Badge status={c.status} />
              </div>
              <dl className="mt-5 grid grid-cols-3 gap-2 border-t pt-4 text-sm">
                <div><dt className="text-xs text-muted">Open needs</dt><dd className="text-lg font-bold">{openCount(c)}</dd></div>
                <div><dt className="text-xs text-muted">Deployed</dt><dd className="text-lg font-bold">{deployed(c)}</dd></div>
                <div><dt className="text-xs text-muted">Due</dt><dd className="text-lg font-bold">{formatINR(due(c))}</dd></div>
              </dl>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="No companies found" message={`Nothing matches “${query}”. Check the spelling, or add them as a new client.`} action={<Button icon={Plus} onClick={() => setEditing('new')}>Add company</Button>} />
      )}
      <Presence>{editing && <CompanyForm key="form" company={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}</Presence>
    </>
  )
}
