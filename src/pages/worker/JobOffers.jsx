import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Check, Gift, X } from 'lucide-react'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Details from '../../components/ui/Details'
import EmptyState from '../../components/ui/EmptyState'
import JobBrief from '../../components/ui/JobBrief'
import Metrics from '../../components/ui/Metrics'
import PageHeader from '../../components/ui/PageHeader'
import { shiftLabel } from '../../data/constants'
import { confirm } from '../../store/useConfirm'
import { toast, toastResult } from '../../store/useToast'
import { formatDate } from '../../utils/dates'
import { formatINR } from '../../utils/format'
import { calcPayslip } from '../../utils/calculations'
import { WORK_DAYS_PER_WEEK } from '../../utils/insights'
import { distanceKm } from '../../utils/matching'
import { byId, hasVacancy } from '../../utils/selectors'
import { useWorker } from './useWorker'

const SWIPE_DISTANCE = 110

/** The card slides over a green and red backing; past the threshold it counts as an answer. */
function Swipeable({ enabled, onRight, onLeft, children }) {
  if (!enabled) return children
  return (
    <div className="relative overflow-hidden rounded-2xl">
      <div className="absolute inset-px flex items-center justify-between rounded-2xl bg-linear-to-r from-[#15803d] from-50% to-[#b3282d] to-50% px-6 text-white" aria-hidden>
        <Check size={32} /><X size={32} />
      </div>
      <motion.div
        drag="x" dragDirectionLock dragSnapToOrigin dragConstraints={{ left: -160, right: 160 }} dragElastic={0.1} className="relative"
        onDragEnd={(_, { offset }) => {
          if (offset.x > SWIPE_DISTANCE) onRight()
          else if (offset.x < -SWIPE_DISTANCE) onLeft()
        }}
      >
        {children}
      </motion.div>
    </div>
  )
}

export default function JobOffers() {
  const { t, state, worker, requirement: current } = useWorker()
  const navigate = useNavigate()
  const offers = state.offers
    .filter((o) => o.workerId === worker.id)
    .sort((a, b) => (b.status === 'Pending') - (a.status === 'Pending') || b.createdAt - a.createdAt)
  const canAnswer = (o) => o.status === 'Pending' && hasVacancy(state, byId(state.requirements, o.requirementId))

  const accept = async (offer, requirement) => {
    if (current) {
      const ok = await confirm({ title: t('switchTitle'), message: t('switchText', { title: current.title }), confirmLabel: t('switchOk'), cancelLabel: t('cancel') })
      if (!ok) return
    }
    toastResult(state.acceptOffer(offer.id), t('assignedTo', { title: requirement.title }))
  }
  const decline = async (offer) => {
    const ok = await confirm({ title: t('declineTitle'), message: t('declineText'), confirmLabel: t('decline'), cancelLabel: t('cancel') })
    if (!ok) return
    state.rejectOffer(offer.id)
    toast.success(t('offerDeclined'))
  }

  return (
    <>
      <PageHeader title={t('jobOffers')} description={offers.some(canAnswer) ? t('swipeHint') : undefined} />
      {offers.length ? (
        <div className="space-y-4">
          {offers.map((o, i) => {
            const r = byId(state.requirements, o.requirementId)
            const open = canAnswer(o)
            const week = calcPayslip(r.rate * WORK_DAYS_PER_WEEK, state.settings)
            const status = o.status === 'Rejected' ? 'Declined' : o.status === 'Pending' && !open ? 'Position filled' : o.status
            return (
              <div key={o.id} className="rise" style={{ '--i': i }}>
                <Swipeable enabled={open} onRight={() => accept(o, r)} onLeft={() => decline(o)}>
                  <Card>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold">{r.title}</p>
                        <p className="text-sm text-muted">{byId(state.companies, r.companyId).name}</p>
                      </div>
                      <Badge status={status}>{t(status)}</Badge>
                    </div>
                    <p className="mt-3 text-3xl font-bold">{formatINR(r.rate)} <span className="text-sm font-normal text-muted">{t('perDay')}</span></p>
                    <div className="mt-5">
                      <Details
                        items={[
                          [t('distance'), t('kmAway', { n: distanceKm(worker, r) })], [t('shift'), shiftLabel(r.shift)],
                          [t('location'), `${r.site}, ${r.city}`], [t('dates'), `${formatDate(r.startDate)} – ${formatDate(r.endDate)}`],
                        ]}
                      />
                    </div>
                    {open && (
                      <>
                        <h2 className="mt-6 mb-2 text-sm font-semibold">{t('weekEstimate')}</h2>
                        <Metrics className="grid-cols-3" items={[[t('grossEarned'), formatINR(week.gross)], [t('deductionsLabel'), formatINR(week.deductions)], [t('takeHome'), formatINR(week.net)]]} />
                        <div className="mt-6"><JobBrief skill={r.skill} hindi={state.language === 'hi'} dutiesLabel={t('whatYouDo')} gearLabel={t('carry')} /></div>
                      </>
                    )}
                    {open && (
                      <div className="mt-6 grid grid-cols-2 gap-3">
                        <Button variant="secondary" icon={X} className="h-12" onClick={() => decline(o)}>{t('decline')}</Button>
                        <Button icon={Check} className="h-12" onClick={() => accept(o, r)}>{t('accept')}</Button>
                      </div>
                    )}
                  </Card>
                </Swipeable>
              </div>
            )
          })}
        </div>
      ) : (
        <Card><EmptyState icon={Gift} title={t('noOffers')} message={t('noOffersHelp')} action={<Button onClick={() => navigate('/worker/profile')}>{t('updateProfile')}</Button>} /></Card>
      )}
    </>
  )
}
