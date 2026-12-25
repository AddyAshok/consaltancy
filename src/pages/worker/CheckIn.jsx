import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Camera, MapPin, MapPinOff } from 'lucide-react'
import SuccessCheck from '../../components/animations/SuccessCheck'
import Avatar from '../../components/ui/Avatar'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import EmptyState from '../../components/ui/EmptyState'
import PageHeader from '../../components/ui/PageHeader'
import { toast } from '../../store/useToast'
import { todayISO } from '../../utils/dates'
import { openRecord, recordFor } from '../../utils/selectors'
import { useWorker } from './useWorker'

export default function CheckIn() {
  const { t, state, worker, deployment, requirement } = useWorker()
  const navigate = useNavigate()
  const [geo, setGeo] = useState('Inside')
  // 'sample', or an object URL for a real photo. Only the fact that a selfie was taken is stored.
  const [selfie, setSelfie] = useState(null)
  const [done, setDone] = useState(null)

  useEffect(() => () => {
    if (selfie && selfie !== 'sample') URL.revokeObjectURL(selfie)
  }, [selfie])

  if (done) {
    return (
      <div className="flex flex-col items-center py-12 text-center" role="status">
        <SuccessCheck size={120} />
        <h1 className="mt-6 text-2xl font-semibold">{t('youAreIn')}</h1>
        <p className="mt-2 text-4xl font-bold tabular-nums">{done}</p>
        <p className="mt-2 text-muted">{requirement.site}</p>
        {geo === 'Outside' && <p className="mt-4 max-w-sm rounded-lg bg-raised p-3 text-sm">{t('outsideDone')}</p>}
        <Button size="lg" className="mt-8 w-full max-w-sm" onClick={() => navigate('/worker')}>{t('backHome')}</Button>
      </div>
    )
  }
  if (!deployment || deployment.startDate > todayISO() || openRecord(state, worker.id) || recordFor(state, worker.id)) {
    return <Card><EmptyState title={t('noCheckIn')} message={t('noCheckInHelp')} action={<Button onClick={() => navigate('/worker')}>{t('backHome')}</Button>} /></Card>
  }

  const checkIn = () => {
    const result = state.checkIn(worker.id, geo)
    if (result.error) return toast.error(result.error)
    toast.success(t('checkedInAt', { time: result.time }))
    setDone(result.time)
  }

  return (
    <div className="space-y-5">
      <PageHeader title={t('checkIn')} description={`${requirement.site}, ${requirement.city}`} breadcrumbs={[[t('home'), '/worker'], [t('checkIn')]]} />
      <Card title={t('simulatedGps')}>
        <div className="grid grid-cols-2 gap-3">
          {[['Inside', t('insideSite'), MapPin], ['Outside', t('outsideSite'), MapPinOff]].map(([value, label, Icon]) => (
            <button
              key={value}
              type="button"
              aria-pressed={geo === value}
              onClick={() => setGeo(value)}
              className={`flex h-24 flex-col items-center justify-center gap-2 rounded-xl border-2 font-semibold ${geo === value ? 'border-primary bg-primary-soft' : 'text-muted'}`}
            >
              <Icon size={24} aria-hidden />{label}
            </button>
          ))}
        </div>
        {geo === 'Outside' && <p className="mt-3 text-sm text-muted">{t('outsideNote')}</p>}
      </Card>
      <Card title={t('selfie')}>
        <div className="flex items-center gap-4">
          {selfie === 'sample' ? (
            <Avatar name={worker.name} size="lg" />
          ) : selfie ? (
            <img src={selfie} alt={t('selfie')} className="size-16 rounded-full object-cover" />
          ) : (
            <span className="flex size-16 items-center justify-center rounded-full border-2 border-dashed text-muted"><Camera size={24} aria-hidden /></span>
          )}
          <div className="flex flex-col items-start gap-1">
            <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border px-4 text-sm font-semibold hover:bg-raised has-focus-visible:outline-2 has-focus-visible:outline-primary">
              <Camera size={16} aria-hidden />{selfie ? t('retakeSelfie') : t('takeSelfie')}
              <input
                type="file" accept="image/*" capture="user" className="sr-only"
                onChange={(e) => e.target.files[0] && setSelfie(URL.createObjectURL(e.target.files[0]))}
              />
            </label>
            {!selfie && <Button size="sm" variant="ghost" onClick={() => setSelfie('sample')}>{t('samplePhoto')}</Button>}
          </div>
        </div>
      </Card>
      <div>
        <Button simulate size="lg" className="w-full" disabled={!selfie} onClick={checkIn}>{t('checkInNow')}</Button>
        {!selfie && <p className="mt-2 text-center text-sm text-muted">{t('selfieFirst')}</p>}
      </div>
    </div>
  )
}
