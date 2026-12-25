import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Camera, CircleCheck, MapPin, MapPinOff } from 'lucide-react'
import Avatar from '../../components/Avatar'
import Button from '../../components/Button'
import Card from '../../components/Card'
import EmptyState from '../../components/EmptyState'
import { toast } from '../../store/useToast'
import { todayISO } from '../../utils/dates'
import { openRecord, recordFor } from '../../utils/selectors'
import { useWorker } from './useWorker'

export default function CheckIn() {
  const { state, worker, deployment, requirement } = useWorker()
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
        <CircleCheck size={72} className="text-primary" aria-hidden />
        <h1 className="mt-4 text-2xl font-bold">You are checked in</h1>
        <p className="mt-2 text-4xl font-bold tabular-nums">{done}</p>
        <p className="mt-2 text-muted">{requirement.site}</p>
        {geo === 'Outside' && <p className="mt-4 max-w-sm rounded-lg bg-raised p-3 text-sm">You were outside the site, so this check-in is flagged for review.</p>}
        <Button size="lg" className="mt-8 w-full max-w-sm" onClick={() => navigate('/worker')}>Back to home</Button>
      </div>
    )
  }
  if (!deployment || deployment.startDate > todayISO() || openRecord(state, worker.id) || recordFor(state, worker.id)) {
    return <Card><EmptyState title="Check-in is not available" message="You have no assignment to start, or today is already recorded." action={<Button onClick={() => navigate('/worker')}>Back to home</Button>} /></Card>
  }

  const checkIn = () => {
    const result = state.checkIn(worker.id, geo)
    if (result.error) return toast.error(result.error)
    toast.success(`Checked in at ${result.time}`)
    setDone(result.time)
  }

  return (
    <div className="space-y-5">
      <div>
        <Link to="/worker" className="mb-2 inline-flex items-center gap-1.5 text-sm font-medium text-primary"><ArrowLeft size={16} aria-hidden /> Home</Link>
        <h1 className="text-2xl font-bold">Check in</h1>
        <p className="text-muted">{requirement.site}, {requirement.city}</p>
      </div>
      <Card title="Location (simulated GPS)">
        <div className="grid grid-cols-2 gap-3">
          {[['Inside', 'Inside site', MapPin], ['Outside', 'Outside site', MapPinOff]].map(([value, label, Icon]) => (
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
        {geo === 'Outside' && <p className="mt-3 text-sm text-muted">You can still check in, but it will be flagged for review.</p>}
      </Card>
      <Card title="Selfie">
        <div className="flex items-center gap-4">
          {selfie === 'sample' ? (
            <Avatar name={worker.name} size="lg" />
          ) : selfie ? (
            <img src={selfie} alt="Your selfie" className="size-16 rounded-full object-cover" />
          ) : (
            <span className="flex size-16 items-center justify-center rounded-full border-2 border-dashed text-muted"><Camera size={24} aria-hidden /></span>
          )}
          <div className="flex flex-col items-start gap-1">
            <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border px-4 text-sm font-semibold hover:bg-raised has-focus-visible:outline-2 has-focus-visible:outline-primary">
              <Camera size={16} aria-hidden />{selfie ? 'Retake selfie' : 'Take selfie'}
              <input
                type="file" accept="image/*" capture="user" className="sr-only"
                onChange={(e) => e.target.files[0] && setSelfie(URL.createObjectURL(e.target.files[0]))}
              />
            </label>
            {!selfie && <Button size="sm" variant="ghost" onClick={() => setSelfie('sample')}>Use a sample photo</Button>}
          </div>
        </div>
      </Card>
      <div>
        <Button size="lg" className="w-full" disabled={!selfie} onClick={checkIn}>Check in now</Button>
        {!selfie && <p className="mt-2 text-center text-sm text-muted">Take a selfie to continue.</p>}
      </div>
    </div>
  )
}
