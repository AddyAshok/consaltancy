import { useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { IconButton } from './Button'
import EmptyState from './EmptyState'
import Tooltip from './Tooltip'

/**
 * columns: { key, header, render?(row), value?(row), sortable?, align? }
 * `value` feeds sorting and search; it defaults to row[key]. `tip` adds an explanation to the header.
 * selection: { ids, onChange } turns on row checkboxes; "select all" covers every row that matches the search.
 */
export default function DataTable({
  columns, rows, rowKey = (r) => r.id, onRowClick, searchPlaceholder, filters, pageSize = 10, initialSort = null, empty = {}, selection,
}) {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState(initialSort)
  const [page, setPage] = useState(1)

  const valueOf = (col, row) => (col.value ? col.value(row) : row[col.key])
  const needle = query.trim().toLowerCase()
  const visible = needle
    ? rows.filter((row) => columns.some((c) => String(valueOf(c, row) ?? '').toLowerCase().includes(needle)))
    : [...rows]

  const sortColumn = sort && columns.find((c) => c.key === sort.key)
  if (sortColumn) {
    visible.sort((a, b) => {
      const [x, y] = [valueOf(sortColumn, a), valueOf(sortColumn, b)]
      const order = typeof x === 'number' && typeof y === 'number' ? x - y : String(x ?? '').localeCompare(String(y ?? ''))
      return sort.desc ? -order : order
    })
  }

  // Clamped, so filtering or removing rows never strands the user on an empty page.
  const pages = Math.max(1, Math.ceil(visible.length / pageSize))
  const current = Math.min(page, pages)
  const start = (current - 1) * pageSize
  const toggleSort = (key) => setSort((s) => (s?.key !== key ? { key } : s.desc ? null : { key, desc: true }))
  const align = (c) => (c.align === 'right' ? 'text-right' : 'text-left')

  return (
    <div className="min-w-0 rounded-2xl border bg-surface shadow-card">
      {(searchPlaceholder || filters) && (
        <div className="flex flex-wrap gap-2 border-b p-3">
          {searchPlaceholder && (
            <label className="relative min-w-48 flex-1">
              <Search size={16} className="absolute top-3.5 left-3 text-muted" aria-hidden />
              <input
                type="search"
                aria-label={searchPlaceholder}
                placeholder={searchPlaceholder}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setPage(1)
                }}
                className="h-11 w-full rounded-xl border bg-surface pr-3 pl-9 text-sm placeholder:text-muted"
              />
            </label>
          )}
          {filters}
        </div>
      )}

      {visible.length === 0 ? (
        <EmptyState title={empty.title ?? 'No results'} message={rows.length && needle ? 'Try a different search.' : empty.message} action={needle ? null : empty.action} />
      ) : (
        <div className="relative overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b bg-raised text-muted">
              <tr>
                {selection && (
                  <th scope="col" className="w-10 py-2.5 pl-4 text-left">
                    <input
                      type="checkbox" aria-label="Select all" className="size-4 accent-primary"
                      checked={visible.every((r) => selection.ids.includes(rowKey(r)))}
                      onChange={(e) => selection.onChange(e.target.checked ? visible.map(rowKey) : [])}
                    />
                  </th>
                )}
                {columns.map((c) => {
                  const active = sort?.key === c.key
                  const Icon = active ? (sort.desc ? ArrowDown : ArrowUp) : ArrowUpDown
                  return (
                    <th
                      key={c.key}
                      scope="col"
                      aria-sort={active ? (sort.desc ? 'descending' : 'ascending') : undefined}
                      className={`px-3 py-2.5 font-medium first:pl-4 last:pr-4 whitespace-nowrap ${align(c)}`}
                    >
                      {c.sortable === false ? (
                        c.header
                      ) : (
                        <button type="button" onClick={() => toggleSort(c.key)} className="inline-flex items-center gap-1 hover:text-ink">
                          {c.header}
                          <Icon size={13} className={active ? 'text-primary' : 'opacity-50'} aria-hidden />
                        </button>
                      )}
                      {c.tip && <Tooltip text={c.tip} />}
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody>
              {visible.slice(start, start + pageSize).map((row, i) => (
                <tr
                  key={rowKey(row)}
                  style={{ '--i': i }}
                  className={`rise border-b last:border-0 ${onRowClick ? 'cursor-pointer hover:bg-raised' : ''}`}
                  {...(onRowClick && {
                    tabIndex: 0,
                    onClick: () => onRowClick(row),
                    // Ignore Enter from buttons inside the row.
                    onKeyDown: (e) => e.key === 'Enter' && e.target === e.currentTarget && onRowClick(row),
                  })}
                >
                  {selection && (
                    <td className="py-3 pl-4" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox" aria-label={`Select ${row.name ?? rowKey(row)}`} className="size-4 accent-primary"
                        checked={selection.ids.includes(rowKey(row))}
                        onChange={(e) => selection.onChange(e.target.checked ? [...selection.ids, rowKey(row)] : selection.ids.filter((id) => id !== rowKey(row)))}
                      />
                    </td>
                  )}
                  {columns.map((c) => (
                    <td key={c.key} className={`px-3 py-3 first:pl-4 last:pr-4 ${align(c)} ${c.align === 'right' ? 'whitespace-nowrap tabular-nums' : ''}`}>
                      {c.render ? c.render(row) : row[c.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {visible.length > pageSize && (
        <div className="flex items-center justify-between gap-2 border-t px-4 py-2 text-sm text-muted">
          <span>{start + 1}–{Math.min(start + pageSize, visible.length)} of {visible.length}</span>
          <span className="flex items-center gap-1">
            <IconButton icon={ChevronLeft} label="Previous page" disabled={current === 1} onClick={() => setPage(current - 1)} />
            Page {current} of {pages}
            <IconButton icon={ChevronRight} label="Next page" disabled={current === pages} onClick={() => setPage(current + 1)} />
          </span>
        </div>
      )}
    </div>
  )
}

/** Keeps clicks on row buttons from also opening the row. */
export const RowActions = ({ children }) => (
  <div className="flex justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>{children}</div>
)
