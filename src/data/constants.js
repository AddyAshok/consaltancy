export const SKILLS = ['Security', 'Housekeeping', 'Electrician', 'Helper', 'Forklift Operator', 'Cook']

export const CITIES = ['Pune', 'Mumbai', 'Bengaluru', 'Hyderabad', 'Chennai']

export const SHIFTS = {
  Morning: { start: '06:00', end: '14:00' },
  Evening: { start: '14:00', end: '22:00' },
  Night: { start: '22:00', end: '06:00' },
}

/** The staffing company shown on invoices and payslips. */
export const ISSUER = {
  name: 'WorkForce Connect',
  address: '4th Floor, Deccan Business Centre, Shivajinagar, Pune 411005',
  gst: '27AAAAA9999Z1Z9',
  email: 'hello@workforceconnect.example',
}

export const DOCUMENT_TYPES = ['Aadhaar card', 'PAN card', 'Bank passbook', 'Police verification']

export const ISSUE_TYPES = ['Payment', 'Attendance', 'Site safety', 'Supervisor conduct', 'Other']

export const FAKE_OFFER_TOPIC = 'Report a fake job offer'
export const ENQUIRY_TOPICS = ['I need workers', 'I am looking for work', 'Pay or payslip question', FAKE_OFFER_TOPIC, 'Something else']

export const shiftLabel = (shift) => `${shift} (${SHIFTS[shift].start}–${SHIFTS[shift].end})`
