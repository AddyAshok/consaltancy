import { afterEach, describe, expect, it, vi } from 'vitest'
import { gst, phone } from '../utils/validation'
import { isInWeek, todayISO, weekStartOf } from '../utils/dates'
import { createSeed } from './seed'

afterEach(() => vi.useRealTimers())

describe('seed data', () => {
  it('has the requested volumes and valid references', () => {
    const s = createSeed()
    expect([s.workers.length, s.companies.length, s.requirements.length]).toEqual([25, 5, 10])
    expect(s.companies.every((c) => !gst(c.gst) && !phone(c.phone))).toBe(true)
    expect(s.workers.every((w) => !phone(w.phone))).toBe(true)
    expect(new Set(s.requirements.map((r) => r.status))).toEqual(new Set(['Open', 'Partially Filled', 'Filled', 'Closed']))
    const workers = new Set(s.workers.map((w) => w.id))
    expect(s.attendance.every((r) => workers.has(r.workerId))).toBe(true)
  })

  it.each([
    ['Monday morning', new Date(2026, 11, 21, 9)],
    ['Friday evening', new Date(2026, 11, 25, 18)],
    ['Saturday night', new Date(2026, 11, 26, 23)],
    ['Sunday', new Date(2026, 11, 27, 12)],
  ])('is consistent when first opened on %s', (_, now) => {
    vi.useFakeTimers({ now })
    const { attendance } = createSeed()
    const week = attendance.filter((r) => isInWeek(r.date, weekStartOf(todayISO())))
    expect(attendance.every((r) => r.date <= todayISO())).toBe(true)
    expect(new Set(attendance.map((r) => `${r.workerId}${r.date}`)).size).toBe(attendance.length)
    if (now.getDay() === 1) expect(week.length).toBeLessThanOrEqual(11)
    else expect(week.length).toBe(40)
  })
})
