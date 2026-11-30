/**
 * Guided-demo runner (P12). Maps script actions to store actions, makes sure the drill loan is far
 * enough along for any step (deep links, skipped steps), focuses the step's phone, routes it and
 * pulses the target. Everything goes through the same store actions a person would trigger by hand.
 */
import type { DemoRole, Loan, PhotoCheck } from '../domain/types'
import { LAZY_PHOTOS } from '../data/seed'
import { ms } from '../lib/format'
import { useHood, type HoodState } from '../store/useHood'
import { withMutedBanners } from '../store/banners'
import { requestRoute } from '../features/shell/navBus'
import { demoScript, type DemoStep } from './script'
import { loadScenario, scenarios } from './scenarios'

const s = (): HoodState => useHood.getState()
const SAT_10 = '2026-12-05T10:00:00+05:30'
const MON_20 = '2026-12-07T20:00:00+05:30'
const EXT_TO = '2026-12-08T20:00:00+05:30'

export const allSteps: DemoStep[] = demoScript.flatMap((c) => c.steps)
export const stepIndex = (id: string | undefined) => Math.max(0, allSteps.findIndex((st) => st.id === id))
export const chapterOf = (id: string) => demoScript.find((c) => c.steps.some((st) => st.id === id))

/** Riya's drill loan in this demo (latest one). */
export function drillLoan(): Loan | undefined {
  return [...s().loans].reverse().find((l) => l.itemId === 'drill' && l.borrowerId === 'riya')
}

const check = (at: string, ret = false): PhotoCheck => ({
  at, included: { Drill: true, Battery: true, Charger: true, 'Carry case': true, '13 drill bits': true },
  newMarks: ret ? [] : [{ photo: 0, x: 0.32, y: 0.62, note: 'Scuff on the front' }],
  photos: [1, 2, 3].map((n, i) => ({ slot: (['front', 'accessories', 'label'] as const)[i], src: ret && n === 1 ? 'img/items/drill-return-1.webp' : `img/items/drill-pickup-${n}.webp`, matchedGhost: true })),
  ticks: ret ? { cleaned: true, charged: true } : undefined,
})
const jumpForward = (iso: string) => { if (ms(s().clock) < ms(iso)) s().jumpTo(iso) }

const ORDER = ['requested', 'approved', 'at_desk', 'on_loan', 'returned', 'closed'] as const
type Stage = (typeof ORDER)[number]
const stageOf = (l: Loan | undefined): number => {
  if (!l) return -1
  if (l.state === 'closed') return l.closedReason === 'completed' || l.closedReason === 'resolved' ? 5 : -1
  if (l.state === 'in_review' || l.state === 'issue_open') return 4
  return ORDER.indexOf(l.state as Stage)
}

/** Move the drill loan forward (never back) to `stage`, quietly. Fresh/cancelled loans start over. */
export function ensure(stage: Stage): void {
  withMutedBanners(() => {
    const target = ORDER.indexOf(stage)
    for (let guard = 0; guard < 8; guard++) {
      const l = drillLoan()
      const at = stageOf(l)
      if (at >= target) return
      if (!l || at < 0) {
        jumpForward('2026-12-04T18:45:00+05:30')
        s().requestLoan({ itemId: 'drill', borrowerId: 'riya', from: SAT_10, to: MON_20, handover: 'desk', note: 'Mounting 2 shelves, I\'ve used drills before' })
      } else if (l.state === 'requested') s().approve(l.id)
      else if (l.state === 'approved') s().drop(l.id, l.codes.drop, 'img/items/drill-1.webp')
      else if (l.state === 'at_desk') { jumpForward('2026-12-05T10:05:00+05:30'); if (!l.checks.pickup) s().savePickupCheck(l.id, check(s().clock)); s().pickup(l.id, l.codes.pickup) }
      else if (l.state === 'on_loan') { jumpForward('2026-12-08T18:30:00+05:30'); if (!l.checks.return) s().saveReturnCheck(l.id, check(s().clock, true)); s().returnItem(l.id, l.codes.return, undefined, 'img/items/drill-return-1.webp') }
      else if (l.state === 'returned') s().collect(l.id, l.codes.collect)
      else if (l.state === 'in_review') s().release(l.id)
      else return
    }
  })
}

const SCENARIO_KEYS: Record<string, string> = { overdue1: 'overdue1', overdue3: 'overdue3', damage: 'damage', missingAccessory: 'missing', declined: 'declined', upiFallback: 'upi' }

/** "Do it for me". Returns where the step's phone should go next (if anywhere). */
export function doForMe(step: DemoStep): { role: DemoRole; route: string } | undefined {
  const a = step.action
  if (!a) return undefined
  if (a.startsWith('scenario:')) {
    const sc = scenarios.find((x) => x.id === SCENARIO_KEYS[a.slice(9)])
    if (sc) loadScenario(sc, requestRoute)
    return undefined
  }
  const id = () => drillLoan()?.id ?? ''
  switch (a) {
    case 'askStudFinder': {
      const r = s().createAsk({ byId: 'riya', text: 'Need a stud finder to mount a TV on Sunday', category: 'tools', from: SAT_10, to: '2026-12-06T20:00:00+05:30' })
      return r.ok ? { role: 'riya', route: `/library/ask/${r.askId}` } : undefined
    }
    case 'prefillBooking':
      return { role: 'riya', route: '/library/item/drill/review?from=2026-12-05&to=2026-12-07&slot=10:00&mode=desk' }
    case 'requestDrill':
      ensure('requested')
      return { role: 'riya', route: `/library/loan/${id()}` }
    case 'approveDrill':
      ensure('approved')
      return { role: 'srinivasan', route: `/library/loan/${id()}` }
    case 'dropDrill':
      ensure('at_desk')
      return { role: 'srinivasan', route: `/library/loan/${id()}` }
    case 'checkDrill': {
      ensure('at_desk')
      const l = drillLoan()
      if (l && !l.checks.pickup) s().savePickupCheck(l.id, check(s().clock))
      return { role: 'riya', route: `/library/loan/${id()}/pickup?step=code` }
    }
    case 'pickupDrill':
      prep('pickupChecked')
      ensure('on_loan')
      return { role: 'riya', route: `/library/loan/${id()}` }
    case 'askExtension':
      prep('extensionAsked')
      return { role: 'riya', route: '/library/loan/' + id() }
    case 'approveExtension':
      prep('extensionApproved')
      return { role: 'srinivasan', route: '/library/loan/' + id() }
    case 'returnCheck':
      prep('returnChecked')
      return { role: 'riya', route: '/library/loan/' + id() + '/return?step=code' }
    case 'returnDrill':
      ensure('returned')
      return { role: 'riya', route: `/library/loan/${id()}` }
    case 'collectAndRelease':
      ensure('closed')
      return { role: 'srinivasan', route: `/library/loan/${id()}` }
    case 'sendSticker': {
      ensure('closed')
      const l = drillLoan()
      if (l && !l.stickerSent) s().sendSticker(l.id, 'lifesaver')
      return { role: 'riya', route: `/library/loan/${id()}` }
    }
    case 'tickStarter':
      for (const k of ['iron', 'board-games']) {
        if (!s().items.some((i) => i.ownerId === 'srinivasan' && i.starterKey === k)) s().tickStarter('srinivasan', k)
      }
      return { role: 'srinivasan', route: '/library/loans?tab=lending' }
    case 'answerAshaTent': {
      const tent = s().items.find((i) => i.id === 'trek-tent')
      if (tent && tent.status === 'lazy') s().publishItem({ id: tent.id, ownerId: tent.ownerId, title: tent.title, category: tent.category, estValue: tent.estValue, photos: LAZY_PHOTOS['trek-tent'] }, 'ask-asha-tent')
      return { role: 'srinivasan', route: '/library/item/trek-tent' }
    }
  }
  return undefined
}

/** Quiet setup so Next alone always leaves the drill loan where the step expects it. */
function prep(what: NonNullable<DemoStep['prep']>): void {
  withMutedBanners(() => {
    if (what === 'returnChecked') prep('extensionApproved')
    const need = what === 'pickupChecked' ? 'at_desk' : 'on_loan'
    ensure(need)
    const l = drillLoan()
    if (!l) return
    if (what === 'pickupChecked') { if (l.state === 'at_desk' && !l.checks.pickup) s().savePickupCheck(l.id, check(s().clock)); return }
    if (l.state !== 'on_loan') return
    if (what === 'extensionAsked' || what === 'extensionApproved') {
      jumpForward('2026-12-06T19:00:00+05:30')
      if (!l.extension) s().requestExtension(l.id, EXT_TO)
      const now = drillLoan()
      if (what === 'extensionApproved' && now?.extension?.status === 'pending') s().decideExtension(now.id, true)
      return
    }
    jumpForward('2026-12-08T18:30:00+05:30')
    const cur = drillLoan()
    if (cur && !cur.checks.return) s().saveReturnCheck(cur.id, check(s().clock, true))
  })
}

/** Enter a step: prerequisites, clock, focus, route(s). Scenario steps load their scenario on entry. */
export function enterStep(step: DemoStep): void {
  if (step.needs) ensure(step.needs)
  if (step.prep) prep(step.prep)
  if (step.clock) withMutedBanners(() => jumpForward(step.clock as string))
  s().setDemo({ step: step.id })
  if (step.action?.startsWith('scenario:')) { doForMe(step); s().setDemo({ step: step.id }); return }
  s().setRole(step.role)
  const loan = drillLoan()
  const fill = (r: string) => r.replace('LOAN', loan?.id ?? '')
  if (step.alsoRoute) requestRoute(step.alsoRoute.role, fill(step.alsoRoute.route))
  if (step.route) requestRoute(step.role, fill(step.route))
}

/** Start (or restart) the guided tour from a fresh seed: every phone back to its first screen. */
export function startTour(): void {
  withMutedBanners(() => s().reset())
  for (const r of ['riya', 'srinivasan', 'ramesh'] as const) requestRoute(r, r === 'srinivasan' ? '/library/loans?tab=lending' : r === 'ramesh' ? '/guard' : '/')
  s().setDemo({ mode: 'guided' })
  enterStep(allSteps[0])
}

/** Leave the tour: free explore, no bubbles. The data stays as it is. */
export function skipTour(): void {
  s().setDemo({ mode: 'free', step: '' })
}
