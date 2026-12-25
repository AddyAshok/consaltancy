import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Download, FileSpreadsheet, FileText, Table } from 'lucide-react'
import { exportTable } from '../../utils/exporter'
import Button from './Button'

const FORMATS = [['xlsx', 'Excel (.xlsx)', FileSpreadsheet], ['csv', 'CSV (.csv)', Table], ['pdf', 'PDF (.pdf)', FileText]]

/** columns: { header, value(row) }[] */
export default function ExportMenu({ name, title, columns, rows }) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return
    const close = (e) => (e.type === 'keydown' ? e.key === 'Escape' : !ref.current?.contains(e.target)) && setOpen(false)
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])
  const run = async (format) => {
    setOpen(false)
    setBusy(true)
    await exportTable({ format, name, title, columns, rows })
    setBusy(false)
  }
  return (
    <div ref={ref} className="relative">
      <Button variant="secondary" icon={Download} loading={busy} disabled={!rows.length} aria-expanded={open} onClick={() => setOpen(!open)}>
        Export <ChevronDown size={14} aria-hidden />
      </Button>
      {open && (
        <div className="fade-in absolute left-0 z-20 mt-1 w-44 rounded-xl border bg-surface p-1 shadow-xl sm:right-0 sm:left-auto">
          {FORMATS.map(([format, label, Icon]) => (
            <button key={format} type="button" onClick={() => run(format)} className="flex h-10 w-full items-center gap-2 rounded-lg px-3 text-sm hover:bg-raised">
              <Icon size={16} className="text-primary" aria-hidden />{label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
