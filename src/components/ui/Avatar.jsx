import { initials } from '../../utils/format'

const COLORS = ['bg-teal-800', 'bg-sky-700', 'bg-amber-800', 'bg-rose-700', 'bg-emerald-800', 'bg-slate-600']
const SIZES = { sm: 'size-8 text-xs', md: 'size-10 text-sm', lg: 'size-16 text-xl' }

export default function Avatar({ name, size = 'sm' }) {
  const hash = [...name].reduce((h, c) => h + c.charCodeAt(0), 0)
  return (
    <span aria-hidden className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white ${COLORS[hash % COLORS.length]} ${SIZES[size]}`}>
      {initials(name)}
    </span>
  )
}
