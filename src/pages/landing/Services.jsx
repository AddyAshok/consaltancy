import { Link } from 'react-router-dom'
import { ArrowRight, Check, FileCheck2, PartyPopper, Repeat, ShieldCheck, Users } from 'lucide-react'

const SERVICES = [
  [Users, 'Contract crews', 'Long-running teams for plants, warehouses, offices and hospitals.', ['Matched by skill, distance and rating', 'One daily rate, agreed at the start', 'See each worker’s track record'], ['Build a crew', '/login?role=company'], 'bg-teal text-white', 'text-hivis'],
  [PartyPopper, 'Seasonal hiring', 'Extra hands for festive dispatch, harvest and shutdown periods.', ['Clear start and end dates', 'Day, evening and night shifts', 'Hours above 8 counted as overtime'], ['Plan a busy season', '/insights/plan-a-seasonal-crew'], 'bg-hivis text-teal', 'text-teal'],
  [Repeat, 'Quick replacements', 'When someone is not the right fit, ask for a change in one step.', ['Request it next to the worker’s name', 'They stay until cover is arranged', 'Follow the status as it moves'], ['See how it works', '/#how'], 'bg-[#f1e2c4] text-[#0d3b3b]', 'text-[#0d3b3b]'],
  [FileCheck2, 'Payroll and billing', 'Approved days become payslips for workers and one GST invoice for you.', ['PF, ESI and professional tax worked out', 'Payslips to download as PDF', 'Margin and tax on separate lines'], ['Estimate the cost', '/#cost'], 'bg-[#1d6b66] text-white', 'text-hivis'],
  [ShieldCheck, 'Checks before day one', 'Every worker is verified before they can be assigned to a site.', ['Aadhaar and PAN', 'Police verification, with its status', 'Bank account in the worker’s own name'], ['Ask about our checks', '/#contact'], 'bg-[#0a2e2e] text-white', 'text-hivis'],
]

/** On large screens each card sticks a little lower than the last, so they stack as you scroll. */
export default function Services() {
  return (
    <ol className="mt-12 space-y-6 lg:space-y-10">
      {SERVICES.map(([Icon, title, text, points, [cta, to], color, accent], i) => (
        <li key={title} className="lg:sticky" style={{ top: `${96 + i * 18}px` }}>
          <article className={`grid gap-8 rounded-3xl p-7 shadow-[0_-8px_30px_rgb(10_46_46/0.12)] sm:p-10 lg:min-h-96 lg:grid-cols-[3fr_2fr] lg:p-14 ${color}`}>
            <div className="flex flex-col items-start">
              <h3 className="display text-3xl font-extrabold sm:text-5xl">{title}</h3>
              <p className="mt-4 max-w-md text-lg opacity-90">{text}</p>
              <Link to={to} className="group mt-8 inline-flex items-center gap-2 text-lg font-semibold underline decoration-2 underline-offset-6 lg:mt-auto">{cta}<ArrowRight size={20} className="transition-transform group-hover:translate-x-1.5" aria-hidden /></Link>
            </div>
            <div className="flex flex-col justify-between gap-8">
              <Icon size={72} strokeWidth={1.4} className={`hidden lg:block lg:self-end ${accent}`} aria-hidden />
              <ul className="divide-y divide-current/20 border-y border-current/20">
                {points.map((point) => <li key={point} className="flex items-center gap-3 border-current/20 py-3.5 font-medium"><Check size={20} className={`shrink-0 ${accent}`} aria-hidden />{point}</li>)}
              </ul>
            </div>
          </article>
        </li>
      ))}
    </ol>
  )
}
