/**
 * Pure store actions: (data, ...args) → [nextData, result].
 * They wrap the loan machine and rules; nothing here duplicates business logic.
 * Transition errors become `{ ok: false }` results so the UI can react (shake on CODE_MISMATCH).
 */
import type { CategoryId, Handover, Issue, Item, Loan, PhotoCheck, ResolutionKind } from '../domain/types'
import * as M from '../domain/loanMachine'
import {
  autoExtension, canBorrow, depositFor, handoverAllowed, isRangeFree, matchAsk, MAX_ITEM_VALUE, nextShelfSlot, shortName,
} from '../domain/rules'
import { copy } from '../content/copy'
import { starter30 } from '../data/seed'
import { addHours, day, dayTime, HOUR, inr, ms, time, weekdayTime } from '../lib/format'
import {
  findItem, findLoan, findResident, loanCtx, loanLink, nextId, notify, putLoan, runScheduler, whereWhen, type HoodData,
} from './world'

export type ActionError = 'CODE_MISMATCH' | 'INVALID' | 'NOT_FOUND' | 'UNAVAILABLE'
export type Fail = { ok: false; error: ActionError; message: string }
export type Result<T extends object = object> = ({ ok: true } & T) | Fail
type Out<T extends object = object> = [HoodData, Result<T>]

const fail = (d: HoodData, error: ActionError, message: string): [HoodData, Fail] => [d, { ok: false, error, message }]

/** Runs a loan-machine step; maps TransitionError to a result. */
function step<T extends object = object>(d: HoodData, loanId: string, fn: (loan: Loan) => [HoodData, Result<T>]): Out<T> {
  const loan = findLoan(d, loanId)
  if (!loan) return fail(d, 'NOT_FOUND', 'That loan no longer exists')
  try {
    return fn(loan)
  } catch (e) {
    if (e instanceof M.TransitionError) {
      return e.message === 'CODE_MISMATCH'
        ? fail(d, 'CODE_MISMATCH', 'That code didn\'t match. Check the latest code in the app.')
        : fail(d, 'INVALID', e.message)
    }
    throw e
  }
}

/* ================= Borrowing ================= */

export interface RequestInput {
  itemId: string
  borrowerId: string
  from: string
  to: string
  handover: Handover
  slotLabel?: string
  note?: string
  depositMode?: 'reserve_pay' | 'pay_refund'
}
export function requestLoan(d: HoodData, i: RequestInput): Out<{ loanId: string; instant: boolean }> {
  const item = findItem(d, i.itemId)
  const owner = item && findResident(d, item.ownerId)
  const borrower = findResident(d, i.borrowerId)
  if (!item || !owner || !borrower) return fail(d, 'NOT_FOUND', 'Item or person not found')
  const can = canBorrow(borrower, item, owner)
  if (!can.ok) return fail(d, 'UNAVAILABLE', can.reason ?? 'Not available')
  const mode = handoverAllowed(item, i.handover, d.society)
  if (!mode.ok) return fail(d, 'UNAVAILABLE', mode.reason ?? 'Handover not possible')
  const free = isRangeFree(item, d.loans, i.from, i.to)
  if (!free.ok) return fail(d, 'UNAVAILABLE', free.reason ?? 'Not free on these dates')

  const [d1, id] = nextId(d, `loan-${item.id}`)
  const slotLabel = i.slotLabel ?? (i.handover === 'desk'
    ? `${day(i.from)}, from ${time(i.from)}`
    : `${day(i.from)}, ${time(i.from)}–${time(addHours(i.from, 0.5))}`)
  const loan = M.createLoan({ id, item, borrowerId: borrower.id, from: i.from, to: i.to, handover: i.handover, slotLabel, note: i.note, instant: can.instant, depositMode: i.depositMode, now: d.clock })
  let next = putLoan(d1, loan)
  const c = loanCtx(next, loan)
  const when = `${dayTime(i.from)} → ${dayTime(i.to)}`
  next = can.instant
    ? notify(next,
      { to: owner.id, ...copy.notify.instantToOwner(borrower.firstName, c.it, when), link: loanLink(id) },
      { to: borrower.id, ...copy.notify.instantToBorrower(c.it, whereWhen(loan, c.desk)), link: loanLink(id) })
    : notify(next, { to: owner.id, ...copy.notify.requestToOwner(borrower.firstName, c.it, when), link: `/library/lend/request/${id}` })
  return [runScheduler(next), { ok: true, loanId: id, instant: can.instant }]
}

export const approve = (d: HoodData, loanId: string): Out => step(d, loanId, (loan) => {
  const l = M.approve(loan, d.clock)
  const c = loanCtx(d, l)
  return [runScheduler(notify(putLoan(d, l), { to: l.borrowerId, ...copy.notify.approved(c.it, whereWhen(l, c.desk)), link: loanLink(l.id) })), { ok: true }]
})

/** R4: the borrower never learns who declined. */
export const decline = (d: HoodData, loanId: string, reason?: string): Out => step(d, loanId, (loan) => {
  const l = M.decline(loan, d.clock, reason)
  const c = loanCtx(d, l)
  return [notify(putLoan(d, l), { to: l.borrowerId, ...copy.notify.declined(c.it), link: loanLink(l.id) }), { ok: true }]
})

export const cancel = (d: HoodData, loanId: string, by: 'borrower' | 'owner', note?: string): Out => step(d, loanId, (loan) => {
  const l = M.cancel(loan, by, d.clock, note)
  const c = loanCtx(d, l)
  const n = by === 'borrower'
    ? { to: l.ownerId, ...copy.notify.cancelledToOwner(c.borrowerName, c.it), link: loanLink(l.id) }
    : { to: l.borrowerId, ...copy.notify.cancelledToBorrower(c.it), link: loanLink(l.id) }
  return [notify(putLoan(d, l), n), { ok: true }]
})

/** R6 Drop code (owner → guard). Assigns the next free Library shelf slot at the owner's tower desk. */
export const drop = (d: HoodData, loanId: string, code: string, guardPhoto?: string): Out<{ shelfSlot: string }> => step(d, loanId, (loan) => {
  const c = loanCtx(d, loan)
  const slot = nextShelfSlot(c.owner?.tower ?? 'B', d.loans)
  const l = M.dropAtDesk(loan, code, d.clock, slot, guardPhoto)
  const next = notify(putLoan(d, l),
    { to: l.borrowerId, ...copy.notify.atDesk(c.it, c.desk, slot), link: loanLink(l.id) },
    { to: l.ownerId, ...copy.notify.dropped(c.it, slot), link: loanLink(l.id) })
  return [next, { ok: true, shelfSlot: slot }]
})

/** R6 Pickup code. New marks at pickup are sent to the owner instantly (R8). */
export const pickup = (d: HoodData, loanId: string, code: string, check?: PhotoCheck): Out => step(d, loanId, (loan) => {
  const l = M.pickup(loan, code, d.clock, check)
  const c = loanCtx(d, l)
  let next = notify(putLoan(d, l), { to: l.ownerId, ...copy.notify.pickedUp(c.borrowerName, c.it, dayTime(l.to)), link: loanLink(l.id) })
  const mark = check?.newMarks[0]
  if (mark) next = notify(next, { to: l.ownerId, ...copy.notify.newMark(c.borrowerName, mark.note), link: loanLink(l.id) })
  return [runScheduler(next), { ok: true }]
})

/**
 * The borrower's pickup check (photos, checklist, new marks), saved before the code is shown,
 * so the guard's "Handed over" keeps it. New marks and missing parts reach the owner instantly (R8, E18).
 */
export const savePickupCheck = (d: HoodData, loanId: string, check: PhotoCheck): Out => step<object>(d, loanId, (loan) => {
  if (!['approved', 'at_desk'].includes(loan.state)) return fail(d, 'INVALID', 'Pickup is already done')
  const c = loanCtx(d, loan)
  const before = loan.checks.pickup
  let next = putLoan(d, { ...loan, checks: { ...loan.checks, pickup: check } })
  const known = new Set((before?.newMarks ?? []).map((m) => m.note))
  const mark = check.newMarks.find((m) => !known.has(m.note))
  if (mark) next = notify(next, { to: loan.ownerId, ...copy.notify.newMark(c.borrowerName, mark.note), link: loanLink(loan.id) })
  const missing = Object.entries(check.included).filter(([k, v]) => !v && before?.included[k] !== false).map(([k]) => k)
  if (missing.length) next = notify(next, { to: loan.ownerId, ...copy.notify.missingAtPickup(c.borrowerName, missing.join(', ')), link: loanLink(loan.id) })
  return [next, { ok: true }]
})

/** E16: item not at the desk yet at pickup time → switch to the owner's doorstep slot. */
export const switchToDoorstep = (d: HoodData, loanId: string): Out => step<object>(d, loanId, (loan) => {
  if (loan.state !== 'approved' || loan.handover !== 'desk') return fail(d, 'INVALID', 'Only before the drop-off')
  const c = loanCtx(d, loan)
  const l: Loan = { ...loan, handover: 'doorstep', slotLabel: `${day(d.clock)}, ${time(addHours(d.clock, 0.5))}–${time(addHours(d.clock, 1))}`, timeline: [...loan.timeline, { at: d.clock, actor: 'borrower', type: 'note', note: 'Switched to doorstep (not at the desk yet)' }] }
  return [notify(putLoan(d, l), { to: loan.ownerId, ...copy.notify.switchedDoorstep(c.borrowerName, c.it), link: loanLink(loan.id) }), { ok: true }]
})

/** The borrower's return check, saved before the return code is shown (like pickup). */
export const saveReturnCheck = (d: HoodData, loanId: string, check: PhotoCheck): Out => step<object>(d, loanId, (loan) => {
  if (loan.state !== 'on_loan') return fail(d, 'INVALID', 'Not on loan')
  return [putLoan(d, { ...loan, checks: { ...loan.checks, return: check } }), { ok: true }]
})

/** Templated messages only (no free chat): kind, short, and they land in the other person's inbox. */
export const sendMessage = (d: HoodData, loanId: string, fromId: string, text: string): Out => step<object>(d, loanId, (loan) => {
  const c = loanCtx(d, loan)
  const fromOwner = fromId === loan.ownerId
  const to = fromOwner ? loan.borrowerId : loan.ownerId
  const name = fromOwner ? c.ownerName : c.borrowerName
  const l: Loan = { ...loan, timeline: [...loan.timeline, { at: d.clock, actor: fromOwner ? 'owner' : 'borrower', type: 'note', note: text }] }
  return [notify(putLoan(d, l), { to, title: `${name} · ${c.it}`, body: text, link: loanLink(loan.id) }), { ok: true }]
})

/** E30: the owner asks Hood Library support to step in (private; never public, never the RWA). */
export const escalate = (d: HoodData, loanId: string): Out => step<object>(d, loanId, (loan) => {
  const c = loanCtx(d, loan)
  const l: Loan = { ...loan, timeline: [...loan.timeline, { at: d.clock, actor: 'owner', type: 'note', note: 'Asked Hood Library support to help' }] }
  return [notify(putLoan(d, l), { to: loan.borrowerId, ...copy.notify.supportStepIn(c.it), link: loanLink(loan.id) }), { ok: true }]
})

export type ExtensionOutcome = 'approved' | 'denied' | 'pending'
/** E24/E25 (P15 B1): the lender decides; only their opt-in preset or a hard clash with the next booking decides for them. */
export const requestExtension = (d: HoodData, loanId: string, newTo: string): Out<{ decision: ExtensionOutcome; message: string }> => step<{ decision: ExtensionOutcome; message: string }>(d, loanId, (loan) => {
  const c = loanCtx(d, loan)
  if (!c.item) return fail(d, 'NOT_FOUND', 'Item not found')
  const asked = M.requestExtension(loan, newTo, d.clock)
  const verdict = autoExtension(loan, c.item, d.loans, newTo)
  const link = loanLink(loan.id)
  if (verdict.kind === 'approve') {
    const l = M.decideExtension(asked, true, d.clock, 'system')
    const due = dayTime(newTo)
    return [runScheduler(notify(putLoan(d, l),
      { to: l.borrowerId, ...copy.notify.extApproved(c.it, due), link },
      { to: l.ownerId, ...copy.notify.extOwnerAutoNote(c.borrowerName, c.it, due), link })),
    { ok: true, decision: 'approved', message: copy.extend.auto }]
  }
  if (verdict.kind === 'deny') {
    const nb = findResident(d, verdict.next.borrowerId)
    const msg = copy.notify.extDenied(nb?.firstName ?? 'A neighbour', nb?.flat ?? '', weekdayTime(verdict.next.from))
    const l = M.decideExtension(asked, false, d.clock, 'system', msg.body)
    return [notify(putLoan(d, l), { to: l.borrowerId, ...msg, link }), { ok: true, decision: 'denied', message: msg.body }]
  }
  return [notify(putLoan(d, asked), { to: loan.ownerId, ...copy.notify.extToOwner(c.borrowerName, c.it, dayTime(newTo)), link }),
    { ok: true, decision: 'pending', message: `Sent to ${c.ownerName}. ${copy.extend.onTimeNote}` }]
})

export const decideExtension = (d: HoodData, loanId: string, approveIt: boolean, reason?: string): Out => step(d, loanId, (loan) => {
  const l = M.decideExtension(loan, approveIt, d.clock, 'owner', reason)
  const c = loanCtx(d, l)
  const n = approveIt ? copy.notify.extApproved(c.it, dayTime(l.to)) : copy.notify.extOwnerDenied(c.it)
  return [runScheduler(notify(putLoan(d, l), { to: l.borrowerId, ...n, link: loanLink(l.id) })), { ok: true }]
})

export const reportProblem = (d: HoodData, loanId: string, note: string): Out => step(d, loanId, (loan) => {
  const l = M.reportProblem(loan, note, d.clock)
  const c = loanCtx(d, l)
  return [notify(putLoan(d, l), { to: l.ownerId, ...copy.notify.problem(c.borrowerName, c.it), link: loanLink(l.id) }), { ok: true }]
})

/** R6 Return code. Desk → waits on the shelf for the owner; doorstep → straight to review. */
export const returnItem = (d: HoodData, loanId: string, code: string, check?: PhotoCheck, guardPhoto?: string): Out => step(d, loanId, (loan) => {
  const l = M.returnItem(loan, code, d.clock, check, guardPhoto)
  const c = loanCtx(d, l)
  const link = loanLink(l.id)
  return [notify(putLoan(d, l),
    { to: l.ownerId, ...(l.handover === 'desk' ? copy.notify.returnedDesk(c.borrowerName, c.it, c.desk) : copy.notify.returnedDoor(c.borrowerName, c.it)), link },
    { to: l.borrowerId, ...copy.notify.returnedBorrower(c.it), link }), { ok: true }]
})

export const collect = (d: HoodData, loanId: string, code: string): Out => step(d, loanId, (loan) => [putLoan(d, M.collect(loan, code, d.clock)), { ok: true }])

/** Owner: "Looks good · release deposit" (R14). */
export const release = (d: HoodData, loanId: string): Out => step(d, loanId, (loan) => {
  const l = M.release(loan, d.clock)
  const c = loanCtx(d, l)
  const n = l.deposit.amount > 0 ? copy.notify.released(inr(l.deposit.amount)) : copy.notify.closedNoDeposit(c.it)
  return [notify(putLoan(d, l), { to: l.borrowerId, ...n, link: loanLink(l.id) }), { ok: true }]
})

export const reportIssue = (d: HoodData, loanId: string, issue: Omit<Issue, 'raisedAt'>): Out => step(d, loanId, (loan) => {
  const l = M.reportIssue(loan, issue, d.clock)
  const c = loanCtx(d, l)
  return [notify(putLoan(d, l), { to: l.borrowerId, ...copy.notify.issueRaised(c.it), link: loanLink(l.id) }), { ok: true }]
})

const RESPONSE_TEXT = { accepted: 'Accepted your proposal.', disputed: 'Asked for a neutral review.', offered_fix: 'Offered to make it right without money.' } as const
export const respondToIssue = (d: HoodData, loanId: string, response: 'accepted' | 'disputed' | 'offered_fix', note?: string): Out => step(d, loanId, (loan) => {
  const l = M.respondToIssue(loan, response, d.clock, note)
  const c = loanCtx(d, l)
  return [notify(putLoan(d, l), { to: l.ownerId, ...copy.notify.issueResponse(c.borrowerName, note ?? RESPONSE_TEXT[response]), link: `/library/loan/${l.id}/issue` }), { ok: true }]
})

export const resolveIssue = (d: HoodData, loanId: string, kind: ResolutionKind, depositPercent: number, decidedBy: 'owner' | 'borrower' | 'support'): Out => step(d, loanId, (loan) => {
  const l = M.resolveIssue(loan, kind, depositPercent, decidedBy, d.clock)
  const n = copy.notify.resolved(inr(l.deposit.releasedAmount ?? 0))
  const link = loanLink(l.id)
  return [notify(putLoan(d, l), { to: l.borrowerId, ...n, link }, { to: l.ownerId, ...n, link }), { ok: true }]
})

export type Sticker = NonNullable<Loan['stickerSent']>
export const sendSticker = (d: HoodData, loanId: string, sticker: Sticker): Out => step<object>(d, loanId, (loan) => {
  if (loan.state !== 'closed') return fail(d, 'INVALID', 'Stickers come after the loan closes')
  const c = loanCtx(d, loan)
  const label = copy.closed.stickers.find((s) => s.id === sticker)?.label ?? 'Thank you!'
  return [notify(putLoan(d, { ...loan, stickerSent: sticker }), { to: loan.ownerId, ...copy.notify.sticker(c.borrowerName, label), link: loanLink(loan.id), kind: 'system' }), { ok: true }]
})

/* ================= Asks ================= */

/** How many neighbours a quiet Ask reaches: people who ticked a matching item, plus likely owners in the category. */
export function estimateReach(text: string, category: CategoryId): number {
  const q = text.toLowerCase()
  const inCat = starter30.filter((s) => s.category === category)
  const matched = starter30.filter((s) => q.includes(s.label.toLowerCase()) || q.includes(s.key.replace('-', ' ')))
  return matched.reduce((n, s) => n + s.ownersInSociety, 0) + inCat.length * 4
}

export interface AskInput { byId: string; text: string; category: CategoryId; from: string; to: string; willingToPay?: boolean; depositOk?: boolean; sentTo?: number }
/** Creates an Ask. Returns the items whose owners will be pinged (best first). */
export function createAsk(d: HoodData, i: AskInput): Out<{ askId: string; matches: { ownerId: string; itemId: string }[] }> {
  if (!i.text.trim()) return fail(d, 'INVALID', 'Say what you need')
  const [d1, id] = nextId(d, 'ask')
  const next: HoodData = {
    ...d1,
    asks: [{ id, byId: i.byId, text: i.text.trim(), category: i.category, from: i.from, to: i.to, willingToPay: !!i.willingToPay, depositOk: i.depositOk ?? true,
      sentTo: i.sentTo ?? estimateReach(i.text, i.category), createdAt: d.clock, replies: [], state: 'open' }, ...d1.asks],
  }
  const matches = matchAsk(i.text, d.items, i.byId).map((it) => ({ ownerId: it.ownerId, itemId: it.id }))
  return [next, { ok: true, askId: id, matches }]
}

/** A neighbour says "I have one" (listed → has_listed, ticked → has_unlisted). Notifies the asker. */
export function replyToAsk(d: HoodData, askId: string, residentId: string, itemId?: string): Out {
  const ask = d.asks.find((a) => a.id === askId)
  const who = findResident(d, residentId)
  if (!ask || !who) return fail(d, 'NOT_FOUND', 'Ask not found')
  if (ask.state === 'closed') return fail(d, 'INVALID', 'This Ask is closed')
  const item = itemId ? findItem(d, itemId) : undefined
  const listed = item?.status === 'listed'
  const prior = ask.replies.find((r) => r.residentId === residentId)
  if (prior) {
    // "I have one" earlier, now listed with photos → the asker can book
    if (!(listed && prior.kind === 'has_unlisted')) return [d, { ok: true }]
    const upd: HoodData = { ...d, asks: d.asks.map((x) => (x.id === askId ? { ...x, replies: x.replies.map((r) => (r.residentId === residentId ? { ...r, itemId, kind: 'has_listed' as const, at: d.clock } : r)) } : x)) }
    return [notify(upd, { to: ask.byId, ...copy.notify.askListed(item ? shortName(item) : 'item', who.tower), link: `/library/ask/${askId}`, kind: 'ask' }), { ok: true }]
  }
  const reply = { residentId, itemId, at: d.clock, kind: listed ? 'has_listed' as const : 'has_unlisted' as const }
  const next: HoodData = { ...d, asks: d.asks.map((a) => (a.id === askId ? { ...a, replies: [...a.replies, reply] } : a)) }
  const it = item ? shortName(item) : ask.text.toLowerCase()
  return [notify(next, { to: ask.byId, ...copy.notify.askReply(it, who.tower, listed), link: `/library/ask/${askId}`, kind: 'ask' }), { ok: true }]
}

/* ================= Lending ================= */

export type PublishInput = Pick<Item, 'ownerId' | 'title' | 'category' | 'estValue'> & Partial<Omit<Item, 'ownerId' | 'title' | 'category' | 'estValue'>>
/** Lists an item (new, or a lazy one getting photos). Answering an Ask replies to it as "has_listed". */
export function publishItem(d: HoodData, input: PublishInput, fromAskId?: string): Out<{ itemId: string }> {
  if (input.estValue > MAX_ITEM_VALUE) return fail(d, 'INVALID', 'Items worth over ₹50,000 can\'t be lent in v1. A deposit can\'t cover them.')
  if (input.estValue <= 0) return fail(d, 'INVALID', 'Add an approximate value')
  const existing = input.id ? findItem(d, input.id) : undefined
  let next = d
  let id = input.id
  if (!existing || !id) [next, id] = nextId(d, 'item')
  const base: Item = existing ?? {
    id, ownerId: input.ownerId, title: input.title, category: input.category, size: 'S', photos: [], knownMarks: [], condition: 'good', included: [input.title],
    estValue: input.estValue, deposit: depositFor(input.estValue), pricePerDay: 0, maxDays: 3, who: input.estValue > 25000 ? 'good_history' : 'society',
    approval: 'manual', handover: ['desk', 'doorstep'], availability: 'always', status: 'listed', timesLent: 0,
  }
  const item: Item = { ...base, ...input, id, status: 'listed', deposit: input.deposit ?? (existing && existing.estValue === input.estValue ? existing.deposit : depositFor(input.estValue)) }
  next = { ...next, items: existing ? next.items.map((x) => (x.id === id ? item : x)) : [...next.items, item] }
  if (fromAskId) {
    const [n2, r] = replyToAsk(next, fromAskId, item.ownerId, id)
    if (r.ok) next = n2
  }
  return [next, { ok: true, itemId: id }]
}

/** The asker picks a reply (E8): the Ask is matched, other repliers get a kind thank-you. */
export function matchAskReply(d: HoodData, askId: string, itemId: string): Out {
  const ask = d.asks.find((a) => a.id === askId)
  if (!ask) return fail(d, 'NOT_FOUND', 'Ask not found')
  if (ask.state !== 'open') return [d, { ok: true }]
  const asker = findResident(d, ask.byId)
  let next: HoodData = { ...d, asks: d.asks.map((a) => (a.id === askId ? { ...a, state: 'matched', matchedItemId: itemId } : a)) }
  const winner = findItem(d, itemId)?.ownerId
  for (const r of ask.replies.filter((x) => x.residentId !== winner)) {
    next = notify(next, { to: r.residentId, ...copy.notify.askThanks(asker?.firstName ?? 'Your neighbour'), link: `/library/ask/${askId}`, kind: 'ask' })
  }
  return [next, { ok: true }]
}

export const closeAsk = (d: HoodData, askId: string): Out => [{ ...d, asks: d.asks.map((a) => (a.id === askId ? { ...a, state: 'closed' } : a)) }, { ok: true }]

/** Starter-30 tile toggle (R10): ticking adds a lazy item (no photos); unticking removes it. */
export function tickStarter(d: HoodData, residentId: string, key: string): Out<{ ticked: boolean }> {
  const s = starter30.find((x) => x.key === key)
  if (!s) return fail(d, 'NOT_FOUND', 'Unknown item')
  const mine = d.items.find((i) => i.ownerId === residentId && i.starterKey === key)
  if (mine && mine.status !== 'lazy') return fail(d, 'INVALID', 'Already on your shelf')
  if (mine) return [{ ...d, items: d.items.filter((i) => i.id !== mine.id) }, { ok: true, ticked: false }]
  const item: Item = {
    id: `starter-${key}-${residentId}`, ownerId: residentId, title: s.label, short: s.label.toLowerCase(), category: s.category, size: 'S', photos: [], knownMarks: [],
    condition: 'good', included: [s.label], estValue: 2000, deposit: depositFor(2000), pricePerDay: 0, maxDays: 3, who: 'society', approval: 'manual',
    handover: ['desk', 'doorstep'], availability: 'always', status: 'lazy', starterKey: key, timesLent: 0, tags: [s.label.toLowerCase(), key.replace('-', ' ')],
  }
  return [{ ...d, items: [...d.items, item] }, { ok: true, ticked: true }]
}

export function pauseItem(d: HoodData, itemId: string, paused: boolean): Out {
  const item = findItem(d, itemId)
  if (!item) return fail(d, 'NOT_FOUND', 'Item not found')
  if (item.status === 'lazy') return fail(d, 'INVALID', 'List it first')
  return [{ ...d, items: d.items.map((i) => (i.id === itemId ? { ...i, status: paused ? 'paused' : 'listed' } : i)) }, { ok: true }]
}

/** Away mode (R11 / E36): pause between two dates; active bookings stay protected. */
export function setAway(d: HoodData, itemId: string, range?: { from: string; to: string }): Out {
  const item = findItem(d, itemId)
  if (!item) return fail(d, 'NOT_FOUND', 'Item not found')
  return [{ ...d, items: d.items.map((i) => (i.id === itemId ? { ...i, away: range } : i)) }, { ok: true }]
}

/** Remove a listing (E36). Not while someone has it booked or borrowed. */
export function removeItem(d: HoodData, itemId: string): Out {
  const active = d.loans.some((l) => l.itemId === itemId && l.state !== 'closed')
  if (active) return fail(d, 'INVALID', 'Someone has it booked. You can remove it after the return.')
  return [{ ...d, items: d.items.filter((i) => i.id !== itemId) }, { ok: true }]
}

/* ================= Inbox & clock ================= */

/** Mark one notification, or everything for one person, as read. */
export function markRead(d: HoodData, target: string | { to: string }): Out {
  const hit = (n: HoodData['notifications'][number]) => (typeof target === 'string' ? n.id === target : n.to === target.to)
  return [{ ...d, notifications: d.notifications.map((n) => (hit(n) && !n.read ? { ...n, read: true } : n)) }, { ok: true }]
}

export function jumpTo(d: HoodData, isoTime: string): Out {
  if (Number.isNaN(ms(isoTime))) return fail(d, 'INVALID', 'Not a time')
  return [runScheduler({ ...d, clock: new Date(ms(isoTime)).toISOString() }), { ok: true }]
}
export const advanceClock = (d: HoodData, deltaMs: number): Out => jumpTo(d, new Date(ms(d.clock) + deltaMs).toISOString())

/** "Skip to next moment": the next time something scheduled happens (for the demo panel). */
export function nextMoment(d: HoodData): string | undefined {
  const now = ms(d.clock)
  const times: number[] = []
  for (const l of d.loans) {
    if (l.state === 'requested') times.push(ms(l.requestedAt) + 3 * HOUR)
    if (l.state === 'approved' || l.state === 'at_desk') times.push(ms(l.from))
    if (l.state === 'on_loan') times.push(ms(l.to) - 12 * HOUR, ms(l.to), ms(l.to) + 24 * HOUR)
    if (l.state === 'returned' || l.state === 'in_review') times.push(ms(l.returnedAt ?? l.to) + 24 * HOUR)
  }
  const t = times.filter((x) => x > now).sort((a, b) => a - b)[0]
  return t ? new Date(t).toISOString() : undefined
}
