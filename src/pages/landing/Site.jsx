import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, Clock, Mail, Menu, Phone, Send, X } from 'lucide-react'
import Button from '../../components/ui/Button'
import { Input } from '../../components/ui/Field'
import Logo from '../../components/ui/Logo'
import { ISSUER } from '../../data/constants'
import { INSIGHTS } from '../../data/insights'
import { SERVICES } from '../../data/services'
import { useForm } from '../../hooks/useForm'
import { ROLES } from '../../routes/roles'
import { useStore } from '../../store/useStore'
import { email, required } from '../../utils/validation'
import { WIDTH } from './parts'

const NAV = [
  ['Services', [['All services', '/services'], ...SERVICES.map((s) => [s.name, `/services#${s.id}`]), ['Roles and pay', '/services#roles'], ['Cost calculator', '/services#cost']]],
  ['How it works', '/how-it-works'],
  ['Job opportunities', [['Open jobs', '/jobs'], ['Check a job offer', '/stay-safe'], ['Worker login', '/login?role=worker']]],
  ['Insights', [['All insights', '/insights'], ...INSIGHTS.map((a) => [a.title, `/insights/${a.slug}`])]],
  ['About us', [['Who we are', '/about'], ['What people say', '/about#stories'], ['Contact us', '/contact']]],
]
const FOOTER = [
  ['Services', [...SERVICES.map((s) => [s.name, `/services#${s.id}`]), ['Cost calculator', '/services#cost']]],
  ['Insights', INSIGHTS.map((a) => [a.title, `/insights/${a.slug}`])],
  ['Job opportunities', [['Open jobs', '/jobs'], ['Check a job offer', '/stay-safe'], ['Worker login', '/login?role=worker']]],
  ['About us', [['Who we are', '/about'], ['How it works', '/how-it-works'], ['What people say', '/about#stories'], ['Contact us', '/contact']]],
]

/** Scrolls to the #section in the address, or to the top of a new page. */
function useHashScroll() {
  const { hash, key, pathname } = useLocation()
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      return
    }
    const frame = requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView())
    return () => cancelAnimationFrame(frame)
  }, [hash, key, pathname])
}

/** Opens on hover for a mouse, and on click for touch and keyboard. */
function Dropdown({ label, links, alignEnd }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const { key } = useLocation()
  useEffect(() => setOpen(false), [key])
  const mouse = (next) => (e) => e.pointerType === 'mouse' && setOpen(next)
  return (
    <div
      ref={ref} className="relative" onPointerEnter={mouse(true)} onPointerLeave={mouse(false)}
      onBlur={(e) => !ref.current.contains(e.relatedTarget) && setOpen(false)}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return
        setOpen(false)
        ref.current.querySelector('button').focus()
      }}
    >
      <button type="button" aria-expanded={open} onPointerDown={(e) => e.pointerType !== 'mouse' && setOpen(!open)} onClick={(e) => e.detail === 0 && setOpen(!open)} className="flex h-20 items-center gap-1.5 hover:text-primary">
        <span className="link-line">{label}</span><ChevronDown size={16} className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.16 }} className={`absolute top-full ${alignEnd ? 'right-0' : '-left-5'} w-72 border-t-4 border-hivis bg-surface py-2 shadow-xl`}>
            {links.map(([text, to]) => <li key={to}><Link to={to} className="block px-5 py-2.5 text-[0.9375rem] font-medium hover:bg-primary-soft">{text}</Link></li>)}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}

function Header() {
  const session = useStore((s) => s.session)
  const [open, setOpen] = useState(false)
  const { key } = useLocation()
  useEffect(() => setOpen(false), [key])
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])
  return (
    <header className="sticky top-0 z-20 bg-surface shadow-[0_1px_6px_rgb(10_46_46/0.14)]">
      <div className={`flex h-20 items-center justify-between gap-4 ${WIDTH}`}>
        <Link to="/" aria-label="WorkForce Connect home"><Logo className="text-base sm:text-xl" /></Link>
        <nav aria-label="Main" className="hidden items-center gap-8 font-semibold lg:flex">
          {NAV.map(([label, target]) => (typeof target === 'string' ? <Link key={label} to={target} className="flex h-20 items-center hover:text-primary"><span className="link-line">{label}</span></Link> : <Dropdown key={label} label={label} links={target} alignEnd={label === 'About us'} />))}
          <Link to={session ? ROLES[session.role].home : '/login'} className="rounded-full border-2 border-primary px-5 py-2 text-primary transition hover:bg-primary hover:text-on-primary">{session ? 'Dashboard' : 'Log in'}</Link>
        </nav>
        <button type="button" aria-expanded={open} aria-controls="site-menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)} className="flex size-12 items-center justify-center rounded-xl hover:bg-raised lg:hidden">{open ? <X size={26} aria-hidden /> : <Menu size={26} aria-hidden />}</button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav id="site-menu" aria-label="Mobile" className="max-h-[calc(100dvh-5rem)] overflow-y-auto border-t bg-surface lg:hidden" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.18 }}>
            <div className="divide-y px-5 pb-5 text-lg font-semibold">
              {NAV.map(([label, target]) => (typeof target === 'string' ? <Link key={label} to={target} className="block py-4">{label}</Link> : (
                <details key={label} name="menu" className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between py-4 [&::-webkit-details-marker]:hidden">{label}<ChevronDown size={20} className="transition-transform group-open:rotate-180" aria-hidden /></summary>
                  <ul className="pb-3">{target.map(([text, to]) => <li key={to}><Link to={to} className="block py-2.5 pl-4 text-base font-medium">{text}</Link></li>)}</ul>
                </details>
              )))}
              <Link to={session ? ROLES[session.role].home : '/login'} className="block py-4 text-primary">{session ? 'Open dashboard' : 'Log in'}</Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}

function Newsletter() {
  const [joined, setJoined] = useState('')
  const { bind, submit, submitting } = useForm({ newsletter: '' }, { newsletter: [required('Email'), email] })
  return (
    <section aria-labelledby="newsletter-title" className="grid gap-6 lg:grid-cols-2 lg:items-center">
      <div>
        <h2 id="newsletter-title" className="text-xl font-bold">One useful email a month</h2>
        <p className="mt-2 text-white/80">Hiring tips for site managers and plain-language pay advice for workers.</p>
      </div>
      <div aria-live="polite">
        {joined ? (
          <p className="rise rounded-xl bg-white/10 p-4">Thanks. <strong>{joined}</strong> would be on the list. This is a demo, so no emails are sent and the address is not saved.</p>
        ) : (
          <form noValidate onSubmit={submit((v) => setJoined(v.newsletter.trim()))} className="site-dark flex flex-col gap-3 sm:flex-row sm:items-start">
            <Input type="email" label="Email address" autoComplete="email" placeholder="you@example.com" className="flex-1" {...bind('newsletter')} />
            <Button type="submit" variant="accent" icon={Send} loading={submitting} className="rounded-full! sm:mt-6.5">Subscribe</Button>
          </form>
        )}
      </div>
    </section>
  )
}

export default function Site({ title, children }) {
  useHashScroll()
  const { pathname } = useLocation()
  useEffect(() => {
    document.title = title ? `${title} | WorkForce Connect` : 'WorkForce Connect | Verified crews for every shift'
    return () => {
      document.title = 'WorkForce Connect'
    }
  }, [title])
  return (
    <div className="bg-surface">
      <a href="#main" className="sr-only z-30 rounded-lg bg-hivis px-4 py-2 font-semibold text-[#0a2e2e] focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>
      <Header />
      {pathname !== '/contact' && <Link to="/contact" className="fixed top-28 right-0 z-10 hidden rounded-l-lg lg:block bg-hivis px-2 py-4 text-sm font-bold tracking-wider text-[#0a2e2e] uppercase shadow-md transition-[padding] [writing-mode:vertical-rl] hover:pr-4">Enquiry</Link>}
      <main id="main" tabIndex={-1} className="outline-none">{children}</main>
      <footer>
        <div className={`${WIDTH} grid grid-cols-2 gap-x-6 gap-y-10 py-14 lg:grid-cols-4`}>
          {FOOTER.map(([heading, links]) => (
            <nav key={heading} aria-label={`${heading} links`}>
              <h2 className="font-bold text-primary">{heading}</h2>
              <ul className="mt-5 space-y-3 text-sm text-muted">{links.map(([label, to]) => <li key={label}><Link to={to} className="link-line hover:text-ink">{label}</Link></li>)}</ul>
            </nav>
          ))}
        </div>
        <div className="bg-[#0a2526] text-white">
          <div className={`${WIDTH} py-14`}>
            <div className="flex flex-col gap-6 border-b border-white/20 pb-10 lg:flex-row lg:items-center lg:justify-between">
              <Logo className="text-xl" />
              <p className="max-w-2xl text-sm text-white/80">WorkForce Connect brings companies and contract workers together, and keeps attendance, invoices and pay in one place. {ISSUER.address}.</p>
            </div>
            <ul className="flex flex-wrap justify-between gap-x-10 gap-y-4 border-b border-white/20 py-8">
              <li className="flex items-center gap-3"><Mail size={18} className="text-hivis" aria-hidden />{ISSUER.email}</li>
              <li className="flex items-center gap-3"><Clock size={18} className="text-hivis" aria-hidden />Monday to Saturday, 9 am to 7 pm</li>
              <li className="flex items-center gap-3"><Phone size={18} className="text-hivis" aria-hidden /><span>Cybercrime helpline: <a href="tel:1930" className="font-bold underline">1930</a></span></li>
            </ul>
            <div className="py-10"><Newsletter /></div>
            <div className="flex flex-wrap justify-between gap-x-8 gap-y-3 border-t border-white/20 pt-8 text-sm text-white/80">
              <p>Demo website. The companies, people, quotes and figures are fictional.</p>
              <Link to="/login?role=admin" className="link-line hover:text-white">Admin login</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
