/** What a loan says, per state and per side (borrower / owner). One place for Loan detail copy. */
import type { Icon } from '@phosphor-icons/react'
import {
  ArchiveIcon, ArrowUUpLeftIcon, CheckCircleIcon, ClockCountdownIcon, DoorOpenIcon, HandshakeIcon, HourglassMediumIcon, PackageIcon,
  SealCheckIcon, WarningIcon, XCircleIcon,
} from '@phosphor-icons/react'
import type { Item, Loan, LoanEvent, Resident } from '../../domain/types'
import { isDueSoon, isOverdue, REQUEST_HOLD_HOURS } from '../../domain/rules'
import { dayKey, diffDays } from '../../lib/dateKeys'
import { addHours, dayTime, ms, time, whenPhrase } from '../../lib/format'
import { copy } from '../../content/copy'
import type { HeroTone } from '../../ui'

export type Side = 'borrower' | 'owner'
export interface Story { icon: Icon; tone: HeroTone; eyebrow: string; title: string; subtitle: string; time?: string }

export interface StoryCtx { loan: Loan; item: Item; owner: Resident; borrower: Resident; side: Side; now: string }

/** Owner suggested other dates when declining ("suggest:2026-12-06|2026-12-07"). */
export function suggestion(loan: Loan): { from: string; to: string } | undefined {
  const note = [...loan.timeline].reverse().find((e) => e.type === 'declined')?.note
  if (!note?.startsWith('suggest:')) return undefined
  const [from, to] = note.slice(8).split('|')
  return { from, to }
}

export function story({ loan, item, owner, borrower, side, now }: StoryCtx): Story {
  const it = item.short ?? item.title.toLowerCase()
  const desk = `Tower ${owner.tower} desk`
  const borrowerSide = side === 'borrower'
  switch (loan.state) {
    case 'requested':
      return borrowerSide
        ? { icon: HourglassMediumIcon, tone: 'info', eyebrow: 'Request sent', title: 'Waiting for the owner', subtitle: `${copy.loan.requested(owner.stats.replyMins || 30)}. Nothing is held unless they say yes.`, time: `Open till ${time(addHours(loan.requestedAt, REQUEST_HOLD_HOURS))}` }
        : { icon: HandshakeIcon, tone: 'brand', eyebrow: 'New request', title: `${borrower.firstName} would like your ${it}`, subtitle: `${dayTime(loan.from)} → ${dayTime(loan.to)}. One tap to say yes.`, time: `Reply by ${time(addHours(loan.requestedAt, REQUEST_HOLD_HOURS))}` }
    case 'approved':
      if (loan.handover === 'doorstep') {
        return borrowerSide
          ? { icon: DoorOpenIcon, tone: 'success', eyebrow: loan.instant ? 'Booked' : 'Approved', title: `Meet ${owner.firstName} at ${owner.flat}`, subtitle: `${loan.slotLabel}. Show your pickup code at the door.` }
          : { icon: DoorOpenIcon, tone: 'share', eyebrow: 'Approved', title: `${borrower.firstName} comes to your door`, subtitle: `${loan.slotLabel}. Ask for their pickup code.` }
      }
      if (ms(now) >= ms(loan.from)) {
        return borrowerSide
          ? { icon: HourglassMediumIcon, tone: 'warning', eyebrow: 'Not at the desk yet', title: 'On its way to the desk', subtitle: `${copy.loan.notAtDesk} If you need it now, switch to ${owner.firstName}'s doorstep.` }
          : { icon: PackageIcon, tone: 'warning', eyebrow: 'Pickup time', title: `${borrower.firstName} is ready to collect`, subtitle: 'Drop it at your desk when you can, and show the drop code to the guard.' }
      }
      return borrowerSide
        ? { icon: CheckCircleIcon, tone: 'success', eyebrow: loan.instant ? 'Booked' : 'Approved', title: `Collect ${whenPhrase(loan.from, now)}`, subtitle: `At ${desk}. ${owner.firstName} drops it off before then, so you never need to meet. We'll tell you when it's on the shelf.` }
        : { icon: PackageIcon, tone: 'share', eyebrow: 'Approved', title: `Drop it at your desk`, subtitle: `Any time before ${whenPhrase(loan.from, now)}. Show the drop code to the guard, just like a parcel.` }
    case 'at_desk':
      return borrowerSide
        ? { icon: PackageIcon, tone: 'share', eyebrow: 'Ready', title: `On the shelf at ${desk}`, subtitle: `Shelf ${loan.shelfSlot ?? ''}. Collect any time 7 am–11 pm from ${dayTime(loan.from)}.` }
        : { icon: PackageIcon, tone: 'share', eyebrow: 'At the desk', title: `Waiting for ${borrower.firstName}`, subtitle: `On shelf ${loan.shelfSlot ?? ''}. We'll tell you when it's collected.` }
    case 'on_loan': {
      const over = isOverdue(loan, now)
      const soon = isDueSoon(loan, now)
      const due = whenPhrase(loan.to, now)
      if (over) {
        // calendar days since the due day (Mon due → Tue is day 1), matching the due ring
        const n = Math.max(1, diffDays(dayKey(loan.to), dayKey(now)))
        return borrowerSide
          ? { icon: ClockCountdownIcon, tone: 'warning', eyebrow: `Overdue · day ${n}`, title: `Was due ${due}`, subtitle: n >= 3 ? `${owner.firstName} would like it back. Return it at ${desk}, or tell us if something's wrong.` : copy.nudges.overdue1(it, desk) }
          : { icon: ClockCountdownIcon, tone: 'warning', eyebrow: `Overdue · day ${n}`, title: `With ${borrower.firstName}, was due ${due}`, subtitle: n >= 3 ? copy.nudges.overdue3owner(borrower.firstName) : 'We\'ve sent a friendly reminder. Nothing for you to do yet.' }
      }
      return borrowerSide
        ? { icon: HandshakeIcon, tone: soon ? 'warning' : 'share', eyebrow: soon ? 'Due soon' : 'On loan', title: `Return by ${due}`, subtitle: loan.handover === 'desk' ? `At ${desk}, any time 7 am–11 pm.` : `At ${owner.flat}.` }
        : { icon: HandshakeIcon, tone: 'share', eyebrow: 'On loan', title: `With ${borrower.firstName} till ${due}`, subtitle: 'Reminders go from Hood Library, never from you.' }
    }
    case 'returned':
      return borrowerSide
        ? { icon: ArrowUUpLeftIcon, tone: 'success', eyebrow: 'Returned', title: `Back at ${desk}`, subtitle: `Thanks! ${owner.firstName} collects it from the shelf. Your deposit is released after their check, or automatically 24 h after.` }
        : { icon: ArrowUUpLeftIcon, tone: 'share', eyebrow: 'Returned', title: 'Back at your desk', subtitle: `Shelf ${loan.shelfSlot ?? ''}. Collect it when it suits you and check it within 24 h.` }
    case 'in_review':
      return borrowerSide
        ? { icon: SealCheckIcon, tone: 'info', eyebrow: 'Returned', title: `${owner.firstName} is checking it`, subtitle: 'Your deposit is released when they confirm, or automatically 24 h after the return.' }
        : { icon: SealCheckIcon, tone: 'info', eyebrow: 'Back with you', title: 'Is everything OK?', subtitle: copy.review.window }
    case 'issue_open':
      return { icon: WarningIcon, tone: 'warning', eyebrow: 'Being sorted out', title: 'An issue was raised', subtitle: 'Settled from the photo record. Nothing is charged until both of you agree or support decides.' }
    case 'closed': {
      const r = loan.closedReason
      if (r === 'declined') return borrowerSide
        ? { icon: XCircleIcon, tone: 'neutral', eyebrow: 'Not this time', title: `The ${it} isn't free those days`, subtitle: 'No worries, it happens. Nothing was held. Here are other neighbours with one.' }
        : { icon: XCircleIcon, tone: 'neutral', eyebrow: 'Declined', title: 'You said not this time', subtitle: `${borrower.firstName} doesn't see who declined or why.` }
      if (r === 'expired') return borrowerSide
        ? { icon: HourglassMediumIcon, tone: 'neutral', eyebrow: 'No reply', title: 'The request lapsed after 3 h', subtitle: 'Nothing was held. Another neighbour may have one free on your dates.' }
        : { icon: HourglassMediumIcon, tone: 'neutral', eyebrow: 'Lapsed', title: 'No reply in 3 h', subtitle: `We let ${borrower.firstName} know kindly. Your dates are free again.` }
      if (r === 'cancelled_by_borrower' || r === 'cancelled_by_owner') {
        const byMe = (r === 'cancelled_by_borrower') === borrowerSide
        return { icon: XCircleIcon, tone: 'neutral', eyebrow: 'Cancelled', title: byMe ? 'You cancelled' : borrowerSide ? `The ${it} isn't available after all` : `${borrower.firstName} cancelled`, subtitle: borrowerSide ? 'Any deposit block was released straight away.' : 'Your dates are free again.' }
      }
      if (r === 'no_show') return { icon: ArchiveIcon, tone: 'neutral', eyebrow: 'Not collected', title: borrowerSide ? 'You missed the pickup' : `${borrower.firstName} didn't collect it`, subtitle: borrowerSide ? 'No problem. Your deposit is released.' : loan.handover === 'desk' ? 'It\'s still on the Library shelf. Collect it any time with your code.' : 'Your dates are free again.' }
      return { icon: CheckCircleIcon, tone: 'success', eyebrow: 'Closed', title: r === 'resolved' ? 'Settled' : copy.closed.hero, subtitle: borrowerSide ? 'Thanks for being a good neighbour.' : `${borrower.firstName} returned it. Thanks for lending!` }
    }
  }
}

const EVENT: Record<LoanEvent['type'], string> = {
  requested: 'Requested', approved: 'Approved', declined: 'Declined', expired: 'Lapsed after 3 h', cancelled: 'Cancelled',
  dropped: 'Dropped at the desk', picked_up: 'Collected', no_show: 'Not collected', extension_requested: 'Asked for more time',
  extension_approved: 'Extended', extension_denied: 'Extension not possible', problem_reported: 'Problem reported', returned: 'Returned',
  collected: 'Owner collected it', released: 'Deposit released', auto_released: 'Deposit released automatically',
  issue_raised: 'Issue raised', issue_resolved: 'Issue settled', note: 'Note',
}

/** Timeline label. Declines stay anonymous for the borrower (R4). */
export function eventLabel(e: LoanEvent, side: Side, names: { owner: string; borrower: string; ownerRevealed: boolean }): string {
  const by = e.actor === 'owner' ? (side === 'owner' ? 'You' : names.ownerRevealed ? names.owner : 'The owner')
    : e.actor === 'borrower' ? (side === 'borrower' ? 'You' : names.borrower)
      : e.actor === 'guard' ? 'Ramesh at the desk' : ''
  if (e.type === 'approved' && e.actor === 'system') return 'Booked instantly'
  if (e.type === 'declined') return side === 'borrower' ? 'Not free this time' : 'You declined'
  return by ? `${EVENT[e.type]} · ${by}` : EVENT[e.type]
}
