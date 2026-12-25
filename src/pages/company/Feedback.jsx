import { useState } from 'react'
import Button from '../../components/Button'
import Card from '../../components/Card'
import EmptyState from '../../components/EmptyState'
import { Textarea } from '../../components/Field'
import PageHeader from '../../components/PageHeader'
import { Rating, StarInput } from '../../components/StarRating'
import WorkerName from '../../components/WorkerName'
import { toast } from '../../store/useToast'
import { formatDate } from '../../utils/dates'
import { byId } from '../../utils/selectors'
import { useCompany } from './useCompany'

function RateForm({ deployment, worker, title }) {
  const { state } = useCompany()
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')

  const submit = (e) => {
    e.preventDefault()
    if (!rating) return setError('Choose a rating from 1 to 5 stars')
    state.rateDeployment(deployment.id, rating, comment.trim())
    toast.success(`Thanks. ${worker.name} rated ${rating} out of 5.`)
  }
  return (
    <Card>
      <form noValidate onSubmit={submit} className="space-y-4">
        <WorkerName name={worker.name} sub={`${title}, ended ${formatDate(deployment.endDate)}`} />
        <div>
          <StarInput
            label={`Rating for ${worker.name}`}
            value={rating}
            onChange={(n) => {
              setRating(n)
              setError('')
            }}
          />
          {error && <p role="alert" className="mt-1 text-sm text-danger">{error}</p>}
        </div>
        <Textarea id={`comment-${deployment.id}`} label="Comment (optional)" rows={2} value={comment} onChange={(e) => setComment(e.target.value)} />
        <Button type="submit">Submit rating</Button>
      </form>
    </Card>
  )
}

export default function Feedback() {
  const { state, requirements, deployments } = useCompany()
  const ended = deployments.filter((d) => d.status !== 'Active').sort((a, b) => b.endDate.localeCompare(a.endDate))
  const toRate = ended.filter((d) => !d.rating)
  const rated = ended.filter((d) => d.rating)
  const titleOf = (d) => byId(requirements, d.requirementId).title

  return (
    <>
      <PageHeader title="Feedback" description="Rate workers once their assignment ends. Ratings help us match better." />
      {toRate.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {toRate.map((d) => <RateForm key={d.id} deployment={d} worker={byId(state.workers, d.workerId)} title={titleOf(d)} />)}
        </div>
      ) : (
        <Card><EmptyState title="Nothing to rate" message="Workers appear here when their assignment ends." /></Card>
      )}
      {rated.length > 0 && (
        <Card title="Your past ratings" className="mt-6" bodyClassName="px-5">
          <ul className="divide-y">
            {rated.map((d) => (
              <li key={d.id} className="flex items-start justify-between gap-4 py-4">
                <div>
                  <WorkerName name={byId(state.workers, d.workerId).name} sub={titleOf(d)} />
                  {d.feedback && <p className="mt-2 text-sm text-muted">{d.feedback}</p>}
                </div>
                <Rating value={d.rating} />
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  )
}
