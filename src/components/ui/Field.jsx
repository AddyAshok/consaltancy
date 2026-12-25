const CONTROL = 'w-full rounded-xl border bg-surface px-3 text-base sm:text-sm text-ink placeholder:text-muted aria-invalid:border-danger'

function Wrapper({ id, label, error, hint, className = '', children }) {
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      {children}
      {error ? (
        <p id={`${id}-note`} className="mt-1 text-sm text-danger">{error}</p>
      ) : (
        hint && <p id={`${id}-note`} className="mt-1 text-xs text-muted">{hint}</p>
      )}
    </div>
  )
}

const aria = ({ id, error, hint }) => ({ 'aria-invalid': error ? true : undefined, 'aria-describedby': error || hint ? `${id}-note` : undefined })

export function Input({ label, error, hint, className, ...props }) {
  return (
    <Wrapper {...{ id: props.id, label, error, hint, className }}>
      <input className={`${CONTROL} h-11`} {...aria({ id: props.id, error, hint })} {...props} />
    </Wrapper>
  )
}

export function Textarea({ label, error, hint, className, ...props }) {
  return (
    <Wrapper {...{ id: props.id, label, error, hint, className }}>
      <textarea rows={3} className={`${CONTROL} py-2`} {...aria({ id: props.id, error, hint })} {...props} />
    </Wrapper>
  )
}

/** options: strings or [value, label] pairs */
export function Select({ label, error, hint, options, placeholder, className, ...props }) {
  return (
    <Wrapper {...{ id: props.id, label, error, hint, className }}>
      <select className={`${CONTROL} h-11`} {...aria({ id: props.id, error, hint })} {...props}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => {
          const [value, text] = Array.isArray(o) ? o : [o, o]
          return <option key={value} value={value}>{text}</option>
        })}
      </select>
    </Wrapper>
  )
}

/** Compact select for filter bars; the first option means "all". */
export function FilterSelect({ label, value, onChange, options }) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-11 max-w-full rounded-xl border bg-surface px-3 text-sm"
    >
      <option value="">{label}: All</option>
      {options.map((o) => {
        const [v, text] = Array.isArray(o) ? o : [o, o]
        return <option key={v} value={v}>{text}</option>
      })}
    </select>
  )
}
