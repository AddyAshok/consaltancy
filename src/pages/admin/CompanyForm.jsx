import Button from '../../components/ui/Button'
import { Input, Select } from '../../components/ui/Field'
import { Modal } from '../../components/ui/Modal'
import { CITIES } from '../../data/constants'
import { useStore } from '../../store/useStore'
import { toast } from '../../store/useToast'
import { useForm } from '../../hooks/useForm'
import { gst, normalisePhone, phone, required } from '../../utils/validation'

const SCHEMA = {
  name: [required('Company name')],
  industry: [required('Industry')],
  gst: [required('GSTIN'), gst],
  contact: [required('Contact person')],
  phone: [required('Phone'), phone],
  city: [required('City')],
}
const BLANK = { name: '', industry: '', gst: '', contact: '', phone: '', city: '', paymentTerms: 30, status: 'Active' }

export default function CompanyForm({ company, onClose }) {
  const saveCompany = useStore((s) => s.saveCompany)
  const { bind, submit, submitting } = useForm(company ?? BLANK, SCHEMA)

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
          <Button type="submit" loading={submitting} form="company-form">{company ? 'Save changes' : 'Add company'}</Button>
        </>
      }
    >
      <form id="company-form" noValidate onSubmit={save} className="grid gap-4 sm:grid-cols-2">
        <Input label="Company name" className="sm:col-span-2" {...bind('name')} />
        <Input label="Industry" placeholder="Warehousing, hospital, hotel" {...bind('industry')} />
        <Input label="GSTIN" placeholder="27AAAAA0000A1Z5" hint="15 characters, printed on their GST certificate" {...bind('gst')} />
        <Input label="Contact person" placeholder="Who should we call?" {...bind('contact')} />
        <Input label="Phone" type="tel" inputMode="tel" placeholder="98765 43210" {...bind('phone')} />
        <Select label="City" placeholder="Select a city" options={CITIES} {...bind('city')} />
        <Select label="Payment terms" options={[7, 15, 30, 45, 60].map((d) => [d, `Net ${d} days`])} {...bind('paymentTerms')} />
        <Select label="Status" options={['Active', 'Inactive']} hint="Inactive clients stay on record but are not in regular business" {...bind('status')} />
      </form>
    </Modal>
  )
}
