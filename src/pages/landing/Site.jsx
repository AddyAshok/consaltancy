import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'
import { Menu, Send, X } from 'lucide-react'
import Button from '../../components/ui/Button'
import { Input } from '../../components/ui/Field'
import Logo from '../../components/ui/Logo'
import { ISSUER } from '../../data/constants'
import { useForm } from '../../hooks/useForm'
import { ROLES } from '../../routes/roles'
import { useStore } from '../../store/useStore'
import { email, required } from '../../utils/validation'

const NAV = [['Services', '/#services'], ['How it works', '/#how'], ['Pay and cost', '/#cost'], ['Insights', '/#insights'], ['Stay safe', '/#safety'], ['Contact', '/#contact']]
const FOOTER = [
  ['For companies', [['Hire workers', '/login?role=company'], ['Services', '/#services'], ['Cost calculator', '/#cost'], ['Client stories', '/#stories']]],
  ['For workers', [['Find work', '/login?role=worker'], ['Roles and pay', '/#roles'], ['Check a job offer', '/#safety'], ['Understand your payslip', '/insights/read-your-payslip']]],
  ['WorkForce Connect', [['How it works', '/#how'], ['Insights', '/#insights'], ['Questions', '/#faq'], ['Contact', '/#contact'], ['Admin login', '/login?role=admin']]],
]

/** Scrolls to the #section in the address, including when arriving from another page. */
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

function Header() {
  const session = useStore((s) => s.session)
  const [open, setOpen] = useState(false)
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28 })
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])
  return (
    <header className="sticky top-0 z-20 border-b bg-page/90 backdrop-blur-md">
      <motion.div className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-hivis" style={{ scaleX: progress }} aria-hidden />
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-5">
        <Link to="/" aria-label="WorkForce Connect home"><Logo className="text-base sm:text-lg" /></Link>
        <nav aria-label="Main" className="hidden items-center gap-7 text-sm font-semibold lg:flex">
          {NAV.map(([label, to]) => <Link key={to} to={to} className="link-line">{label}</Link>)}
        </nav>
        <div className="flex items-center gap-2">
          <Link to={session ? ROLES[session.role].home : '/login'} className="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-on-primary transition hover:bg-primary-strong">{session ? 'Open dashboard' : 'Log in'}</Link>
          <button type="button" aria-expanded={open} aria-controls="site-menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)} className="flex size-11 items-center justify-center rounded-xl hover:bg-raised lg:hidden">{open ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}</button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav id="site-menu" aria-label="Mobile" className="overflow-hidden border-t bg-page lg:hidden" initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ duration: 0.22 }}>
            <ul className="divide-y px-5 py-2">{NAV.map(([label, to]) => <li key={to}><Link to={to} onClick={() => setOpen(false)} className="block py-3.5 text-lg font-semibold">{label}</Link></li>)}</ul>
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
    <section aria-labelledby="newsletter-title" className="mx-auto grid max-w-7xl gap-6 border-b border-white/15 px-5 py-12 lg:grid-cols-2 lg:items-center">
      <div>
        <h2 id="newsletter-title" className="text-2xl font-bold">One useful email a month</h2>
        <p className="mt-2 text-white/75">Hiring tips for site managers and plain-language pay advice for workers.</p>
      </div>
      <div aria-live="polite">
        {joined ? (
          <p className="rise rounded-xl bg-white/10 p-4">Thanks. <strong>{joined}</strong> would be on the list. This is a demo, so no emails are sent and the address is not saved.</p>
        ) : (
          <form noValidate onSubmit={submit((v) => setJoined(v.newsletter.trim()))} className="site-dark flex flex-col gap-3 sm:flex-row sm:items-start">
            <Input type="email" label="Email address" autoComplete="email" placeholder="you@example.com" className="flex-1" {...bind('newsletter')} />
            <Button type="submit" variant="accent" icon={Send} loading={submitting} className="sm:mt-6.5">Subscribe</Button>
          </form>
        )}
      </div>
    </section>
  )
}

export default function Site({ children }) {
  useHashScroll()
  return (
    <div className="bg-page">
      <a href="#main" className="sr-only z-30 rounded-lg bg-hivis px-4 py-2 font-semibold text-teal focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">{children}</main>
      <footer className="bg-[#0a2e2e] text-white">
        <Newsletter />
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm text-white/75">{ISSUER.address}</p>
            <p className="mt-2 text-sm text-white/75">{ISSUER.email}</p>
          </div>
          {FOOTER.map(([title, links]) => (
            <nav key={title} aria-label={title}>
              <h2 className="text-sm font-semibold">{title}</h2>
              <ul className="mt-3 space-y-2.5 text-sm text-white/75">{links.map(([label, to]) => <li key={label}><Link to={to} className="link-line hover:text-white">{label}</Link></li>)}</ul>
            </nav>
          ))}
        </div>
        <p className="border-t border-white/15 px-5 py-5 text-center text-sm text-white/70">Demo website. The companies, people, quotes and figures are fictional.</p>
      </footer>
    </div>
  )
}
