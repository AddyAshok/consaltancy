import Badge from '../../components/Badge'
import Button from '../../components/Button'
import Card from '../../components/Card'
import EmptyState from '../../components/EmptyState'
import { Input, Select, Textarea } from '../../components/Field'
import PageHeader from '../../components/PageHeader'
import { ISSUE_TYPES } from '../../data/constants'
import { toast } from '../../store/useToast'
import { formatDateTime } from '../../utils/dates'
import { useForm } from '../../utils/useForm'
import { minLength, required } from '../../utils/validation'
import { useWorker } from './useWorker'

export default function Help() {
  const { state, worker, company } = useWorker()
  const { bind, submit, reset } = useForm(
    { type: '', subject: '', description: '' },
    { type: [required('Issue type')], subject: [required('Subject')], description: [required('Description'), minLength('Description', 10)] },
  )
  const mine = state.complaints.filter((c) => c.raisedBy === 'Worker' && c.workerId === worker.id)

  const send = submit((v) => {
    state.raiseComplaint({ ...v, subject: v.subject.trim(), description: v.description.trim(), raisedBy: 'Worker', workerId: worker.id, companyId: company?.id ?? null })
    toast.success('Your issue has been sent')
    reset()
  })

  return (
    <div className="space-y-5">
      <PageHeader title="Help" description="Tell us what went wrong and follow the reply here." />
      <Card title="Raise an issue">
        <form noValidate onSubmit={send} className="space-y-4">
          <Select label="Issue type" placeholder="Select a type" options={ISSUE_TYPES} {...bind('type')} />
          <Input label="Subject" {...bind('subject')} />
          <Textarea label="Description" {...bind('description')} />
          <Button type="submit" className="h-12 w-full">Send issue</Button>
        </form>
      </Card>
      <Card title="Your past issues" bodyClassName="px-5">
        {mine.length ? (
          <ul className="divide-y">
            {mine.map((c) => (
              <li key={c.id} className="py-4 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <span className="font-medium">{c.subject}</span>
                  <Badge status={c.status} />
                </div>
                <p className="mt-1 text-muted">{c.description}</p>
                {c.resolution && <p className="mt-2 rounded-lg bg-raised p-3"><span className="font-semibold">Reply:</span> {c.resolution}</p>}
                <p className="mt-2 text-xs text-muted">{c.id}, {c.type}, {formatDateTime(c.createdAt)}</p>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="No issues raised" message="Anything you report will be listed here with its status." />
        )}
      </Card>
    </div>
  )
}
