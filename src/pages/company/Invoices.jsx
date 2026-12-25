import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CreditCard, Receipt } from 'lucide-react'
import SuccessCheck from '../../components/animations/SuccessCheck'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import DataTable, { RowActions } from '../../components/ui/DataTable'
import Details from '../../components/ui/Details'
import ExportMenu from '../../components/ui/ExportMenu'
import { FilterSelect } from '../../components/ui/Field'
import InvoiceModal from '../../components/ui/InvoiceModal'
import { Modal, Presence } from '../../components/ui/Modal'
import PageHeader from '../../components/ui/PageHeader'
import { formatDate, formatWeek } from '../../utils/dates'
import { downloadReceipt } from '../../utils/downloads'
import { formatINR2 } from '../../utils/format'
import { byId } from '../../utils/selectors'
import { useCompany } from './useCompany'

function ReceiptButton({ invoice, size, variant = 'secondary' }) {
  const { company } = useCompany()
  const [busy, setBusy] = useState(false)
  const download = async () => {
    setBusy(true)
    await downloadReceipt(invoice, company)
    setBusy(false)
  }
  return <Button size={size} variant={variant} icon={Receipt} loading={busy} onClick={download}>Receipt</Button>
}

function PaymentModal({ invoice, onClose }) {
  const { state } = useCompany()
  const [processing, setProcessing] = useState(false)
  const timer = useRef()
  useEffect(() => () => clearTimeout(timer.current), [])
  const paid = invoice.status === 'Paid'
  const pay = () => {
    setProcessing(true)
    timer.current = setTimeout(() => {
      state.setInvoiceStatus(invoice.id, 'Paid')
      setProcessing(false)
    }, 1200)
  }
  return (
    <Modal
      title={paid ? 'Payment complete' : `Pay ${invoice.number}`}
      size="sm"
      onClose={onClose}
      footer={
        paid ? (
          <><ReceiptButton invoice={invoice} /><Button onClick={onClose}>Done</Button></>
        ) : (
          <>
            <Button variant="secondary" disabled={processing} onClick={onClose}>Cancel</Button>
            <Button icon={CreditCard} loading={processing} onClick={pay}>{processing ? 'Processing…' : `Pay ${formatINR2(invoice.total)}`}</Button>
          </>
        )
      }
    >
      {paid ? (
        <div className="flex flex-col items-center py-4 text-center" role="status">
          <SuccessCheck />
          <p className="mt-4 text-2xl font-bold">{formatINR2(invoice.total)} paid</p>
          <p className="mt-1 text-muted">Thank you. {invoice.number} is settled.</p>
        </div>
      ) : (
        <>
          <Details items={[['Amount', formatINR2(invoice.total)], ['Due date', formatDate(invoice.dueDate)], ['Service week', formatWeek(invoice.weekStart)], ['Pay from', 'Demo account']]} />
          <p className="mt-5 text-sm text-muted">This is a simulation. No money will move.</p>
        </>
      )}
    </Modal>
  )
}

export default function Invoices() {
  const { invoices } = useCompany()
  const [status, setStatus] = useState('')
  const [params, setParams] = useSearchParams()
  const [payingId, setPayingId] = useState(null)
  const setOpenId = (id) => setParams(id ? { open: id } : {})
  const opened = byId(invoices, params.get('open'))
  const paying = byId(invoices, payingId)

  return (
    <>
      <PageHeader title="Invoices" description="One invoice for each week of attendance you approved.">
        <ExportMenu
          name="invoices" title="Invoices" rows={invoices}
          columns={[
            { header: 'Invoice', value: (i) => i.number }, { header: 'Week starting', value: (i) => i.weekStart }, { header: 'Issued', value: (i) => i.issueDate }, { header: 'Due', value: (i) => i.dueDate },
            { header: 'GST', value: (i) => i.gst }, { header: 'Total', value: (i) => i.total }, { header: 'Status', value: (i) => i.status },
          ]}
        />
      </PageHeader>
      <DataTable
        rows={invoices.filter((i) => !status || i.status === status)}
        onRowClick={(i) => setOpenId(i.id)}
        searchPlaceholder="Search invoices"
        initialSort={{ key: 'number', desc: true }}
        filters={<FilterSelect label="Status" value={status} onChange={setStatus} options={['Pending', 'Paid']} />}
        empty={{
          title: status ? `No ${status.toLowerCase()} invoices` : 'No invoices yet', message: 'Your first invoice arrives after a week of approved attendance.',
          action: status && <Button variant="secondary" onClick={() => setStatus('')}>Show all invoices</Button>,
        }}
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
                {i.status === 'Pending' ? <Button size="sm" icon={CreditCard} onClick={() => setPayingId(i.id)}>Pay now</Button> : <ReceiptButton size="sm" invoice={i} />}
              </RowActions>
            ),
          },
        ]}
      />
      <Presence>
        {opened && (
          <InvoiceModal
            key={opened.id} invoice={opened} onClose={() => setOpenId(null)}
            actions={opened.status === 'Pending' ? <Button icon={CreditCard} onClick={() => setPayingId(opened.id)}>Pay now</Button> : <ReceiptButton invoice={opened} />}
          />
        )}
      </Presence>
      <Presence>{paying && <PaymentModal key="pay" invoice={paying} onClose={() => setPayingId(null)} />}</Presence>
    </>
  )
}
