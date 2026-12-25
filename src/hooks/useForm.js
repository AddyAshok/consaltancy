import { useEffect, useRef, useState } from 'react'
import { validate } from '../utils/validation'

/** Errors appear on blur or submit, then update live while the user corrects them. */
export function useForm(initial, schema) {
  const [values, setValues] = useState(initial)
  const [touched, setTouched] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const timer = useRef()
  const errors = validate(schema, values)
  useEffect(() => () => clearTimeout(timer.current), [])

  const set = (name, value) => setValues((v) => ({ ...v, [name]: value }))
  const bind = (name) => ({
    id: `field-${name}`,
    name,
    value: values[name],
    error: touched[name] ? errors[name] : undefined,
    onChange: (e) => set(name, e.target.value),
    onBlur: () => setTouched((t) => ({ ...t, [name]: true })),
  })
  /** Validates, then runs onValid after a short simulated save so the button can show its spinner. */
  const submit = (onValid) => (e) => {
    e.preventDefault()
    if (submitting) return
    setTouched(Object.fromEntries(Object.keys(schema).map((k) => [k, true])))
    const firstInvalid = Object.keys(errors)[0]
    if (firstInvalid) document.getElementById(`field-${firstInvalid}`)?.focus()
    else {
      setSubmitting(true)
      timer.current = setTimeout(() => {
        setSubmitting(false)
        onValid(values)
      }, 800)
    }
  }
  /** Validates only some fields, for multi-step forms. Returns true when they are all fine. */
  const check = (names) => {
    setTouched((t) => ({ ...t, ...Object.fromEntries(names.map((n) => [n, true])) }))
    const invalid = names.find((n) => errors[n])
    if (invalid) document.getElementById(`field-${invalid}`)?.focus()
    return !invalid
  }
  const reset = (next = initial) => {
    setValues(next)
    setTouched({})
  }
  return { values, set, bind, submit, submitting, check, reset, errorFor: (n) => (touched[n] ? errors[n] : undefined) }
}
