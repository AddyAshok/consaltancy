import { Camera, CameraOff } from 'lucide-react'
import { useStore } from '../store/useStore'
import { formatDate } from '../utils/dates'
import { byId } from '../utils/selectors'
import Badge from './Badge'
import Details from './Details'

export default function AttendanceDetails({ record }) {
  const { requirements, companies } = useStore()
  const requirement = byId(requirements, record.requirementId)
  const SelfieIcon = record.selfie ? Camera : CameraOff
  return (
    <>
      <Details
        items={[
          ['Date', formatDate(record.date)],
          ['Site', <>{requirement.site}<span className="block text-xs font-normal text-muted">{byId(companies, record.companyId).name}</span></>],
          ['Status', <Badge key="s" status={record.status} />],
          ['Approval', <Badge key="a" status={record.approval} />],
          ['Check-in', record.checkIn ?? '–'],
          ['Check-out', record.checkOut ?? (record.checkIn ? 'On shift' : '–')],
          ['Location', record.geo ? <Badge key="g" status={record.geo}>{record.geo} geo-fence</Badge> : '–'],
          ['Selfie', <span key="c" className="inline-flex items-center gap-1.5"><SelfieIcon size={15} aria-hidden />{record.selfie ? 'Uploaded' : 'Not uploaded'}</span>],
        ]}
      />
      {record.disputeReason && (
        <p className="mt-4 rounded-lg bg-raised p-3 text-sm"><span className="font-semibold">Client dispute:</span> {record.disputeReason}</p>
      )}
    </>
  )
}
