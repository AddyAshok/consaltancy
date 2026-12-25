// Derived data. Pure functions over the store state so they can be tested without React.
import { calcInvoice, calcPayslip, dayValue, grossOf, round2, totalDays } from './calculations'
import { isInWeek, todayISO, weekStartOf } from './dates'

export const byId = (list, id) => list.find((x) => x.id === id)

export const activeDeployment = (state, workerId) =>
  state.deployments.find((d) => d.workerId === workerId && d.status === 'Active')

export const activeFor = (state, requirementId) =>
  state.deployments.filter((d) => d.requirementId === requirementId && d.status === 'Active')

/** Headcount to show: live deployments, or everyone who served once the requirement is closed. */
export const assignedTo = (state, requirement) =>
  requirement.status === 'Closed'
    ? state.deployments.filter((d) => d.requirementId === requirement.id && d.status === 'Completed')
    : activeFor(state, requirement.id)

/** A record can be approved once the shift is over; an open check-in cannot. */
export const isApprovable = (r) => r.approval === 'Pending' && (r.status === 'Absent' || Boolean(r.checkOut))
export const isLocked = (r) => Boolean(r.invoiceId || r.payoutId)

/** One line per worker + requirement + rate. */
export function wageLines(state, records) {
  const lines = new Map()
  for (const r of records) {
    const days = dayValue(r.status)
    if (!days) continue
    const key = `${r.workerId}|${r.requirementId}|${r.rate}`
    const line = lines.get(key) ?? {
      key,
      workerId: r.workerId,
      workerName: byId(state.workers, r.workerId)?.name,
      skill: byId(state.requirements, r.requirementId)?.skill,
      site: byId(state.requirements, r.requirementId)?.site,
      rate: r.rate,
      days: 0,
    }
    line.days += days
    lines.set(key, line)
  }
  return [...lines.values()].map((l) => ({ ...l, amount: round2(l.days * l.rate) }))
}

export function invoiceDraft(state, companyId, weekStart) {
  const week = state.attendance.filter((r) => r.companyId === companyId && isInWeek(r.date, weekStart))
  const records = week.filter((r) => r.approval === 'Approved' && !r.invoiceId)
  const lines = wageLines(state, records)
  const subtotal = round2(lines.reduce((t, l) => t + l.amount, 0))
  return {
    records,
    lines,
    awaitingApproval: week.filter((r) => r.approval !== 'Approved').length,
    ...calcInvoice(subtotal, state.settings),
  }
}

/** Unpaid payslip built from approved records that no payout has covered yet; null if there are none. */
export function pendingPayslip(state, workerId, weekStart) {
  const records = state.attendance.filter(
    (r) => r.workerId === workerId && isInWeek(r.date, weekStart) && r.approval === 'Approved' && !r.payoutId,
  )
  if (!totalDays(records)) return null
  const alreadyTaxed = state.payouts.some((p) => p.workerId === workerId && p.weekStart === weekStart)
  return {
    id: `${workerId}|${weekStart}`,
    workerId,
    weekStart,
    status: 'Pending',
    supplementary: alreadyTaxed,
    days: totalDays(records),
    lines: wageLines(state, records),
    recordIds: records.map((r) => r.id),
    ...calcPayslip(grossOf(records), { ...state.settings, skipProfessionalTax: alreadyTaxed }),
  }
}

export function payoutsForWeek(state, weekStart) {
  const pending = state.workers.map((w) => pendingPayslip(state, w.id, weekStart)).filter(Boolean)
  return [...pending, ...state.payouts.filter((p) => p.weekStart === weekStart)]
}

export function payslipsForWorker(state, workerId) {
  const weeks = new Set(state.attendance.filter((r) => r.workerId === workerId).map((r) => weekStartOf(r.date)))
  const pending = [...weeks].map((w) => pendingPayslip(state, workerId, w)).filter(Boolean)
  return [...pending, ...state.payouts.filter((p) => p.workerId === workerId)].sort((a, b) =>
    b.weekStart.localeCompare(a.weekStart),
  )
}

/** Latest check-in with no check-out. Not limited to today, so a night shift can be closed after midnight. */
export const openRecord = (state, workerId) =>
  state.attendance.find((r) => r.workerId === workerId && r.checkIn && !r.checkOut)

export const recordFor = (state, workerId, date = todayISO()) =>
  state.attendance.find((r) => r.workerId === workerId && r.date === date)

/** Position is still recruiting. */
export const hasVacancy = (state, requirement) =>
  requirement.status !== 'Closed' && activeFor(state, requirement.id).length < requirement.needed
