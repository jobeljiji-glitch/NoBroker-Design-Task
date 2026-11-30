import { describe, expect, it } from 'vitest'
import { CLOCK_START, items, loans, society } from '../../data/seed'
import { checkPlan, defaultPlan, planDays, planTimes, slotsFor, weekendRange } from '../booking'

const item = (id: string) => items.find((i) => i.id === id)!

describe('booking plan (R3/R5/R11)', () => {
  it('next weekend from Fri 4 Dec is Sat 5 → Mon 7', () => expect(weekendRange(CLOCK_START, 3)).toEqual({ from: '2026-12-05', to: '2026-12-07' }))
  it('drill defaults to Sat 10:00 → Mon 20:00 at the desk', () => {
    const p = defaultPlan(item('drill'), loans, society, CLOCK_START)
    expect(p).toMatchObject({ from: '2026-12-05', to: '2026-12-07', slot: '10:00', mode: 'desk' })
    expect(planTimes(p, CLOCK_START)).toEqual({ from: '2026-12-05T10:00:00+05:30', to: '2026-12-07T20:00:00+05:30' })
  })
  it('chosen dates from search are kept', () => {
    expect(defaultPlan(item('drill'), loans, society, CLOCK_START, { from: '2026-12-08', to: '2026-12-09' })).toMatchObject({ from: '2026-12-08', to: '2026-12-09' })
  })
  it('bulky items default to doorstep (R5)', () => expect(defaultPlan(item('mattress'), loans, society, CLOCK_START).mode).toBe('doorstep'))
  it('a taken weekend moves to the first free window (ladder is out till Sat 8 pm)', () => {
    const p = defaultPlan(item('ladder'), loans, society, CLOCK_START)
    expect(p.from >= '2026-12-06').toBe(true)
    expect(checkPlan(item('ladder'), loans, society, p, CLOCK_START).ok).toBe(true)
  })
  it('max days is respected', () => expect(planDays(defaultPlan(item('ladder'), loans, society, CLOCK_START))).toBeLessThanOrEqual(2))
  it('slots already past (with an hour of notice) are hidden', () => {
    expect(slotsFor('desk', '2026-12-04', CLOCK_START)).toEqual([])
    expect(slotsFor('desk', '2026-12-05', CLOCK_START)).toEqual(['10:00', '12:00', '16:00', '19:00'])
  })
  it('"Need it now" starts an hour from now, doorstep only', () => {
    const p = { from: '2026-12-04', to: '2026-12-05', slot: '', mode: 'doorstep' as const, urgent: true }
    expect(planTimes(p, CLOCK_START).from).toBe(new Date('2026-12-04T19:45:00+05:30').toISOString())
    expect(checkPlan(item('drill'), loans, society, p, CLOCK_START).ok).toBe(true)
  })
})
