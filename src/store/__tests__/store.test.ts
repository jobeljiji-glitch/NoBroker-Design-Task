import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createHoodStore, type HoodState } from '../useHood'
import { onBanner } from '../banners'
import { CLOCK_START } from '../../data/seed'
import type { Notification } from '../../domain/types'
import type { StoreApi } from 'zustand/vanilla'

const SAT_10 = '2026-12-05T10:00:00+05:30'
const MON_20 = '2026-12-07T20:00:00+05:30'

let store: StoreApi<HoodState>
const s = () => store.getState()
const loan = (id: string) => s().loans.find((l) => l.id === id)!
const inbox = (to: string) => s().notifications.filter((n) => n.to === to)
const titles = (to: string) => inbox(to).map((n) => n.title)

/** Riya requests Srinivasan's drill (manual approval, demo step 2.3) and he approves it. */
function bookDrill(handover: 'desk' | 'doorstep' = 'desk') {
  const r = s().requestLoan({ itemId: 'drill', borrowerId: 'riya', from: SAT_10, to: MON_20, handover })
  if (!r.ok) throw new Error(r.message)
  const a = s().approve(r.loanId)
  if (!a.ok) throw new Error(a.message)
  return r.loanId
}

beforeEach(() => { store = createHoodStore() })

describe('store basics', () => {
  it('starts from the seed at CLOCK_START', () => {
    expect(s().clock).toBe(CLOCK_START)
    expect(s().loans.map((l) => l.state)).toEqual(['on_loan', 'requested'])
  })
  it('reset restores the seed', () => {
    bookDrill()
    s().advanceClock(3_600_000)
    s().reset()
    expect(s().clock).toBe(CLOCK_START)
    expect(s().loans).toHaveLength(2)
  })
  it('emits a banner for each new notification', () => {
    const got: Notification[] = []
    const off = onBanner((n) => got.push(n))
    bookDrill()
    off()
    expect(got.map((n) => n.to).sort()).toEqual(['riya', 'srinivasan'])
  })
})

describe('booking and handover codes', () => {
  it("instant-books Deepak's tool kit for a reliable borrower and notifies both sides", () => {
    const r = s().requestLoan({ itemId: 'toolkit', borrowerId: 'riya', from: SAT_10, to: MON_20, handover: 'desk' })
    expect(r.ok && r.instant).toBe(true)
    if (!r.ok) return
    expect(loan(r.loanId).state).toBe('approved')
    expect(titles('deepak')).toContain('Riya booked your tool kit')
    expect(titles('riya')).toContain('Booked! The tool kit is yours')
  })
  it('manual request (drill) → Srinivasan approves → borrower told where to collect', () => {
    const r = s().requestLoan({ itemId: 'drill', borrowerId: 'riya', from: SAT_10, to: MON_20, handover: 'desk' })
    expect(r.ok && !r.instant).toBe(true)
    if (!r.ok) return
    expect(loan(r.loanId).state).toBe('requested')
    expect(titles('srinivasan')[0]).toBe('Riya wants to borrow your drill')
    expect(s().approve(r.loanId).ok).toBe(true)
    expect(inbox('riya')[0].body).toBe('Collect the drill from Tower B desk, Sat from 10:00.')
  })
  it('refuses overlapping dates', () => {
    bookDrill()
    const r = s().requestLoan({ itemId: 'drill', borrowerId: 'asha', from: SAT_10, to: MON_20, handover: 'desk' })
    expect(r).toMatchObject({ ok: false, error: 'UNAVAILABLE' })
  })
  it('wrong code returns CODE_MISMATCH instead of throwing; right code assigns a shelf slot', () => {
    const id = bookDrill()
    expect(s().drop(id, '0000')).toMatchObject({ ok: false, error: 'CODE_MISMATCH' })
    expect(loan(id).state).toBe('approved')
    const r = s().drop(id, loan(id).codes.drop)
    expect(r).toMatchObject({ ok: true, shelfSlot: 'LIB-B1' })
    expect(loan(id).state).toBe('at_desk')
    expect(titles('riya')).toContain('The drill is at Tower B desk')
  })
  it('a new mark at pickup is sent to the owner', () => {
    const id = bookDrill()
    s().drop(id, loan(id).codes.drop)
    s().jumpTo(SAT_10)
    s().pickup(id, loan(id).codes.pickup, { at: SAT_10, photos: [], included: {}, newMarks: [{ photo: 0, x: 0.5, y: 0.5, note: 'Scratch on the case lid' }] })
    expect(loan(id).state).toBe('on_loan')
    expect(titles('srinivasan')).toContain('Riya noted a mark at pickup')
  })
})

describe('scheduler (clock jumps)', () => {
  it('reminds the owner the evening before a desk pickup, once', () => {
    bookDrill()
    s().jumpTo('2026-12-04T19:05:00+05:30')
    s().jumpTo('2026-12-04T21:00:00+05:30')
    const reminders = inbox('srinivasan').filter((n) => n.title === 'Drop the drill at Tower B desk')
    expect(reminders).toHaveLength(1)
    expect(reminders[0].body).toBe('Any time before Sat 10:00. Show your drop code to the guard.')
  })
  it('expires an unanswered request after 3 h and suggests a backup owner (E10)', () => {
    const r = s().requestLoan({ itemId: 'drill-basic', borrowerId: 'riya', from: SAT_10, to: '2026-12-06T20:00:00+05:30', handover: 'desk' })
    if (!r.ok) throw new Error(r.message)
    s().advanceClock(2 * 3_600_000)
    expect(loan(r.loanId).state).toBe('requested')
    s().advanceClock(3_600_000)
    expect(loan(r.loanId)).toMatchObject({ state: 'closed', closedReason: 'expired' })
    const backup = inbox('riya').find((n) => n.title === 'Another neighbour has one')
    expect(backup?.link).toBe('/library/item/drill')
  })
  it('expires the seeded projector request too, stamped when it really lapsed', () => {
    s().jumpTo('2026-12-05T10:00:00+05:30')
    expect(loan('loan-projector-kavya').closedReason).toBe('expired')
    const lapse = inbox('kavya').find((n) => n.title === 'No reply on the projector yet')!
    expect(new Date(lapse.at).toISOString()).toBe(new Date('2026-12-04T20:20:00+05:30').toISOString())
    expect(loan('loan-projector-kavya').timeline.at(-1)?.at).toBe(lapse.at)
    // inbox stays newest-first
    const times = s().notifications.map((n) => Date.parse(n.at))
    expect([...times].sort((a, b) => b - a)).toEqual(times)
  })
  it('marks a desk no-show 24 h after the start and keeps a private note', () => {
    const id = bookDrill()
    s().drop(id, loan(id).codes.drop)
    s().jumpTo('2026-12-06T10:30:00+05:30')
    expect(loan(id)).toMatchObject({ state: 'closed', closedReason: 'no_show' })
    expect(s().residents.find((r) => r.id === 'riya')!.privateRecord.noShows).toBe(1)
    expect(titles('srinivasan')).toContain('Riya didn\'t collect the drill')
  })
  it('sends due-soon, overdue day 1 and day 3 nudges once each', () => {
    const id = bookDrill()
    s().drop(id, loan(id).codes.drop)
    s().jumpTo(SAT_10)
    s().pickup(id, loan(id).codes.pickup)
    s().jumpTo('2026-12-07T09:00:00+05:30')
    s().jumpTo('2026-12-07T10:00:00+05:30')
    expect(titles('riya').filter((t) => t === 'The drill is due today at 8 pm')).toHaveLength(1)
    s().jumpTo('2026-12-08T20:30:00+05:30')
    expect(titles('riya')).toContain('The drill was due yesterday')
    s().jumpTo('2026-12-10T21:00:00+05:30')
    s().jumpTo('2026-12-10T22:00:00+05:30')
    expect(titles('srinivasan').filter((t) => t === 'The drill is 3 days late')).toHaveLength(1)
    expect(titles('riya')).toContain('Srinivasan would like the drill back')
  })
  it('jumping straight to day 3 skips the day-1 nudge', () => {
    const id = bookDrill('doorstep')
    s().jumpTo(SAT_10)
    s().pickup(id, loan(id).codes.pickup)
    s().jumpTo('2026-12-11T10:00:00+05:30')
    expect(titles('riya')).not.toContain('The drill was due yesterday')
    expect(titles('riya')).toContain('Srinivasan would like the drill back')
  })
  it('auto-releases the deposit 24 h after return and updates stats', () => {
    const id = bookDrill('doorstep')
    s().jumpTo(SAT_10)
    s().pickup(id, loan(id).codes.pickup)
    s().jumpTo('2026-12-07T18:00:00+05:30')
    s().returnItem(id, loan(id).codes.return)
    expect(loan(id).state).toBe('in_review')
    s().jumpTo('2026-12-08T17:59:00+05:30')
    expect(loan(id).state).toBe('in_review')
    s().jumpTo('2026-12-08T18:00:00+05:30')
    expect(loan(id)).toMatchObject({ state: 'closed', closedReason: 'completed', deposit: { status: 'released' } })
    expect(titles('riya')).toContain('Deposit released automatically')
    const riya = s().residents.find((r) => r.id === 'riya')!
    expect(riya.stats).toMatchObject({ totalReturns: 4, onTimeReturns: 4, borrowed: 4 })
    expect(s().items.find((i) => i.id === 'drill')!.timesLent).toBe(10)
  })
})

describe('extensions (E24 / E25)', () => {
  const start = () => {
    const id = bookDrill('doorstep')
    s().jumpTo(SAT_10)
    s().pickup(id, loan(id).codes.pickup)
    return id
  }
  it('goes to the lender by default, even when nobody has booked it (P15 B1)', () => {
    const id = start()
    const r = s().requestExtension(id, '2026-12-08T10:00:00+05:30')
    expect(r).toMatchObject({ ok: true, decision: 'pending' })
    expect(loan(id).to).toBe(MON_20)
    expect(titles('srinivasan')).toContain('Riya asked to keep the drill longer')
    s().decideExtension(id, true)
    expect(loan(id).to).toBe('2026-12-08T10:00:00+05:30')
    expect(loan(id).extension?.status).toBe('approved')
  })
  it('the lender can decline; the borrower keeps the original date', () => {
    const id = start()
    s().requestExtension(id, '2026-12-08T10:00:00+05:30')
    s().decideExtension(id, false, 'I need it back on the original date')
    expect(loan(id)).toMatchObject({ to: MON_20, extension: { status: 'denied' } })
  })
  it('auto-approves only with the lender preset on, and tells the lender', () => {
    store.setState({ items: s().items.map((i) => (i.id === 'drill' ? { ...i, autoExtend: true } : i)) })
    const id = start()
    const r = s().requestExtension(id, '2026-12-08T10:00:00+05:30')
    expect(r).toMatchObject({ ok: true, decision: 'approved' })
    expect(titles('srinivasan')).toContain('Riya extended the drill')
    expect(loan(id).to).toBe('2026-12-08T10:00:00+05:30')
    expect(loan(id).extension?.status).toBe('approved')
  })
  it('auto-denies politely when the next booking is in the way', () => {
    const id = start()
    const next = s().requestLoan({ itemId: 'drill', borrowerId: 'asha', from: '2026-12-08T10:00:00+05:30', to: '2026-12-09T20:00:00+05:30', handover: 'desk' })
    expect(next.ok).toBe(true)
    if (next.ok) s().approve(next.loanId)
    const r = s().requestExtension(id, '2026-12-08T20:00:00+05:30')
    expect(r).toMatchObject({ ok: true, decision: 'denied' })
    if (r.ok) expect(r.message).toBe('Asha in A-702 has it booked from Tue 10:00. Return by then, or ask to swap?')
    expect(loan(id)).toMatchObject({ to: MON_20, extension: { status: 'denied' } })
  })
  it('with the preset on, still goes to the owner when it would exceed their max days', () => {
    store.setState({ items: s().items.map((i) => (i.id === 'drill' ? { ...i, autoExtend: true } : i)) })
    const id = start()
    const r = s().requestExtension(id, '2026-12-09T20:00:00+05:30')
    expect(r).toMatchObject({ ok: true, decision: 'pending' })
    expect(titles('srinivasan')).toContain('Riya asked to keep the drill longer')
    s().decideExtension(id, true)
    expect(loan(id).extension?.status).toBe('approved')
  })
})

describe('Ask replies', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })
  it('simulated neighbours reply after 3 s and 6 s', () => {
    const r = s().createAsk({ byId: 'riya', text: 'Need a stud finder to mount a TV on Sunday', category: 'tools', from: SAT_10, to: MON_20 })
    if (!r.ok) throw new Error(r.message)
    expect(r.matches[0]).toEqual({ ownerId: 'srinivasan', itemId: 'stud-finder' })
    const ask = () => s().asks.find((a) => a.id === r.askId)!
    expect(ask().sentTo).toBe(34)
    vi.advanceTimersByTime(2999)
    expect(ask().replies).toHaveLength(0)
    vi.advanceTimersByTime(1)
    expect(ask().replies[0]).toMatchObject({ residentId: 'srinivasan', kind: 'has_unlisted' })
    expect(titles('riya')).toContain('A neighbour in Tower B has a stud finder')
    vi.advanceTimersByTime(3000)
    expect(ask().replies).toHaveLength(2)
  })
  it('reset cancels pending replies', () => {
    s().createAsk({ byId: 'riya', text: 'stud finder', category: 'tools', from: SAT_10, to: MON_20 })
    s().reset()
    vi.advanceTimersByTime(10_000)
    expect(s().asks.every((a) => a.replies.length === 0)).toBe(true)
  })
  it('publishing a lazy item from an Ask lists it and replies as listed', () => {
    const r = s().publishItem({ id: 'trek-tent', ownerId: 'srinivasan', title: '2-person trekking tent', category: 'outdoors', estValue: 3000, photos: ['img/items/tent-1.webp'] }, 'ask-asha-tent')
    expect(r.ok).toBe(true)
    expect(s().items.find((i) => i.id === 'trek-tent')!.status).toBe('listed')
    expect(s().asks.find((a) => a.id === 'ask-asha-tent')!.replies[0]).toMatchObject({ residentId: 'srinivasan', kind: 'has_listed' })
  })
  it('starter-30 ticks toggle a lazy item', () => {
    expect(s().tickStarter('riya', 'iron')).toMatchObject({ ok: true, ticked: true })
    expect(s().items.some((i) => i.ownerId === 'riya' && i.status === 'lazy')).toBe(true)
    expect(s().tickStarter('riya', 'iron')).toMatchObject({ ok: true, ticked: false })
  })
})

describe('pickup check (R8, E16, E18)', () => {
  const check = { at: SAT_10, photos: [], included: { Drill: true, 'Carry case': false }, newMarks: [{ photo: 0, x: 0.3, y: 0.4, note: 'Scratch on the case lid' }] }
  it('saving the check notifies the owner of new marks and missing parts before handover', () => {
    const id = bookDrill()
    s().drop(id, loan(id).codes.drop)
    expect(s().savePickupCheck(id, check).ok).toBe(true)
    expect(titles('srinivasan')).toContain('Riya noted a mark at pickup')
    expect(titles('srinivasan')).toContain('Riya noted something missing')
    expect(loan(id).state).toBe('at_desk')
  })
  it('the guard handover keeps the saved check', () => {
    const id = bookDrill()
    s().drop(id, loan(id).codes.drop)
    s().savePickupCheck(id, check)
    s().jumpTo(SAT_10)
    s().pickup(id, loan(id).codes.pickup)
    expect(loan(id).state).toBe('on_loan')
    expect(loan(id).checks.pickup?.newMarks[0].note).toBe('Scratch on the case lid')
  })
  it('E16: not at the desk yet → switch to doorstep, owner told', () => {
    const id = bookDrill()
    s().jumpTo(SAT_10)
    expect(s().switchToDoorstep(id).ok).toBe(true)
    expect(loan(id).handover).toBe('doorstep')
    expect(titles('srinivasan')).toContain('Riya is waiting for the drill')
  })
})

describe('return and close (R6, R14)', () => {
  it('desk return keeps the saved check; owner collects; release closes and updates stats', () => {
    const id = bookDrill()
    s().drop(id, loan(id).codes.drop)
    s().jumpTo(SAT_10)
    s().pickup(id, loan(id).codes.pickup)
    const check = { at: MON_20, photos: [], included: { Drill: true }, newMarks: [], ticks: { cleaned: true, charged: true } }
    expect(s().saveReturnCheck(id, check).ok).toBe(true)
    s().returnItem(id, loan(id).codes.return)
    expect(loan(id)).toMatchObject({ state: 'returned', checks: { return: { ticks: { cleaned: true } } } })
    expect(s().collect(id, '0000')).toMatchObject({ ok: false, error: 'CODE_MISMATCH' })
    s().collect(id, loan(id).codes.collect)
    expect(loan(id).state).toBe('in_review')
    s().release(id)
    expect(loan(id)).toMatchObject({ state: 'closed', closedReason: 'completed', deposit: { status: 'released' } })
    expect(s().residents.find((r) => r.id === 'srinivasan')!.stats.lent).toBe(15)
    expect(s().sendSticker(id, 'lifesaver').ok).toBe(true)
    expect(titles('srinivasan').some((t) => t.includes('Riya'))).toBe(true)
  })
  it('templated messages reach the other side', () => {
    const id = bookDrill()
    s().sendMessage(id, 'riya', 'Running 30 min late, sorry!')
    expect(inbox('srinivasan')[0]).toMatchObject({ title: 'Riya · drill', body: 'Running 30 min late, sorry!' })
  })
})

describe('demo 4.1', () => {
  it('Riya asks for one more day (Sat 10:00 → Tue 20:00); Srinivasan approves in one tap', () => {
    const id = bookDrill('doorstep')
    s().jumpTo(SAT_10)
    s().pickup(id, loan(id).codes.pickup)
    expect(s().requestExtension(id, '2026-12-08T20:00:00+05:30')).toMatchObject({ ok: true, decision: 'pending' })
    expect(s().decideExtension(id, true)).toMatchObject({ ok: true })
    expect(loan(id).to).toBe('2026-12-08T20:00:00+05:30')
  })
})

describe('Ask → listing → match (P06, E8)', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })
  it('Srinivasan replies, lists the stud finder, Riya matches; Deepak is thanked', () => {
    const r = s().createAsk({ byId: 'riya', text: 'Need a stud finder to mount a TV on Sunday', category: 'tools', from: SAT_10, to: MON_20 })
    if (!r.ok) throw new Error(r.message)
    vi.advanceTimersByTime(9000)
    const ask = s().asks.find((a) => a.id === r.askId)!
    expect(ask.replies.find((x) => x.residentId === 'srinivasan')).toMatchObject({ kind: 'has_listed', itemId: 'stud-finder' })
    expect(s().items.find((i) => i.id === 'stud-finder')!.status).toBe('listed')
    expect(titles('riya')).toContain('The stud finder is ready to book')
    s().matchAskReply(r.askId, 'stud-finder')
    expect(s().asks.find((a) => a.id === r.askId)!.state).toBe('matched')
    expect(titles('deepak')).toContain('Thanks, Riya found one')
    expect(titles('srinivasan')).not.toContain('Thanks, Riya found one')
  })
})

describe('lender controls (E36)', () => {
  it('away mode blocks those dates; remove is refused while booked', () => {
    s().setAway('ladder', { from: '2026-12-10T00:00:00+05:30', to: '2026-12-14T00:00:00+05:30' })
    const r = s().requestLoan({ itemId: 'ladder', borrowerId: 'riya', from: '2026-12-11T10:00:00+05:30', to: '2026-12-12T20:00:00+05:30', handover: 'desk' })
    expect(r).toMatchObject({ ok: false, error: 'UNAVAILABLE' })
    expect(s().removeItem('ladder')).toMatchObject({ ok: false })
    expect(s().removeItem('codenames').ok).toBe(true)
  })
})

describe('E32 damage claim (R9)', () => {
  const toReview = () => {
    const id = bookDrill('doorstep')
    s().jumpTo(SAT_10)
    s().pickup(id, loan(id).codes.pickup)
    s().jumpTo(MON_20)
    s().returnItem(id, loan(id).codes.return)
    return id
  }
  it('owner proposes 25 %, borrower disputes, support settles: ₹200 claimed, ₹600 released', () => {
    const id = toReview()
    expect(s().reportIssue(id, { kind: 'damage', note: 'Cracked case lid', pins: [{ photo: 0, x: 0.4, y: 0.5, note: 'Crack' }], proposed: { kind: 'deposit', depositPercent: 25 } }).ok).toBe(true)
    expect(loan(id).state).toBe('issue_open')
    expect(titles('riya')).toContain('The owner raised an issue about the drill')
    s().respondToIssue(id, 'disputed', 'The crack was there at pickup')
    s().resolveIssue(id, 'deposit', 25, 'support')
    expect(loan(id)).toMatchObject({ state: 'closed', closedReason: 'resolved', deposit: { status: 'partly_released', releasedAmount: 600 } })
  })
  it('borrower makes it right with no money', () => {
    const id = toReview()
    s().reportIssue(id, { kind: 'part_missing', note: 'Depth gauge missing', pins: [], proposed: { kind: 'replace_part' } })
    s().respondToIssue(id, 'offered_fix')
    s().resolveIssue(id, 'replace_part', 0, 'owner')
    expect(loan(id).deposit.status).toBe('released')
  })
  it('E30 escalation notifies the borrower calmly', () => {
    const id = bookDrill()
    s().escalate(id)
    expect(titles('riya')).toContain('Hood Library support is helping with the drill')
  })
})
