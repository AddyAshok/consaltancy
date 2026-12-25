import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BadgeIndianRupee } from 'lucide-react'
import Badge from '../../components/Badge'
import Button from '../../components/Button'
import DataTable, { RowActions } from '../../components/DataTable'
import PageHeader from '../../components/PageHeader'
import PayslipModal from '../../components/PayslipModal'
import WeekPicker from '../../components/WeekPicker'
import WorkerName from '../../components/WorkerName'
import { confirm } from '../../store/useConfirm'
import { useStore } from '../../store/useStore'
import { toastResult } from '../../store/useToast'
import { addDays, formatWeek, todayISO, weekStartOf } from '../../utils/dates'
import { formatINR, formatINR2, plural } from '../../utils/format'
import { byId, payoutsForWeek } from '../../utils/selectors'

export default function Payouts() {
  const state = useStore()
  const { workers, settings, payWorkers } = state
  const [week, setWeek] = useState(addDays(weekStartOf(todayISO()), -7))
  const [openId, setOpenId] = useState(null)

  const rows = payoutsForWeek(state, week)
  const pending = rows.filter((r) => r.status === 'Pending')
  const due = pending.reduce((t, r) => t + r.net, 0)
  const opened = byId(rows, openId)
  const nameOf = (r) => byId(workers, r.workerId).name

  const pay = (slip) => {
    const result = payWorkers([slip.workerId], week)
    // The pending slip becomes a stored payout with a new id, so an open payslip follows it.
    if (toastResult(result, `${formatINR2(slip.net)} paid to ${nameOf(slip)}`) && openId) setOpenId(result.payouts[0].id)
  }
  const payAll = async () => {
    const ok = await confirm({
      title: 'Release all pending payouts?',
      message: `${formatINR2(due)} to ${plural(pending.length, 'worker')} for ${formatWeek(week)}. This is a simulated payment.`,
      confirmLabel: 'Mark all as paid',
      danger: false,
    })
    if (ok) toastResult(payWorkers(pending.map((r) => r.workerId), week), `${plural(pending.length, 'payout')} marked as paid`)
  }

  const money = (key, header) => ({ key, header, align: 'right', render: (r) => formatINR2(r[key]) })
  const columns = [
    { key: 'worker', header: 'Worker', value: nameOf, render: (r) => <WorkerName name={nameOf(r)} sub={r.supplementary ? 'Supplementary payout' : r.workerId} /> },
    { key: 'days', header: 'Days', align: 'right' },
    money('gross', 'Gross'),
    money('pf', 'PF 12%'),
    money('esi', 'ESI 0.75%'),
    money('professionalTax', 'Prof. tax'),
    ...(rows.some((r) => r.margin) ? [money('margin', 'Margin')] : []),
    { ...money('net', 'Net pay'), render: (r) => <span className="font-semibold">{formatINR2(r.net)}</span> },
    { key: 'status', header: 'Status', render: (r) => <Badge status={r.status} /> },
    {
      key: 'actions', header: <span className="sr-only">Actions</span>, sortable: false, value: () => '',
      render: (r) => (
        <RowActions>
          <Button size="sm" variant="secondary" onClick={() => setOpenId(r.id)}>Payslip</Button>
          {r.status === 'Pending' && <Button size="sm" onClick={() => pay(r)}>Mark as paid</Button>}
        </RowActions>
      ),
    },
  ]

  return (
    <>
      <PageHeader title="Payouts" description="Weekly pay from approved attendance, after statutory deductions.">
        <Button icon={BadgeIndianRupee} disabled={!pending.length} onClick={payAll}>Mark all as paid</Button>
      </PageHeader>
      <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-3">
        <WeekPicker value={week} onChange={setWeek} />
        <p className="text-sm"><span className="text-lg font-bold">{formatINR(due)}</span> <span className="text-muted">due to {plural(pending.length, 'worker')}</span></p>
        <p className="text-sm text-muted sm:ml-auto">
          Platform margin {settings.marginPct}% is {settings.marginMode === 'invoice' ? 'added to client invoices' : 'deducted from payouts'}.{' '}
          <Link to="/admin/settings" className="font-semibold text-primary hover:underline">Change</Link>
        </p>
      </div>
      <DataTable
        columns={columns}
        rows={rows}
        onRowClick={(r) => setOpenId(r.id)}
        searchPlaceholder="Search workers"
        pageSize={15}
        empty={{ title: 'No payouts for this week', message: 'Approve attendance first; approved days appear here.' }}
      />
      {opened && (
        <PayslipModal
          slip={opened}
          onClose={() => setOpenId(null)}
          actions={opened.status === 'Pending' && <Button onClick={() => pay(opened)}>Mark as paid</Button>}
        />
      )}
    </>
  )
}
