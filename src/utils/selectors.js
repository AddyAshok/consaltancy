// Derived data. Pure functions over the store state so they can be tested without React.
import { calcInvoice, calcPayslip, dayValue, overtimeHours, overtimePay, round2, totalDays } from './calculations'
import { addDays, isInWeek, todayISO, weekStartOf } from './dates'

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
      overtimeHours: 0,
    }
    line.days += days
    line.overtimeHours += r.overtime ?? 0
    lines.set(key, line)
  }
  return [...lines.values()].map((l) => {
    const overtime = overtimePay(l.overtimeHours, l.rate)
    return { ...l, overtime, amount: round2(l.days * l.rate + overtime) }
  })
}

const sumOf = (lines, key) => round2(lines.reduce((t, l) => t + l[key], 0))

export function invoiceDraft(state, companyId, weekStart) {
  const week = state.attendance.filter((r) => r.companyId === companyId && isInWeek(r.date, weekStart))
  const records = week.filter((r) => r.approval === 'Approved' && !r.invoiceId)
  const lines = wageLines(state, records)
  const subtotal = sumOf(lines, 'amount')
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
  const lines = wageLines(state, records)
  const count = (status) => records.filter((r) => r.status === status).length
  const alreadyTaxed = state.payouts.some((p) => p.workerId === workerId && p.weekStart === weekStart)
  return {
    id: `${workerId}|${weekStart}`,
    workerId,
    weekStart,
    status: 'Pending',
    supplementary: alreadyTaxed,
    days: totalDays(records),
    present: count('Present'),
    halfDays: count('Half-day'),
    absent: count('Absent'),
    overtimeHours: overtimeHours(records),
    lines,
    recordIds: records.map((r) => r.id),
    ...calcPayslip(sumOf(lines, 'amount'), {
      ...state.settings, overtime: sumOf(lines, 'overtime'), skipProfessionalTax: alreadyTaxed,
    }),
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

/** Rows for the Reports page. Dates are inclusive. */
export function reportRows(state, type, from, to) {
  const inRange = (date) => date >= from && date <= to
  if (type === 'attendance') {
    return state.attendance
      .filter((r) => inRange(r.date))
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((r) => ({
        ...r,
        worker: byId(state.workers, r.workerId).name,
        company: byId(state.companies, r.companyId).name,
        site: byId(state.requirements, r.requirementId).site,
      }))
  }
  if (type === 'billing') {
    return state.invoices
      .filter((i) => inRange(i.issueDate))
      .map((i) => ({ ...i, company: byId(state.companies, i.companyId).name }))
  }
  // Payouts are weekly, so a week counts when its Monday falls in the range.
  const rows = []
  for (let week = weekStartOf(from); week <= to; week = addDays(week, 7)) {
    if (week >= from) rows.push(...payoutsForWeek(state, week))
  }
  return rows.map((p) => ({ ...p, worker: byId(state.workers, p.workerId).name }))
}

export const isMine = (session, n) => n.role === session.role && (!n.userId || n.userId === session.userId)
