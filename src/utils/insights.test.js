import { describe, expect, it } from 'vitest'
import { createSeed } from '../data/seed'
import { daysBetween } from './dates'
import { attendanceStats, attentionItems, companyStats, fillRate, minutesLate, requirementPlan, topWorkers, workerStats } from './insights'

const state = createSeed()

describe('insights', () => {
  it('measures lateness across midnight', () => {
    expect(minutesLate('06:14', '06:00')).toBe(14)
    expect(minutesLate('21:50', '22:00')).toBe(-10)
    expect(minutesLate('00:05', '22:00')).toBe(125)
    expect(minutesLate('23:55', '00:00')).toBe(-5)
  })
  it('returns null rates when there are no records', () => {
    expect(attendanceStats(state, [])).toMatchObject({ attendanceRate: null, onTimeRate: null, days: 0, hours: 0, earned: 0 })
  })
  it('keeps every percentage between 0 and 100', () => {
    for (const w of state.workers) {
      const s = workerStats(state, w.id)
      for (const rate of [s.attendanceRate, s.onTimeRate, s.insideRate]) if (rate !== null) expect(rate >= 0 && rate <= 100).toBe(true)
    }
  })
  it('splits company billing into paid and outstanding', () => {
    for (const c of state.companies) {
      const s = companyStats(state, c.id)
      expect(s.paid + s.outstanding).toBeCloseTo(s.billed, 1)
    }
  })
  it('ignores closed requirements in the fill rate', () => {
    const [a] = state.requirements
    expect(fillRate(state, [a])).toBe(100)
    expect(fillRate(state, [{ ...a, status: 'Closed' }])).toBeNull()
  })
  it('plans weekly cost and progress', () => {
    const r = { startDate: '2026-01-01', endDate: '2026-01-10', needed: 2, rate: 500 }
    expect(requirementPlan(r, state.settings, '2026-01-04')).toMatchObject({ subtotal: 6000, total: 8142, length: 10, elapsed: 4, daysLeft: 6, startsIn: 0 })
    expect(requirementPlan(r, state.settings, '2025-12-30')).toMatchObject({ elapsed: 0, daysLeft: 10, startsIn: 2 })
    expect(requirementPlan(r, state.settings, '2026-03-01').daysLeft).toBe(0)
  })
  it('counts days across a year end', () => expect(daysBetween('2026-12-30', '2027-01-02')).toBe(3))
  it('lists only things that need action, and ranks workers', () => {
    expect(attentionItems(state).every((i) => i.count > 0)).toBe(true)
    const scores = topWorkers(state).map((w) => w.score)
    expect(scores.length).toBeGreaterThan(0)
    expect(scores).toEqual([...scores].sort((a, b) => b - a))
  })
})
