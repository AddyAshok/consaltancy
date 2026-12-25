// Performance figures worked out from attendance, deployments and billing. Percentages are 0 to 100,
// or null when there is nothing to measure yet.
import { SHIFTS } from '../data/constants'
import { calcInvoice, dayValue, grossOf, HOURS_PER_DAY, overtimeHours, round2, totalDays } from './calculations'
import { addDays, daysBetween, todayISO } from './dates'
import { activeFor, byId, hasVacancy, isApprovable } from './selectors'

export const LATE_AFTER_MINUTES = 10
export const WORK_DAYS_PER_WEEK = 6

const pct = (part, whole) => (whole ? Math.round((part / whole) * 100) : null)
const minutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3))

/** Minutes after the shift start; negative when early. Wraps at midnight, so 23:55 for a 00:00 start is -5. */
export function minutesLate(checkIn, shiftStart) {
  const diff = minutes(checkIn) - minutes(shiftStart)
  return ((diff + 720 + 1440) % 1440) - 720
}

/** Attendance and punctuality for any set of records. */
export function attendanceStats(state, records) {
  const checkedIn = records.filter((r) => r.checkIn)
  const onTime = checkedIn.filter(
    (r) => minutesLate(r.checkIn, SHIFTS[byId(state.requirements, r.requirementId).shift].start) <= LATE_AFTER_MINUTES,
  )
  const overtime = overtimeHours(records)
  return {
    attendanceRate: pct(records.filter((r) => dayValue(r.status) > 0).length, records.length),
    onTimeRate: pct(onTime.length, checkedIn.length),
    insideRate: pct(checkedIn.filter((r) => r.geo === 'Inside').length, checkedIn.length),
    days: totalDays(records),
    overtime,
    hours: totalDays(records) * HOURS_PER_DAY + overtime,
    earned: grossOf(records),
  }
}

export function workerStats(state, workerId) {
  const records = state.attendance.filter((r) => r.workerId === workerId)
  const reviews = state.deployments.filter((d) => d.workerId === workerId && d.rating)
  return {
    ...attendanceStats(state, records),
    records,
    reviews,
    sites: new Set(state.deployments.filter((d) => d.workerId === workerId).map((d) => d.requirementId)).size,
  }
}

/** Share of positions filled across requirements that are still running. */
export function fillRate(state, requirements) {
  const live = requirements.filter((r) => r.status !== 'Closed')
  const filled = live.reduce((t, r) => t + Math.min(r.needed, activeFor(state, r.id).length), 0)
  return pct(filled, live.reduce((t, r) => t + r.needed, 0))
}

export function companyStats(state, companyId) {
  const requirements = state.requirements.filter((r) => r.companyId === companyId)
  const ids = new Set(requirements.map((r) => r.id))
  const deployments = state.deployments.filter((d) => ids.has(d.requirementId))
  const invoices = state.invoices.filter((i) => i.companyId === companyId)
  const rated = deployments.filter((d) => d.rating)
  const total = (list) => round2(list.reduce((t, i) => t + i.total, 0))
  return {
    ...attendanceStats(state, state.attendance.filter((r) => r.companyId === companyId)),
    active: deployments.filter((d) => d.status === 'Active'),
    fill: fillRate(state, requirements),
    billed: total(invoices),
    paid: total(invoices.filter((i) => i.status === 'Paid')),
    outstanding: total(invoices.filter((i) => i.status === 'Pending')),
    averageRating: rated.length ? rated.reduce((t, d) => t + d.rating, 0) / rated.length : null,
  }
}

/** What a requirement costs per full week, and how far through its dates it is. */
export function requirementPlan(requirement, settings, today = todayISO()) {
  const { startDate, endDate, needed, rate } = requirement
  const length = daysBetween(startDate, endDate) + 1
  const elapsed = Math.min(length, Math.max(0, daysBetween(startDate, today) + 1))
  return {
    ...calcInvoice(round2(needed * rate * WORK_DAYS_PER_WEEK), settings),
    length,
    elapsed,
    daysLeft: length - elapsed,
    startsIn: Math.max(0, daysBetween(today, startDate)),
  }
}

/** Things an admin should act on, most urgent first. Empty ones are left out. */
export function attentionItems(state, today = todayISO()) {
  const overdue = state.invoices.filter((i) => i.status === 'Pending' && i.dueDate < today)
  const expired = state.workers.filter((w) => w.documents.some((d) => d.status === 'Expired'))
  const vacancies = state.requirements
    .filter((r) => hasVacancy(state, r))
    .reduce((t, r) => t + r.needed - activeFor(state, r.id).length, 0)
  return [
    { id: 'overdue', count: overdue.length, amount: overdue.reduce((t, i) => t + i.total, 0) },
    { id: 'attendance', count: state.attendance.filter(isApprovable).length },
    { id: 'disputes', count: state.attendance.filter((r) => r.approval === 'Disputed').length },
    { id: 'complaints', count: state.complaints.filter((c) => c.status === 'Open').length },
    { id: 'enquiries', count: state.enquiries.filter((e) => !e.replied).length },
    { id: 'kyc', count: state.workers.filter((w) => w.kyc === 'Pending').length },
    { id: 'documents', count: expired.length },
    { id: 'vacancies', count: vacancies },
  ].filter((item) => item.count > 0)
}

/** Best current workers by attendance, punctuality and rating, equally weighted. Needs two weeks of records. */
export function topWorkers(state, limit = 5) {
  const from = addDays(todayISO(), -28)
  return state.workers
    .map((worker) => {
      const records = state.attendance.filter((r) => r.workerId === worker.id && r.date >= from)
      const stats = attendanceStats(state, records)
      return { worker, ...stats, count: records.length, score: Math.round((stats.attendanceRate + stats.onTimeRate + worker.rating * 20) / 3) }
    })
    .filter((w) => w.count >= 10)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
}
