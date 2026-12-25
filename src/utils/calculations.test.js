import { describe, expect, it } from 'vitest'
import { calcInvoice, calcPayslip, grossOf, nextRating, requirementStatus, totalDays } from './calculations'
import { suggestWorkers } from './matching'
import { gst, phone, positive } from './validation'
import { addDays, weekStartOf } from './dates'

describe('wages', () => {
  const records = [{ status: 'Present', rate: 800 }, { status: 'Half-day', rate: 800 }, { status: 'Absent', rate: 800 }]
  it('counts a half-day as 50% and an absence as zero', () => {
    expect(totalDays(records)).toBe(1.5)
    expect(grossOf(records)).toBe(1200)
  })
})

describe('payslip', () => {
  it('deducts PF on half of gross, ESI on gross and flat professional tax', () => {
    expect(calcPayslip(5700)).toMatchObject({ basic: 2850, pf: 342, esi: 42.75, professionalTax: 200, margin: 0, deductions: 584.75, net: 5115.25 })
  })
  it('stops ESI at a gross of 21,000', () => {
    expect(calcPayslip(20999).esi).toBeGreaterThan(0)
    expect(calcPayslip(21000).esi).toBe(0)
  })
  it('never goes below zero', () => {
    expect(calcPayslip(100)).toMatchObject({ professionalTax: 93.25, net: 0 })
    expect(calcPayslip(0).net).toBe(0)
  })
  it('does not repeat professional tax on a supplementary payout', () => {
    expect(calcPayslip(1000, { skipProfessionalTax: true }).professionalTax).toBe(0)
  })
})

describe('invoice', () => {
  it('adds the margin, then 18% GST', () => {
    expect(calcInvoice(10000, { marginPct: 15, marginMode: 'invoice' })).toMatchObject({ margin: 1500, taxable: 11500, gst: 2070, total: 13570 })
  })
  it('charges the margin on one side only', () => {
    const settings = { marginPct: 15, marginMode: 'payout' }
    expect(calcInvoice(10000, settings)).toMatchObject({ margin: 0, total: 11800 })
    expect(calcPayslip(10000, settings).margin).toBe(1500)
  })
})

describe('requirements and matching', () => {
  it('derives the status from the headcount', () => {
    const r = { status: 'Open', needed: 2 }
    expect([0, 1, 2].map((n) => requirementStatus(r, n))).toEqual(['Open', 'Partially Filled', 'Filled'])
    expect(requirementStatus({ status: 'Closed', needed: 2 }, 0)).toBe('Closed')
  })
  it('ranks skill above city and leaves out busy or unrelated workers', () => {
    const w = (id, skills, city, availability = 'Available') => ({ id, skills, city, availability, rating: 4, kyc: 'Verified', experience: 1 })
    const ranked = suggestWorkers(
      [w('city', ['Cook'], 'Pune'), w('skill', ['Helper'], 'Mumbai'), w('both', ['Helper'], 'Pune'), w('busy', ['Helper'], 'Pune', 'Busy'), w('none', ['Cook'], 'Mumbai')],
      { skill: 'Helper', city: 'Pune' },
    )
    expect(ranked.map((m) => m.worker.id)).toEqual(['both', 'skill', 'city'])
  })
  it('folds a new rating into the average', () => expect(nextRating(4, 4, 5)).toBe(4.2))
})

describe('validation and dates', () => {
  it('checks phone, GSTIN and positive numbers', () => {
    expect(phone('+91 98765 43210')).toBeNull()
    expect(phone('12345')).toBeTruthy()
    expect(gst('27AAAAA0001A1Z5')).toBeNull()
    expect(gst('27AAAA')).toBeTruthy()
    expect(positive('Rate')('-5')).toBeTruthy()
  })
  it('starts weeks on Monday, across year ends', () => {
    expect(weekStartOf('2026-12-27')).toBe('2026-12-21')
    expect(weekStartOf('2026-12-21')).toBe('2026-12-21')
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
  })
})
