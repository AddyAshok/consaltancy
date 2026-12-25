import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Check, FileCheck2, FileX2, X } from 'lucide-react'
import Avatar from '../../components/ui/Avatar'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Chip from '../../components/ui/Chip'
import DataTable from '../../components/ui/DataTable'
import Details from '../../components/ui/Details'
import EmptyState from '../../components/ui/EmptyState'
import ExportMenu from '../../components/ui/ExportMenu'
import { FilterSelect } from '../../components/ui/Field'
import { Drawer, Presence } from '../../components/ui/Modal'
import PageHeader from '../../components/ui/PageHeader'
import { PayslipDownload } from '../../components/ui/PayslipModal'
import { Rating } from '../../components/ui/StarRating'
import Tabs from '../../components/ui/Tabs'
import WorkerPerformance from '../../components/ui/WorkerPerformance'
import WorkerName from '../../components/ui/WorkerName'
import { CITIES, SKILLS } from '../../data/constants'
import { confirm } from '../../store/useConfirm'
import { useStore } from '../../store/useStore'
import { toast } from '../../store/useToast'
import { formatDate, formatWeek } from '../../utils/dates'
import { formatINR2, formatPhone, maskAccount, plural } from '../../utils/format'
import { byId, payslipsForWorker } from '../../utils/selectors'

/** Shared by the drawer and the bulk bar. Resolves to false when the admin cancels. */
async function decideKyc(workers, kyc) {
  const who = workers.length === 1 ? workers[0].name : plural(workers.length, 'worker')
  if (kyc === 'Rejected') {
    const ok = await confirm({
      title: `Reject KYC for ${who}?`,
      message: `${workers.length === 1 ? 'They' : 'These workers'} cannot be given new jobs until new documents are uploaded and approved.`,
      confirmLabel: 'Reject KYC',
    })
    if (!ok) return false
  }
  useStore.getState().setKyc(workers.map((w) => w.id), kyc)
  toast.success(`KYC ${kyc === 'Verified' ? 'approved' : 'rejected'} for ${who}`)
  return true
}

function Documents({ worker }) {
  return (
    <ul className="divide-y rounded-xl border text-sm">
      {worker.documents.map((d) => (
        <li key={d.type} className="flex items-center gap-3 px-4 py-3">
          {d.fileName ? <FileCheck2 size={18} className="shrink-0 text-primary" aria-hidden /> : <FileX2 size={18} className="shrink-0 text-danger" aria-hidden />}
          <span className="min-w-0 flex-1"><span className="block font-medium">{d.type}</span><span className="block truncate text-xs text-muted">{d.fileName ?? 'Not uploaded yet'}</span></span>
          {d.status && <Badge status={d.status} />}
        </li>
      ))}
    </ul>
  )
}

function Deployments({ worker }) {
  const { deployments, requirements, companies } = useStore()
  const history = deployments.filter((d) => d.workerId === worker.id).sort((a, b) => b.startDate.localeCompare(a.startDate))
  if (!history.length) return <EmptyState title="No deployments yet" message={`Assign ${worker.name} from Requirements to start their history.`} />
  return (
    <ul className="divide-y rounded-xl border text-sm">
      {history.map((d) => {
        const req = byId(requirements, d.requirementId)
        return (
          <li key={d.id} className="flex items-start justify-between gap-3 px-4 py-3">
            <span>
              <span className="block font-medium">{req.title}</span>
              <span className="block text-xs text-muted">{byId(companies, req.companyId).name}</span>
              <span className="block text-xs text-muted">{formatDate(d.startDate)} to {formatDate(d.endDate)}</span>
            </span>
            <span className="flex flex-col items-end gap-1"><Badge status={d.status} />{d.rating && <Rating value={d.rating} />}</span>
          </li>
        )
      })}
    </ul>
  )
}

function Payslips({ worker }) {
  const slips = payslipsForWorker(useStore(), worker.id)
  if (!slips.length) return <EmptyState title="No payslips yet" message="Payslips are created from approved attendance." />
  return (
    <ul className="divide-y rounded-xl border text-sm">
      {slips.map((s) => (
        <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
          <span><span className="block font-medium">{formatWeek(s.weekStart)}</span><span className="text-xs text-muted">Net pay {formatINR2(s.net)}</span></span>
          <span className="flex items-center gap-2"><Badge status={s.status} /><PayslipDownload slip={s} size="sm" label="PDF" /></span>
        </li>
      ))}
    </ul>
  )
}

function WorkerDrawer({ worker, onClose }) {
  const [tab, setTab] = useState('profile')
  return (
    <Drawer
      title="Worker details"
      onClose={onClose}
      footer={
        <>
          {worker.kyc !== 'Rejected' && <Button variant="dangerGhost" icon={X} onClick={() => decideKyc([worker], 'Rejected')}>Reject KYC</Button>}
          {worker.kyc !== 'Verified' && <Button simulate icon={Check} onClick={() => decideKyc([worker], 'Verified')}>Approve KYC</Button>}
        </>
      }
    >
      <div className="flex items-center gap-4">
        <Avatar name={worker.name} size="lg" />
        <div>
          <p className="text-xl font-semibold">{worker.name}</p>
          <p className="text-sm text-muted">{worker.id}, {worker.city}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge status={worker.kyc}>KYC {worker.kyc.toLowerCase()}</Badge>
            <Badge status={worker.availability} />
          </div>
        </div>
      </div>
      <div className="my-5">
        <Tabs label="Worker details" value={tab} onChange={setTab} tabs={[['profile', 'Profile'], ['performance', 'Performance'], ['documents', 'Documents'], ['deployments', 'Deployments'], ['payslips', 'Payslips']]} />
      </div>
      <div key={tab} role="tabpanel" className="rise">
        {tab === 'profile' && (
          <Details
            items={[
              ['Phone', formatPhone(worker.phone)],
              ['Experience', plural(worker.experience, 'year')],
              ['Skills', <span key="s" className="flex flex-wrap gap-1.5 pt-1">{worker.skills.map((s) => <Chip key={s}>{s}</Chip>)}</span>],
              ['Rating', <span key="r" className="inline-flex gap-1"><Rating value={worker.rating} /> ({worker.ratingCount})</span>],
              ['Bank', worker.bankName], ['Account', maskAccount(worker.bankLast4)],
              ['UAN', worker.uan], ['ESI number', worker.esiNumber], ['Joined', formatDate(worker.joinedAt)],
            ]}
          />
        )}
        {tab === 'performance' && <WorkerPerformance worker={worker} />}
        {tab === 'documents' && <Documents worker={worker} />}
        {tab === 'deployments' && <Deployments worker={worker} />}
        {tab === 'payslips' && <Payslips worker={worker} />}
      </div>
    </Drawer>
  )
}

export default function Workers() {
  const workers = useStore((s) => s.workers)
  const [params, setParams] = useSearchParams()
  const [skill, setSkill] = useState('')
  const [city, setCity] = useState('')
  const [kyc, setKyc] = useState('')
  const [picked, setPicked] = useState([])
  const opened = byId(workers, params.get('open'))

  const rows = workers.filter((w) => (!skill || w.skills.includes(skill)) && (!city || w.city === city) && (!kyc || w.kyc === kyc))
  // Rows hidden by a filter drop out of the selection, so bulk actions only touch what is visible.
  const selected = rows.filter((w) => picked.includes(w.id))
  const bulk = async (status) => {
    if (await decideKyc(selected, status)) setPicked([])
  }
  const columns = [
    { key: 'name', header: 'Worker', render: (w) => <WorkerName name={w.name} sub={w.id} /> },
    { key: 'phone', header: 'Phone', sortable: false, render: (w) => <span className="whitespace-nowrap">{formatPhone(w.phone)}</span> },
    { key: 'city', header: 'City' },
    { key: 'skills', header: 'Skills', value: (w) => w.skills.join(', '), render: (w) => <span className="flex flex-wrap gap-1">{w.skills.map((s) => <Chip key={s}>{s}</Chip>)}</span> },
    { key: 'experience', header: 'Exp.', align: 'right', render: (w) => `${w.experience} yr` },
    { key: 'rating', header: 'Rating', align: 'right', render: (w) => <Rating value={w.rating} /> },
    { key: 'kyc', header: 'KYC', render: (w) => <Badge status={w.kyc} /> },
    { key: 'availability', header: 'Status', render: (w) => <Badge status={w.availability} /> },
  ]

  return (
    <>
      <PageHeader title="Workers" description="Everyone on your roster. Open a worker for documents, deployments and payslips.">
        <ExportMenu
          name="workers" title="Workers" rows={rows}
          columns={[
            { header: 'ID', value: (w) => w.id }, { header: 'Name', value: (w) => w.name }, { header: 'Phone', value: (w) => w.phone }, { header: 'City', value: (w) => w.city },
            { header: 'Skills', value: (w) => w.skills.join(', ') }, { header: 'Experience', value: (w) => w.experience }, { header: 'Rating', value: (w) => w.rating },
            { header: 'KYC', value: (w) => w.kyc }, { header: 'Status', value: (w) => w.availability },
          ]}
        />
      </PageHeader>
      {selected.length > 0 && (
        <div className="fade-in mb-4 flex flex-wrap items-center gap-2 rounded-2xl bg-primary-soft px-4 py-3">
          <span className="mr-auto text-sm font-semibold">{plural(selected.length, 'worker')} selected</span>
          <Button size="sm" variant="ghost" onClick={() => setPicked([])}>Clear</Button>
          <Button size="sm" variant="danger" icon={X} onClick={() => bulk('Rejected')}>Reject KYC</Button>
          <Button size="sm" simulate icon={Check} onClick={() => bulk('Verified')}>Approve KYC</Button>
        </div>
      )}
      <DataTable
        columns={columns}
        rows={rows}
        selection={{ ids: picked, onChange: setPicked }}
        onRowClick={(w) => setParams({ open: w.id })}
        searchPlaceholder="Search workers"
        empty={{
          title: 'No workers match these filters', message: 'Try another city or skill.',
          action: <Button variant="secondary" onClick={() => { setSkill(''); setCity(''); setKyc('') }}>Clear filters</Button>,
        }}
        filters={
          <>
            <FilterSelect label="Skill" value={skill} onChange={setSkill} options={SKILLS} />
            <FilterSelect label="City" value={city} onChange={setCity} options={CITIES} />
            <FilterSelect label="KYC" value={kyc} onChange={setKyc} options={['Verified', 'Pending', 'Rejected']} />
          </>
        }
      />
      <Presence>{opened && <WorkerDrawer key={opened.id} worker={opened} onClose={() => setParams({})} />}</Presence>
    </>
  )
}
