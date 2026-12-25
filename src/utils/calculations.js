export const BASIC_SHARE = 0.5
export const HRA_SHARE = 0.4 // of basic
export const ESI_GROSS_LIMIT = 21000
export const PROFESSIONAL_TAX = 200
export const HOURS_PER_DAY = 8
export const OVERTIME_MULTIPLIER = 1.5

/** Rates are percentages; the admin can change them in Settings. */
export const DEFAULT_SETTINGS = { marginPct: 15, marginMode: 'invoice', gstRate: 18, pfRate: 12, esiRate: 0.75 }

export const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100
const sum = (list, fn) => list.reduce((total, item) => total + fn(item), 0)

/** Paid-day value of an attendance status. */
export const dayValue = (status) => (status === 'Present' ? 1 : status === 'Half-day' ? 0.5 : 0)

export const totalDays = (records) => sum(records, (r) => dayValue(r.status))
export const overtimeHours = (records) => sum(records, (r) => r.overtime ?? 0)

/** Hours above 8 a day are paid at 1.5 times the hourly rate. */
export const overtimePay = (hours, dailyRate) => round2(hours * (dailyRate / HOURS_PER_DAY) * OVERTIME_MULTIPLIER)

export const grossOf = (records) =>
  round2(sum(records, (r) => dayValue(r.status) * r.rate + overtimePay(r.overtime ?? 0, r.rate)))

/**
 * Weekly payslip figures.
 * The margin is charged on exactly one side: it only reduces the payout when marginMode is 'payout'.
 * skipProfessionalTax is for a supplementary payout in a week where the tax was already deducted.
 */
export function calcPayslip(gross, options = {}) {
  const { marginPct = 0, marginMode, pfRate, esiRate, overtime = 0, skipProfessionalTax = false } = {
    ...DEFAULT_SETTINGS, marginPct: 0, ...options,
  }
  const basic = round2(gross * BASIC_SHARE)
  // HRA is 40% of basic; allowances are whatever is left, so the four lines always add up to gross.
  const hra = round2(Math.min(basic * HRA_SHARE, Math.max(0, gross - basic - overtime)))
  const allowances = round2(gross - basic - hra - overtime)
  const pf = round2((basic * pfRate) / 100)
  const esi = gross < ESI_GROSS_LIMIT ? round2((gross * esiRate) / 100) : 0
  const margin = marginMode === 'payout' ? round2((gross * marginPct) / 100) : 0
  // Capped so that a very short week can never produce a negative net pay.
  const professionalTax = skipProfessionalTax
    ? 0
    : Math.min(PROFESSIONAL_TAX, Math.max(0, round2(gross - pf - esi - margin)))
  const deductions = round2(pf + esi + professionalTax + margin)
  return {
    gross, basic, hra, allowances, overtime, pf, pfRate, esi, esiRate, professionalTax, margin, deductions,
    net: round2(gross - deductions),
  }
}

/** Client invoice totals: wages + platform margin, then GST on both. */
export function calcInvoice(subtotal, { marginPct = 0, marginMode = 'invoice', gstRate = DEFAULT_SETTINGS.gstRate } = {}) {
  const appliedPct = marginMode === 'invoice' ? marginPct : 0
  const margin = round2((subtotal * appliedPct) / 100)
  const taxable = round2(subtotal + margin)
  const gst = round2((taxable * gstRate) / 100)
  return { subtotal, marginPct: appliedPct, margin, taxable, gstRate, gst, total: round2(taxable + gst) }
}

/** Closed is a manual state; every other status follows from the headcount. */
export function requirementStatus(requirement, assignedCount) {
  if (requirement.status === 'Closed') return 'Closed'
  if (assignedCount >= requirement.needed) return 'Filled'
  return assignedCount > 0 ? 'Partially Filled' : 'Open'
}

/** Running average that folds one new rating into the existing ones. */
export const nextRating = (average, count, rating) =>
  Math.round(((average * count + rating) / (count + 1)) * 10) / 10
