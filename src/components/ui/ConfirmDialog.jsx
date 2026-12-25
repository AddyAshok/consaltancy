import { useConfirm } from '../../store/useConfirm'
import Button from './Button'
import { Modal, Presence } from './Modal'

export default function ConfirmDialog() {
  const request = useConfirm((s) => s.request)
  return <Presence>{request && <Dialog key="confirm" request={request} />}</Presence>
}

function Dialog({ request }) {
  const { title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', danger = true, close } = request
  return (
    <Modal
      title={title}
      size="sm"
      onClose={() => close(false)}
      footer={
        <>
          <Button variant="secondary" onClick={() => close(false)}>{cancelLabel}</Button>
          <Button simulate variant={danger ? 'danger' : 'primary'} onClick={() => close(true)}>{confirmLabel}</Button>
        </>
      }
    >
      <p className="text-muted">{message}</p>
    </Modal>
  )
}
