import { Suspense, useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { Menu, Moon, Sun, X } from 'lucide-react'
import { ROLES } from '../../routes/roles'
import { useStore } from '../../store/useStore'
import { IconButton } from '../Button'
import Logo from '../Logo'
import PageSkeleton from '../Skeleton'
import AccountMenu from './AccountMenu'

function SideNav({ items, onNavigate }) {
  return (
    <nav aria-label="Main" className="flex-1 space-y-1 overflow-y-auto p-3">
      {items.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${
              isActive ? 'bg-hivis text-[#14211f]' : 'text-white/80 hover:bg-white/10 hover:text-white'
            }`
          }
        >
          <Icon size={18} aria-hidden />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}

export default function AppLayout({ role }) {
  const { theme, toggleTheme } = useStore()
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()
  const { nav } = ROLES[role]
  const isWorker = role === 'worker'

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [menuOpen])

  return (
    <div className="min-h-dvh lg:pl-60">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 flex-col bg-side lg:flex">
        <Logo className="h-16 px-4 text-base text-white" />
        <SideNav items={nav} />
      </aside>

      {menuOpen && (
        <div className="fade-in fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setMenuOpen(false)}>
          <aside className="flex h-full w-64 flex-col bg-side" onClick={(e) => e.stopPropagation()}>
            <div className="flex h-16 items-center justify-between pr-2 pl-4 text-white">
              <Logo className="text-base" />
              <IconButton icon={X} label="Close menu" className="text-white!" onClick={() => setMenuOpen(false)} />
            </div>
            <SideNav items={nav} onNavigate={() => setMenuOpen(false)} />
          </aside>
        </div>
      )}

      <header className="sticky top-0 z-10 flex h-16 items-center gap-1 border-b bg-surface px-3 sm:px-6">
        {isWorker ? (
          <Logo className="text-base lg:hidden" />
        ) : (
          <>
            <IconButton icon={Menu} label="Open menu" className="lg:hidden" onClick={() => setMenuOpen(true)} />
            <Logo className="hidden text-base sm:flex lg:hidden" />
          </>
        )}
        <span className="flex-1" />
        <IconButton icon={theme === 'dark' ? Sun : Moon} label={theme === 'dark' ? 'Use light mode' : 'Use dark mode'} onClick={toggleTheme} />
        <AccountMenu />
      </header>

      <main className={`mx-auto p-4 sm:p-6 ${isWorker ? 'max-w-2xl pb-24 lg:pb-6' : 'max-w-7xl'}`}>
        <Suspense fallback={<PageSkeleton />}>
          <Outlet />
        </Suspense>
      </main>

      {isWorker && (
        <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-6 border-t bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
          {nav.map(({ to, short, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex h-16 flex-col items-center justify-center gap-1 border-t-2 text-xs font-medium ${isActive ? 'border-primary text-primary' : 'border-transparent text-muted'}`
              }
            >
              <Icon size={20} aria-hidden />
              {short}
            </NavLink>
          ))}
        </nav>
      )}
    </div>
  )
}
