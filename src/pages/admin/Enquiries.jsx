import { useState } from 'react'
import { Mail } from 'lucide-react'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import EmptyState from '../../components/ui/EmptyState'
import { FilterSelect } from '../../components/ui/Field'
import PageHeader from '../../components/ui/PageHeader'
import { ENQUIRY_TOPICS } from '../../data/constants'
import { useStore } from '../../store/useStore'
import { toast } from '../../store/useToast'
import { timeAgo } from '../../utils/dates'

export default function Enquiries() {
  const { enquiries, closeEnquiry } = useStore()
  const [topic, setTopic] = useState('')
  const rows = enquiries.filter((e) => !topic || e.topic === topic)
  return (
    <>
      <PageHeader title="Enquiries" description="Messages sent from the contact form on the public website.">
        <FilterSelect label="Topic" value={topic} onChange={setTopic} options={ENQUIRY_TOPICS} />
      </PageHeader>
      {rows.length ? (
        <ul className="space-y-4">
          {rows.map((e) => (
            <li key={e.id}>
              <Card>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold">{e.topic}</h2>
                    <p className="text-sm break-words text-muted">{e.name}, {[e.email, e.phone].filter(Boolean).join(', ')}. {timeAgo(e.createdAt)}</p>
                  </div>
                  <Badge tone={e.replied ? 'green' : 'blue'}>{e.replied ? 'Replied' : 'New'}</Badge>
                </div>
                <p className="mt-4 max-w-prose whitespace-pre-line break-words">{e.message}</p>
                {!e.replied && <Button size="sm" variant="secondary" simulate className="mt-5" onClick={() => { closeEnquiry(e.id); toast.success('Marked as replied') }}>Mark as replied</Button>}
              </Card>
            </li>
          ))}
        </ul>
      ) : (
        <Card><EmptyState icon={Mail} title="No enquiries here" message="New messages from the website will appear on this page." action={topic && <Button variant="secondary" onClick={() => setTopic('')}>Show all topics</Button>} /></Card>
      )}
    </>
  )
}
