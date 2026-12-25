import { useEffect, useRef, useState } from 'react'
import { CreditCard } from 'lucide-react'
import Badge from '../../components/Badge'
import Button from '../../components/Button'
import DataTable, { RowActions } from '../../components/DataTable'
import { FilterSelect } from '../../components/Field'
import InvoiceModal from '../../components/InvoiceModal'
import PageHeader from '../../components/PageHeader'
import { confirm } from '../../store/useConfirm'
import { toast } from '../../store/useToast'
import { formatDate, formatWeek } from '../../utils/dates'
import { formatINR2 } from '../../utils/format'
import { byId } from '../../utils/selectors'
import { useCompany } from './useCompany'

export default function Invoices() {
  const { state, invoices } = useCompany()
  const [status, setStatus] = useState('')
  const [openId, setOpenId] = useState(null)
  const [payingId, setPayingId] = useState(null)
  const timer = useRef()
  useEffect(() => () => clearTimeout(timer.current), [])

  const pay = async (invoice) => {
    const ok = await confirm({
      title: `Pay ${invoice.number}?`,
      message: `${formatINR2(invoice.total)} will be marked as paid. This is a simulation; no money moves.`,
      confirmLabel: `Pay ${formatINR2(invoice.total)}`,
      danger: false,
    })
    if (!ok) return
    setPayingId(invoice.id)
    timer.current = setTimeout(() => {
      state.setInvoiceStatus(invoice.id, 'Paid')
      setPayingId(null)
      toast.success(`Payment successful: ${invoice.number}`)
    }, 900)
  }
  const payButton = (invoice, size) => (
    <Button size={size} icon={CreditCard} disabled={payingId !== null} onClick={() => pay(invoice)}>
      {payingId === invoice.id ? 'Processing…' : 'Pay now'}
    </Button>
  )
  const opened = byId(invoices, openId)

  return (
    <>
      <PageHeader title="Invoices" description="Each invoice covers one week of approved attendance." />
      <DataTable
        rows={invoices.filter((i) => !status || i.status === status)}
        onRowClick={(i) => setOpenId(i.id)}
        searchPlaceholder="Search invoices"
        initialSort={{ key: 'number', desc: true }}
        filters={<FilterSelect label="Status" value={status} onChange={setStatus} options={['Pending', 'Paid']} />}
        empty={{ title: 'No invoices found', message: 'Invoices appear here once the admin bills an approved week.' }}
        columns={[
          { key: 'number', header: 'Invoice', render: (i) => <span className="font-medium whitespace-nowrap">{i.number}</span> },
          { key: 'weekStart', header: 'Service week', render: (i) => <span className="whitespace-nowrap">{formatWeek(i.weekStart)}</span> },
          { key: 'dueDate', header: 'Due', render: (i) => <span className="whitespace-nowrap">{formatDate(i.dueDate)}</span> },
          { key: 'total', header: 'Total', align: 'right', render: (i) => formatINR2(i.total) },
          { key: 'status', header: 'Status', render: (i) => <Badge status={i.status} /> },
          {
            key: 'actions', header: <span className="sr-only">Actions</span>, sortable: false, value: () => '',
            render: (i) => (
              <RowActions>
                <Button size="sm" variant="secondary" onClick={() => setOpenId(i.id)}>View</Button>
                {i.status === 'Pending' && payButton(i, 'sm')}
              </RowActions>
            ),
          },
        ]}
      />
      {opened && <InvoiceModal invoice={opened} onClose={() => setOpenId(null)} actions={opened.status === 'Pending' && payButton(opened)} />}
    </>
  )
}
