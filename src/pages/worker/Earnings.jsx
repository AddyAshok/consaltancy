import { useState } from 'react'
import { ChevronRight, Wallet } from 'lucide-react'
import Badge from '../../components/Badge'
import Card from '../../components/Card'
import EmptyState from '../../components/EmptyState'
import PageHeader from '../../components/PageHeader'
import PayslipModal from '../../components/PayslipModal'
import { formatWeek } from '../../utils/dates'
import { formatINR, formatINR2, plural } from '../../utils/format'
import { byId, payslipsForWorker } from '../../utils/selectors'
import { useWorker } from './useWorker'

export default function Earnings() {
  const { state, worker } = useWorker()
  const [openId, setOpenId] = useState(null)
  const slips = payslipsForWorker(state, worker.id)
  const net = (status) => slips.filter((s) => s.status === status).reduce((t, s) => t + s.net, 0)

  return (
    <>
      <PageHeader title="Earnings and payslips" />
      <dl className="mb-5 grid grid-cols-2 gap-4">
        {[['Paid so far', 'Paid'], ['To be paid', 'Pending']].map(([label, status]) => (
          <div key={status} className="rounded-xl border bg-surface p-4">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="mt-1 text-2xl font-bold">{formatINR(net(status))}</dd>
          </div>
        ))}
      </dl>
      <Card title="Weekly payslips" bodyClassName="px-5">
        {slips.length ? (
          <ul className="divide-y">
            {slips.map((s) => (
              <li key={s.id}>
                <button type="button" onClick={() => setOpenId(s.id)} className="flex w-full items-center gap-3 py-4 text-left">
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">{formatWeek(s.weekStart)}</span>
                    <span className="text-sm text-muted">{plural(s.days, 'day')}, gross {formatINR(s.gross)}</span>
                  </span>
                  <span className="flex flex-col items-end gap-1">
                    <span className="font-semibold tabular-nums">{formatINR2(s.net)}</span>
                    <Badge status={s.status} />
                  </span>
                  <ChevronRight size={18} className="text-muted" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={Wallet} title="No payslips yet" message="A payslip appears once your attendance is approved." />
        )}
      </Card>
      {byId(slips, openId) && <PayslipModal slip={byId(slips, openId)} onClose={() => setOpenId(null)} />}
    </>
  )
}
