import { useConfirm } from '../store/useConfirm'
import Button from './Button'
import { Modal } from './Modal'

export default function ConfirmDialog() {
  const request = useConfirm((s) => s.request)
  if (!request) return null
  const { title, message, confirmLabel = 'Confirm', danger = true, close } = request
  return (
    <Modal
      title={title}
      size="sm"
      onClose={() => close(false)}
      footer={
        <>
          <Button variant="secondary" onClick={() => close(false)}>Cancel</Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={() => close(true)}>{confirmLabel}</Button>
        </>
      }
    >
      <p className="text-muted">{message}</p>
    </Modal>
  )
}
