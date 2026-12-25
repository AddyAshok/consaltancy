import { FileCheck2, FileX2 } from 'lucide-react'
import Avatar from '../../components/Avatar'
import Badge from '../../components/Badge'
import Button from '../../components/Button'
import Card from '../../components/Card'
import Details from '../../components/Details'
import { Input, Select } from '../../components/Field'
import PageHeader from '../../components/PageHeader'
import { Rating } from '../../components/StarRating'
import { CITIES, SKILLS } from '../../data/constants'
import { toast, toastResult } from '../../store/useToast'
import { formatPhone, maskAccount, plural } from '../../utils/format'
import { useForm } from '../../utils/useForm'
import { minLength, required } from '../../utils/validation'
import { useWorker } from './useWorker'

export default function Profile() {
  const { state, worker, deployment } = useWorker()
  const { bind, values, set, submit, errorFor } = useForm(
    { name: worker.name, city: worker.city, skills: worker.skills },
    { name: [required('Name'), minLength('Name', 3)], city: [required('City')], skills: [required('At least one skill')] },
  )
  const available = worker.availability === 'Available'

  const save = submit((v) => {
    state.updateWorker(worker.id, { ...v, name: v.name.trim() })
    toast.success('Profile saved')
  })
  const toggleSkill = (skill) =>
    set('skills', values.skills.includes(skill) ? values.skills.filter((s) => s !== skill) : [...values.skills, skill])
  const toggleAvailability = () => {
    const next = available ? 'Busy' : 'Available'
    toastResult(state.setAvailability(worker.id, next), `You are now marked ${next.toLowerCase()}`)
  }
  const upload = (type) => (e) => {
    const file = e.target.files[0]
    if (!file) return
    state.uploadDocument(worker.id, type, file.name)
    toast.success(`${type} uploaded`)
    e.target.value = ''
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Profile" />
      <Card>
        <div className="flex items-center gap-4">
          <Avatar name={worker.name} size="lg" />
          <div>
            <p className="text-lg font-semibold">{worker.name}</p>
            <p className="mb-1.5 text-sm text-muted">{formatPhone(worker.phone)}</p>
            <Badge status={worker.kyc}>KYC {worker.kyc.toLowerCase()}</Badge>
          </div>
        </div>
        <div className="mt-5 flex items-center justify-between gap-4 border-t pt-4">
          <div>
            <p className="font-medium">Available for work</p>
            <p className="text-sm text-muted">{deployment ? 'Busy while you are on an assignment' : available ? 'You can receive job offers' : 'You will not be matched to jobs'}</p>
          </div>
          <button
            type="button" role="switch" aria-checked={available} aria-label="Available for work" onClick={toggleAvailability}
            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${available ? 'bg-primary' : 'bg-muted/50'}`}
          >
            <span className={`absolute top-1 left-1 size-5 rounded-full bg-white transition-transform ${available ? 'translate-x-5' : ''}`} />
          </button>
        </div>
      </Card>

      <Card title="Edit details">
        <form noValidate onSubmit={save} className="space-y-4">
          <Input label="Full name" autoComplete="name" {...bind('name')} />
          <Select label="City" options={CITIES} {...bind('city')} />
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Skills</legend>
            <div className="flex flex-wrap gap-2">
              {SKILLS.map((s) => (
                <button
                  key={s} type="button" aria-pressed={values.skills.includes(s)} onClick={() => toggleSkill(s)}
                  className={`h-10 rounded-lg border px-3 text-sm font-medium ${values.skills.includes(s) ? 'border-primary bg-primary-soft' : 'text-muted'}`}
                >
                  {s}
                </button>
              ))}
            </div>
            {errorFor('skills') && <p role="alert" className="mt-1 text-sm text-danger">{errorFor('skills')}</p>}
            <p className="mt-2 text-xs text-muted">{values.skills[0] ? `Primary skill: ${values.skills[0]} (the first one you select)` : 'Select your primary skill first.'}</p>
          </fieldset>
          <Button type="submit" className="h-12 w-full">Save profile</Button>
        </form>
      </Card>

      <Card title="Documents" bodyClassName="px-5">
        <ul className="divide-y">
          {worker.documents.map((d) => (
            <li key={d.type} className="flex items-center gap-3 py-3 text-sm">
              {d.fileName ? <FileCheck2 size={20} className="shrink-0 text-primary" aria-hidden /> : <FileX2 size={20} className="shrink-0 text-danger" aria-hidden />}
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{d.type}</span>
                <span className="block truncate text-xs text-muted">{d.fileName ?? 'Not uploaded'}</span>
              </span>
              <label className="inline-flex h-10 cursor-pointer items-center rounded-lg border px-3 font-semibold hover:bg-raised has-focus-visible:outline-2 has-focus-visible:outline-primary">
                {d.fileName ? 'Replace' : 'Upload'}<span className="sr-only"> {d.type}</span>
                <input type="file" accept="image/*,.pdf" className="sr-only" onChange={upload(d.type)} />
              </label>
            </li>
          ))}
        </ul>
        <p className="border-t py-3 text-xs text-muted">Demo only: files stay on your device. Just the file name is saved.</p>
      </Card>

      <Card title="Work and bank">
        <Details items={[
          ['Experience', plural(worker.experience, 'year')], ['Rating', <Rating key="r" value={worker.rating} />],
          ['Bank', worker.bankName], ['Account', maskAccount(worker.bankLast4)],
        ]} />
      </Card>
    </div>
  )
}
