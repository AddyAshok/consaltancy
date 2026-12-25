import { useEffect, useRef, useState } from 'react'
import { LoaderCircle } from 'lucide-react'

const VARIANTS = {
  primary: 'bg-primary text-on-primary hover:bg-primary-strong',
  accent: 'bg-hivis text-teal hover:bg-[#ffc344]',
  secondary: 'border bg-surface text-ink hover:bg-raised',
  ghost: 'text-primary hover:bg-primary-soft',
  danger: 'bg-[#b3282d] text-white hover:bg-[#96191f]',
  dangerGhost: 'text-danger hover:bg-danger/10',
}
const SIZES = { sm: 'h-9 px-3 text-sm', md: 'h-11 px-4 text-sm', lg: 'h-14 px-6 text-lg' }

/**
 * loading: show the spinner while the parent is busy.
 * simulate: show the spinner for a moment before running onClick, as a real request would.
 */
export default function Button({
  variant = 'primary', size = 'md', icon: Icon, className = '', loading = false, simulate = false, disabled, onClick, children, ...props
}) {
  const [working, setWorking] = useState(false)
  const timer = useRef()
  useEffect(() => () => clearTimeout(timer.current), [])
  const busy = loading || working

  const handleClick = (e) => {
    if (!simulate) return onClick?.(e)
    setWorking(true)
    timer.current = setTimeout(() => {
      setWorking(false)
      onClick?.()
    }, 800)
  }
  const LeadIcon = busy ? LoaderCircle : Icon
  return (
    <button
      type="button"
      className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl font-semibold whitespace-nowrap transition duration-150 enabled:hover:-translate-y-px enabled:active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-55 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      onClick={onClick && handleClick}
      {...props}
    >
      {LeadIcon && <LeadIcon size={size === 'lg' ? 22 : 16} className={busy ? 'animate-spin' : ''} aria-hidden />}
      {children}
    </button>
  )
}

export function IconButton({ icon: Icon, label, className = '', ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-muted transition hover:bg-raised hover:text-ink active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
      {...props}
    >
      <Icon size={18} aria-hidden />
    </button>
  )
}
