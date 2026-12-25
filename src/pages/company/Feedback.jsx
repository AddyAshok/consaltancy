import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import EmptyState from '../../components/ui/EmptyState'
import { Textarea } from '../../components/ui/Field'
import PageHeader from '../../components/ui/PageHeader'
import { Rating, StarInput } from '../../components/ui/StarRating'
import WorkerName from '../../components/ui/WorkerName'
import { toast } from '../../store/useToast'
import { formatDate } from '../../utils/dates'
import { byId } from '../../utils/selectors'
import { useCompany } from './useCompany'

function RateForm({ deployment, worker, title }) {
  const { state } = useCompany()
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const submit = (e) => {
    e.preventDefault()
    if (!rating) return setError('Choose a rating from 1 to 5 stars')
    setSaving(true)
    setTimeout(() => {
      state.rateDeployment(deployment.id, rating, comment.trim())
      toast.success(`Thanks. ${worker.name} rated ${rating} out of 5.`)
    }, 800)
  }
  return (
    <Card>
      <form noValidate onSubmit={submit} className="space-y-5">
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
        <Textarea id={`comment-${deployment.id}`} label="Review (optional)" placeholder="What did they do well? What could be better?" rows={2} value={comment} onChange={(e) => setComment(e.target.value)} />
        <Button type="submit" loading={saving}>Submit rating</Button>
      </form>
    </Card>
  )
}

export default function Feedback() {
  const navigate = useNavigate()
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
        <Card><EmptyState title="Nothing to rate right now" message="When an assignment ends, tell us how it went here. It helps us send you better matches." action={<Button variant="secondary" onClick={() => navigate('/company/requirements')}>See my requirements</Button>} /></Card>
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
