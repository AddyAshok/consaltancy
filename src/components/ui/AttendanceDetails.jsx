import { Camera, CameraOff } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { formatDate } from '../../utils/dates'
import { byId } from '../../utils/selectors'
import Avatar from './Avatar'
import Badge from './Badge'
import Details from './Details'
import SiteMap from './SiteMap'
import Tooltip, { TERMS } from './Tooltip'

export default function AttendanceDetails({ record }) {
  const { requirements, companies, workers } = useStore()
  const requirement = byId(requirements, record.requirementId)
  const worker = byId(workers, record.workerId)
  const outside = record.geo === 'Outside'
  const SelfieIcon = record.selfie ? Camera : CameraOff
  return (
    <>
      {record.checkIn && (
        <div className="mb-5 grid grid-cols-[8rem_1fr] gap-3">
          <div className="flex h-32 flex-col items-center justify-center gap-2 rounded-xl border bg-raised text-xs text-muted">
            {record.selfie ? <Avatar name={worker.name} size="lg" /> : <CameraOff size={28} aria-hidden />}
            {record.selfie ? 'Check-in photo' : 'No photo'}
          </div>
          <SiteMap label={`Map: checked in ${outside ? 'outside' : 'inside'} the site boundary`} />
        </div>
      )}
      <Details
        items={[
          ['Date', formatDate(record.date)],
          ['Site', <>{requirement.site}<span className="block text-xs font-normal text-muted">{byId(companies, record.companyId).name}</span></>],
          ['Status', <Badge key="s" status={record.status} />],
          ['Approval', <Badge key="a" status={record.approval} />],
          ['Check-in', record.checkIn ?? '–'],
          ['Check-out', record.checkOut ?? (record.checkIn ? 'On shift' : '–')],
          [<>Location <Tooltip text={TERMS.geofence} /></>, record.geo ? <Badge key="g" status={record.geo}>{record.geo} geo-fence</Badge> : '–'],
          ['Overtime', record.overtime ? `${record.overtime} hrs` : 'None'],
          ['Selfie', <span key="c" className="inline-flex items-center gap-1.5"><SelfieIcon size={15} aria-hidden />{record.selfie ? 'Uploaded' : 'Not uploaded'}</span>],
        ]}
      />
      {record.disputeReason && (
        <p className="mt-4 rounded-lg bg-raised p-3 text-sm"><span className="font-semibold">Client dispute:</span> {record.disputeReason}</p>
      )}
    </>
  )
}
