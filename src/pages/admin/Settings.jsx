import { RotateCcw } from 'lucide-react'
import Button from '../../components/Button'
import Card from '../../components/Card'
import { Input } from '../../components/Field'
import PageHeader from '../../components/PageHeader'
import { confirm } from '../../store/useConfirm'
import { useStore } from '../../store/useStore'
import { toast } from '../../store/useToast'
import { useForm } from '../../utils/useForm'
import { between } from '../../utils/validation'

const MODES = [
  ['invoice', 'Add to the client invoice', 'The client pays wages plus margin. Workers keep their full daily wage.'],
  ['payout', 'Deduct from the worker payout', 'The client pays wages only. The margin is taken from gross pay.'],
]

export default function Settings() {
  const { settings, updateSettings, resetDemo, theme, toggleTheme } = useStore()
  const { bind, values, set, submit } = useForm(settings, { marginPct: [between('Margin', 0, 50)] })

  const save = submit((v) => {
    updateSettings({ ...v, marginPct: Number(v.marginPct) })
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
    set('marginPct', useStore.getState().settings.marginPct)
    set('marginMode', useStore.getState().settings.marginMode)
    toast.success('Demo data reset')
  }

  return (
    <div className="max-w-2xl">
      <PageHeader title="Settings" />
      <div className="space-y-6">
        <Card title="Platform margin">
          <form noValidate onSubmit={save} className="space-y-5">
            <Input label="Margin (%)" type="number" min="0" max="50" step="0.5" className="max-w-40" {...bind('marginPct')} />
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
            <Button type="submit">Save settings</Button>
          </form>
        </Card>
        <Card title="Appearance">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm">{theme === 'dark' ? 'Dark mode is on' : 'Light mode is on'}</span>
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
