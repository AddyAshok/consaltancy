import { toast } from '../store/useToast'

export function saveBlob(blob, fileName) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// A leading = + - or @ would run as a formula when the file is opened in Excel.
const safeText = (v) => (typeof v === 'string' && /^[=+\-@]/.test(v) ? `'${v}` : v ?? '')
const csvCell = (v) => (/[",\n]/.test(String(v)) ? `"${String(v).replaceAll('"', '""')}"` : v)

export function toCSV(columns, rows) {
  const lines = [columns.map((c) => c.header), ...rows.map((r) => columns.map((c) => safeText(c.value(r))))]
  return lines.map((line) => line.map(csvCell).join(',')).join('\r\n')
}

/** columns: { header, value(row) }[]. Heavy libraries load only when they are needed. */
export async function exportTable({ format, name, title, columns, rows }) {
  if (!rows.length) return toast.error('There is nothing to export yet.')
  try {
    if (format === 'csv') {
      // The byte order mark makes Excel read the file as UTF-8.
      saveBlob(new Blob(['\ufeff', toCSV(columns, rows)], { type: 'text/csv;charset=utf-8' }), `${name}.csv`)
    } else if (format === 'xlsx') {
      const XLSX = await import('xlsx')
      const sheet = XLSX.utils.aoa_to_sheet([columns.map((c) => c.header), ...rows.map((r) => columns.map((c) => safeText(c.value(r))))])
      sheet['!cols'] = columns.map((c) => ({ wch: Math.max(c.header.length, ...rows.slice(0, 50).map((r) => String(c.value(r) ?? '').length)) + 2 }))
      const book = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(book, sheet, title.slice(0, 31))
      const data = XLSX.write(book, { type: 'array', bookType: 'xlsx' })
      saveBlob(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), `${name}.xlsx`)
    } else {
      const { tablePdf } = await import('./pdf')
      saveBlob((await tablePdf({ title, columns, rows })).output('blob'), `${name}.pdf`)
    }
    toast.success(`${name}.${format} downloaded`)
  } catch (error) {
    console.error(error)
    toast.error('The file could not be created. Please try again.')
  }
}
