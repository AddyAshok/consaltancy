import { useState } from 'react'
import { validate } from './validation'

/** Errors appear on blur or submit, then update live while the user corrects them. */
export function useForm(initial, schema) {
  const [values, setValues] = useState(initial)
  const [touched, setTouched] = useState({})
  const errors = validate(schema, values)

  const set = (name, value) => setValues((v) => ({ ...v, [name]: value }))
  const bind = (name) => ({
    id: `field-${name}`,
    name,
    value: values[name],
    error: touched[name] ? errors[name] : undefined,
    onChange: (e) => set(name, e.target.value),
    onBlur: () => setTouched((t) => ({ ...t, [name]: true })),
  })
  const submit = (onValid) => (e) => {
    e.preventDefault()
    setTouched(Object.fromEntries(Object.keys(schema).map((k) => [k, true])))
    const firstInvalid = Object.keys(errors)[0]
    if (firstInvalid) document.getElementById(`field-${firstInvalid}`)?.focus()
    else onValid(values)
  }
  const reset = (next = initial) => {
    setValues(next)
    setTouched({})
  }
  return { values, set, bind, submit, reset, errorFor: (n) => (touched[n] ? errors[n] : undefined) }
}
