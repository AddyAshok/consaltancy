import { DOCUMENT_TYPES, SHIFTS } from './constants'
import { DEFAULT_SETTINGS, requirementStatus } from '../utils/calculations'
import { addDays, nowTime, parseISO, todayISO, weekStartOf } from '../utils/dates'
import { invoiceDraft, pendingPayslip } from '../utils/selectors'

// Seeded generator so a reset always rebuilds the same demo.
function mulberry32(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const pad = (n, width) => String(n).padStart(width, '0')

// name, city, skills (first is primary), experience, rating, KYC status
const WORKERS = [
  ['Ramesh Kumar', 'Pune', ['Forklift Operator', 'Helper'], 7, 4.6, 'Verified'],
  ['Sandeep Jadhav', 'Pune', ['Forklift Operator'], 4, 4.2, 'Verified'],
  ['Vijay Pawar', 'Pune', ['Helper'], 3, 3.9, 'Verified'],
  ['Santosh More', 'Pune', ['Helper', 'Security'], 5, 4.1, 'Verified'],
  ['Lakshmi Gowda', 'Bengaluru', ['Cook'], 9, 4.8, 'Verified'],
  ['Manjunath Reddy', 'Bengaluru', ['Cook', 'Helper'], 6, 4.3, 'Verified'],
  ['Mohammed Irfan', 'Hyderabad', ['Security'], 8, 4.5, 'Verified'],
  ['Srinivas Rao', 'Hyderabad', ['Security', 'Helper'], 11, 4.4, 'Verified'],
  ['Anitha Devi', 'Hyderabad', ['Housekeeping'], 4, 4.7, 'Verified'],
  ['Karthik Selvam', 'Chennai', ['Electrician'], 6, 4.5, 'Verified'],
  ['Sunita Kamble', 'Mumbai', ['Housekeeping'], 5, 4.0, 'Verified'],
  ['Ganesh Shinde', 'Pune', ['Helper'], 2, 3.8, 'Verified'],
  ['Prakash Chavan', 'Pune', ['Helper', 'Forklift Operator'], 6, 4.2, 'Verified'],
  ['Murugan Pillai', 'Chennai', ['Electrician', 'Helper'], 12, 4.6, 'Verified'],
  ['Deepa Nair', 'Mumbai', ['Housekeeping', 'Cook'], 7, 4.4, 'Verified'],
  ['Rajesh Yadav', 'Mumbai', ['Security'], 9, 4.1, 'Verified'],
  ['Abdul Sheikh', 'Mumbai', ['Security', 'Helper'], 3, 3.7, 'Pending'],
  ['Venkatesh Iyer', 'Chennai', ['Helper'], 4, 4.0, 'Verified'],
  ['Selvi Murthy', 'Chennai', ['Helper', 'Housekeeping'], 5, 4.3, 'Verified'],
  ['Ravi Teja', 'Hyderabad', ['Security'], 2, 3.6, 'Verified'],
  ['Padma Kumari', 'Hyderabad', ['Housekeeping'], 1, 3.5, 'Pending'],
  ['Imran Pasha', 'Bengaluru', ['Helper', 'Forklift Operator'], 3, 3.9, 'Pending'],
  ['Shivanna Hegde', 'Bengaluru', ['Electrician'], 10, 3.4, 'Rejected'],
  ['Kavita Patil', 'Pune', ['Housekeeping'], 2, 3.8, 'Pending'],
  ['Arjun Das', 'Mumbai', ['Cook', 'Helper'], 8, 4.2, 'Verified'],
]

const COMPANIES = [
  ['Suryodaya Logistics Pvt Ltd', 'Warehousing & Logistics', '27AAAAA0001A1Z5', 'Neha Kulkarni', 'Pune', 15],
  ['Nilgiri Fresh Foods', 'Food Processing', '29AAAAA0002B1Z4', 'Prasad Shetty', 'Bengaluru', 30],
  ['Meridian Tech Park', 'Facility Management', '36AAAAA0003C1Z3', 'Farah Siddiqui', 'Hyderabad', 30],
  ['Kaveri Auto Components', 'Automotive Manufacturing', '33AAAAA0004D1Z2', 'Dinesh Raghavan', 'Chennai', 45],
  ['Arogya Multispeciality Hospital', 'Healthcare', '27AAAAA0005E1Z1', 'Dr. Meera Joshi', 'Mumbai', 15],
]

// title, company, skill, needed, shift, site, rate, start offset, end offset (days from this Monday), active workers
const REQUIREMENTS = [
  ['Forklift operators for inbound dock', 'C01', 'Forklift Operator', 2, 'Morning', 'Chakan Warehouse, Gate 2', 950, -56, 60, [1, 2]],
  ['Loading and unloading crew', 'C01', 'Helper', 4, 'Evening', 'Chakan Warehouse, Bay 5', 650, -56, 45, [3, 4]],
  ['Canteen cooks', 'C02', 'Cook', 2, 'Morning', 'Peenya Plant Canteen', 850, -56, 75, [5, 6]],
  ['Night security guards', 'C03', 'Security', 4, 'Night', 'Gachibowli Tower B', 720, -56, 90, [7, 8]],
  ['Office housekeeping staff', 'C03', 'Housekeeping', 3, 'Morning', 'Gachibowli Tower A', 600, -56, 90, [9]],
  ['Maintenance electricians', 'C04', 'Electrician', 2, 'Morning', 'Oragadam Plant 1', 1050, -56, 40, [10]],
  ['Ward housekeeping staff', 'C05', 'Housekeeping', 3, 'Evening', 'Andheri East Main Block', 620, -56, 60, [11]],
  ['Main gate security', 'C05', 'Security', 2, 'Night', 'Andheri East Main Gate', 750, 3, 95, []],
  ['Production line helpers', 'C04', 'Helper', 5, 'Morning', 'Oragadam Plant 2', 640, 7, 70, []],
  ['Festive season dispatch helpers', 'C01', 'Helper', 2, 'Morning', 'Chakan Warehouse, Dispatch', 630, -28, -16, []],
]

// Finished assignments: worker, requirement, start, end, rating (null = client has not rated yet)
const PAST_DEPLOYMENTS = [
  [12, 'R010', -28, -16, null, ''],
  [13, 'R010', -28, -16, 5, 'Reliable and quick on the dispatch line.'],
  [25, 'R003', -110, -58, null, ''],
  [20, 'R004', -100, -58, 3, 'Late on a few nights.'],
  [14, 'R006', -115, -58, null, ''],
  [15, 'R007', -95, -58, 4, 'Good with ward hygiene protocol.'],
]

const DEMO_WORKER_ID = 'W001'
const HISTORY_WEEKS = 8
const LATE_JOINER = 4 // starts this week, so the deployment trend has something to show
const CURRENT_WEEK_RECORDS = 40

function shiftTime(time, deltaMinutes) {
  const [h, m] = time.split(':').map(Number)
  const total = (h * 60 + m + deltaMinutes + 1440) % 1440
  return `${pad(Math.floor(total / 60), 2)}:${pad(total % 60, 2)}`
}

export function createSeed() {
  const rand = mulberry32(20)
  const int = (min, max) => min + Math.floor(rand() * (max - min + 1))
  const today = todayISO()
  const thisWeek = weekStartOf(today)
  const now = Date.now()
  const hoursAgo = (h) => now - h * 3600000

  const companies = COMPANIES.map(([name, industry, gst, contact, city, paymentTerms], i) => ({
    id: `C${pad(i + 1, 2)}`, name, industry, gst, contact, city, paymentTerms, status: 'Active', phone: `99999100${pad(i + 1, 2)}`,
  }))

  const requirements = REQUIREMENTS.map(
    ([title, companyId, skill, needed, shift, site, rate, start, end], i) => ({
      id: `R${pad(i + 1, 3)}`, title, companyId, skill, needed, shift, site, rate,
      city: companies.find((c) => c.id === companyId).city,
      startDate: addDays(thisWeek, start), endDate: addDays(thisWeek, end),
      status: i === 9 ? 'Closed' : 'Open', createdAt: hoursAgo(24 * (40 - i)),
    }),
  )

  const deployments = []
  const deploy = (n, requirementId, startDate, endDate, status, rating = null, feedback = '') =>
    deployments.push({
      id: `D${pad(deployments.length + 1, 3)}`, workerId: `W${pad(n, 3)}`, requirementId, startDate, endDate, status, rating, feedback,
    })
  REQUIREMENTS.forEach((row, i) =>
    row[9].forEach((n) => deploy(n, requirements[i].id, n === LATE_JOINER ? thisWeek : requirements[i].startDate, requirements[i].endDate, 'Active')),
  )
  PAST_DEPLOYMENTS.forEach(([n, req, start, end, rating, feedback]) =>
    deploy(n, req, addDays(thisWeek, start), addDays(thisWeek, end), 'Completed', rating, feedback),
  )
  for (const r of requirements) {
    r.status = requirementStatus(r, deployments.filter((d) => d.requirementId === r.id && d.status === 'Active').length)
  }

  const busy = new Set(deployments.filter((d) => d.status === 'Active').map((d) => d.workerId))
  const workers = WORKERS.map(([name, city, skills, experience, rating, kyc], i) => {
    const id = `W${pad(i + 1, 3)}`
    return {
      id, name, city, skills, experience, rating, kyc,
      phone: `99999000${pad(i + 1, 2)}`,
      ratingCount: int(4, 20),
      availability: busy.has(id) ? 'Busy' : 'Available',
      bankLast4: String(int(1000, 9999)),
      bankName: ['State Bank of India', 'Bank of Baroda', 'Canara Bank', 'HDFC Bank'][i % 4],
      uan: `1009${pad(int(0, 99999999), 8)}`,
      esiNumber: `3100${pad(int(0, 999999), 6)}`,
      joinedAt: i >= 22 ? addDays(today, -int(1, 6)) : addDays(today, -int(60, 900)),
      documents: DOCUMENT_TYPES.map((type, d) => {
        const missing = kyc === 'Pending' && d === 3
        const expired = d === 3 && (kyc === 'Rejected' || i % 7 === 2)
        return {
          type,
          fileName: missing ? null : `${type.toLowerCase().replaceAll(' ', '-')}.pdf`,
          status: missing ? null : expired ? 'Expired' : kyc === 'Pending' ? 'Pending' : 'Verified',
        }
      }),
    }
  })

  // ---- Attendance ----
  const attendance = []
  const addRecord = (deployment, date, approval) => {
    const req = requirements.find((r) => r.id === deployment.requirementId)
    const shift = SHIFTS[req.shift]
    const roll = rand()
    const isToday = date === today
    const status = isToday || roll > 0.15 ? 'Present' : roll > 0.07 ? 'Half-day' : 'Absent'
    const worked = status !== 'Absent'
    // Today's shift may still be running, in which case there is no check-out yet.
    const overnight = shift.end < shift.start
    // Some full days run 1 to 3 hours over the 8-hour shift.
    const overtime = !isToday && status === 'Present' && rand() < 0.18 ? int(1, 3) : 0
    const finished = !isToday || (!overnight && nowTime() >= shift.end)
    attendance.push({
      id: `A${pad(attendance.length + 1, 4)}`,
      workerId: deployment.workerId, requirementId: req.id, companyId: req.companyId, date, rate: req.rate, status,
      checkIn: worked ? shiftTime(shift.start, isToday ? 0 : int(-12, 14)) : null,
      checkOut: worked && finished ? shiftTime(shift.end, status === 'Half-day' ? -240 : isToday ? 0 : overtime * 60 + int(0, 15)) : null,
      overtime,
      geo: worked ? (rand() < 0.1 ? 'Outside' : 'Inside') : null,
      selfie: worked && rand() > 0.06,
      approval, disputeReason: '', invoiceId: null, payoutId: null,
    })
  }

  // Finished weeks give the invoices and payslips some history (Sunday is the weekly off).
  const worksOn = (d, date) => date >= d.startDate && date <= d.endDate && d.status !== 'Replaced'
  for (let offset = -7 * HISTORY_WEEKS; offset < 0; offset++) {
    const date = addDays(thisWeek, offset)
    if (parseISO(date).getDay() === 0) continue
    deployments.filter((d) => worksOn(d, date)).forEach((d) => addRecord(d, date, 'Approved'))
  }

  // Current week: up to 40 records, never dated in the future. Today only includes shifts that have
  // started, and skips the demo worker so that their check-in can be tried out.
  const active = deployments.filter((d) => d.status === 'Active')
  const slotsByDay = []
  for (let date = thisWeek; date <= today; date = addDays(date, 1)) {
    if (parseISO(date).getDay() === 0) continue
    slotsByDay.push(
      active
        .filter((d) => {
          const req = requirements.find((r) => r.id === d.requirementId)
          return date < today || (d.workerId !== DEMO_WORKER_ID && nowTime() >= SHIFTS[req.shift].start)
        })
        .map((d) => ({ d, date })),
    )
  }
  let excess = slotsByDay.flat().length - CURRENT_WEEK_RECORDS
  // Removed slots become rostered days off, spread over the days and rotated across workers.
  for (let i = 0; excess > 0; i++, excess--) {
    const day = slotsByDay[i % slotsByDay.length]
    day.splice((i * 3 + 1) % day.length, 1)
  }
  slotsByDay.flat().forEach(({ d, date }) =>
    addRecord(d, date, date < today && date <= addDays(thisWeek, 1) ? 'Approved' : 'Pending'),
  )

  const settings = { ...DEFAULT_SETTINGS }
  const state = {
    workers, companies, requirements, deployments, attendance, settings,
    invoices: [], payouts: [], offers: [], complaints: [], activity: [], notifications: [],
    enquiries: [
      { id: 'E002', name: 'Rohit Bansal', email: 'rohit@example.com', phone: '', topic: 'I need workers', message: 'We are opening a small warehouse in Pune next month and need six helpers for the morning shift.', createdAt: hoursAgo(4), replied: false },
      { id: 'E001', name: 'Meena Joseph', email: 'meena@example.com', phone: '9999912345', topic: 'Report a fake job offer', message: 'Someone asked me for ₹1,500 as a uniform deposit and used your company name.', createdAt: hoursAgo(30), replied: true },
    ],
  }

  // ---- Invoices ---- last week is left un-invoiced for C01 and C02 so the generator has something to do.
  for (let week = -HISTORY_WEEKS; week <= -1; week++) {
    const weekStart = addDays(thisWeek, week * 7)
    for (const company of companies) {
      if (week === -1 && ['C01', 'C02'].includes(company.id)) continue
      const { records, awaitingApproval, ...figures } = invoiceDraft(state, company.id, weekStart)
      if (!records.length) continue
      const paid = week <= -3
      const issueDate = addDays(weekStart, 7)
      const id = `I${pad(state.invoices.length + 1, 4)}`
      state.invoices.push({
        id, number: `WFC-${pad(state.invoices.length + 1, 4)}`, companyId: company.id, weekStart, issueDate,
        dueDate: addDays(issueDate, company.paymentTerms), ...figures,
        status: paid ? 'Paid' : 'Pending', paidDate: paid ? addDays(issueDate, 5) : null,
      })
      records.forEach((r) => { r.invoiceId = id })
    }
  }

  // ---- Payouts ---- last week is approved but unpaid.
  for (let week = -HISTORY_WEEKS; week <= -2; week++) {
    const weekStart = addDays(thisWeek, week * 7)
    for (const worker of workers) {
      const slip = pendingPayslip(state, worker.id, weekStart)
      if (!slip) continue
      const id = `P${pad(state.payouts.length + 1, 4)}`
      const { recordIds, ...figures } = slip
      state.payouts.push({ ...figures, id, status: 'Paid', paidDate: addDays(weekStart, 8) })
      attendance.filter((r) => recordIds.includes(r.id)).forEach((r) => { r.payoutId = id })
    }
  }

  state.offers = [
    ['W001', 'R002'], ['W012', 'R002'], ['W013', 'R002'], ['W016', 'R008'], ['W014', 'R006'], ['W018', 'R009'], ['W019', 'R009'], ['W020', 'R004'],
  ].map(([workerId, requirementId], i) => ({
    id: `O${pad(i + 1, 3)}`, workerId, requirementId, status: 'Pending', createdAt: hoursAgo(5 + i * 7),
  }))

  const complaint = (i, data) => ({
    id: `CMP-${pad(i, 3)}`, workerId: null, companyId: null, deploymentId: null, attendanceId: null, resolution: '', ...data,
    history: ['Open', 'In Progress', 'Resolved']
      .slice(0, { Open: 1, 'In Progress': 2, Resolved: 3 }[data.status])
      .map((status, step) => ({ status, at: data.createdAt + step * 9 * 3600000 })),
  })
  state.complaints = [
    complaint(1, { raisedBy: 'Worker', workerId: 'W001', type: 'Payment', subject: 'Overtime not shown in payslip', description: 'I worked two extra hours on Saturday but cannot see it in my payslip.', status: 'Open', createdAt: hoursAgo(20) }),
    complaint(2, { raisedBy: 'Worker', workerId: 'W009', companyId: 'C03', type: 'Site safety', subject: 'No gloves at Tower A', description: 'Cleaning staff have not been given gloves this week.', status: 'In Progress', createdAt: hoursAgo(52) }),
    complaint(3, { raisedBy: 'Company', workerId: 'W008', companyId: 'C03', type: 'Late arrival', subject: 'Late handover at Tower B', description: 'The guard reached the site 25 minutes late on two nights.', status: 'Open', createdAt: hoursAgo(75) }),
    complaint(4, { raisedBy: 'Worker', workerId: 'W001', type: 'Attendance', subject: 'Check-in shown as outside site', description: 'GPS showed outside although I was at Gate 2.', status: 'Resolved', resolution: 'Location corrected with the site supervisor.', createdAt: hoursAgo(240) }),
    complaint(5, { raisedBy: 'Worker', workerId: 'W011', companyId: 'C05', type: 'Supervisor conduct', subject: 'Break time not given', description: 'No tea break during the evening shift.', status: 'Open', createdAt: hoursAgo(98) }),
  ]

  state.activity = [
    ['worker', 'Kavita Patil uploaded KYC documents', 0.04],
    ['requirement', 'Arogya Multispeciality Hospital posted Main gate security', 9],
    ['complaint', 'Ramesh Kumar raised: Overtime not shown in payslip', 20],
    ['invoice', `Invoice ${state.invoices.at(-1).number} sent to Arogya Multispeciality Hospital`, 27],
    ['worker', 'KYC approved for Selvi Murthy', 46],
    ['payout', 'Weekly payouts released to 11 workers', 70],
  ].map(([type, text, hours], i) => ({ id: `ACT${i}`, type, text, at: hoursAgo(hours) }))

  const lastWeek = addDays(thisWeek, -14)
  state.notifications = [
    ['worker', 'W001', 'payslipReady', { week: lastWeek }, '/worker/earnings', 3, false],
    ['worker', 'W001', 'newOffer', { title: 'Loading and unloading crew' }, '/worker/offers', 5, false],
    ['worker', 'W001', 'issueResolved', { subject: 'Check-in shown as outside site' }, '/worker/help', 220, true],
    ['company', 'C01', 'text', { text: 'Your invoice for last week will be ready soon. Please approve any open attendance.' }, '/company/attendance', 4, false],
    ['company', 'C01', 'text', { text: `Invoice ${state.invoices.filter((i) => i.companyId === 'C01').at(-1).number} is due for payment.` }, '/company/invoices', 30, false],
    ['admin', null, 'text', { text: '4 workers are waiting for KYC approval.' }, '/admin/workers', 1, false],
    ['admin', null, 'text', { text: 'Ramesh Kumar raised a payment issue.' }, '/admin/complaints', 20, false],
    ['admin', null, 'text', { text: 'Last week is approved. Payouts are ready to release.' }, '/admin/payouts', 26, true],
  ].map(([role, userId, kind, params, to, hours, read], i) => ({ id: `N${i}`, role, userId, kind, params, to, at: hoursAgo(hours), read }))

  return state
}
