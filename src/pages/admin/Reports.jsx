import { useState } from 'react'
import DataTable from '../../components/ui/DataTable'
import Badge from '../../components/ui/Badge'
import Card from '../../components/ui/Card'
import ExportMenu from '../../components/ui/ExportMenu'
import { Input, Select } from '../../components/ui/Field'
import PageHeader from '../../components/ui/PageHeader'
import { useStore } from '../../store/useStore'
import { addDays, formatDate, formatWeek, todayISO } from '../../utils/dates'
import { formatINR, formatINR2, formatNumber } from '../../utils/format'
import { reportRows } from '../../utils/selectors'

const col = (key, header, extra) => ({ key, header, ...extra })
const money = (key, header) => col(key, header, { align: 'right', render: (r) => formatINR2(r[key]) })
const date = (key, header) => col(key, header, { render: (r) => <span className="whitespace-nowrap">{formatDate(r[key])}</span> })
const status = (key, header) => col(key, header, { render: (r) => (r[key] ? <Badge status={r[key]} /> : '–') })
const week = col('weekStart', 'Week', { render: (r) => <span className="whitespace-nowrap">{formatWeek(r.weekStart)}</span> })
const total = (rows, key) => rows.reduce((t, r) => t + r[key], 0)

const REPORTS = {
  attendance: {
    label: 'Attendance',
    note: 'Every check-in in the period',
    columns: [
      date('date', 'Date'), col('worker', 'Worker'), col('company', 'Company'), status('status', 'Status'), col('checkIn', 'In'), col('checkOut', 'Out'),
      col('overtime', 'OT hrs', { align: 'right' }), status('geo', 'Location'), status('approval', 'Approval'),
    ],
    summary: (rows) => [['Records', formatNumber(rows.length)], ['Absences', rows.filter((r) => r.status === 'Absent').length], ['Overtime hours', total(rows, 'overtime')], ['Outside geo-fence', rows.filter((r) => r.geo === 'Outside').length]],
  },
  payouts: {
    label: 'Payouts',
    note: 'Weeks that start in the period',
    columns: [week, col('worker', 'Worker'), col('days', 'Days', { align: 'right' }), money('gross', 'Gross'), money('deductions', 'Deductions'), money('net', 'Net pay'), status('status', 'Status')],
    summary: (rows) => [['Payslips', rows.length], ['Gross', formatINR(total(rows, 'gross'))], ['Deductions', formatINR(total(rows, 'deductions'))], ['Net pay', formatINR(total(rows, 'net'))]],
  },
  billing: {
    label: 'Client billing',
    note: 'Invoices issued in the period',
    columns: [col('number', 'Invoice'), date('issueDate', 'Issued'), col('company', 'Company'), money('subtotal', 'Wages'), money('margin', 'Margin'), money('gst', 'GST'), money('total', 'Total'), status('status', 'Status')],
    summary: (rows) => [['Invoices', rows.length], ['Billed', formatINR(total(rows, 'total'))], ['Margin', formatINR(total(rows, 'margin'))], ['Unpaid', formatINR(total(rows.filter((r) => r.status === 'Pending'), 'total'))]],
  },
}

export default function Reports() {
  const state = useStore()
  const [type, setType] = useState('attendance')
  const [from, setFrom] = useState(addDays(todayISO(), -30))
  const [to, setTo] = useState(todayISO())
  const report = REPORTS[type]
  const invalid = !from || !to || from > to
  const rows = invalid ? [] : reportRows(state, type, from, to)

  return (
    <>
      <PageHeader title="Reports" description="Pick a report and period, check the preview, then export it.">
        <ExportMenu name={`${type}-report-${from}-to-${to}`} title={`${report.label} report`} rows={rows} columns={report.columns.map((c) => ({ header: c.header, value: (r) => r[c.key] }))} />
      </PageHeader>
      <Card>
        <div className="grid gap-4 sm:grid-cols-3">
          <Select id="report-type" label="Report" value={type} onChange={(e) => setType(e.target.value)} options={Object.entries(REPORTS).map(([k, r]) => [k, r.label])} hint={report.note} />
          <Input id="report-from" label="From" type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} error={invalid ? 'Choose a start date on or before the end date' : undefined} />
          <Input id="report-to" label="To" type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} />
        </div>
        <dl className="mt-6 grid grid-cols-2 gap-4 border-t pt-5 sm:grid-cols-4">
          {report.summary(rows).map(([label, value]) => (
            <div key={label}><dt className="text-sm text-muted">{label}</dt><dd className="text-xl font-bold">{value}</dd></div>
          ))}
        </dl>
      </Card>
      <div className="mt-6">
        {/* Keyed so sorting and paging start fresh for each report type. */}
        <DataTable key={type} columns={report.columns} rows={rows} searchPlaceholder="Search this report" empty={{ title: 'Nothing in this period', message: 'Try a longer date range.' }} />
      </div>
    </>
  )
}
