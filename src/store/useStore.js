import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { SHIFTS } from '../data/constants'
import { createSeed } from '../data/seed'
import { nextRating, requirementStatus } from '../utils/calculations'
import { addDays, isInWeek, nowTime, todayISO } from '../utils/dates'
import {
  activeDeployment, activeFor, byId, hasVacancy, invoiceDraft, isApprovable, isLocked, openRecord, pendingPayslip, recordFor,
} from '../utils/selectors'

const STORAGE_KEY = 'workforce-connect'
const uid = (prefix) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
const patch = (list, id, changes) => list.map((x) => (x.id === id ? { ...x, ...changes } : x))
const nextNumber = (list, field) => Math.max(0, ...list.map((x) => Number(x[field].split('-')[1]) || 0)) + 1

const withActivity = (state, type, text) => ({
  ...state,
  activity: [{ id: uid('ACT'), type, text, at: Date.now() }, ...state.activity].slice(0, 50),
})

const syncStatuses = (state) => ({
  ...state,
  requirements: state.requirements.map((r) => ({ ...r, status: requirementStatus(r, activeFor(state, r.id).length) })),
})

function endDeployment(state, deploymentId, status = 'Completed') {
  const deployment = byId(state.deployments, deploymentId)
  if (!deployment || deployment.status !== 'Active') return state
  // An assignment that never started ends on its start date rather than before it.
  const today = todayISO()
  const endDate = today < deployment.startDate ? deployment.startDate : today
  return syncStatuses({
    ...state,
    deployments: patch(state.deployments, deploymentId, { status, endDate }),
    workers: patch(state.workers, deployment.workerId, { availability: 'Available' }),
  })
}

function startDeployment(state, workerId, requirement) {
  const today = todayISO()
  return syncStatuses({
    ...state,
    deployments: [
      ...state.deployments,
      {
        id: uid('D'), workerId, requirementId: requirement.id,
        startDate: requirement.startDate > today ? requirement.startDate : today,
        endDate: requirement.endDate, status: 'Active', rating: null, feedback: '',
      },
    ],
    workers: patch(state.workers, workerId, { availability: 'Busy' }),
    // Any open offer for the same job is now settled.
    offers: state.offers.map((o) =>
      o.workerId === workerId && o.requirementId === requirement.id && o.status === 'Pending' ? { ...o, status: 'Accepted' } : o,
    ),
  })
}

function closeRequirement(state, requirementId) {
  const ended = activeFor(state, requirementId).reduce((s, d) => endDeployment(s, d.id), state)
  return { ...ended, requirements: patch(ended.requirements, requirementId, { status: 'Closed' }) }
}

/** Closes requirements whose end date has passed since the last visit. */
const closeExpired = (state) =>
  state.requirements
    .filter((r) => r.status !== 'Closed' && r.endDate < todayISO())
    .reduce((s, r) => closeRequirement(s, r.id), state)

/** Approving or correcting a record also settles the dispute raised against it. */
const settleDispute = (complaints, attendanceIds, resolution) =>
  complaints.map((c) =>
    c.attendanceId && attendanceIds.includes(c.attendanceId) && c.status !== 'Resolved' ? { ...c, status: 'Resolved', resolution } : c,
  )

const addComplaint = (state, data) => ({
  ...state,
  complaints: [
    {
      id: `CMP-${String(nextNumber(state.complaints, 'id')).padStart(3, '0')}`,
      workerId: null, companyId: null, deploymentId: null, attendanceId: null, resolution: '',
      status: 'Open', createdAt: Date.now(), ...data,
    },
    ...state.complaints,
  ],
})

export const useStore = create(
  persist(
    (set, get) => ({
      ...createSeed(),
      session: null,
      theme: 'light',

      login: (role, userId = null) => set({ session: { role, userId } }),
      logout: () => set({ session: null }),
      toggleTheme: () => set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
      resetDemo: () => set(createSeed()),
      updateSettings: (settings) => set((s) => ({ settings: { ...s.settings, ...settings } })),

      // ---- Workers ----
      setKyc: (workerId, kyc) =>
        set((s) =>
          withActivity(
            { ...s, workers: patch(s.workers, workerId, { kyc }) },
            'worker',
            `KYC ${kyc === 'Verified' ? 'approved' : 'rejected'} for ${byId(s.workers, workerId).name}`,
          ),
        ),
      updateWorker: (workerId, changes) => set((s) => ({ workers: patch(s.workers, workerId, changes) })),
      setAvailability: (workerId, availability) => {
        if (activeDeployment(get(), workerId)) return { error: 'You are on an active assignment, so your status stays Busy.' }
        set((s) => ({ workers: patch(s.workers, workerId, { availability }) }))
        return {}
      },
      uploadDocument: (workerId, type, fileName) =>
        set((s) => {
          const worker = byId(s.workers, workerId)
          return withActivity(
            {
              ...s,
              workers: patch(s.workers, workerId, {
                documents: worker.documents.map((d) => (d.type === type ? { ...d, fileName } : d)),
                // New papers after a rejection put the worker back in the review queue.
                kyc: worker.kyc === 'Rejected' ? 'Pending' : worker.kyc,
              }),
            },
            'worker',
            `${worker.name} uploaded ${type}`,
          )
        }),

      // ---- Companies ----
      saveCompany: (data) =>
        set((s) => {
          if (data.id) return { companies: patch(s.companies, data.id, data) }
          const id = `C${String(Math.max(0, ...s.companies.map((c) => Number(c.id.slice(1)))) + 1).padStart(2, '0')}`
          return withActivity({ ...s, companies: [...s.companies, { ...data, id }] }, 'company', `${data.name} added as a client`)
        }),

      // ---- Requirements and deployments ----
      postRequirement: (data) =>
        set((s) => {
          const id = `R${String(Math.max(0, ...s.requirements.map((r) => Number(r.id.slice(1)))) + 1).padStart(3, '0')}`
          return withActivity(
            { ...s, requirements: [{ ...data, id, status: 'Open', createdAt: Date.now() }, ...s.requirements] },
            'requirement',
            `${byId(s.companies, data.companyId).name} posted ${data.title}`,
          )
        }),
      closeRequirement: (id) =>
        set((s) => withActivity(closeRequirement(s, id), 'requirement', `${byId(s.requirements, id).title} closed`)),
      assignWorker: (workerId, requirementId) => {
        const s = get()
        const worker = byId(s.workers, workerId)
        const requirement = byId(s.requirements, requirementId)
        if (worker.kyc !== 'Verified') return { error: `${worker.name} needs verified KYC before deployment.` }
        if (activeDeployment(s, workerId)) return { error: `${worker.name} is already deployed.` }
        if (!hasVacancy(s, requirement)) return { error: 'This requirement is already filled.' }
        set(withActivity(startDeployment(s, workerId, requirement), 'requirement', `${worker.name} assigned to ${requirement.title}`))
        return {}
      },
      endDeployment: (deploymentId, status) =>
        set((s) => {
          const d = byId(s.deployments, deploymentId)
          return withActivity(
            endDeployment(s, deploymentId, status),
            'requirement',
            `${byId(s.workers, d.workerId).name} released from ${byId(s.requirements, d.requirementId).title}`,
          )
        }),
      rateDeployment: (deploymentId, rating, feedback) =>
        set((s) => {
          const d = byId(s.deployments, deploymentId)
          const w = byId(s.workers, d.workerId)
          return withActivity(
            {
              ...s,
              deployments: patch(s.deployments, deploymentId, { rating, feedback }),
              workers: patch(s.workers, w.id, { rating: nextRating(w.rating, w.ratingCount, rating), ratingCount: w.ratingCount + 1 }),
            },
            'worker',
            `${w.name} rated ${rating} out of 5`,
          )
        }),

      // ---- Offers ----
      sendOffer: (workerId, requirementId) => {
        const s = get()
        if (s.offers.some((o) => o.workerId === workerId && o.requirementId === requirementId && o.status === 'Pending'))
          return { error: 'This worker already has a pending offer for the job.' }
        set(
          withActivity(
            { ...s, offers: [{ id: uid('O'), workerId, requirementId, status: 'Pending', createdAt: Date.now() }, ...s.offers] },
            'requirement',
            `Offer sent to ${byId(s.workers, workerId).name} for ${byId(s.requirements, requirementId).title}`,
          ),
        )
        return {}
      },
      acceptOffer: (offerId) => {
        let s = get()
        const offer = byId(s.offers, offerId)
        const worker = byId(s.workers, offer.workerId)
        const requirement = byId(s.requirements, offer.requirementId)
        if (worker.kyc !== 'Verified') return { error: 'Your KYC must be verified before you can accept a job.' }
        if (!hasVacancy(s, requirement)) return { error: 'This job has already been filled.' }
        if (openRecord(s, worker.id)) return { error: 'Check out of your current shift first.' }
        const current = activeDeployment(s, worker.id)
        if (current) s = endDeployment(s, current.id)
        s = startDeployment({ ...s, offers: patch(s.offers, offerId, { status: 'Accepted' }) }, worker.id, requirement)
        set(withActivity(s, 'requirement', `${worker.name} accepted ${requirement.title}`))
        return {}
      },
      rejectOffer: (offerId) =>
        set((s) => {
          const offer = byId(s.offers, offerId)
          return withActivity(
            { ...s, offers: patch(s.offers, offerId, { status: 'Rejected' }) },
            'requirement',
            `${byId(s.workers, offer.workerId).name} declined ${byId(s.requirements, offer.requirementId).title}`,
          )
        }),

      // ---- Attendance ----
      checkIn: (workerId, geo) => {
        const s = get()
        const deployment = activeDeployment(s, workerId)
        const today = todayISO()
        if (!deployment) return { error: 'You have no active assignment.' }
        if (deployment.startDate > today) return { error: 'Your assignment has not started yet.' }
        if (openRecord(s, workerId)) return { error: 'You are already checked in.' }
        if (recordFor(s, workerId, today)) return { error: 'Attendance is already recorded for today.' }
        const requirement = byId(s.requirements, deployment.requirementId)
        const time = nowTime()
        set(
          withActivity(
            {
              ...s,
              attendance: [
                ...s.attendance,
                {
                  id: uid('A'), workerId, requirementId: requirement.id, companyId: requirement.companyId, date: today, rate: requirement.rate,
                  status: 'Present', checkIn: time, checkOut: null, geo, selfie: true,
                  approval: 'Pending', disputeReason: '', invoiceId: null, payoutId: null,
                },
              ],
            },
            'attendance',
            `${byId(s.workers, workerId).name} checked in${geo === 'Outside' ? ' from outside the geo-fence' : ''}`,
          ),
        )
        return { time }
      },
      checkOut: (workerId, status) => {
        const s = get()
        const record = openRecord(s, workerId)
        if (!record) return { error: 'You are not checked in.' }
        const time = nowTime()
        set(
          withActivity(
            { ...s, attendance: patch(s.attendance, record.id, { checkOut: time, status }) },
            'attendance',
            `${byId(s.workers, workerId).name} checked out`,
          ),
        )
        return { time }
      },
      approveAttendance: (ids) =>
        set((s) => ({
          attendance: s.attendance.map((r) => (ids.includes(r.id) && !isLocked(r) ? { ...r, approval: 'Approved', disputeReason: '' } : r)),
          complaints: settleDispute(s.complaints, ids, 'Attendance record approved.'),
        })),
      /** Approves every finished, undisputed record of the week for the given workers. */
      approveWeek: (workerIds, weekStart) => {
        const s = get()
        const ids = s.attendance
          .filter((r) => workerIds.includes(r.workerId) && isInWeek(r.date, weekStart) && isApprovable(r))
          .map((r) => r.id)
        if (!ids.length) return { error: 'Nothing to approve: records are approved, disputed or still on shift.' }
        s.approveAttendance(ids)
        set((st) => withActivity(st, 'attendance', `${ids.length} attendance records approved`))
        return { count: ids.length }
      },
      /** Admin correction. Closes an open shift, so a forgotten check-out does not block approval. */
      correctAttendance: (id, status) =>
        set((s) => {
          const record = byId(s.attendance, id)
          if (isLocked(record)) return s
          const shift = SHIFTS[byId(s.requirements, record.requirementId).shift]
          const worked = status !== 'Absent'
          return {
            attendance: patch(s.attendance, id, {
              status, approval: 'Approved', disputeReason: '',
              checkIn: worked ? record.checkIn ?? shift.start : null,
              checkOut: worked ? record.checkOut ?? shift.end : null,
              geo: worked ? record.geo ?? 'Inside' : null,
            }),
            complaints: settleDispute(s.complaints, [id], `Attendance corrected to ${status}.`),
          }
        }),
      disputeAttendance: (id, reason) =>
        set((s) => {
          const r = byId(s.attendance, id)
          if (isLocked(r)) return s
          const name = byId(s.workers, r.workerId).name
          return withActivity(
            addComplaint(
              { ...s, attendance: patch(s.attendance, id, { approval: 'Disputed', disputeReason: reason }) },
              { raisedBy: 'Company', type: 'Attendance dispute', workerId: r.workerId, companyId: r.companyId, attendanceId: id, subject: `Attendance disputed: ${name}, ${r.date}`, description: reason },
            ),
            'complaint',
            `Attendance disputed for ${name}`,
          )
        }),

      // ---- Invoices and payouts ----
      generateInvoice: (companyId, weekStart) => {
        const s = get()
        const { records, awaitingApproval, ...figures } = invoiceDraft(s, companyId, weekStart)
        if (!figures.lines.length) return { error: 'There is no approved attendance to invoice for this week.' }
        const company = byId(s.companies, companyId)
        const seq = String(nextNumber(s.invoices, 'number')).padStart(4, '0')
        const today = todayISO()
        const invoice = {
          id: `I${seq}`, number: `WFC-${seq}`, companyId, weekStart, issueDate: today,
          dueDate: addDays(today, company.paymentTerms), ...figures, status: 'Pending', paidDate: null,
        }
        const ids = new Set(records.map((r) => r.id))
        set(
          withActivity(
            {
              ...s,
              invoices: [...s.invoices, invoice],
              attendance: s.attendance.map((r) => (ids.has(r.id) ? { ...r, invoiceId: invoice.id } : r)),
            },
            'invoice',
            `Invoice ${invoice.number} sent to ${company.name}`,
          ),
        )
        return { invoice }
      },
      setInvoiceStatus: (id, status) =>
        set((s) =>
          withActivity(
            { ...s, invoices: patch(s.invoices, id, { status, paidDate: status === 'Paid' ? todayISO() : null }) },
            'invoice',
            `Invoice ${byId(s.invoices, id).number} marked ${status}`,
          ),
        ),
      payWorkers: (workerIds, weekStart) => {
        const s = get()
        const slips = workerIds.map((id) => pendingPayslip(s, id, weekStart)).filter(Boolean)
        if (!slips.length) return { error: 'There are no pending payouts for this week.' }
        const payouts = slips.map(({ recordIds, ...slip }) => ({ ...slip, id: uid('P'), status: 'Paid', paidDate: todayISO() }))
        const payoutOf = new Map(slips.flatMap((slip, i) => slip.recordIds.map((id) => [id, payouts[i].id])))
        set(
          withActivity(
            {
              ...s,
              payouts: [...s.payouts, ...payouts],
              attendance: s.attendance.map((r) => (payoutOf.has(r.id) ? { ...r, payoutId: payoutOf.get(r.id) } : r)),
            },
            'payout',
            slips.length === 1 ? `Payout released to ${byId(s.workers, slips[0].workerId).name}` : `Payouts released to ${slips.length} workers`,
          ),
        )
        return { payouts }
      },

      // ---- Complaints ----
      raiseComplaint: (data) =>
        set((s) => withActivity(addComplaint(s, data), 'complaint', `New ${data.type.toLowerCase()} request: ${data.subject}`)),
      setComplaintStatus: (id, status, resolution = '') =>
        set((s) => withActivity({ ...s, complaints: patch(s.complaints, id, { status, resolution }) }, 'complaint', `${id} marked ${status}`)),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      merge: (saved, current) => (saved ? closeExpired({ ...current, ...saved }) : current),
    },
  ),
)

// Save the seed right away so timestamps stay stable across refreshes.
if (!localStorage.getItem(STORAGE_KEY)) useStore.setState({})
