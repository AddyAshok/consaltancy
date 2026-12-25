import cover from '../assets/photos/cover.webp'
import crew from '../assets/photos/crew.webp'
import meeting from '../assets/photos/meeting.webp'
import season from '../assets/photos/season.webp'
import vests from '../assets/photos/vests.webp'

export const SERVICES = [
  { id: 'contract-crews', name: 'Contract crews', photo: crew, line: 'Long-running teams for plants, warehouses, offices and hospitals', text: 'Tell us the skill, the shift and the site. We rank verified workers by skill, distance and rating, and you can see each person’s track record before and after they join.', points: ['One daily rate, agreed at the start', 'Day, evening and night shifts', 'Attendance and punctuality for every worker'], cta: ['Build a crew', '/login?role=company'] },
  { id: 'seasonal-hiring', name: 'Seasonal hiring', photo: season, line: 'Extra hands for festive dispatch, harvest and shutdown periods', text: 'Busy weeks are easier when the crew is booked early. Set clear start and end dates, choose how many people you need and watch the positions fill.', points: ['Clear start and end dates', 'Progress shown as positions fill', 'Hours above 8 counted as overtime'], cta: ['Plan a busy season', '/insights/plan-a-seasonal-crew'] },
  { id: 'replacements', name: 'Quick replacements', photo: cover, line: 'A simple way to ask for a change when the fit is not right', text: 'Send the request from the worker’s name in your account and tell us why. They stay on site until cover is arranged, so the shift is never left empty.', points: ['One step from your requirements page', 'No gap in cover', 'Status you can follow'], cta: ['See how it works', '/how-it-works'] },
  { id: 'payroll-billing', name: 'Payroll and billing', photo: meeting, line: 'Payslips for workers and one weekly GST invoice for you', text: 'Both come from the same approved days, so they always agree. Workers see every deduction, and you see wages, margin and tax on separate lines.', points: ['PF, ESI and professional tax worked out', 'Payslips to download as PDF', 'Invoices with receipts'], cta: ['Estimate the cost', '/services#cost'] },
  { id: 'worker-checks', name: 'Worker checks', photo: vests, line: 'Documents verified before anyone is assigned to a site', text: 'Every worker goes through the same checks. Each document has a clear status, so an expired one is easy to spot and renew.', points: ['Aadhaar and PAN', 'Police verification, with its status', 'Bank account in the worker’s own name'], cta: ['Ask about our checks', '/contact'] },
]
