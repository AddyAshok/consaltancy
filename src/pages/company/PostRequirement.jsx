import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Details from '../../components/ui/Details'
import { Input, Select } from '../../components/ui/Field'
import JobBrief from '../../components/ui/JobBrief'
import PageHeader from '../../components/ui/PageHeader'
import ProgressBar from '../../components/ui/ProgressBar'
import { CITIES, SHIFTS, SKILLS, shiftLabel } from '../../data/constants'
import { rateRange } from '../../data/skills'
import { useForm } from '../../hooks/useForm'
import { toast } from '../../store/useToast'
import { calcInvoice, round2 } from '../../utils/calculations'
import { addDays, formatDate, todayISO } from '../../utils/dates'
import { formatINR, plural } from '../../utils/format'
import { positive, positiveInt, required } from '../../utils/validation'
import { useCompany } from './useCompany'

const SCHEMA = {
  title: [required('Title')],
  skill: [required('Skill')],
  needed: [required('Number of workers'), positiveInt('Number of workers')],
  site: [required('Site address')],
  city: [required('City')],
  startDate: [required('Start date'), (v) => (v < todayISO() ? 'Start date cannot be in the past' : null)],
  endDate: [required('End date'), (v, all) => (v < all.startDate ? 'End date must be on or after the start date' : null)],
  rate: [required('Rate per day'), positive('Rate per day')],
}
const STEPS = [
  ['Role details', ['title', 'skill', 'needed']],
  ['Shift and location', ['site', 'city', 'startDate', 'endDate']],
  ['Rate and review', ['rate']],
]

export default function PostRequirement() {
  const { state, company } = useCompany()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const { bind, submit, submitting, check, values } = useForm(
    {
      title: '', skill: '', needed: '', shift: 'Morning', site: '', city: CITIES.includes(company.city) ? company.city : '',
      startDate: addDays(todayISO(), 1), endDate: addDays(todayISO(), 30), rate: '',
    },
    SCHEMA,
  )
  const last = step === STEPS.length - 1
  const post = submit((v) => {
    state.postRequirement({ ...v, title: v.title.trim(), site: v.site.trim(), needed: Number(v.needed), rate: Number(v.rate), companyId: company.id })
    toast.success('Requirement posted. We have started matching workers.')
    navigate('/company/requirements')
  })
  const onSubmit = (e) => {
    if (last) return post(e)
    e.preventDefault()
    if (check(STEPS[step][1])) setStep(step + 1)
  }
  const dailyWages = Number(values.rate) > 0 ? round2(values.needed * values.rate) : 0

  return (
    <div className="max-w-3xl">
      <PageHeader title="Post requirement" description="Three short steps. Most clients finish in under two minutes." />
      <div className="mb-5">
        <ol className="mb-3 grid grid-cols-3 gap-2 text-sm">
          {STEPS.map(([label], i) => (
            <li key={label} aria-current={i === step ? 'step' : undefined} className={`flex items-center gap-2 ${i <= step ? 'font-semibold' : 'text-muted'}`}>
              <span className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${i <= step ? 'bg-hivis text-teal' : 'bg-line'}`}>{i < step ? <Check size={14} aria-hidden /> : i + 1}</span>
              <span className={i === step ? '' : 'max-sm:sr-only'}>{label}</span>
            </li>
          ))}
        </ol>
        <ProgressBar label="Form progress" value={step + 1} max={STEPS.length} />
      </div>
      <Card>
        <form noValidate onSubmit={onSubmit}>
          <div key={step} className="rise grid gap-5 sm:grid-cols-2">
            {step === 0 && (
              <>
                <Input label="Title" placeholder="Night guards for main gate" hint="A short name your team will recognise" className="sm:col-span-2" {...bind('title')} />
                <Select label="Skill" placeholder="Select a skill" options={SKILLS} {...bind('skill')} />
                <Input label="Number of workers" type="number" min="1" inputMode="numeric" placeholder="5" {...bind('needed')} />
                {values.skill && <div key={values.skill} className="rise rounded-xl bg-raised p-5 sm:col-span-2"><JobBrief skill={values.skill} gearLabel="Workers will bring" /></div>}
              </>
            )}
            {step === 1 && (
              <>
                <Select label="Shift" options={Object.keys(SHIFTS).map((s) => [s, shiftLabel(s)])} className="sm:col-span-2" {...bind('shift')} />
                <Input label="Site address" placeholder="Building, gate or bay" hint="Workers see this on their assignment card" {...bind('site')} />
                <Select label="City" placeholder="Select a city" options={CITIES} {...bind('city')} />
                <Input label="Start date" type="date" min={todayISO()} {...bind('startDate')} />
                <Input label="End date" type="date" min={values.startDate} {...bind('endDate')} />
              </>
            )}
            {last && (
              <>
                <Input label="Rate per day (₹)" type="number" min="1" inputMode="decimal" placeholder="750" hint={`Typical for ${values.skill.toLowerCase()} work: ₹${rateRange(values.skill)}`} {...bind('rate')} />
                <div className="rounded-xl bg-raised p-4 text-sm">
                  <p className="text-muted">Estimated cost per full day</p>
                  <p className="mt-1 text-xl font-bold">{formatINR(calcInvoice(dailyWages, state.settings).total)}</p>
                  <p className="mt-1 text-xs text-muted">For {plural(Number(values.needed), 'worker')}, with service margin and GST</p>
                </div>
                <section className="border-t pt-5 sm:col-span-2">
                  <h2 className="mb-4 text-lg font-semibold">Check the details</h2>
                  <Details
                    className="grid-cols-2 sm:grid-cols-3"
                    items={[
                      ['Title', values.title], ['Skill', values.skill], ['Workers', values.needed], ['Shift', shiftLabel(values.shift)],
                      ['Location', `${values.site}, ${values.city}`], ['Dates', `${formatDate(values.startDate)} to ${formatDate(values.endDate)}`],
                    ]}
                  />
                </section>
              </>
            )}
          </div>
          <div className="mt-6 flex justify-between gap-2 border-t pt-5">
            {step ? <Button variant="secondary" icon={ArrowLeft} onClick={() => setStep(step - 1)}>Back</Button> : <Button variant="secondary" onClick={() => navigate('/company/requirements')}>Cancel</Button>}
            {/* Keys stop React from turning the Next button into the submit button mid-click. */}
            {last ? <Button key="post" type="submit" loading={submitting}>Post requirement</Button> : <Button key="next" type="submit">Next <ArrowRight size={16} aria-hidden /></Button>}
          </div>
        </form>
      </Card>
    </div>
  )
}
