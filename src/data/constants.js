export const SKILLS = ['Security', 'Housekeeping', 'Electrician', 'Helper', 'Forklift Operator', 'Cook']

export const CITIES = ['Pune', 'Mumbai', 'Bengaluru', 'Hyderabad', 'Chennai']

export const SHIFTS = {
  Morning: { start: '06:00', end: '14:00' },
  Evening: { start: '14:00', end: '22:00' },
  Night: { start: '22:00', end: '06:00' },
}

export const DOCUMENT_TYPES = ['Aadhaar card', 'PAN card', 'Bank passbook', 'Police verification']

export const ISSUE_TYPES = ['Payment', 'Attendance', 'Site safety', 'Supervisor conduct', 'Other']

export const shiftLabel = (shift) => `${shift} (${SHIFTS[shift].start}–${SHIFTS[shift].end})`
