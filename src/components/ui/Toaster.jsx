import { AnimatePresence, motion } from 'framer-motion'
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react'
import { useToast } from '../../store/useToast'

const ICONS = { success: [CircleCheck, 'text-emerald-400'], error: [CircleAlert, 'text-red-400'], info: [Info, 'text-sky-400'] }

export default function Toaster() {
  const { toasts, dismiss } = useToast()
  return (
    <div aria-live="polite" className="no-print pointer-events-none fixed inset-x-4 top-4 z-50 flex flex-col items-center gap-2 sm:left-auto sm:items-end">
      <AnimatePresence>
      {toasts.map(({ id, type, message }) => {
        const [Icon, color] = ICONS[type]
        return (
          <motion.div
            key={id} layout initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 60 }} transition={{ duration: 0.25 }}
            className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl bg-[#0a2e2e] p-3.5 text-sm text-white shadow-lg dark:ring-1 dark:ring-white/15">
            <Icon size={18} className={`mt-0.5 shrink-0 ${color}`} aria-hidden />
            <p className="flex-1">{message}</p>
            <button type="button" aria-label="Dismiss" onClick={() => dismiss(id)} className="p-0.5 text-white/70 hover:text-white">
              <X size={16} aria-hidden />
            </button>
          </motion.div>
        )
      })}
      </AnimatePresence>
    </div>
  )
}
