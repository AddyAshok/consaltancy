import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Wallet } from 'lucide-react'
import CountUp from '../../components/animations/CountUp'
import { SpendChart } from '../../components/charts/Charts'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import EmptyState from '../../components/ui/EmptyState'
import { Presence } from '../../components/ui/Modal'
import Metrics from '../../components/ui/Metrics'
import PageHeader from '../../components/ui/PageHeader'
import PayslipModal, { PayslipDownload } from '../../components/ui/PayslipModal'
import { formatDayMonth, formatMonth, formatWeek } from '../../utils/dates'
import { formatINR, formatINR2 } from '../../utils/format'
import { byId, payslipsForWorker } from '../../utils/selectors'
import { useWorker } from './useWorker'

export default function Earnings() {
  const { t, state, worker } = useWorker()
  const [openId, setOpenId] = useState(null)
  const navigate = useNavigate()
  const slips = payslipsForWorker(state, worker.id)
  const net = (status) => slips.filter((s) => s.status === status).reduce((sum, s) => sum + s.net, 0)
  const months = [...new Set(slips.map((s) => s.weekStart.slice(0, 7)))]
  const chart = slips.slice(0, 8).reverse().map((s) => ({ month: formatDayMonth(s.weekStart), amount: Math.round(s.net) }))
  const opened = byId(slips, openId)

  return (
    <>
      <PageHeader title={t('earningsTitle')} />
      <dl className="mb-5 grid grid-cols-2 gap-4">
        {[['paidSoFar', 'Paid'], ['toBePaid', 'Pending']].map(([label, status]) => (
          <div key={status} className="rounded-2xl border bg-surface p-5 shadow-card">
            <dt className="text-sm text-muted">{t(label)}</dt>
            <dd className="mt-1 text-2xl font-bold"><CountUp value={net(status)} format={formatINR} /></dd>
          </div>
        ))}
      </dl>
      {slips.length > 1 && (
        <Card title={t('netByWeek')} className="mb-5">
          <SpendChart data={chart} name={t('netPay')} />
          <div className="mt-5">
            <Metrics className="grid-cols-3" items={[
              [t('bestWeek'), formatINR(Math.max(...slips.map((s) => s.net)))],
              [t('averageWeek'), formatINR(slips.reduce((sum, s) => sum + s.net, 0) / slips.length)],
              [t('savedPf'), formatINR(slips.reduce((sum, s) => sum + s.pf, 0))],
            ]} />
          </div>
        </Card>
      )}
      {months.map((month) => (
        <Card key={month} title={formatMonth(`${month}-01`)} className="mb-5" bodyClassName="px-6">
          <ul className="divide-y">
            {slips.filter((s) => s.weekStart.startsWith(month)).map((s, i) => (
              <li key={s.id} style={{ '--i': i }} className="rise py-4">
                <button type="button" onClick={() => setOpenId(s.id)} className="flex w-full items-start justify-between gap-3 text-left">
                  <span>
                    <span className="block font-medium">{formatWeek(s.weekStart)}</span>
                    <span className="text-sm text-muted">{t('nDays', { n: s.days })}, {t('gross', { amount: formatINR(s.gross) })}</span>
                  </span>
                  <span className="text-right">
                    <span className="block text-lg font-bold tabular-nums">{formatINR2(s.net)}</span>
                    <span className="text-xs text-muted">{t('netPay')}</span>
                  </span>
                </button>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <Badge status={s.status}>{t(s.status)}</Badge>
                  <PayslipDownload slip={s} size="sm" />
                </div>
              </li>
            ))}
          </ul>
        </Card>
      ))}
      {!slips.length && (
        <Card><EmptyState icon={Wallet} title={t('noPayslips')} message={t('noPayslipsHelp')} action={<Button onClick={() => navigate('/worker/offers')}>{t('seeOffers')}</Button>} /></Card>
      )}
      <Presence>{opened && <PayslipModal key={opened.id} slip={opened} onClose={() => setOpenId(null)} />}</Presence>
    </>
  )
}
