import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import EmptyState from '../../components/ui/EmptyState'
import Faq from '../../components/ui/Faq'
import { Input, Select, Textarea } from '../../components/ui/Field'
import PageHeader from '../../components/ui/PageHeader'
import Timeline from '../../components/ui/Timeline'
import { ISSUE_TYPES } from '../../data/constants'
import { useForm } from '../../hooks/useForm'
import { toast } from '../../store/useToast'
import { minLength, required } from '../../utils/validation'
import { useWorker } from './useWorker'

export default function Help() {
  const { t, state, worker, company } = useWorker()
  const { bind, submit, submitting, reset } = useForm(
    { type: '', subject: '', description: '' },
    { type: [required('Issue type')], subject: [required('Subject')], description: [required('Description'), minLength('Description', 10)] },
  )
  const mine = state.complaints.filter((c) => c.raisedBy === 'Worker' && c.workerId === worker.id)

  const send = submit((v) => {
    state.raiseComplaint({ ...v, subject: v.subject.trim(), description: v.description.trim(), raisedBy: 'Worker', workerId: worker.id, companyId: company?.id ?? null })
    toast.success(t('issueSent'))
    reset()
  })

  return (
    <div className="space-y-5">
      <PageHeader title={t('help')} description={t('helpText')} />
      <section>
        <h2 className="mb-3 text-lg font-semibold">{t('faqs')}</h2>
        <Faq items={[1, 2, 3, 4].map((n) => [t(`faq${n}q`), t(`faq${n}a`)])} />
      </section>
      <Card title={t('raiseIssue')}>
        <form noValidate onSubmit={send} className="space-y-4">
          <Select label={t('issueType')} placeholder={t('selectType')} options={ISSUE_TYPES} {...bind('type')} />
          <Input label={t('subject')} placeholder={t('subjectHint')} {...bind('subject')} />
          <Textarea label={t('description')} hint={t('descriptionHint')} {...bind('description')} />
          <Button type="submit" loading={submitting} className="h-12 w-full">{t('sendIssue')}</Button>
        </form>
      </Card>
      <Card title={t('pastIssues')} bodyClassName="px-6">
        {mine.length ? (
          <ul className="divide-y">
            {mine.map((c, i) => (
              <li key={c.id} className="rise py-5 text-sm" style={{ '--i': i }}>
                <div className="flex items-start justify-between gap-3">
                  <span className="font-semibold">{c.subject}</span>
                  <Badge status={c.status}>{t(c.status)}</Badge>
                </div>
                <p className="mt-1 mb-4 text-muted">{c.description}</p>
                <Timeline complaint={c} />
                {c.resolution && <p className="mt-4 rounded-xl bg-raised p-3"><span className="font-semibold">{t('reply')}:</span> {c.resolution}</p>}
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title={t('noIssues')} message={t('noIssuesHelp')} />
        )}
      </Card>
    </div>
  )
}
