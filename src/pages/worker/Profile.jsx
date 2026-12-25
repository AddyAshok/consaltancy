import { motion } from 'framer-motion'
import { FileCheck2, FileX2 } from 'lucide-react'
import Avatar from '../../components/ui/Avatar'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Details from '../../components/ui/Details'
import { Input, Select } from '../../components/ui/Field'
import DayStrip from '../../components/ui/DayStrip'
import Logo from '../../components/ui/Logo'
import Metrics from '../../components/ui/Metrics'
import LanguageToggle from '../../components/ui/LanguageToggle'
import PageHeader from '../../components/ui/PageHeader'
import { Rating } from '../../components/ui/StarRating'
import { CITIES, SKILLS } from '../../data/constants'
import { toast, toastResult } from '../../store/useToast'
import { formatMonth } from '../../utils/dates'
import { workerStats } from '../../utils/insights'
import { formatPhone, maskAccount } from '../../utils/format'
import { useForm } from '../../hooks/useForm'
import { minLength, required } from '../../utils/validation'
import { useWorker } from './useWorker'

export default function Profile() {
  const { t, state, worker, deployment } = useWorker()
  const { bind, values, set, submit, submitting, errorFor } = useForm(
    { name: worker.name, city: worker.city, skills: worker.skills },
    { name: [required('Name'), minLength('Name', 3)], city: [required('City')], skills: [required('At least one skill')] },
  )
  const stats = workerStats(state, worker.id)
  const available = worker.availability === 'Available'

  const save = submit((v) => {
    state.updateWorker(worker.id, { ...v, name: v.name.trim() })
    toast.success(t('profileSaved'))
  })
  const toggleSkill = (skill) =>
    set('skills', values.skills.includes(skill) ? values.skills.filter((s) => s !== skill) : [...values.skills, skill])
  const toggleAvailability = () => {
    const next = available ? 'Busy' : 'Available'
    toastResult(state.setAvailability(worker.id, next), t(next === 'Available' ? 'nowAvailable' : 'nowBusy'))
  }
  const upload = (type) => (e) => {
    const file = e.target.files[0]
    if (!file) return
    state.uploadDocument(worker.id, type, file.name)
    toast.success(t('uploaded', { type }))
    e.target.value = ''
  }

  return (
    <div className="space-y-5">
      <PageHeader title={t('profile')} />
      <div>
        <motion.section
          aria-label={t('idCard')} className="overflow-hidden rounded-2xl bg-teal text-white shadow-card" style={{ transformPerspective: 900 }}
          initial={{ opacity: 0, rotateX: -18, y: 16 }} animate={{ opacity: 1, rotateX: 0, y: 0 }} transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <div className="flex items-center justify-between gap-3 px-6 py-4"><Logo className="text-sm" /><Badge status={worker.kyc}>KYC: {t(worker.kyc)}</Badge></div>
          <div className="h-1.5 bg-hivis" />
          <div className="flex items-center gap-4 px-6 pt-5">
            <Avatar name={worker.name} size="lg" />
            <div className="min-w-0"><p className="text-xl font-semibold">{worker.name}</p><p className="text-sm text-white/75">{formatPhone(worker.phone)}</p></div>
          </div>
          <dl className="grid grid-cols-3 gap-4 px-6 pt-5 pb-6 text-sm">
            {[[t('workerId'), worker.id], [t('skill'), worker.skills[0]], [t('memberSince'), formatMonth(worker.joinedAt)]].map(([label, value]) => (
              <div key={label}><dt className="text-xs text-white/70">{label}</dt><dd className="mt-0.5 font-semibold">{value}</dd></div>
            ))}
          </dl>
        </motion.section>
        <p className="mt-2 text-center text-xs text-muted">{t('showAtGate')}</p>
      </div>

      <Card title={t('yourRecord')}>
        <Metrics items={[[t('daysWorked'), stats.days], [t('hoursWorked'), stats.hours], [t('overtimeHrs'), stats.overtime], [t('rating'), worker.rating.toFixed(1)]]} />
        <div className="mt-6"><DayStrip records={stats.records} label={t} /></div>
      </Card>

      <Card>
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-medium">{t('availableForWork')}</p>
            <p className="text-sm text-muted">{t(deployment ? 'busyNote' : available ? 'canReceive' : 'notMatched')}</p>
          </div>
          <button
            type="button" role="switch" aria-checked={available} aria-label={t('availableForWork')} onClick={toggleAvailability}
            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${available ? 'bg-primary' : 'bg-muted/50'}`}
          >
            <span className={`absolute top-1 left-1 size-5 rounded-full bg-white transition-transform ${available ? 'translate-x-5' : ''}`} />
          </button>
        </div>
        <div className="mt-5 flex items-center justify-between gap-4 border-t pt-4">
          <div><p className="font-medium">{t('language')}</p><p className="text-sm text-muted">{t('languageHelp')}</p></div>
          <LanguageToggle />
        </div>
      </Card>

      <Card title={t('editDetails')}>
        <form noValidate onSubmit={save} className="space-y-4">
          <Input label={t('fullName')} hint={t('nameHelp')} autoComplete="name" {...bind('name')} />
          <Select label={t('city')} options={CITIES} {...bind('city')} />
          <fieldset>
            <legend className="mb-2 text-sm font-medium">{t('skills')}</legend>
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
            <p className="mt-2 text-xs text-muted">{values.skills[0] ? t('primarySkill', { skill: values.skills[0] }) : t('pickSkill')}</p>
          </fieldset>
          <Button type="submit" loading={submitting} className="h-12 w-full">{t('saveProfile')}</Button>
        </form>
      </Card>

      <Card title={t('documents')} bodyClassName="px-6">
        <ul className="divide-y">
          {worker.documents.map((d) => (
            <li key={d.type} className="flex items-center gap-3 py-3 text-sm">
              {d.fileName ? <FileCheck2 size={20} className="shrink-0 text-primary" aria-hidden /> : <FileX2 size={20} className="shrink-0 text-danger" aria-hidden />}
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{d.type}</span>
                <span className="block truncate text-xs text-muted">{d.fileName ?? t('notUploaded')}</span>
              </span>
              {d.status && <Badge status={d.status}>{t(d.status)}</Badge>}
              <label className="inline-flex h-10 cursor-pointer items-center rounded-lg border px-3 font-semibold hover:bg-raised has-focus-visible:outline-2 has-focus-visible:outline-primary">
                {t(d.fileName ? 'replace' : 'upload')}<span className="sr-only"> {d.type}</span>
                <input type="file" accept="image/*,.pdf" className="sr-only" onChange={upload(d.type)} />
              </label>
            </li>
          ))}
        </ul>
        <p className="border-t py-3 text-xs text-muted">{t('fileNote')}</p>
      </Card>

      <Card title={t('workBank')}>
        <Details items={[
          [t('experience'), t('years', { n: worker.experience })], [t('rating'), <Rating key="r" value={worker.rating} />],
          [t('bank'), worker.bankName], [t('bankAccount'), maskAccount(worker.bankLast4)],
        ]} />
      </Card>
    </div>
  )
}
