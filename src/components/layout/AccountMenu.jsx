import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, LogOut } from 'lucide-react'
import { ROLES } from '../../routes/roles'
import { useStore } from '../../store/useStore'
import { byId } from '../../utils/selectors'
import Avatar from '../ui/Avatar'

/** Signed-in identity, demo role switcher and logout. */
export default function AccountMenu() {
  const { session, workers, companies, login, logout } = useStore()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (!open) return
    const onPointer = (e) => !ref.current?.contains(e.target) && setOpen(false)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const people = { company: companies, worker: workers }[session.role]
  const name = people ? byId(people, session.userId).name : 'Platform Admin'

  const switchTo = (role, userId) => {
    login(role, userId ?? ROLES[role].defaultUser)
    setOpen(false)
    navigate(ROLES[role].home)
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex h-11 items-center gap-2 rounded-lg px-2 text-left hover:bg-raised"
      >
        <Avatar name={name} />
        <span className="hidden max-w-48 sm:block">
          <span className="block truncate text-sm leading-tight font-semibold">{name}</span>
          <span className="block text-xs text-muted">{ROLES[session.role].label}</span>
        </span>
        <ChevronDown size={16} className="text-muted" aria-hidden />
        <span className="sr-only">Account and role switcher</span>
      </button>

      {open && (
        <div className="fade-in absolute right-0 z-30 mt-1 w-72 rounded-xl border bg-surface p-4 shadow-xl">
          <p className="mb-2 text-sm font-medium">Switch role (demo)</p>
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-raised p-1">
            {Object.entries(ROLES).map(([role, { label }]) => (
              <button
                key={role}
                type="button"
                aria-pressed={session.role === role}
                onClick={() => switchTo(role)}
                className={`h-9 rounded-md text-sm font-medium ${session.role === role ? 'bg-surface text-primary shadow-sm' : 'text-muted hover:text-ink'}`}
              >
                {label}
              </button>
            ))}
          </div>
          {people && (
            <label className="mt-3 block text-sm">
              <span className="mb-1 block text-muted">Viewing as</span>
              <select
                value={session.userId}
                onChange={(e) => switchTo(session.role, e.target.value)}
                className="h-10 w-full rounded-lg border bg-surface px-3"
              >
                {people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
          )}
          <button
            type="button"
            onClick={() => {
              logout()
              navigate('/login')
            }}
            className="mt-3 flex h-10 w-full items-center gap-2 rounded-lg border-t px-2 text-sm font-medium text-danger hover:bg-danger/10"
          >
            <LogOut size={16} aria-hidden /> Logout
          </button>
        </div>
      )}
    </div>
  )
}
