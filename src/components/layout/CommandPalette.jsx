import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Building2, ClipboardList, CornerDownLeft, FileText, Search, UserRound } from 'lucide-react'
import { useT } from '../../hooks/useT'
import { ROLES } from '../../routes/roles'
import { useStore } from '../../store/useStore'
import { formatINR, plural } from '../../utils/format'
import { byId } from '../../utils/selectors'
import { Modal } from '../ui/Modal'

/** Everything the current role may jump to. */
function useEntries() {
  const { session, workers, companies, requirements, invoices } = useStore()
  const t = useT()
  const pages = ROLES[session.role].nav.map((n) => ({ group: 'Pages', label: n.key ? t(n.key) : n.label, to: n.to, icon: n.icon }))
  if (session.role === 'worker') return pages
  const admin = session.role === 'admin'
  const own = (list) => (admin ? list : list.filter((x) => x.companyId === session.userId))
  return [
    ...pages,
    ...(admin ? workers.map((w) => ({ group: 'Workers', label: w.name, note: `${w.skills[0]}, ${w.city}`, to: `/admin/workers?open=${w.id}`, icon: UserRound })) : []),
    ...(admin ? companies.map((c) => ({ group: 'Companies', label: c.name, note: c.city, to: `/admin/companies/${c.id}`, icon: Building2 })) : []),
    ...own(requirements).map((r) => ({
      group: 'Requirements', label: r.title, note: `${byId(companies, r.companyId).name}, ${r.status}`, icon: ClipboardList,
      to: admin ? `/admin/requirements?open=${r.id}` : `/company/requirements?open=${r.id}`,
    })),
    ...own(invoices).map((i) => ({ group: 'Invoices', label: i.number, note: `${byId(companies, i.companyId).name}, ${formatINR(i.total)}`, to: `/${session.role}/invoices?open=${i.id}`, icon: FileText })),
  ]
}

export default function CommandPalette({ onClose }) {
  const entries = useEntries()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const navigate = useNavigate()
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const results = entries
    .filter((e) => (words.length ? words.every((w) => `${e.label} ${e.note ?? ''}`.toLowerCase().includes(w)) : e.group === 'Pages'))
    .slice(0, 12)

  const go = (entry) => {
    onClose()
    navigate(entry.to)
  }
  const onKeyDown = (e) => {
    if (e.key === 'Enter' && results[active]) {
      e.preventDefault()
      go(results[active])
    }
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key]
    if (!step || !results.length) return
    e.preventDefault()
    const next = (active + step + results.length) % results.length
    setActive(next)
    document.getElementById(`palette-${next}`)?.scrollIntoView({ block: 'nearest' })
  }

  return (
    <Modal title="Search" onClose={onClose}>
      <label className="relative block">
        <Search size={18} className="absolute top-3.5 left-3.5 text-muted" aria-hidden />
        <input
          autoFocus role="combobox" aria-expanded="true" aria-controls="palette-list" aria-activedescendant={results.length ? `palette-${active}` : undefined}
          aria-label="Search" placeholder="Search by name, city, skill or invoice number" value={query} onKeyDown={onKeyDown}
          onChange={(e) => {
            setQuery(e.target.value)
            setActive(0)
          }}
          className="h-12 w-full rounded-xl border bg-surface pr-3 pl-11 text-base placeholder:text-muted"
        />
      </label>
      <ul id="palette-list" role="listbox" aria-label="Results" className="mt-3 max-h-80 overflow-y-auto">
        {results.map((e, i) => (
          <li key={e.to + e.label}>
            {(i === 0 || results[i - 1].group !== e.group) && <p className="px-3 pt-3 pb-1 text-xs font-semibold text-muted">{e.group}</p>}
            <button
              id={`palette-${i}`} type="button" role="option" aria-selected={i === active} tabIndex={-1} onMouseMove={() => setActive(i)} onClick={() => go(e)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm ${i === active ? 'bg-primary-soft' : ''}`}
            >
              <e.icon size={17} className="shrink-0 text-primary" aria-hidden />
              <span className="min-w-0 flex-1"><span className="block truncate font-medium">{e.label}</span>{e.note && <span className="block truncate text-xs text-muted">{e.note}</span>}</span>
              {i === active && <CornerDownLeft size={15} className="text-muted" aria-hidden />}
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-muted" role="status">
        {results.length ? plural(results.length, 'result') : `Nothing matches “${query}”. Try a shorter word.`}
      </p>
    </Modal>
  )
}
