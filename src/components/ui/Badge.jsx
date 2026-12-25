const TONES = {
  green: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-300',
  amber: 'bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-300',
  red: 'bg-red-100 text-red-900 dark:bg-red-500/15 dark:text-red-300',
  blue: 'bg-sky-100 text-sky-900 dark:bg-sky-500/15 dark:text-sky-300',
  grey: 'bg-raised text-muted',
}

// One place decides the colour of every status in the app.
const STATUS_TONE = {
  Verified: 'green', Available: 'green', Present: 'green', Approved: 'green', Filled: 'green', Paid: 'green',
  Resolved: 'green', Accepted: 'green', Active: 'green', Inside: 'green',
  Pending: 'amber', 'Partially Filled': 'amber', 'Half-day': 'amber', 'In Progress': 'amber', 'On shift': 'amber',
  Rejected: 'red', Absent: 'red', Disputed: 'red', Outside: 'red', Expired: 'red',
  Open: 'blue', Upcoming: 'blue',
  Inactive: 'grey', Declined: 'red', Busy: 'grey', Closed: 'grey', Completed: 'grey', Replaced: 'grey', 'Position filled': 'grey',
}

export default function Badge({ status, tone, children }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${TONES[tone ?? STATUS_TONE[status] ?? 'grey']}`}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {children ?? status}
    </span>
  )
}
