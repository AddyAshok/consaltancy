export const PF_RATE = 0.12
export const BASIC_SHARE = 0.5
export const ESI_RATE = 0.0075
export const ESI_GROSS_LIMIT = 21000
export const PROFESSIONAL_TAX = 200
export const GST_RATE = 0.18
export const DEFAULT_MARGIN_PCT = 15

export const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100
const sum = (list, fn) => list.reduce((total, item) => total + fn(item), 0)

/** Paid-day value of an attendance status. */
export const dayValue = (status) => (status === 'Present' ? 1 : status === 'Half-day' ? 0.5 : 0)

export const totalDays = (records) => sum(records, (r) => dayValue(r.status))
export const grossOf = (records) => round2(sum(records, (r) => dayValue(r.status) * r.rate))

/**
 * Weekly payslip figures.
 * The margin is charged on exactly one side: it only reduces the payout when marginMode is 'payout'.
 * skipProfessionalTax is for a supplementary payout in a week where the tax was already deducted.
 */
export function calcPayslip(gross, { marginPct = 0, marginMode = 'invoice', skipProfessionalTax = false } = {}) {
  const basic = round2(gross * BASIC_SHARE)
  const pf = round2(basic * PF_RATE)
  const esi = gross < ESI_GROSS_LIMIT ? round2(gross * ESI_RATE) : 0
  const margin = marginMode === 'payout' ? round2((gross * marginPct) / 100) : 0
  // Capped so that a very short week can never produce a negative net pay.
  const professionalTax = skipProfessionalTax
    ? 0
    : Math.min(PROFESSIONAL_TAX, Math.max(0, round2(gross - pf - esi - margin)))
  const deductions = round2(pf + esi + professionalTax + margin)
  return { gross, basic, pf, esi, professionalTax, margin, deductions, net: round2(gross - deductions) }
}

/** Client invoice totals: wages + platform margin, then 18% GST on both. */
export function calcInvoice(subtotal, { marginPct = 0, marginMode = 'invoice' } = {}) {
  const appliedPct = marginMode === 'invoice' ? marginPct : 0
  const margin = round2((subtotal * appliedPct) / 100)
  const taxable = round2(subtotal + margin)
  const gst = round2(taxable * GST_RATE)
  return { subtotal, marginPct: appliedPct, margin, taxable, gst, total: round2(taxable + gst) }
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
