import { Gift } from 'lucide-react'
import Badge from '../../components/Badge'
import Button from '../../components/Button'
import Card from '../../components/Card'
import Details from '../../components/Details'
import EmptyState from '../../components/EmptyState'
import PageHeader from '../../components/PageHeader'
import { shiftLabel } from '../../data/constants'
import { confirm } from '../../store/useConfirm'
import { toast, toastResult } from '../../store/useToast'
import { formatDate } from '../../utils/dates'
import { formatINR } from '../../utils/format'
import { byId, hasVacancy } from '../../utils/selectors'
import { useWorker } from './useWorker'

export default function JobOffers() {
  const { state, worker, requirement: current } = useWorker()
  const offers = state.offers
    .filter((o) => o.workerId === worker.id)
    .sort((a, b) => (b.status === 'Pending') - (a.status === 'Pending') || b.createdAt - a.createdAt)

  const accept = async (offer, requirement) => {
    if (current) {
      const ok = await confirm({
        title: 'Switch assignment?',
        message: `Accepting ends your current job, ${current.title}, today.`,
        confirmLabel: 'Accept and switch',
      })
      if (!ok) return
    }
    toastResult(state.acceptOffer(offer.id), `You are assigned to ${requirement.title}`)
  }
  const reject = async (offer) => {
    const ok = await confirm({ title: 'Reject this offer?', message: 'The job will be offered to someone else.', confirmLabel: 'Reject offer' })
    if (!ok) return
    state.rejectOffer(offer.id)
    toast.success('Offer rejected')
  }

  return (
    <>
      <PageHeader title="Job offers" />
      {offers.length ? (
        <div className="space-y-4">
          {offers.map((o) => {
            const r = byId(state.requirements, o.requirementId)
            const pending = o.status === 'Pending'
            const available = hasVacancy(state, r)
            return (
              <Card key={o.id}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{r.title}</p>
                    <p className="text-sm text-muted">{byId(state.companies, r.companyId).name}</p>
                  </div>
                  <Badge status={pending && !available ? 'Position filled' : o.status} />
                </div>
                <p className="mt-3 text-2xl font-bold">{formatINR(r.rate)} <span className="text-sm font-normal text-muted">per day</span></p>
                <div className="mt-4">
                  <Details items={[['Location', `${r.site}, ${r.city}`], ['Shift', shiftLabel(r.shift)], ['Starts', formatDate(r.startDate)], ['Ends', formatDate(r.endDate)]]} />
                </div>
                {pending && available && (
                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <Button variant="secondary" className="h-12" onClick={() => reject(o)}>Reject</Button>
                    <Button className="h-12" onClick={() => accept(o, r)}>Accept</Button>
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      ) : (
        <Card><EmptyState icon={Gift} title="No offers yet" message="Keep your skills, city and availability up to date to get matched." /></Card>
      )}
    </>
  )
}
