import { RotateCcw } from 'lucide-react'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import { Input } from '../../components/ui/Field'
import LanguageToggle from '../../components/ui/LanguageToggle'
import PageHeader from '../../components/ui/PageHeader'
import { confirm } from '../../store/useConfirm'
import { useStore } from '../../store/useStore'
import { toast } from '../../store/useToast'
import { DEFAULT_SETTINGS, HOURS_PER_DAY, PROFESSIONAL_TAX } from '../../utils/calculations'
import { useForm } from '../../hooks/useForm'
import { between } from '../../utils/validation'

const MODES = [
  ['invoice', 'Add to the client invoice', 'The client pays wages plus margin. Workers keep their full daily wage.'],
  ['payout', 'Deduct from the worker payout', 'The client pays wages only. The margin is taken from gross pay.'],
]

export default function Settings() {
  const { settings, updateSettings, resetDemo, theme, toggleTheme } = useStore()
  const { bind, values, set, submit, submitting, reset: resetForm } = useForm(settings, {
    marginPct: [between('Margin', 0, 50)], gstRate: [between('GST rate', 0, 28)],
    pfRate: [between('PF rate', 0, 20)], esiRate: [between('ESI rate', 0, 5)],
  })

  const save = submit((v) => {
    updateSettings({ marginMode: v.marginMode, ...Object.fromEntries(['marginPct', 'gstRate', 'pfRate', 'esiRate'].map((k) => [k, Number(v[k])])) })
    toast.success('Settings saved. New invoices and payouts will use them.')
  })
  const reset = async () => {
    const ok = await confirm({
      title: 'Reset demo data?',
      message: 'Every change made in this browser is replaced with fresh sample data. This cannot be undone.',
      confirmLabel: 'Reset demo data',
    })
    if (!ok) return
    resetDemo()
    resetForm(DEFAULT_SETTINGS)
    toast.success('Demo data reset')
  }

  return (
    <div className="max-w-2xl">
      <PageHeader title="Settings" description="Rates used for every new invoice and payout. Documents already issued do not change." />
      <div className="space-y-6">
        <Card title="Rates and margin">
          <form noValidate onSubmit={save} className="space-y-5">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <Input label="Margin (%)" type="number" step="0.5" {...bind('marginPct')} />
              <Input label="GST (%)" type="number" step="0.5" {...bind('gstRate')} />
              <Input label="PF (%)" type="number" step="0.5" hint="Of basic pay" {...bind('pfRate')} />
              <Input label="ESI (%)" type="number" step="0.05" hint="Of gross pay" {...bind('esiRate')} />
            </div>
            <p className="text-sm text-muted">Professional tax is a flat ₹{PROFESSIONAL_TAX} per payslip. Overtime is 1.5 times the hourly rate after {HOURS_PER_DAY} hours a day.</p>
            <fieldset>
              <legend className="mb-2 text-sm font-medium">Who pays the margin</legend>
              <div className="space-y-2">
                {MODES.map(([value, label, text]) => (
                  <label key={value} className="flex cursor-pointer gap-3 rounded-lg border p-3 has-checked:border-primary has-checked:bg-primary-soft">
                    <input type="radio" name="marginMode" value={value} checked={values.marginMode === value} onChange={() => set('marginMode', value)} className="mt-1 accent-primary" />
                    <span className="text-sm"><span className="block font-medium">{label}</span><span className="text-muted">{text}</span></span>
                  </label>
                ))}
              </div>
            </fieldset>
            <Button type="submit" loading={submitting}>Save settings</Button>
          </form>
        </Card>
        <Card title="Appearance and language" bodyClassName="divide-y px-6">
          <div className="flex items-center justify-between gap-4 py-5">
            <span className="text-sm"><span className="block font-medium">Worker app language</span><span className="text-muted">Admin and client screens stay in English</span></span>
            <LanguageToggle />
          </div>
          <div className="flex items-center justify-between gap-4 py-5">
            <span className="text-sm font-medium">{theme === 'dark' ? 'Dark mode is on' : 'Light mode is on'}</span>
            <Button variant="secondary" onClick={toggleTheme}>Use {theme === 'dark' ? 'light' : 'dark'} mode</Button>
          </div>
        </Card>
        <Card title="Demo data">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="max-w-sm text-sm text-muted">Restore the original workers, companies, attendance and invoices, dated around today.</p>
            <Button variant="danger" icon={RotateCcw} onClick={reset}>Reset demo data</Button>
          </div>
        </Card>
      </div>
    </div>
  )
}
