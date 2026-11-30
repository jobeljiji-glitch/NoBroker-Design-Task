/**
 * The simulated world: all app data in one plain object, plus pure helpers.
 * The store (useHood.ts) holds a HoodData and replaces it through these functions,
 * so everything here is testable without React or zustand.
 */
import type { Ask, DemoRole, Item, Loan, Notification, Resident, Society } from '../domain/types'
import * as M from '../domain/loanMachine'
import {
  applyOutcome, DESK_PICKUP_WINDOW_HOURS, DOORSTEP_GRACE_HOURS, dropReminderAt, findBackup, isDueSoon, REQUEST_HOLD_HOURS, REVIEW_WINDOW_HOURS, shortName,
} from '../domain/rules'
import { copy } from '../content/copy'
import * as seed from '../data/seed'
import { DAY, HOUR, inr, ms, weekdayTime, whenPhrase } from '../lib/format'

export interface UiPrefs {
  /** Simulated clock follows real time (1 min per minute) unless paused. */
  clockRunning: boolean
  /** Whose phone is in front (single-phone and mobile layouts; focus in the two-phone layout). */
  currentRole: DemoRole
  /** Recent searches per resident (newest first, max 5). */
  recent?: Record<string, string[]>
  /** Demo (E12): the borrower's bank doesn't support UPI Reserve Pay. */
  upiFallback?: boolean
  /** Guided demo: current step id and mode. */
  demoStep?: string
  demoMode?: 'guided' | 'free'
}

export interface HoodData {
  clock: string
  society: Society
  residents: Resident[]
  items: Item[]
  loans: Loan[]
  asks: Ask[]
  notifications: Notification[]
  /** Scheduler dedupe: notices that have already fired (key → simulated time). */
  fired: Record<string, string>
  /** Id counter for loans, asks, notifications created in the demo. */
  seq: number
  prefs: UiPrefs
}

const clone = <T,>(x: T): T => structuredClone(x)

export function initialData(): HoodData {
  return {
    clock: seed.CLOCK_START,
    society: clone(seed.society),
    residents: clone(seed.residents),
    items: clone(seed.items),
    loans: clone(seed.loans),
    asks: clone(seed.asks),
    notifications: clone(seed.notifications),
    fired: {},
    seq: 1,
    prefs: { clockRunning: true, currentRole: 'riya' },
  }
}

/* ---------- lookups ---------- */
export const findItem = (d: HoodData, id: string) => d.items.find((i) => i.id === id)
export const findLoan = (d: HoodData, id: string) => d.loans.find((l) => l.id === id)
export const findResident = (d: HoodData, id: string) => d.residents.find((r) => r.id === id)
export const deskOf = (owner: Resident | undefined) => `Tower ${owner?.tower ?? 'B'} desk`
export const loanLink = (id: string) => `/library/loan/${id}`

/** Everything the copy needs about one loan. */
export function loanCtx(d: HoodData, loan: Loan) {
  const item = findItem(d, loan.itemId)
  const owner = findResident(d, loan.ownerId)
  const borrower = findResident(d, loan.borrowerId)
  return {
    item,
    it: item ? shortName(item) : 'item',
    owner,
    borrower,
    ownerName: owner?.firstName ?? 'The owner',
    borrowerName: borrower?.firstName ?? 'Your neighbour',
    desk: deskOf(owner),
  }
}

/** "at Tower B desk, Sat from 10:00" or "at their door, Sat 10:00" */
export function whereWhen(loan: Loan, desk: string): string {
  return loan.handover === 'desk' ? `from ${desk}, ${weekdayTime(loan.from).replace(' ', ' from ')}` : `at their door, ${weekdayTime(loan.from)}`
}

/* ---------- ids & notifications ---------- */
export function nextId(d: HoodData, prefix: string): [HoodData, string] {
  return [{ ...d, seq: d.seq + 1 }, `${prefix}-${d.seq}`]
}

/** A notification to send. `at` defaults to the current simulated time. */
export interface Notice { to: string; title: string; body: string; link: string; kind?: Notification['kind']; at?: string }

/** Adds notices to the inbox at the current simulated time. */
export function notify(d: HoodData, ...notices: Notice[]): HoodData {
  let next = d
  for (const n of notices) {
    const [d2, id] = nextId(next, 'n')
    next = { ...d2, notifications: [{ id, to: n.to, at: n.at ?? d.clock, title: n.title, body: n.body, link: n.link, read: false, kind: n.kind ?? 'loan' }, ...d2.notifications] }
  }
  return next
}

/** Replaces one loan; when it just closed, updates people and item stats. */
export function putLoan(d: HoodData, loan: Loan): HoodData {
  const prev = findLoan(d, loan.id)
  let next: HoodData = { ...d, loans: prev ? d.loans.map((l) => (l.id === loan.id ? loan : l)) : [...d.loans, loan] }
  if (loan.state === 'closed' && prev?.state !== 'closed') {
    const o = applyOutcome(next.residents, next.items, loan)
    next = { ...next, residents: o.residents, items: o.items }
  }
  return next
}

const fire = (d: HoodData, key: string): HoodData => ({ ...d, fired: { ...d.fired, [key]: d.clock } })

/** Stamp notices with the moment they really happened (a clock jump can skip past it). */
const notifyAt = (d: HoodData, at: string, ...notices: Notice[]) => notify(d, ...notices.map((n) => ({ ...n, at })))
const byTimeDesc = (d: HoodData): HoodData => ({ ...d, notifications: [...d.notifications].sort((a, b) => ms(b.at) - ms(a.at)) })

/**
 * Scheduler: runs whenever the clock changes. Applies time-based transitions
 * (expire, no-show, auto-release) and sends each time-based nudge once.
 * Events are timestamped when they were due, not when the clock jump landed.
 */
export function runScheduler(start: HoodData): HoodData {
  let d = start
  const now = d.clock
  const when = (t: number) => new Date(Math.min(ms(now), t)).toISOString()
  for (const original of start.loans) {
    const loan = findLoan(d, original.id)!
    const c = loanCtx(d, loan)
    const link = loanLink(loan.id)

    // E10 · request not answered within 3 h → expire + suggest a backup owner
    if (M.shouldExpire(loan, now)) {
      const t = when(ms(loan.requestedAt) + REQUEST_HOLD_HOURS * HOUR)
      const expired = M.expire(loan, t)
      d = putLoan(d, expired)
      d = notifyAt(d, t,
        { to: loan.borrowerId, ...copy.notify.expiredBorrower(c.it), link },
        { to: loan.ownerId, ...copy.notify.expiredOwner(c.borrowerName, c.it), link })
      const backup = findBackup(expired, d.items, d.loans, d.residents)
      const bOwner = backup && findResident(d, backup.ownerId)
      if (backup && bOwner) d = notifyAt(d, t, { to: loan.borrowerId, ...copy.notify.backup(shortName(backup), bOwner.tower), link: `/library/item/${backup.id}` })
      continue
    }

    // E17 · not collected in time
    if (M.shouldNoShow(loan, now)) {
      const t = when(ms(loan.from) + (loan.handover === 'desk' ? DESK_PICKUP_WINDOW_HOURS : DOORSTEP_GRACE_HOURS) * HOUR)
      d = putLoan(d, M.noShow(loan, t))
      d = notifyAt(d, t,
        { to: loan.borrowerId, ...copy.notify.noShowBorrower(c.it), link },
        { to: loan.ownerId, ...copy.notify.noShowOwner(c.borrowerName, c.it, loan.handover === 'desk'), link })
      continue
    }

    // R14 · deposit released 24 h after return if no issue was raised
    if (M.shouldAutoRelease(loan, now)) {
      const t = when(ms(loan.returnedAt!) + REVIEW_WINDOW_HOURS * HOUR)
      d = putLoan(d, M.autoRelease(loan, t))
      d = notifyAt(d, t,
        loan.deposit.amount > 0
          ? { to: loan.borrowerId, ...copy.notify.autoReleased(inr(loan.deposit.amount)), link }
          : { to: loan.borrowerId, ...copy.notify.closedNoDeposit(c.it), link },
        { to: loan.ownerId, ...copy.notify.autoReleasedOwner(c.it), link })
      continue
    }

    // R5 · owner reminder the evening before a desk pickup (or right away if approved later than that)
    const remindAt = dropReminderAt(loan)
    if (loan.state === 'approved' && loan.handover === 'desk' && ms(now) >= ms(remindAt) && ms(now) < ms(loan.from)) {
      const key = `${loan.id}:drop-reminder`
      const t = new Date(Math.max(ms(remindAt), ms(loan.approvedAt ?? remindAt))).toISOString()
      if (!d.fired[key]) d = notifyAt(fire(d, key), when(ms(t)), { to: loan.ownerId, ...copy.notify.dropReminder(c.it, c.desk, weekdayTime(loan.from)), link })
    }

    if (loan.state === 'on_loan') {
      const due = ms(loan.to)
      const late = ms(now) - due
      const k1 = `${loan.id}:overdue1`, k3 = `${loan.id}:overdue3`, kSoon = `${loan.id}:due-soon:${loan.to}`
      if (late >= 3 * DAY) {
        if (!d.fired[k3]) {
          d = notifyAt(fire(fire(d, k3), k1), when(due + 3 * DAY),
            { to: loan.borrowerId, ...copy.notify.overdue3Borrower(c.it, c.ownerName, c.desk), link },
            { to: loan.ownerId, ...copy.notify.overdue3Owner(c.borrowerName, c.it), link })
        }
      } else if (late >= DAY) {
        if (!d.fired[k1]) d = notifyAt(fire(d, k1), when(due + DAY), { to: loan.borrowerId, ...copy.notify.overdue1(c.it, c.desk), link })
      } else if (isDueSoon(loan, now) && !d.fired[kSoon]) {
        const t = when(Math.max(due - 12 * HOUR, ms(loan.pickedUpAt ?? loan.from)))
        d = notifyAt(fire(d, kSoon), t, { to: loan.borrowerId, ...copy.notify.dueSoon(c.it, whenPhrase(loan.to, t)), link })
      }
    }
  }
  return d === start ? d : byTimeDesc(d)
}
