import Faq from '../../components/ui/Faq'
import { PageBanner, SectionTitle, TalkToUs, WIDTH } from './parts'
import Site from './Site'
import WorkingDay from './WorkingDay'

const FAQS = [
  ['How quickly can workers start?', 'Most requirements in our active cities are filled within 48 hours. You can see each worker as soon as they are assigned.'],
  ['Do workers pay anything to join?', 'No. Joining, training and job offers are free for workers. Anyone asking for a fee in our name is not from WorkForce Connect.'],
  ['What do companies pay for?', 'Approved days and overtime at the daily rate you set, plus a service margin and GST. There are no joining fees.'],
  ['How do workers get paid?', 'Every week, straight to their bank account, with a payslip that shows PF, ESI and every deduction.'],
  ['What if I disagree with an attendance record?', 'Dispute it with a reason. It stays off your invoice until our team has settled it.'],
  ['What if someone does not work out?', 'Use “Request replacement” next to the worker’s name. They stay on site until we arrange someone else.'],
]

export default function HowItWorks() {
  return (
    <Site title="How it works">
      <PageBanner title="How it works" text="Follow one shift, from the site gate to the worker’s bank account." />
      <section className={`${WIDTH} py-16 lg:py-20`}>
        <SectionTitle title="Five steps, one record" text="You post a requirement and we match verified workers. From there, every day of work moves through the same steps." />
        <WorkingDay />
      </section>
      <section id="faq" className="scroll-mt-20 bg-raised">
        <div className={`${WIDTH} grid gap-8 py-16 lg:grid-cols-[2fr_3fr] lg:py-20`}>
          <SectionTitle title="Common questions" text="If yours is not here, send us a message." />
          <Faq items={FAQS} />
        </div>
      </section>
      <TalkToUs />
    </Site>
  )
}
