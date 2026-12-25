import { useNavigate } from 'react-router-dom'
import { BellOff } from 'lucide-react'
import { NotificationList, useNotifications } from '../../components/layout/NotificationBell'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import EmptyState from '../../components/ui/EmptyState'
import PageHeader from '../../components/ui/PageHeader'
import { useT } from '../../hooks/useT'
import { useStore } from '../../store/useStore'

export default function Notifications() {
  const { items, unread, open } = useNotifications()
  const markAllRead = useStore((s) => s.markAllRead)
  const navigate = useNavigate()
  const t = useT()
  return (
    <>
      <PageHeader title={t('notifications')}>
        <Button variant="secondary" disabled={!unread} onClick={markAllRead}>{t('markAllRead')}</Button>
      </PageHeader>
      <Card bodyClassName="py-2">
        {items.length ? (
          <NotificationList items={items} onOpen={open} />
        ) : (
          <EmptyState icon={BellOff} title={t('noNotifications')} message={t('noNotificationsHelp')} action={<Button variant="secondary" onClick={() => navigate('/worker')}>{t('backHome')}</Button>} />
        )}
      </Card>
    </>
  )
}
