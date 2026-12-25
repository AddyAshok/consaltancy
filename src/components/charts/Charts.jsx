import { useReducedMotion } from 'framer-motion'
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { SKILLS } from '../../data/constants'
import { formatINR } from '../../utils/format'

const tooltip = {
  contentStyle: { background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 10, fontSize: 13 },
  itemStyle: { color: 'var(--ink)' },
  labelStyle: { color: 'var(--muted)' },
}
const tick = { fill: 'var(--muted)', fontSize: 12 }
const xAxis = { tick, tickLine: false, axisLine: { stroke: 'var(--line)' } }
const yAxis = { tick, tickLine: false, axisLine: false }
const grid = { vertical: false, stroke: 'var(--line)' }
const legendText = (value) => <span className="text-sm text-muted">{value}</span>
const useAnimation = () => ({ isAnimationActive: !useReducedMotion(), animationDuration: 700 })

/** data: { day, Present, Half-day, Absent }[] */
export function AttendanceChart({ data }) {
  const motion = useAnimation()
  return (
    <ResponsiveContainer width="100%" height={360}>
      <BarChart data={data} margin={{ top: 8, right: 0, left: -24, bottom: 0 }}>
        <CartesianGrid {...grid} />
        <XAxis dataKey="day" {...xAxis} />
        <YAxis allowDecimals={false} {...yAxis} />
        <Tooltip {...tooltip} cursor={{ fill: 'var(--raised)' }} />
        <Legend itemSorter={null} iconType="circle" iconSize={9} formatter={legendText} />
        {[['Present', 'var(--good)'], ['Half-day', 'var(--warning)'], ['Absent', 'var(--critical)']].map(([key, color]) => (
          <Bar key={key} dataKey={key} stackId="a" fill={color} stroke="var(--surface)" strokeWidth={2} maxBarSize={36} {...motion} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  )
}

/** Colour is tied to the skill, not to its rank. data: { name, value }[] */
export function SkillChart({ data }) {
  const motion = useAnimation()
  const color = (name) => `var(--series-${SKILLS.indexOf(name) + 1})`
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <PieChart width={180} height={180}>
        <Pie data={data} dataKey="value" innerRadius={54} outerRadius={86} stroke="var(--surface)" strokeWidth={2} {...motion}>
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
export function RevenueChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={360}>
      <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
        <CartesianGrid {...grid} />
        <XAxis dataKey="week" {...xAxis} />
        <YAxis {...yAxis} tickFormatter={formatINR} width={72} />
        <Tooltip {...tooltip} formatter={(v) => [formatINR(v), 'Revenue before GST']} />
        <Line dataKey="amount" stroke="var(--series-1)" strokeWidth={2} dot={{ r: 4, fill: 'var(--series-1)', stroke: 'var(--surface)', strokeWidth: 2 }} activeDot={{ r: 6 }} {...useAnimation()} />
      </LineChart>
    </ResponsiveContainer>
  )
}

/** data: { month, amount }[] */
export function SpendChart({ data, name = 'Spend with GST' }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
        <CartesianGrid {...grid} />
        <XAxis dataKey="month" {...xAxis} />
        <YAxis {...yAxis} tickFormatter={formatINR} width={72} />
        <Tooltip {...tooltip} cursor={{ fill: 'var(--raised)' }} formatter={(v) => [formatINR(v), name]} />
        <Bar dataKey="amount" fill="var(--series-1)" radius={[4, 4, 0, 0]} maxBarSize={48} {...useAnimation()} />
      </BarChart>
    </ResponsiveContainer>
  )
}
