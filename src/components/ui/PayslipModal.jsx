import { useState } from 'react'
import { Download } from 'lucide-react'
import { useT } from '../../hooks/useT'
import { useStore } from '../../store/useStore'
import { formatDate, formatMonth, formatWeek } from '../../utils/dates'
import { downloadPayslip } from '../../utils/downloads'
import { formatINR2, maskAccount } from '../../utils/format'
import { byId } from '../../utils/selectors'
import { amountInWords } from '../../utils/words'
import Badge from './Badge'
import Button from './Button'
import Details from './Details'
import { Modal } from './Modal'
import Tooltip, { TERMS } from './Tooltip'

const Row = ({ label, note, tip, value, strong }) => (
  <div className={`flex justify-between gap-4 py-2 ${strong ? 'font-semibold' : ''}`}>
    <dt>{label} {tip && <Tooltip text={tip} />}{note && <span className="block text-xs font-normal text-muted">{note}</span>}</dt>
    <dd className="tabular-nums">{value}</dd>
  </div>
)

export function PayslipDownload({ slip, size, variant = 'secondary', className, label }) {
  const worker = useStore((s) => byId(s.workers, slip.workerId))
  const t = useT()
  const [busy, setBusy] = useState(false)
  const download = async () => {
    setBusy(true)
    await downloadPayslip(slip, worker)
    setBusy(false)
  }
  return <Button size={size} variant={variant} icon={Download} loading={busy} className={className} onClick={download}>{label ?? t('downloadPdf')}</Button>
}

export default function PayslipModal({ slip, onClose, actions }) {
  const worker = useStore((s) => byId(s.workers, slip.workerId))
  const t = useT()
  return (
    <Modal
      title={`${t('payslip')}, ${formatMonth(slip.weekStart)}`}
      onClose={onClose}
      footer={<><PayslipDownload slip={slip} />{actions}</>}
    >
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-lg font-semibold">{worker.name}</p>
            <p className="text-sm text-muted">{worker.id}, {formatWeek(slip.weekStart)}</p>
          </div>
          <Badge status={slip.status}>{t(slip.status)}</Badge>
        </div>
        <Details
          items={[
            [t('bankAccount'), maskAccount(worker.bankLast4)],
            slip.paidDate ? [t('paidOn'), formatDate(slip.paidDate)] : [t('daysWorked'), slip.days],
            ['UAN', worker.uan], [t('esiNumber'), worker.esiNumber],
          ]}
        />
        <dl className="grid grid-cols-4 gap-2 text-center">
          {[[t('Present'), slip.present], [t('Half-day'), slip.halfDays], [t('Absent'), slip.absent], [t('overtimeHrs'), slip.overtimeHours]].map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse rounded-xl bg-raised px-1 py-3">
              <dt className="text-xs text-muted">{label}</dt><dd className="text-lg font-bold">{value}</dd>
            </div>
          ))}
        </dl>
        <div>
          <h3 className="border-b pb-2 font-semibold">{t('earnings')}</h3>
          <dl className="divide-y text-sm">
            <Row label={t('basic')} value={formatINR2(slip.basic)} />
            <Row label={t('hra')} value={formatINR2(slip.hra)} />
            <Row label={t('allowances')} value={formatINR2(slip.allowances)} />
            <Row label={t('overtime')} tip={TERMS.overtime} value={formatINR2(slip.overtime)} />
            <Row strong label={t('grossPay')} tip={TERMS.grossNet} value={formatINR2(slip.gross)} />
          </dl>
        </div>
        <div>
          <h3 className="border-b pb-2 font-semibold">{t('deductions')}</h3>
          <dl className="divide-y text-sm">
            <Row label={`PF (${slip.pfRate}%)`} tip={TERMS.pf} value={formatINR2(slip.pf)} />
            <Row label={`ESI (${slip.esiRate}%)`} tip={TERMS.esi} note={slip.esi ? undefined : 'Not applicable at this gross pay'} value={formatINR2(slip.esi)} />
            <Row label={t('professionalTax')} note={slip.supplementary ? 'Already deducted this week' : undefined} value={formatINR2(slip.professionalTax)} />
            {slip.margin > 0 && <Row label="Platform margin" value={formatINR2(slip.margin)} />}
            <Row strong label={t('totalDeductions')} value={formatINR2(slip.deductions)} />
          </dl>
        </div>
        <div className="rounded-xl bg-primary-soft p-4">
          <div className="flex items-baseline justify-between gap-3">
            <span className="font-semibold">{t('netPay')}</span>
            <span className="text-2xl font-bold">{formatINR2(slip.net)}</span>
          </div>
          <p className="mt-1 text-sm text-muted">Rupees {amountInWords(slip.net)}</p>
        </div>
      </div>
    </Modal>
  )
}
