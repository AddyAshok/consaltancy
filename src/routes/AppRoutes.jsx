import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from '../components/layout/AppLayout'
import { useStore } from '../store/useStore'
import { ROLES } from './roles'

const Landing = lazy(() => import('../pages/landing/Landing'))
const PUBLIC = [
  ['/services', lazy(() => import('../pages/landing/ServicesPage'))],
  ['/how-it-works', lazy(() => import('../pages/landing/HowItWorks'))],
  ['/jobs', lazy(() => import('../pages/landing/Jobs'))],
  ['/insights', lazy(() => import('../pages/landing/InsightsPage'))],
  ['/insights/:slug', lazy(() => import('../pages/landing/Insight'))],
  ['/about', lazy(() => import('../pages/landing/About'))],
  ['/stay-safe', lazy(() => import('../pages/landing/StaySafe'))],
  ['/contact', lazy(() => import('../pages/landing/Contact'))],
]
const Login = lazy(() => import('../pages/auth/Login'))

const PAGES = {
  admin: [
    ['', lazy(() => import('../pages/admin/Dashboard'))],
    ['workers', lazy(() => import('../pages/admin/Workers'))],
    ['companies', lazy(() => import('../pages/admin/Companies'))],
    ['companies/:id', lazy(() => import('../pages/admin/CompanyDetail'))],
    ['requirements', lazy(() => import('../pages/admin/Requirements'))],
    ['attendance', lazy(() => import('../pages/admin/Attendance'))],
    ['invoices', lazy(() => import('../pages/admin/Invoices'))],
    ['payouts', lazy(() => import('../pages/admin/Payouts'))],
    ['complaints', lazy(() => import('../pages/admin/Complaints'))],
    ['enquiries', lazy(() => import('../pages/admin/Enquiries'))],
    ['reports', lazy(() => import('../pages/admin/Reports'))],
    ['settings', lazy(() => import('../pages/admin/Settings'))],
  ],
  company: [
    ['', lazy(() => import('../pages/company/Dashboard'))],
    ['post', lazy(() => import('../pages/company/PostRequirement'))],
    ['requirements', lazy(() => import('../pages/company/MyRequirements'))],
    ['attendance', lazy(() => import('../pages/company/Attendance'))],
    ['invoices', lazy(() => import('../pages/company/Invoices'))],
    ['feedback', lazy(() => import('../pages/company/Feedback'))],
  ],
  worker: [
    ['', lazy(() => import('../pages/worker/Home'))],
    ['check-in', lazy(() => import('../pages/worker/CheckIn'))],
    ['offers', lazy(() => import('../pages/worker/JobOffers'))],
    ['attendance', lazy(() => import('../pages/worker/AttendanceHistory'))],
    ['earnings', lazy(() => import('../pages/worker/Earnings'))],
    ['help', lazy(() => import('../pages/worker/Help'))],
    ['notifications', lazy(() => import('../pages/worker/Notifications'))],
    ['profile', lazy(() => import('../pages/worker/Profile'))],
  ],
}

function RequireRole({ role }) {
  const session = useStore((s) => s.session)
  if (!session) return <Navigate to="/login" replace />
  if (session.role !== role) return <Navigate to={ROLES[session.role].home} replace />
  // Remount when the demo identity changes, so page state never leaks between users.
  return <AppLayout key={session.userId ?? role} role={role} />
}

export default function AppRoutes() {
  const session = useStore((s) => s.session)
  const home = session ? ROLES[session.role].home : '/'
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
    <Routes>
      <Route path="/" element={<Landing />} />
      {PUBLIC.map(([path, Page]) => <Route key={path} path={path} element={<Page />} />)}
      <Route path="/login" element={session ? <Navigate to={home} replace /> : <Login />} />
      {Object.entries(PAGES).map(([role, pages]) => (
        <Route key={role} path={`/${role}`} element={<RequireRole role={role} />}>
          {pages.map(([path, Page]) => <Route key={path} index={!path} path={path || undefined} element={<Page />} />)}
        </Route>
      ))}
      <Route path="*" element={<Navigate to={home} replace />} />
    </Routes>
    </Suspense>
  )
}
