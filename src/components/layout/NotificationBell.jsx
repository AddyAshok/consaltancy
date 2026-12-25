import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell } from 'lucide-react'
import { useT } from '../../hooks/useT'
import { useStore } from '../../store/useStore'
import { timeAgo } from '../../utils/dates'
import { notificationText } from '../../utils/i18n'
import { isMine } from '../../utils/selectors'

export function NotificationList({ items, onOpen }) {
  const t = useT()
  return (
    <ul className="divide-y">
      {items.map((n, i) => (
        <li key={n.id} className="rise" style={{ '--i': i }}>
          <button type="button" onClick={() => onOpen(n)} className="flex w-full gap-3 px-4 py-3 text-left text-sm hover:bg-raised">
            <span className={`mt-1.5 size-2 shrink-0 rounded-full ${n.read ? 'bg-line' : 'bg-hivis'}`} aria-hidden />
            <span className="min-w-0">
              <span className={n.read ? 'text-muted' : 'font-medium'}>{notificationText(t, n)}</span>
              {!n.read && <span className="sr-only"> (unread)</span>}
              <span className="mt-0.5 block text-xs text-muted">{timeAgo(n.at)}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}

export function useNotifications() {
  const { notifications, session, markRead } = useStore()
  const navigate = useNavigate()
  const items = notifications.filter((n) => isMine(session, n))
  const open = (n) => {
    markRead(n.id)
    navigate(n.to)
  }
  return { items, unread: items.filter((n) => !n.read).length, open }
}

export default function NotificationBell() {
  const { items, unread, open } = useNotifications()
  const { session, markAllRead } = useStore()
  const [visible, setVisible] = useState(false)
  const ref = useRef(null)
  const navigate = useNavigate()
  const t = useT()

  useEffect(() => {
    if (!visible) return
    const close = (e) => (e.type === 'keydown' ? e.key === 'Escape' : !ref.current?.contains(e.target)) && setVisible(false)
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', close)
    }
  }, [visible])

  return (
    <div ref={ref} className="sm:relative">
      <button
        type="button" aria-expanded={visible} aria-label={`Notifications, ${unread} unread`} onClick={() => setVisible(!visible)}
        className="relative inline-flex size-10 items-center justify-center rounded-xl text-muted transition hover:bg-raised hover:text-ink"
      >
        <Bell size={18} aria-hidden />
        {unread > 0 && <span className="absolute top-0.5 right-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#b3282d] px-1 text-[0.6875rem] font-bold text-white">{unread}</span>}
      </button>
      {visible && (
        <div className="fade-in absolute inset-x-3 top-16 z-30 overflow-hidden rounded-2xl border bg-surface shadow-xl sm:inset-x-auto sm:top-auto sm:right-0 sm:mt-1 sm:w-96">
          <div className="flex items-center justify-between gap-2 border-b px-4 py-3">
            <h2 className="font-semibold">{t('notifications')}</h2>
            <button type="button" disabled={!unread} onClick={markAllRead} className="text-sm font-semibold text-primary hover:underline disabled:opacity-50">{t('markAllRead')}</button>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {items.length ? (
              <NotificationList items={items.slice(0, 8)} onOpen={(n) => { setVisible(false); open(n) }} />
            ) : (
              <p className="p-6 text-center text-sm text-muted">{t('noNotifications')}</p>
            )}
          </div>
          {session.role === 'worker' && (
            <button type="button" onClick={() => { setVisible(false); navigate('/worker/notifications') }} className="h-11 w-full border-t text-sm font-semibold text-primary hover:bg-raised">{t('viewAll')}</button>
          )}
        </div>
      )}
    </div>
  )
}
