import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { IconButton } from './Button'

/** Wrap a conditional dialog in this so that it can animate out. */
export const Presence = AnimatePresence

// Open dialogs, topmost last, so Escape and Tab only affect the one in front.
const stack = []
const FOCUSABLE = 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled)'

function useDialog(onClose) {
  const ref = useRef(null)
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  })
  useEffect(() => {
    const token = {}
    const previous = document.activeElement
    stack.push(token)
    document.body.style.overflow = 'hidden'
    ref.current?.focus()

    const onKeyDown = (e) => {
      if (stack.at(-1) !== token) return
      if (e.key === 'Escape') closeRef.current()
      if (e.key !== 'Tab') return
      const items = [...ref.current.querySelectorAll(FOCUSABLE)]
      const first = items[0]
      const last = items.at(-1)
      const active = document.activeElement
      if (e.shiftKey && (active === first || active === ref.current)) {
        e.preventDefault()
        last?.focus()
      } else if (!e.shiftKey && active === last) {
        e.preventDefault()
        first?.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      stack.splice(stack.indexOf(token), 1)
      if (!stack.length) document.body.style.overflow = ''
      previous?.focus?.()
    }
  }, [])
  return ref
}

function Dialog({ title, onClose, footer, children, layer, panel, motionProps }) {
  const ref = useDialog(onClose)
  const titleId = useId()
  return createPortal(
    <motion.div
      className={`modal-layer fixed inset-0 z-40 flex bg-black/45 backdrop-blur-sm ${layer}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        ref={ref}
        {...motionProps}
        transition={{ duration: 0.22, ease: 'easeOut' }}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`modal-panel flex flex-col border bg-surface text-ink shadow-xl outline-none ${panel}`}
      >
        <header className="no-print flex shrink-0 items-center justify-between gap-3 border-b py-2.5 pr-2 pl-6">
          <h2 id={titleId} className="text-lg font-semibold">{title}</h2>
          <IconButton icon={X} label="Close" onClick={onClose} />
        </header>
        <div className="modal-body min-h-0 flex-1 overflow-y-auto p-6">{children}</div>
        {footer && <footer className="no-print flex shrink-0 flex-wrap justify-end gap-2 border-t px-6 py-3">{footer}</footer>}
      </motion.div>
    </motion.div>,
    document.body,
  )
}

const WIDTHS = { sm: 'sm:max-w-md', md: 'sm:max-w-xl', lg: 'sm:max-w-3xl' }

export function Modal({ size = 'md', ...props }) {
  return (
    <Dialog
      layer="items-end justify-center sm:items-center sm:p-6"
      motionProps={{ initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 16 } }}
      panel={`max-h-[92dvh] w-full rounded-t-2xl sm:rounded-2xl ${WIDTHS[size]}`}
      {...props}
    />
  )
}

export function Drawer(props) {
  return (
    <Dialog
      layer="justify-end"
      panel="h-dvh w-full max-w-xl"
      motionProps={{ initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '100%' } }}
      {...props}
    />
  )
}
