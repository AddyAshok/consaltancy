import { useState } from 'react'
import { Check, FileCheck2, FileX2, X } from 'lucide-react'
import Avatar from '../../components/Avatar'
import Badge from '../../components/Badge'
import Button from '../../components/Button'
import DataTable from '../../components/DataTable'
import Details from '../../components/Details'
import { FilterSelect } from '../../components/Field'
import { Drawer } from '../../components/Modal'
import PageHeader from '../../components/PageHeader'
import { Rating } from '../../components/StarRating'
import WorkerName from '../../components/WorkerName'
import { CITIES, SKILLS } from '../../data/constants'
import { confirm } from '../../store/useConfirm'
import { useStore } from '../../store/useStore'
import { toast } from '../../store/useToast'
import { formatDate } from '../../utils/dates'
import { formatPhone, maskAccount, plural } from '../../utils/format'
import { byId } from '../../utils/selectors'

function WorkerDrawer({ worker, onClose }) {
  const { deployments, requirements, companies, setKyc } = useStore()
  const history = deployments.filter((d) => d.workerId === worker.id).sort((a, b) => b.startDate.localeCompare(a.startDate))

  const approve = () => {
    setKyc(worker.id, 'Verified')
    toast.success(`KYC approved for ${worker.name}`)
  }
  const reject = async () => {
    const ok = await confirm({
      title: 'Reject KYC?',
      message: `${worker.name} cannot be deployed until new documents are uploaded and approved.`,
      confirmLabel: 'Reject KYC',
    })
    if (!ok) return
    setKyc(worker.id, 'Rejected')
    toast.success(`KYC rejected for ${worker.name}`)
  }

  return (
    <Drawer
      title="Worker profile"
      onClose={onClose}
      footer={
        <>
          {worker.kyc !== 'Rejected' && <Button variant="dangerGhost" icon={X} onClick={reject}>Reject KYC</Button>}
          {worker.kyc !== 'Verified' && <Button icon={Check} onClick={approve}>Approve KYC</Button>}
        </>
      }
    >
      <div className="flex items-center gap-4">
        <Avatar name={worker.name} size="lg" />
        <div>
          <p className="text-xl font-bold">{worker.name}</p>
          <p className="text-sm text-muted">{worker.id}, {worker.city}</p>
          <div className="mt-2 flex gap-2">
            <Badge status={worker.kyc}>KYC {worker.kyc.toLowerCase()}</Badge>
            <Badge status={worker.availability} />
          </div>
        </div>
      </div>

      <div className="mt-6">
        <Details
          items={[
            ['Phone', formatPhone(worker.phone)],
            ['Experience', plural(worker.experience, 'year')],
            ['Skills', worker.skills.join(', ')],
            ['Rating', <span key="r" className="inline-flex gap-1"><Rating value={worker.rating} /> ({worker.ratingCount})</span>],
            ['Bank', worker.bankName],
            ['Account', maskAccount(worker.bankLast4)],
          ]}
        />
      </div>

      <h3 className="mt-8 mb-2 font-semibold">Documents</h3>
      <ul className="divide-y rounded-lg border text-sm">
        {worker.documents.map((d) => (
          <li key={d.type} className="flex items-center gap-3 px-3 py-2.5">
            {d.fileName ? <FileCheck2 size={18} className="text-primary" aria-hidden /> : <FileX2 size={18} className="text-danger" aria-hidden />}
            <span className="flex-1">{d.type}</span>
            <span className="max-w-44 truncate text-xs text-muted">{d.fileName ?? 'Not uploaded'}</span>
          </li>
        ))}
      </ul>

      <h3 className="mt-8 mb-2 font-semibold">Deployment history</h3>
      {history.length ? (
        <ul className="divide-y rounded-lg border text-sm">
          {history.map((d) => {
            const req = byId(requirements, d.requirementId)
            return (
              <li key={d.id} className="flex items-start justify-between gap-3 px-3 py-2.5">
                <span>
                  <span className="block font-medium">{req.title}</span>
                  <span className="block text-xs text-muted">{byId(companies, req.companyId).name}</span>
                  <span className="block text-xs text-muted">{formatDate(d.startDate)} to {formatDate(d.endDate)}</span>
                </span>
                <span className="flex flex-col items-end gap-1">
                  <Badge status={d.status} />
                  {d.rating && <Rating value={d.rating} />}
                </span>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="text-sm text-muted">No deployments yet.</p>
      )}
    </Drawer>
  )
}

export default function Workers() {
  const workers = useStore((s) => s.workers)
  const [selectedId, setSelectedId] = useState(null)
  const [skill, setSkill] = useState('')
  const [city, setCity] = useState('')
  const [kyc, setKycFilter] = useState('')

  const rows = workers.filter(
    (w) => (!skill || w.skills.includes(skill)) && (!city || w.city === city) && (!kyc || w.kyc === kyc),
  )
  const columns = [
    { key: 'name', header: 'Worker', render: (w) => <WorkerName name={w.name} sub={w.id} /> },
    { key: 'phone', header: 'Phone', sortable: false, render: (w) => <span className="whitespace-nowrap">{formatPhone(w.phone)}</span> },
    { key: 'city', header: 'City' },
    { key: 'skills', header: 'Skills', value: (w) => w.skills.join(', '), render: (w) => w.skills.join(', ') },
    { key: 'experience', header: 'Experience', align: 'right', render: (w) => `${w.experience} yr` },
    { key: 'rating', header: 'Rating', align: 'right', render: (w) => <Rating value={w.rating} /> },
    { key: 'kyc', header: 'KYC', render: (w) => <Badge status={w.kyc} /> },
    { key: 'availability', header: 'Status', render: (w) => <Badge status={w.availability} /> },
  ]

  return (
    <>
      <PageHeader title="Workers" description="Open a worker to see documents, history and KYC actions." />
      <DataTable
        columns={columns}
        rows={rows}
        onRowClick={(w) => setSelectedId(w.id)}
        searchPlaceholder="Search workers"
        empty={{ title: 'No workers found', message: 'Change or clear the filters to see more workers.' }}
        filters={
          <>
            <FilterSelect label="Skill" value={skill} onChange={setSkill} options={SKILLS} />
            <FilterSelect label="City" value={city} onChange={setCity} options={CITIES} />
            <FilterSelect label="KYC" value={kyc} onChange={setKycFilter} options={['Verified', 'Pending', 'Rejected']} />
          </>
        }
      />
      {selectedId && <WorkerDrawer worker={byId(workers, selectedId)} onClose={() => setSelectedId(null)} />}
    </>
  )
}
