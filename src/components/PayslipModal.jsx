import { Download } from 'lucide-react'
import { useStore } from '../store/useStore'
import { formatDate, formatWeek } from '../utils/dates'
import { formatINR2, maskAccount } from '../utils/format'
import { byId } from '../utils/selectors'
import Badge from './Badge'
import Button from './Button'
import Details from './Details'
import Logo from './Logo'
import { Modal } from './Modal'

const Row = ({ label, note, value, strong }) => (
  <div className={`flex justify-between gap-4 py-2 ${strong ? 'font-semibold' : ''}`}>
    <dt>{label}{note && <span className="block text-xs font-normal text-muted">{note}</span>}</dt>
    <dd className="tabular-nums">{value}</dd>
  </div>
)

export default function PayslipModal({ slip, onClose, actions }) {
  const worker = useStore((s) => byId(s.workers, slip.workerId))
  return (
    <Modal
      title="Payslip"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" icon={Download} onClick={() => window.print()}>Download as PDF</Button>
          {actions}
        </>
      }
    >
      <div className="print-area space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <Logo />
          <Badge status={slip.status} />
        </div>
        <Details
          items={[
            ['Worker', `${worker.name} (${worker.id})`],
            ['Week', formatWeek(slip.weekStart)],
            ['Bank account', <>{maskAccount(worker.bankLast4)}<span className="block text-xs font-normal text-muted">{worker.bankName}</span></>],
            slip.paidDate ? ['Paid on', formatDate(slip.paidDate)] : ['Days worked', slip.days],
          ]}
        />
        <div>
          <h3 className="border-b pb-2 text-sm font-semibold text-muted">Earnings</h3>
          <dl className="divide-y text-sm">
            {slip.lines.map((l) => (
              <Row key={l.key} label={l.skill} note={`${l.days} days × ${formatINR2(l.rate)}, ${l.site}`} value={formatINR2(l.amount)} />
            ))}
            <Row strong label="Gross pay" value={formatINR2(slip.gross)} />
          </dl>
        </div>
        <div>
          <h3 className="border-b pb-2 text-sm font-semibold text-muted">Deductions</h3>
          <dl className="divide-y text-sm">
            <Row label="Provident fund (PF)" note={`12% of basic pay ${formatINR2(slip.basic)}`} value={formatINR2(slip.pf)} />
            <Row label="ESI" note={slip.esi ? '0.75% of gross' : 'Not applicable at this gross pay'} value={formatINR2(slip.esi)} />
            <Row label="Professional tax" note={slip.supplementary ? 'Already deducted this week' : undefined} value={formatINR2(slip.professionalTax)} />
            {slip.margin > 0 && <Row label="Platform margin" value={formatINR2(slip.margin)} />}
            <Row strong label="Total deductions" value={formatINR2(slip.deductions)} />
          </dl>
        </div>
        <div className="flex items-baseline justify-between rounded-lg bg-primary-soft p-4">
          <span className="font-semibold">Net pay</span>
          <span className="text-2xl font-bold">{formatINR2(slip.net)}</span>
        </div>
      </div>
    </Modal>
  )
}
