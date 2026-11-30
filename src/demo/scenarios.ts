/**
 * Edge cases as one-click scenarios (P11, builder/03). Each one resets the world, plays the store
 * actions that lead to the state, and opens the right phone on the right screen.
 */
import type { DemoRole, PhotoCheck } from '../domain/types'
import { useHood, type HoodState } from '../store/useHood'
import { withMutedBanners } from '../store/banners'

export interface Scenario { id: string; code: string; title: string; line: string; role: DemoRole; hint?: string; run: (s: () => HoodState) => string }

const SAT_10 = '2026-12-05T10:00:00+05:30'
const MON_20 = '2026-12-07T20:00:00+05:30'
const loanOf = (s: () => HoodState, id: string) => s().loans.find((l) => l.id === id)!

/** Riya requests the drill (Sat 10:00 → Mon 20:00) and Srinivasan approves. */
function bookDrill(s: () => HoodState, handover: 'desk' | 'doorstep' = 'desk'): string {
  const r = s().requestLoan({ itemId: 'drill', borrowerId: 'riya', from: SAT_10, to: MON_20, handover, note: 'Mounting 2 shelves, I\'ve used drills before' })
  if (!r.ok) throw new Error(r.message)
  s().approve(r.loanId)
  return r.loanId
}
const pickupCheck = (at: string): PhotoCheck => ({
  at, included: { Drill: true, Battery: true, Charger: true, 'Carry case': true, '13 drill bits': true }, newMarks: [],
  photos: [1, 2, 3].map((n, i) => ({ slot: (['front', 'accessories', 'label'] as const)[i], src: `img/items/drill-pickup-${n}.webp`, matchedGhost: true })),
})
function onLoan(s: () => HoodState): string {
  const id = bookDrill(s)
  s().drop(id, loanOf(s, id).codes.drop)
  s().jumpTo('2026-12-05T10:05:00+05:30')
  s().savePickupCheck(id, pickupCheck(s().clock))
  s().pickup(id, loanOf(s, id).codes.pickup)
  return id
}

export const scenarios: Scenario[] = [
  { id: 'booked', code: 'E2', title: 'Booked on your dates', line: 'The ladder is out this weekend: free-from date, notify me, similar.', role: 'riya',
    run: () => '/library/item/ladder?from=2026-12-05&to=2026-12-06' },
  { id: 'restricted', code: 'E4', title: 'Not open to you', line: 'Tower D only: a polite reason, never personal, plus alternatives.', role: 'riya',
    run: () => '/library/item/badminton' },
  { id: 'declined', code: 'E9', title: 'Declined, kindly', line: 'Anonymous "not this time", the owner\'s suggested dates, two alternatives.', role: 'riya',
    run: (s) => { const r = s().requestLoan({ itemId: 'drill', borrowerId: 'riya', from: SAT_10, to: MON_20, handover: 'desk' }); if (r.ok) s().decline(r.loanId, 'suggest:2026-12-08|2026-12-09'); return r.ok ? `/library/loan/${r.loanId}` : '/library' } },
  { id: 'silent', code: 'E10', title: 'Owner silent → backup', line: 'No reply in 3 h: the hold lapses and another neighbour is one tap away.', role: 'riya',
    run: (s) => { const r = s().requestLoan({ itemId: 'drill-basic', borrowerId: 'riya', from: SAT_10, to: '2026-12-06T20:00:00+05:30', handover: 'desk' }); s().advanceClock(3 * 3_600_000 + 60_000); return r.ok ? `/library/loan/${r.loanId}` : '/library' } },
  { id: 'upi', code: 'E12', title: 'Bank without Reserve Pay', line: 'Pay now, refunded automatically within 24 h of the return.', role: 'riya', hint: 'Tap "Request to borrow", then HDFC.',
    run: (s) => { s().setUpiFallback(true); return '/library/item/drill/review?from=2026-12-05&to=2026-12-07&slot=10:00&mode=desk' } },
  { id: 'notAtDesk', code: 'E16', title: 'Not at the desk yet', line: 'Pickup time, no drop yet: owner nudged, switch to doorstep.', role: 'riya',
    run: (s) => { const id = bookDrill(s); s().jumpTo('2026-12-05T10:30:00+05:30'); return `/library/loan/${id}` } },
  { id: 'noShow', code: 'E17', title: 'Missed pickup', line: 'Not collected in 24 h: deposit released, item stays safe at the desk.', role: 'riya',
    run: (s) => { const id = bookDrill(s); s().drop(id, loanOf(s, id).codes.drop); s().jumpTo('2026-12-06T10:30:00+05:30'); return `/library/loan/${id}` } },
  { id: 'missing', code: 'E18', title: 'Accessory missing at pickup', line: 'Untick a part: take it (noted, owner told) or cancel free.', role: 'riya', hint: 'Tap "Something\'s missing?" and untick one.',
    run: (s) => { const id = bookDrill(s); s().drop(id, loanOf(s, id).codes.drop); s().jumpTo('2026-12-05T10:05:00+05:30'); return `/library/loan/${id}/pickup?step=check` } },
  { id: 'wrongCode', code: 'E20', title: 'Wrong code at the desk', line: 'A calm shake: "check the latest code in the app".', role: 'riya', hint: 'Type 0000 on the guard tablet.',
    run: (s) => { const id = bookDrill(s); s().drop(id, loanOf(s, id).codes.drop); s().jumpTo('2026-12-05T10:05:00+05:30'); s().savePickupCheck(id, pickupCheck(s().clock)); return `/library/loan/${id}/pickup?step=code` } },
  { id: 'extBlocked', code: 'E25', title: 'Extension blocked', line: 'Asha booked it next: "Return by then, or ask to swap?"', role: 'riya', hint: 'Tap Extend → +1 day.',
    run: (s) => {
      const id = onLoan(s)
      const n = s().requestLoan({ itemId: 'drill', borrowerId: 'asha', from: '2026-12-08T10:00:00+05:30', to: '2026-12-09T20:00:00+05:30', handover: 'desk' })
      if (n.ok) s().approve(n.loanId)
      s().jumpTo('2026-12-06T19:00:00+05:30')
      return `/library/loan/${id}`
    } },
  { id: 'problem', code: 'E26', title: 'Problem reported early', line: 'The owner sees an honest early report, credited to the borrower.', role: 'srinivasan',
    run: (s) => { const id = onLoan(s); s().jumpTo('2026-12-06T12:00:00+05:30'); s().reportProblem(id, 'It stopped working · the chuck slips under load'); return `/library/loan/${id}` } },
  { id: 'overdue1', code: 'E29', title: 'Overdue, day 1', line: 'Amber, not red: "Due yesterday. Return or extend?" Owner not involved.', role: 'riya',
    run: (s) => { const id = onLoan(s); s().jumpTo('2026-12-08T11:00:00+05:30'); return `/library/loan/${id}` } },
  { id: 'overdue3', code: 'E30', title: 'Overdue, day 3 (owner)', line: 'A warm templated note, or support steps in. Deposit untouched.', role: 'srinivasan',
    run: (s) => { const id = onLoan(s); s().jumpTo('2026-12-10T21:00:00+05:30'); return `/library/loan/${id}` } },
  { id: 'damage', code: 'E32', title: 'Damage claim', line: 'Let it go → make it right → deposit preset → neutral review.', role: 'srinivasan', hint: 'Then switch to Riya to respond.',
    run: (s) => {
      const id = onLoan(s)
      s().jumpTo('2026-12-07T18:00:00+05:30')
      s().saveReturnCheck(id, { ...pickupCheck(s().clock), photos: [{ slot: 'front', src: 'img/items/drill-return-1.webp', matchedGhost: true }, ...pickupCheck(s().clock).photos.slice(1)], ticks: { cleaned: true, charged: true } })
      s().returnItem(id, loanOf(s, id).codes.return)
      s().collect(id, loanOf(s, id).codes.collect)
      return `/library/loan/${id}/issue`
    } },
]

/** Reset, play the scenario quietly, then hand over to the right phone. */
export function loadScenario(sc: Scenario, go: (role: DemoRole, route: string) => void): void {
  const s = () => useHood.getState()
  const route = withMutedBanners(() => {
    s().reset()
    s().setClockRunning(false)
    return sc.run(s)
  })
  s().setRole(sc.role)
  go(sc.role, route)
  // the other resident's phone goes somewhere sensible too (two-phone stage)
  if (sc.role === 'riya') go('srinivasan', '/library/loans?tab=lending')
  else go('riya', '/library/loans')
}
