import Button from '../../components/Button'
import { Input, Select } from '../../components/Field'
import { Modal } from '../../components/Modal'
import { CITIES } from '../../data/constants'
import { useStore } from '../../store/useStore'
import { toast } from '../../store/useToast'
import { useForm } from '../../utils/useForm'
import { gst, normalisePhone, phone, required } from '../../utils/validation'

const SCHEMA = {
  name: [required('Company name')],
  industry: [required('Industry')],
  gst: [required('GSTIN'), gst],
  contact: [required('Contact person')],
  phone: [required('Phone'), phone],
  city: [required('City')],
}
const BLANK = { name: '', industry: '', gst: '', contact: '', phone: '', city: '', paymentTerms: 30 }

export default function CompanyForm({ company, onClose }) {
  const saveCompany = useStore((s) => s.saveCompany)
  const { bind, submit } = useForm(company ?? BLANK, SCHEMA)

  const save = submit((values) => {
    saveCompany({
      ...values,
      name: values.name.trim(),
      gst: values.gst.trim().toUpperCase(),
      phone: normalisePhone(values.phone),
      paymentTerms: Number(values.paymentTerms),
    })
    toast.success(company ? 'Company updated' : 'Company added')
    onClose()
  })

  return (
    <Modal
      title={company ? 'Edit company' : 'Add company'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="company-form">{company ? 'Save changes' : 'Add company'}</Button>
        </>
      }
    >
      <form id="company-form" noValidate onSubmit={save} className="grid gap-4 sm:grid-cols-2">
        <Input label="Company name" className="sm:col-span-2" {...bind('name')} />
        <Input label="Industry" {...bind('industry')} />
        <Input label="GSTIN" placeholder="27AAAAA0000A1Z5" {...bind('gst')} />
        <Input label="Contact person" {...bind('contact')} />
        <Input label="Phone" type="tel" inputMode="tel" {...bind('phone')} />
        <Select label="City" placeholder="Select a city" options={CITIES} {...bind('city')} />
        <Select label="Payment terms" options={[7, 15, 30, 45, 60].map((d) => [d, `Net ${d} days`])} {...bind('paymentTerms')} />
      </form>
    </Modal>
  )
}
