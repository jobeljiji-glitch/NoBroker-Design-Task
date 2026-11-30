import { describe, expect, it } from 'vitest'
import { categories, CLOCK_START, items, loans, residents, society } from '../../data/seed'
import { applyFilters, availabilityOf, expandQuery, rangeIso, searchItems, sortItems } from '../discover'

const ids = (xs: { id: string }[]) => xs.map((x) => x.id)
const riya = residents.find((r) => r.id === 'riya')!
const item = (id: string) => items.find((i) => i.id === id)!

describe('search', () => {
  it('drill finds both drills, the listed Bosch first by relevance/most lent', () => {
    expect(ids(searchItems(items, 'drill', categories)).slice(0, 2)).toEqual(['drill', 'drill-basic'])
  })
  it('synonyms: "drilling machine" ↔ "drill"', () => {
    expect(ids(searchItems(items, 'drilling machine', categories))).toContain('drill')
    expect(expandQuery('drill')).toContain('drilling machine')
  })
  it('matches while typing (word prefix)', () => expect(ids(searchItems(items, 'proj', categories))).toContain('projector'))
  it('brand names match', () => expect(ids(searchItems(items, 'hawkins', categories))).toEqual(['cooker']))
  it('E1: nobody has listed a stud finder (lazy ones are not searchable)', () => expect(searchItems(items, 'stud finder', categories)).toEqual([]))
  it('paused items are not in search results (E3)', () => expect(ids(searchItems(items, 'ticket to ride', categories))).toEqual([]))
})

describe('availability', () => {
  it('ladder is on loan till Sat 8 pm, so it is free from Sun (E2)', () => {
    const a = availabilityOf(item('ladder'), loans, CLOCK_START)
    expect(a).toMatchObject({ free: false, label: 'From Sun' })
  })
  it('drill is free today', () => expect(availabilityOf(item('drill'), loans, CLOCK_START)).toMatchObject({ free: true, label: 'Available today' }))
  it('with a chosen weekend the ladder says when it is free', () => {
    const a = availabilityOf(item('ladder'), loans, CLOCK_START, rangeIso('2026-12-05', '2026-12-06'))
    expect(a.free).toBe(false)
    expect(a.label).toBe('Available from Sun')
  })
  it('paused item shows when the owner is back', () => expect(availabilityOf(item('ticket-to-ride'), loans, CLOCK_START).label).toBe('Away till Sat, 12 Dec'))
})

describe('filters and sort', () => {
  const ctx = { loans, now: CLOCK_START, me: riya, residents, society }
  it('desk filter drops L items (mattress, chairs)', () => {
    const r = ids(applyFilters(items.filter((i) => i.status === 'listed'), { desk: true }, ctx))
    expect(r).not.toContain('mattress')
    expect(r).not.toContain('chairs')
  })
  it('free only drops paid items', () => expect(ids(applyFilters(items, { freeOnly: true }, ctx))).not.toContain('projector'))
  it('my tower keeps Tower B owners only', () => {
    const r = applyFilters(items.filter((i) => i.status === 'listed'), { myTower: true }, ctx)
    expect(r.every((i) => residents.find((p) => p.id === i.ownerId)!.tower === 'B')).toBe(true)
  })
  it('nearest puts Tower B first', () => {
    const s = sortItems(items.filter((i) => i.status === 'listed'), 'nearest', riya, residents)
    expect(residents.find((p) => p.id === s[0].ownerId)!.tower).toBe('B')
  })
})

import { prohibitedFor } from '../rules'
describe('prohibited items (E6, R1)', () => {
  it('blocks vehicles, helmets, laptops', () => {
    expect(prohibitedFor('Honda Activa scooter')?.key).toBe('vehicles')
    expect(prohibitedFor('Kids helmet')?.key).toBe('safety')
    expect(prohibitedFor('Gaming laptop')?.key).toBe('valuables')
  })
  it('allows bicycles and normal things', () => {
    expect(prohibitedFor('Hero bicycle')).toBeUndefined()
    expect(prohibitedFor('Sewing machine')).toBeUndefined()
  })
})
