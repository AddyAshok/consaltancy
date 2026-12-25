import { useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Info } from 'lucide-react'

export const TERMS = {
  geofence: 'A virtual boundary around the work site. Check-ins from outside it are flagged for review.',
  esi: 'Employees’ State Insurance: health cover funded by a small share of gross pay, when gross is under ₹21,000.',
  pf: 'Provident Fund: retirement savings. A share of basic pay goes into the worker’s PF account.',
  grossNet: 'Gross pay is everything earned. Net pay is what reaches the bank after PF, ESI and tax.',
  margin: 'The service charge WorkForce Connect adds on top of wages.',
  overtime: 'Hours above 8 in a day, paid at 1.5 times the hourly rate.',
}

/** Info icon that explains a term on hover, focus or tap. Rendered in a portal so tables cannot clip it. */
export default function Tooltip({ text, label = 'What does this mean?' }) {
  const [place, setPlace] = useState(null)
  const ref = useRef(null)
  const id = useId()
  const show = () => {
    const box = ref.current.getBoundingClientRect()
    const left = Math.min(Math.max(box.left + box.width / 2, 132), window.innerWidth - 132)
    const below = box.top < 110
    setPlace({ left, top: below ? box.bottom + 8 : box.top - 8, below })
  }
  const hide = () => setPlace(null)
  return (
    <>
      <button
        ref={ref} type="button" aria-label={label} aria-describedby={place ? id : undefined}
        onMouseEnter={show} onMouseLeave={hide} onFocus={show} onBlur={hide} onClick={show}
        className="inline-flex p-0.5 align-middle text-muted hover:text-ink"
      >
        <Info size={14} aria-hidden />
      </button>
      {place &&
        createPortal(
          <span
            role="tooltip" id={id} style={{ left: place.left, top: place.top }}
            className={`fade-in pointer-events-none fixed z-50 w-60 -translate-x-1/2 rounded-lg bg-[#0a2e2e] px-3 py-2 text-left text-xs leading-relaxed font-normal text-white shadow-lg ${place.below ? '' : '-translate-y-full'}`}
          >
            {text}
          </span>,
          document.body,
        )}
    </>
  )
}
