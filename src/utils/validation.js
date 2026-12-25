export const required = (label) => (v) =>
  (Array.isArray(v) ? v.length === 0 : !String(v ?? '').trim()) ? `${label} is required` : null

export const phone = (v) =>
  /^[6-9]\d{9}$/.test(String(v).replace(/^\+91/, '').replace(/[\s-]/g, ''))
    ? null
    : 'Enter a 10-digit mobile number starting with 6–9'

export const normalisePhone = (v) => String(v).replace(/^\+91/, '').replace(/[\s-]/g, '')

export const email = (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v).trim()) ? null : 'Enter an email address like name@example.com')
/** Runs a rule only when something was typed. */
export const optional = (rule) => (v) => (String(v ?? '').trim() ? rule(v) : null)

export const positive = (label) => (v) => (Number(v) > 0 ? null : `${label} must be more than 0`)
export const positiveInt = (label) => (v) =>
  Number.isInteger(Number(v)) && Number(v) > 0 ? null : `${label} must be a whole number above 0`

export const between = (label, min, max) => (v) =>
  String(v).trim() !== '' && Number(v) >= min && Number(v) <= max ? null : `${label} must be between ${min} and ${max}`

export const minLength = (label, n) => (v) =>
  String(v).trim().length >= n ? null : `${label} needs at least ${n} characters`

export const gst = (v) =>
  /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(String(v).trim().toUpperCase())
    ? null
    : 'Enter a 15-character GSTIN, e.g. 27AAAAA0000A1Z5'

/** Runs a { field: [rule, ...] } schema; each rule gets (value, allValues). Returns the first error per field. */
export function validate(schema, values) {
  const errors = {}
  for (const [field, rules] of Object.entries(schema)) {
    for (const rule of rules) {
      const error = rule(values[field], values)
      if (error) {
        errors[field] = error
        break
      }
    }
  }
  return errors
}
