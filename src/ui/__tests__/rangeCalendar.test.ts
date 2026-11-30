import { describe, expect, it } from 'vitest'
import { nextRange } from '../RangeCalendar'
import { addDays, dayKey, diffDays, keyLabel, weekdayOf } from '../../lib/dateKeys'

describe('dateKeys', () => {
  it('keys days in IST', () => {
    expect(dayKey('2026-12-04T18:40:00+05:30')).toBe('2026-12-04')
    expect(dayKey('2026-12-04T19:00:00Z')).toBe('2026-12-05') // 00:30 IST next day
  })
  it('adds and diffs across month ends', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02')
    expect(diffDays('2026-12-04', '2026-12-07')).toBe(3)
  })
  it('labels days', () => {
    expect(weekdayOf('2026-12-05')).toBe(6)
    expect(keyLabel('2026-12-05')).toBe('Sat 5 Dec')
  })
})

describe('nextRange', () => {
  const booked = (k: string) => (k === '2026-12-09' ? 'Booked' : undefined)
  it('starts a new range on first tap', () => {
    expect(nextRange({}, '2026-12-05', 3)).toEqual({ from: '2026-12-05' })
  })
  it('completes a range', () => {
    expect(nextRange({ from: '2026-12-05' }, '2026-12-07', 3)).toEqual({ from: '2026-12-05', to: '2026-12-07' })
  })
  it('caps at maxDays', () => {
    expect(nextRange({ from: '2026-12-05' }, '2026-12-12', 3)).toEqual({ from: '2026-12-05', to: '2026-12-07' })
  })
  it('restarts when a booked day is inside the range', () => {
    expect(nextRange({ from: '2026-12-08' }, '2026-12-10', 5, booked)).toEqual({ from: '2026-12-10' })
  })
  it('restarts when tapping before the start or after a full range', () => {
    expect(nextRange({ from: '2026-12-08' }, '2026-12-06', 3)).toEqual({ from: '2026-12-06' })
    expect(nextRange({ from: '2026-12-05', to: '2026-12-06' }, '2026-12-10', 3)).toEqual({ from: '2026-12-10' })
  })
})
