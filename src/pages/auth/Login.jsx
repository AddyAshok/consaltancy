import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Building2, HardHat, ShieldCheck } from 'lucide-react'
import Button from '../../components/ui/Button'
import { Select } from '../../components/ui/Field'
import Logo from '../../components/ui/Logo'
import { ROLES } from '../../routes/roles'
import { useStore } from '../../store/useStore'

const OPTIONS = [
  ['admin', ShieldCheck, 'Manage workers, matching, billing and payouts'],
  ['company', Building2, 'Post requirements, approve attendance, pay invoices'],
  ['worker', HardHat, 'Check in, accept jobs and view payslips'],
]

export default function Login() {
  const { workers, companies, login } = useStore()
  const [params] = useSearchParams()
  const [role, setRole] = useState(ROLES[params.get('role')] ? params.get('role') : 'admin')
  const [users, setUsers] = useState({ company: ROLES.company.defaultUser, worker: ROLES.worker.defaultUser })
  const navigate = useNavigate()
  const people = { company: companies, worker: workers }[role]

  const submit = (e) => {
    e.preventDefault()
    login(role, users[role] ?? null)
    navigate(ROLES[role].home)
  }

  return (
    <main className="grid min-h-dvh lg:grid-cols-[5fr_6fr]">
      <div className="flex flex-col justify-between gap-6 border-b-8 border-hivis bg-side p-6 text-white lg:border-r-8 lg:border-b-0 lg:p-12">
        <Link to="/" aria-label="WorkForce Connect home" className="self-start"><Logo /></Link>
        <div>
          <p className="max-w-md text-2xl font-bold text-balance lg:text-4xl">From site requirement to weekly payout, in one place.</p>
          <p className="mt-3 max-w-md text-white/75">Match contract workers to client sites, record attendance, then invoice and pay from the same approved days.</p>
        </div>
        <p className="hidden text-sm text-white/60 lg:block">Demo build. All people, companies and payments are fictional.</p>
      </div>

      <form onSubmit={submit} className="m-auto w-full max-w-md p-6">
        <h1 className="text-[1.75rem] font-semibold">Log in to the demo</h1>
        <p className="mt-1 text-muted">Choose who you want to be. No password needed.</p>
        <fieldset className="mt-6 space-y-3">
          <legend className="sr-only">Role</legend>
          {OPTIONS.map(([value, Icon, text]) => (
            <label
              key={value}
              className="flex cursor-pointer items-center gap-4 rounded-2xl border bg-surface p-4 transition-colors hover:border-primary has-checked:border-primary has-checked:bg-primary-soft has-focus-visible:outline-2 has-focus-visible:outline-primary"
            >
              <input type="radio" name="role" value={value} checked={role === value} onChange={() => setRole(value)} className="sr-only" />
              <Icon size={24} className="shrink-0 text-primary" aria-hidden />
              <span>
                <span className="block font-semibold">{ROLES[value].label}</span>
                <span className="block text-sm text-muted">{text}</span>
              </span>
            </label>
          ))}
        </fieldset>
        {people && (
          <Select
            id="login-user"
            className="mt-4"
            label={role === 'company' ? 'Log in as company' : 'Log in as worker'}
            value={users[role]}
            onChange={(e) => setUsers({ ...users, [role]: e.target.value })}
            options={people.map((p) => [p.id, `${p.name} (${p.city})`])}
          />
        )}
        <Button type="submit" className="mt-6 h-12 w-full text-base">Continue as {ROLES[role].label}</Button>
      </form>
    </main>
  )
}
