import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BadgeIndianRupee, FileArchive } from 'lucide-react'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import DataTable, { RowActions } from '../../components/ui/DataTable'
import ExportMenu from '../../components/ui/ExportMenu'
import { Presence } from '../../components/ui/Modal'
import PageHeader from '../../components/ui/PageHeader'
import PayslipModal, { PayslipDownload } from '../../components/ui/PayslipModal'
import { TERMS } from '../../components/ui/Tooltip'
import WeekPicker from '../../components/ui/WeekPicker'
import WorkerName from '../../components/ui/WorkerName'
import { confirm } from '../../store/useConfirm'
import { useStore } from '../../store/useStore'
import { toastResult } from '../../store/useToast'
import { addDays, formatWeek, todayISO, weekStartOf } from '../../utils/dates'
import { downloadAllPayslips } from '../../utils/downloads'
import { formatINR, formatINR2, plural } from '../../utils/format'
import { byId, payoutsForWeek } from '../../utils/selectors'

export default function Payouts() {
  const state = useStore()
  const { workers, settings, payWorkers } = state
  const [week, setWeek] = useState(addDays(weekStartOf(todayISO()), -7))
  const navigate = useNavigate()
  const [openId, setOpenId] = useState(null)

  const [zipping, setZipping] = useState(false)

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

  const downloadAll = async () => {
    setZipping(true)
    await downloadAllPayslips(rows, (slip) => byId(workers, slip.workerId), week)
    setZipping(false)
  }

  const money = (key, header, tip) => ({ key, header, tip, align: 'right', render: (r) => formatINR2(r[key]) })
  const columns = [
    { key: 'worker', header: 'Worker', value: nameOf, render: (r) => <WorkerName name={nameOf(r)} sub={r.supplementary ? 'Supplementary payout' : r.workerId} /> },
    { key: 'days', header: 'Days', align: 'right' },
    money('gross', 'Gross', TERMS.grossNet),
    money('pf', 'PF', TERMS.pf),
    money('esi', 'ESI', TERMS.esi),
    money('professionalTax', 'Tax'),
    ...(rows.some((r) => r.margin) ? [money('margin', 'Margin')] : []),
    { ...money('net', 'Net pay'), render: (r) => <span className="font-semibold">{formatINR2(r.net)}</span> },
    { key: 'status', header: 'Status', render: (r) => <Badge status={r.status} /> },
    {
      key: 'actions', header: <span className="sr-only">Actions</span>, sortable: false, value: () => '',
      render: (r) => (
        <RowActions>
          <PayslipDownload slip={r} size="sm" label="PDF" />
          {r.status === 'Pending' && <Button size="sm" simulate onClick={() => pay(r)}>Mark as paid</Button>}
        </RowActions>
      ),
    },
  ]

  return (
    <>
      <PageHeader title="Payouts" description="Weekly pay from approved attendance, after PF, ESI and tax. Select a row to see the payslip.">
        <ExportMenu
          name={`payouts-${week}`} title="Payouts" rows={rows}
          columns={[
            { header: 'Worker ID', value: (r) => r.workerId }, { header: 'Worker', value: nameOf }, { header: 'Week starting', value: (r) => r.weekStart }, { header: 'Days', value: (r) => r.days }, { header: 'OT hours', value: (r) => r.overtimeHours },
            { header: 'Gross', value: (r) => r.gross }, { header: 'PF', value: (r) => r.pf }, { header: 'ESI', value: (r) => r.esi }, { header: 'Prof. tax', value: (r) => r.professionalTax },
            ...(rows.some((r) => r.margin) ? [{ header: 'Margin', value: (r) => r.margin }] : []),
            { header: 'Net pay', value: (r) => r.net }, { header: 'Status', value: (r) => r.status },
          ]}
        />
        <Button variant="secondary" icon={FileArchive} loading={zipping} disabled={!rows.length} onClick={downloadAll}>Download all payslips (ZIP)</Button>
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
        empty={{
          title: 'No payouts for this week', message: 'Payouts come from approved attendance. Approve the timesheet and they will appear here.',
          action: <Button onClick={() => navigate('/admin/attendance')}>Go to attendance</Button>,
        }}
      />
      <Presence>
      {opened && (
        <PayslipModal
          key="payslip"
          slip={opened}
          onClose={() => setOpenId(null)}
          actions={opened.status === 'Pending' && <Button simulate onClick={() => pay(opened)}>Mark as paid</Button>}
        />
      )}
      </Presence>
    </>
  )
}
