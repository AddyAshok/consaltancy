const whole = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
const paise = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 })

/** Rounded to whole rupees, for summaries. */
export const formatINR = (n) => whole.format(n || 0)
/** Always two decimals, for invoices and payslips. */
export const formatINR2 = (n) => paise.format(n || 0)

export const formatPhone = (p) => `+91 ${p.slice(0, 5)} ${p.slice(5)}`
export const maskAccount = (last4) => `XXXX XXXX ${last4}`
export const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

export const initials = (name) =>
  name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('')
export const formatNumber = (n) => new Intl.NumberFormat('en-IN').format(n)
