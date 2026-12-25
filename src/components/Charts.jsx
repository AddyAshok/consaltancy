import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { SKILLS } from '../data/constants'
import { formatINR } from '../utils/format'

const tooltip = {
  contentStyle: { background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 8, fontSize: 13 },
  itemStyle: { color: 'var(--ink)' },
  labelStyle: { color: 'var(--muted)' },
}
const tick = { fill: 'var(--muted)', fontSize: 12 }
const legendText = (value) => <span className="text-sm text-muted">{value}</span>

/** data: { day, Present, Half-day, Absent }[] */
export function AttendanceChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={360}>
      <BarChart data={data} margin={{ top: 8, right: 0, left: -24, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--line)" />
        <XAxis dataKey="day" tick={tick} tickLine={false} axisLine={{ stroke: 'var(--line)' }} />
        <YAxis allowDecimals={false} tick={tick} tickLine={false} axisLine={false} />
        <Tooltip {...tooltip} cursor={{ fill: 'var(--raised)' }} />
        <Legend itemSorter={null} iconType="circle" iconSize={9} formatter={legendText} />
        {[['Present', 'var(--good)'], ['Half-day', 'var(--warning)'], ['Absent', 'var(--critical)']].map(([key, color]) => (
          <Bar key={key} dataKey={key} stackId="a" fill={color} stroke="var(--surface)" strokeWidth={2} maxBarSize={36} isAnimationActive={false} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  )
}

/** Colour is tied to the skill, not to its rank. data: { name, value }[] */
export function SkillChart({ data }) {
  const color = (name) => `var(--series-${SKILLS.indexOf(name) + 1})`
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <PieChart width={180} height={180}>
        <Pie data={data} dataKey="value" innerRadius={50} outerRadius={86} stroke="var(--surface)" strokeWidth={2} isAnimationActive={false}>
          {data.map((d) => <Cell key={d.name} fill={color(d.name)} />)}
        </Pie>
        <Tooltip {...tooltip} />
      </PieChart>
      <ul className="min-w-44 flex-1 space-y-2 text-sm">
        {data.map((d) => (
          <li key={d.name} className="flex items-center gap-2">
            <span className="size-2.5 rounded-full" style={{ background: color(d.name) }} aria-hidden />
            <span className="flex-1 text-muted">{d.name}</span>
            <span className="font-semibold tabular-nums">{d.value}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** data: { week, amount }[] */
export function BillingChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--line)" />
        <XAxis dataKey="week" tick={tick} tickLine={false} axisLine={{ stroke: 'var(--line)' }} />
        <YAxis tick={tick} tickLine={false} axisLine={false} tickFormatter={formatINR} width={64} />
        <Tooltip {...tooltip} cursor={{ fill: 'var(--raised)' }} formatter={(v) => [formatINR(v), 'Billed']} />
        <Bar dataKey="amount" fill="var(--series-1)" radius={[4, 4, 0, 0]} maxBarSize={36} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  )
}
