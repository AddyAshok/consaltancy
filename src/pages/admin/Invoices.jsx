import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BellRing, FilePlus2 } from 'lucide-react'
import Badge from '../../components/ui/Badge'
import Button, { IconButton } from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import DataTable, { RowActions } from '../../components/ui/DataTable'
import EmptyState from '../../components/ui/EmptyState'
import { FilterSelect, Select } from '../../components/ui/Field'
import InvoiceModal, { InvoiceTotals, LineItems } from '../../components/ui/InvoiceModal'
import ExportMenu from '../../components/ui/ExportMenu'
import { Presence } from '../../components/ui/Modal'
import PageHeader from '../../components/ui/PageHeader'
import WeekPicker from '../../components/ui/WeekPicker'
import { confirm } from '../../store/useConfirm'
import { useStore } from '../../store/useStore'
import { toast, toastResult } from '../../store/useToast'
import { addDays, formatDate, formatWeek, todayISO, weekStartOf } from '../../utils/dates'
import { formatINR2, plural } from '../../utils/format'
import { byId, invoiceDraft } from '../../utils/selectors'

export default function Invoices() {
  const state = useStore()
  const { companies, invoices, generateInvoice, setInvoiceStatus } = state
  const [companyId, setCompanyId] = useState(companies[0].id)
  const [week, setWeek] = useState(addDays(weekStartOf(todayISO()), -7))
  const [status, setStatus] = useState('')
  const [params, setParams] = useSearchParams()
  const setOpenId = (id) => setParams(id ? { open: id } : {})

  const draft = invoiceDraft(state, companyId, week)
  const alreadyInvoiced = invoices.some((i) => i.companyId === companyId && i.weekStart === week)
  const companyName = (i) => byId(companies, i.companyId).name

  const generate = () => {
    const result = generateInvoice(companyId, week)
    if (toastResult(result, 'Invoice generated')) setOpenId(result.invoice.id)
  }
  const toggleStatus = async (invoice) => {
    const next = invoice.status === 'Paid' ? 'Pending' : 'Paid'
    if (next === 'Pending') {
      const ok = await confirm({ title: 'Mark as pending?', message: `The payment date on ${invoice.number} will be removed.`, confirmLabel: 'Mark as pending' })
      if (!ok) return
    }
    setInvoiceStatus(invoice.id, next)
    toast.success(`${invoice.number} marked ${next.toLowerCase()}`)
  }
  const opened = byId(invoices, params.get('open'))
  const remind = (invoice) => {
    state.remindInvoice(invoice.id)
    toast.success(`Reminder sent to ${companyName(invoice)}`)
  }
  const statusLabel = (i) => (i.status === 'Paid' ? 'Mark as pending' : 'Mark as paid')

  return (
    <>
      <PageHeader title="Invoicing" description="Invoices are built from approved attendance. Each approved day is billed once.">
        <ExportMenu
          name="invoices" title="Invoices" rows={invoices}
          columns={[
            { header: 'Invoice', value: (i) => i.number }, { header: 'Company', value: companyName }, { header: 'Week starting', value: (i) => i.weekStart }, { header: 'Due', value: (i) => i.dueDate },
            { header: 'Wages', value: (i) => i.subtotal }, { header: 'Margin', value: (i) => i.margin }, { header: 'GST', value: (i) => i.gst }, { header: 'Total', value: (i) => i.total }, { header: 'Status', value: (i) => i.status },
          ]}
        />
      </PageHeader>
      <Card title="Generate invoice">
        <div className="flex flex-wrap items-end gap-3">
          <Select
            id="invoice-company" label="Company" className="w-full sm:w-72" value={companyId}
            onChange={(e) => setCompanyId(e.target.value)} options={companies.map((c) => [c.id, c.name])}
          />
          <div>
            <span className="mb-1.5 block text-sm font-medium">Week</span>
            <WeekPicker value={week} onChange={setWeek} />
          </div>
          <Button simulate icon={FilePlus2} className="sm:ml-auto" disabled={!draft.lines.length} onClick={generate}>Generate invoice</Button>
        </div>
        <div className="mt-5 border-t pt-4">
          {draft.lines.length ? (
            <div className="space-y-4">
              <LineItems lines={draft.lines} />
              <InvoiceTotals invoice={draft} />
            </div>
          ) : (
            <EmptyState
              title={alreadyInvoiced ? 'This week is already invoiced' : 'No approved attendance to invoice'}
              message={alreadyInvoiced ? 'Find the invoice in the list below.' : 'Choose another week, or approve the timesheet first.'}
            />
          )}
          {draft.awaitingApproval > 0 && (
            <p className="mt-4 rounded-lg bg-raised p-3 text-sm">
              {plural(draft.awaitingApproval, 'record')} this week {draft.awaitingApproval === 1 ? 'is' : 'are'} not approved and will be left out.{' '}
              <Link to="/admin/attendance" className="font-semibold text-primary hover:underline">Review attendance</Link>
            </p>
          )}
        </div>
      </Card>

      <h2 className="mt-8 mb-3 text-lg font-semibold">All invoices</h2>
      <DataTable
        rows={invoices.filter((i) => !status || i.status === status)}
        onRowClick={(i) => setOpenId(i.id)}
        searchPlaceholder="Search invoices"
        initialSort={{ key: 'number', desc: true }}
        filters={<FilterSelect label="Status" value={status} onChange={setStatus} options={['Pending', 'Paid']} />}
        empty={{ title: 'No invoices found' }}
        columns={[
          { key: 'number', header: 'Invoice', render: (i) => <span className="font-medium whitespace-nowrap">{i.number}</span> },
          { key: 'company', header: 'Company', value: companyName, render: companyName },
          { key: 'weekStart', header: 'Service week', render: (i) => <span className="whitespace-nowrap">{formatWeek(i.weekStart)}</span> },
          { key: 'dueDate', header: 'Due', render: (i) => <span className="whitespace-nowrap">{formatDate(i.dueDate)}</span> },
          { key: 'total', header: 'Total', align: 'right', render: (i) => formatINR2(i.total) },
          { key: 'status', header: 'Status', render: (i) => <Badge status={i.status} /> },
          {
            key: 'actions', header: <span className="sr-only">Actions</span>, sortable: false, value: () => '',
            render: (i) => <RowActions>{i.status === 'Pending' && <IconButton icon={BellRing} label={`Send reminder for ${i.number}`} className="size-9!" onClick={() => remind(i)} />}<Button size="sm" variant="secondary" onClick={() => toggleStatus(i)}>{statusLabel(i)}</Button></RowActions>,
          },
        ]}
      />
      <Presence>
      {opened && (
        <InvoiceModal
          key={opened.id}
          invoice={opened}
          onClose={() => setOpenId(null)}
          actions={
            <>
              {opened.status === 'Pending' && <Button variant="secondary" icon={BellRing} simulate onClick={() => remind(opened)}>Send reminder</Button>}
              <Button onClick={() => toggleStatus(opened)}>{statusLabel(opened)}</Button>
            </>
          }
        />
      )}
      </Presence>
    </>
  )
}
