import { useNavigate } from 'react-router-dom'
import Button from '../../components/Button'
import Card from '../../components/Card'
import { Input, Select } from '../../components/Field'
import PageHeader from '../../components/PageHeader'
import { CITIES, SHIFTS, SKILLS, shiftLabel } from '../../data/constants'
import { toast } from '../../store/useToast'
import { addDays, todayISO } from '../../utils/dates'
import { useForm } from '../../utils/useForm'
import { positive, positiveInt, required } from '../../utils/validation'
import { useCompany } from './useCompany'

const SCHEMA = {
  title: [required('Title')],
  skill: [required('Skill')],
  needed: [required('Number of workers'), positiveInt('Number of workers')],
  rate: [required('Rate per day'), positive('Rate per day')],
  site: [required('Site address')],
  city: [required('City')],
  startDate: [required('Start date'), (v) => (v < todayISO() ? 'Start date cannot be in the past' : null)],
  endDate: [required('End date'), (v, all) => (v < all.startDate ? 'End date must be on or after the start date' : null)],
}

export default function PostRequirement() {
  const { state, company } = useCompany()
  const navigate = useNavigate()
  const { bind, submit } = useForm(
    {
      title: '', skill: '', needed: '', shift: 'Morning', site: '', city: CITIES.includes(company.city) ? company.city : '',
      startDate: addDays(todayISO(), 1), endDate: addDays(todayISO(), 30), rate: '',
    },
    SCHEMA,
  )
  const post = submit((v) => {
    state.postRequirement({ ...v, title: v.title.trim(), site: v.site.trim(), needed: Number(v.needed), rate: Number(v.rate), companyId: company.id })
    toast.success('Requirement posted')
    navigate('/company/requirements')
  })

  return (
    <div className="max-w-3xl">
      <PageHeader title="Post requirement" description="Tell us who you need. We match and deploy available workers." />
      <Card>
        <form noValidate onSubmit={post} className="grid gap-4 sm:grid-cols-2">
          <Input label="Title" placeholder="Night guards for main gate" className="sm:col-span-2" {...bind('title')} />
          <Select label="Skill" placeholder="Select a skill" options={SKILLS} {...bind('skill')} />
          <Input label="Number of workers" type="number" min="1" inputMode="numeric" {...bind('needed')} />
          <Select label="Shift" options={Object.keys(SHIFTS).map((s) => [s, shiftLabel(s)])} {...bind('shift')} />
          <Input label="Rate per day (₹)" type="number" min="1" inputMode="decimal" hint="Daily wage per worker, before platform margin and GST" {...bind('rate')} />
          <Input label="Site address" placeholder="Building, gate or bay" {...bind('site')} />
          <Select label="City" placeholder="Select a city" options={CITIES} {...bind('city')} />
          <Input label="Start date" type="date" min={todayISO()} {...bind('startDate')} />
          <Input label="End date" type="date" min={todayISO()} {...bind('endDate')} />
          <div className="flex justify-end gap-2 border-t pt-4 sm:col-span-2">
            <Button variant="secondary" onClick={() => navigate('/company/requirements')}>Cancel</Button>
            <Button type="submit">Post requirement</Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
