import { useEffect, useId, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, Moon, PanelLeftClose, PanelLeftOpen, Search, Sun, X } from 'lucide-react'
import { useT } from '../../hooks/useT'
import { ROLES } from '../../routes/roles'
import { useStore } from '../../store/useStore'
import PageTransition from '../animations/PageTransition'
import { IconButton } from '../ui/Button'
import Logo from '../ui/Logo'
import { Presence } from '../ui/Modal'
import AccountMenu from './AccountMenu'
import CommandPalette from './CommandPalette'
import NotificationBell from './NotificationBell'

const PILL = { type: 'spring', stiffness: 420, damping: 36 }

function SideNav({ items, collapsed, onNavigate }) {
  const t = useT()
  const pill = useId()
  return (
    <nav aria-label="Main" className="flex-1 space-y-1 overflow-y-auto p-3">
      {items.map(({ to, label, key, icon: Icon, end }) => {
        const text = key ? t(key) : label
        return (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            title={collapsed ? text : undefined}
            className={({ isActive }) =>
              `group relative flex h-11 items-center gap-3 rounded-xl text-sm font-medium transition-colors ${collapsed ? 'justify-center' : 'px-3'} ${
                isActive ? 'font-semibold text-teal' : 'text-white/80 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && <motion.span layoutId={pill} transition={PILL} className="absolute inset-0 rounded-xl bg-hivis" aria-hidden />}
                <Icon size={18} className="relative shrink-0 transition-transform group-hover:scale-110" aria-hidden />
                <span className={collapsed ? 'sr-only' : 'relative'}>{text}</span>
              </>
            )}
          </NavLink>
        )
      })}
    </nav>
  )
}

export default function AppLayout({ role }) {
  const { theme, toggleTheme, sidebarCollapsed: collapsed, toggleSidebar, language } = useStore()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searching, setSearching] = useState(false)
  const { pathname } = useLocation()
  const t = useT()
  const { nav } = ROLES[role]
  const isWorker = role === 'worker'

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  useEffect(() => {
    document.documentElement.lang = isWorker && language === 'hi' ? 'hi' : 'en-IN'
    return () => {
      document.documentElement.lang = 'en-IN'
    }
  }, [isWorker, language])

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearching((open) => !open)
      }
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className={`min-h-dvh transition-[padding] duration-200 ${collapsed ? 'lg:pl-18' : 'lg:pl-60'}`}>
      <aside className={`fixed inset-y-0 left-0 z-20 hidden flex-col bg-side transition-[width] duration-200 lg:flex ${collapsed ? 'w-18' : 'w-60'}`}>
        <Logo compact={collapsed} className={`h-16 text-base text-white ${collapsed ? 'justify-center' : 'px-4'}`} />
        <SideNav items={nav} collapsed={collapsed} />
        <button
          type="button" onClick={toggleSidebar} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={`m-3 flex h-11 items-center gap-3 rounded-xl text-sm font-medium text-white/70 hover:bg-white/10 hover:text-white ${collapsed ? 'justify-center' : 'px-3'}`}
        >
          {collapsed ? <PanelLeftOpen size={18} aria-hidden /> : <><PanelLeftClose size={18} aria-hidden />Collapse</>}
        </button>
      </aside>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="fixed inset-0 z-30 bg-black/45 backdrop-blur-sm lg:hidden" onClick={() => setMenuOpen(false)}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}
          >
            <motion.aside
              className="flex h-full w-64 flex-col bg-side" onClick={(e) => e.stopPropagation()}
              initial={{ x: -256 }} animate={{ x: 0 }} exit={{ x: -256 }} transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              <div className="flex h-16 items-center justify-between pr-2 pl-4 text-white">
                <Logo className="text-base" />
                <IconButton icon={X} label="Close menu" className="text-white!" onClick={() => setMenuOpen(false)} />
              </div>
              <SideNav items={nav} onNavigate={() => setMenuOpen(false)} />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="sticky top-0 z-10 flex h-16 items-center gap-1 border-b bg-surface/85 px-3 backdrop-blur-md sm:px-6">
        {isWorker ? (
          <>
            <Logo compact className="sm:hidden" />
            <Logo className="hidden text-base sm:flex lg:hidden" />
          </>
        ) : (
          <IconButton icon={Menu} label="Open menu" className="lg:hidden" onClick={() => setMenuOpen(true)} />
        )}
        <button
          type="button" onClick={() => setSearching(true)}
          className="hidden h-10 w-72 items-center gap-2 rounded-xl border bg-raised px-3 text-sm text-muted transition hover:border-primary md:flex"
        >
          <Search size={16} aria-hidden /> Search
          <kbd className="ml-auto rounded border bg-surface px-1.5 font-sans text-xs">Ctrl K</kbd>
        </button>
        <span className="flex-1" />
        <IconButton icon={Search} label="Search" className="md:hidden" onClick={() => setSearching(true)} />
        <NotificationBell />
        <IconButton icon={theme === 'dark' ? Sun : Moon} label={theme === 'dark' ? 'Use light mode' : 'Use dark mode'} onClick={toggleTheme} />
        <AccountMenu />
      </header>

      <main className={`mx-auto p-4 sm:p-6 ${isWorker ? 'max-w-2xl pb-24 lg:pb-6' : 'max-w-7xl'}`}>
        <PageTransition />
      </main>

      {isWorker && (
        <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-6 border-t bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
          {nav.filter((n) => n.short).map(({ to, short, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `relative flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium transition-colors ${isActive ? 'text-ink' : 'text-muted'}`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && <motion.span layoutId="tab-bar" transition={PILL} className="absolute inset-x-2 top-0 h-0.5 rounded-full bg-hivis" aria-hidden />}
                  <Icon size={20} aria-hidden />
                  {t(short)}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      )}
      <Presence>{searching && <CommandPalette key="palette" onClose={() => setSearching(false)} />}</Presence>
    </div>
  )
}
