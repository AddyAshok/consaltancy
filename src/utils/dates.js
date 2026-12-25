// All calendar dates are local 'YYYY-MM-DD' strings. Date#toISOString is avoided
// because it converts to UTC and would shift the day for IST users.
const pad = (n) => String(n).padStart(2, '0')

export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const todayISO = () => toISO(new Date())
export const nowTime = () => {
  const d = new Date()
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function parseISO(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(iso, n) {
  const d = parseISO(iso)
  d.setDate(d.getDate() + n)
  return toISO(d)
}

/** Monday of the week containing the date. */
export function weekStartOf(iso) {
  return addDays(iso, -((parseISO(iso).getDay() + 6) % 7))
}

export const weekDays = (weekStart) => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
export const isInWeek = (iso, weekStart) => iso >= weekStart && iso <= addDays(weekStart, 6)
export const isSameMonth = (iso, ref = todayISO()) => iso.slice(0, 7) === ref.slice(0, 7)

const fmt = (options) => {
  const f = new Intl.DateTimeFormat('en-IN', options)
  return (iso) => (iso ? f.format(parseISO(iso)) : '–')
}
export const formatDate = fmt({ day: '2-digit', month: 'short', year: 'numeric' })
export const formatDayMonth = fmt({ day: 'numeric', month: 'short' })
export const formatWeekday = fmt({ weekday: 'short' })
export const formatLongDate = fmt({ weekday: 'long', day: 'numeric', month: 'long' })
export const formatMonth = fmt({ month: 'long', year: 'numeric' })
export const formatWeek = (weekStart) => `${formatDayMonth(weekStart)} – ${formatDate(addDays(weekStart, 6))}`

const dateTime = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
export const formatDateTime = (timestamp) => dateTime.format(new Date(timestamp))

export function timeAgo(timestamp) {
  const mins = Math.floor((Date.now() - timestamp) / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins} min ago`
  if (mins < 1440) return `${Math.floor(mins / 60)} hr ago`
  return formatDateTime(timestamp)
}

/** Whole days from a to b; negative when b is earlier. Rounded so a clock change cannot lose a day. */
export const daysBetween = (a, b) => Math.round((parseISO(b) - parseISO(a)) / 86400000)
