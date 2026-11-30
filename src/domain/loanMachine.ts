/**
 * Loan state machine. Pure functions: (loan, ..., now) => new loan. Throw on invalid transitions.
 *
 * requested ─approve─▶ approved ─drop(code)─▶ at_desk ─pickup(code)─▶ on_loan ─return(code)─▶ returned ─collect(code)─▶ in_review ─release/autoRelease─▶ closed(completed)
 *    │ decline/expire/cancel          │ (doorstep) pickup(code) ───────▶ on_loan ─return(code)─────────────────────────▶ in_review ─reportIssue─▶ issue_open ─resolve─▶ closed(resolved)
 *    ▼                                ▼ cancel / noShow                                                                    
 *  closed(declined|expired|cancelled)  closed(cancelled|no_show)
 */
import type { Handover, Issue, Item, Loan, LoanEvent, PhotoCheck, ResolutionKind } from './types';
import { codesFor, depositFor, DESK_PICKUP_WINDOW_HOURS, DOORSTEP_GRACE_HOURS, REQUEST_HOLD_HOURS, REVIEW_WINDOW_HOURS } from './rules';
import { HOUR, DAY, ms } from '../lib/format';

export class TransitionError extends Error {}

const ev = (loan: Loan, e: LoanEvent): Loan => ({ ...loan, timeline: [...loan.timeline, e] });
function must(loan: Loan, states: Loan['state'][], action: string) {
  if (!states.includes(loan.state)) throw new TransitionError(`Can't ${action} when loan is ${loan.state}`);
}
function checkCode(given: string, expected: string) {
  if (given.trim() !== expected) throw new TransitionError('CODE_MISMATCH');
}

export interface CreateLoanInput {
  id: string; item: Item; borrowerId: string; from: string; to: string; handover: Handover; slotLabel: string;
  note?: string; instant: boolean; depositMode?: 'reserve_pay' | 'pay_refund'; now: string;
}
export function createLoan(i: CreateLoanInput): Loan {
  const days = Math.max(1, Math.ceil((ms(i.to) - ms(i.from)) / DAY));
  const amount = i.item.deposit ?? depositFor(i.item.estValue);
  const base: Loan = {
    id: i.id, itemId: i.item.id, borrowerId: i.borrowerId, ownerId: i.item.ownerId, from: i.from, to: i.to,
    handover: i.handover, slotLabel: i.slotLabel, note: i.note, instant: i.instant, state: 'requested',
    deposit: amount > 0 ? { amount, mode: i.depositMode ?? 'reserve_pay', status: 'held' } : { amount: 0, mode: 'none', status: 'none' },
    price: i.item.pricePerDay * days, codes: codesFor(i.id), requestedAt: i.now, checks: {}, timeline: [],
  };
  const requested = ev(base, { at: i.now, actor: 'borrower', type: 'requested', note: i.note });
  return i.instant ? approve(requested, i.now, 'system') : requested;
}

export function approve(loan: Loan, now: string, actor: 'owner' | 'system' = 'owner'): Loan {
  must(loan, ['requested'], 'approve');
  return ev({ ...loan, state: 'approved', approvedAt: now }, { at: now, actor, type: 'approved', note: actor === 'system' ? 'Instant book' : undefined });
}

export function decline(loan: Loan, now: string, reason?: string): Loan {
  must(loan, ['requested'], 'decline');
  return ev(releaseDeposit({ ...loan, state: 'closed', closedReason: 'declined' }), { at: now, actor: 'owner', type: 'declined', note: reason });
}

/** E10: request auto-expires after 3 h without a reply. */
export function shouldExpire(loan: Loan, now: string) {
  return loan.state === 'requested' && ms(now) - ms(loan.requestedAt) >= REQUEST_HOLD_HOURS * HOUR;
}
export function expire(loan: Loan, now: string): Loan {
  must(loan, ['requested'], 'expire');
  return ev(releaseDeposit({ ...loan, state: 'closed', closedReason: 'expired' }), { at: now, actor: 'system', type: 'expired' });
}

/** E14/E15. Borrower can cancel until pickup; owner until pickup (soft note on their record). */
export function cancel(loan: Loan, by: 'borrower' | 'owner', now: string, note?: string): Loan {
  must(loan, ['requested', 'approved', 'at_desk'], 'cancel');
  return ev(releaseDeposit({ ...loan, state: 'closed', closedReason: by === 'borrower' ? 'cancelled_by_borrower' : 'cancelled_by_owner' }), { at: now, actor: by, type: 'cancelled', note });
}

/** R6 Drop code: owner → guard. Desk only. */
export function dropAtDesk(loan: Loan, code: string, now: string, shelfSlot: string, guardPhoto?: string): Loan {
  must(loan, ['approved'], 'drop at desk');
  if (loan.handover !== 'desk') throw new TransitionError('Doorstep loans are not dropped at the desk');
  checkCode(code, loan.codes.drop);
  return ev({ ...loan, state: 'at_desk', shelfSlot }, { at: now, actor: 'guard', type: 'dropped', photo: guardPhoto, note: shelfSlot });
}

/** R6 Pickup code: borrower → guard (desk) or borrower → owner (doorstep). */
export function pickup(loan: Loan, code: string, now: string, check?: PhotoCheck): Loan {
  must(loan, loan.handover === 'desk' ? ['at_desk'] : ['approved'], 'pick up');
  checkCode(code, loan.codes.pickup);
  return ev({ ...loan, state: 'on_loan', pickedUpAt: now, checks: { ...loan.checks, pickup: check ?? loan.checks.pickup } }, { at: now, actor: loan.handover === 'desk' ? 'guard' : 'owner', type: 'picked_up' });
}

/** E17: desk = not collected within 24 h of start; doorstep = 2 h after slot start. */
export function shouldNoShow(loan: Loan, now: string) {
  const grace = loan.handover === 'desk' ? DESK_PICKUP_WINDOW_HOURS : DOORSTEP_GRACE_HOURS;
  return (loan.state === 'at_desk' || (loan.state === 'approved' && loan.handover === 'doorstep')) && ms(now) > ms(loan.from) + grace * HOUR;
}
export function noShow(loan: Loan, now: string): Loan {
  must(loan, ['approved', 'at_desk'], 'mark no-show');
  return ev(releaseDeposit({ ...loan, state: 'closed', closedReason: 'no_show' }), { at: now, actor: 'system', type: 'no_show', note: loan.state === 'at_desk' ? 'Item stays at the desk for the owner to collect' : undefined });
}

export function requestExtension(loan: Loan, newTo: string, now: string): Loan {
  must(loan, ['on_loan'], 'extend');
  if (ms(newTo) <= ms(loan.to)) throw new TransitionError('New return time must be later');
  return ev({ ...loan, extension: { requestedAt: now, newTo, status: 'pending' } }, { at: now, actor: 'borrower', type: 'extension_requested' });
}
export function decideExtension(loan: Loan, approveIt: boolean, now: string, actor: 'owner' | 'system', reason?: string): Loan {
  if (!loan.extension || loan.extension.status !== 'pending') throw new TransitionError('No pending extension');
  if (approveIt) {
    return ev({ ...loan, to: loan.extension.newTo, extension: { ...loan.extension, status: 'approved' } }, { at: now, actor, type: 'extension_approved' });
  }
  return ev({ ...loan, extension: { ...loan.extension, status: 'denied', reason } }, { at: now, actor, type: 'extension_denied', note: reason });
}

export function reportProblem(loan: Loan, note: string, now: string): Loan {
  must(loan, ['on_loan'], 'report a problem');
  return ev({ ...loan, problem: { at: now, note } }, { at: now, actor: 'borrower', type: 'problem_reported', note });
}

/** R6 Return code: borrower → guard (desk → returned) or → owner (doorstep → in_review). */
export function returnItem(loan: Loan, code: string, now: string, check?: PhotoCheck, guardPhoto?: string): Loan {
  must(loan, ['on_loan'], 'return');
  checkCode(code, loan.codes.return);
  const next: Loan['state'] = loan.handover === 'desk' ? 'returned' : 'in_review';
  return ev({ ...loan, state: next, returnedAt: now, checks: { ...loan.checks, return: check ?? loan.checks.return } }, { at: now, actor: loan.handover === 'desk' ? 'guard' : 'owner', type: 'returned', photo: guardPhoto });
}

/** R6 Collect code: owner → guard. */
export function collect(loan: Loan, code: string, now: string): Loan {
  must(loan, ['returned'], 'collect');
  checkCode(code, loan.codes.collect);
  return ev({ ...loan, state: 'in_review' }, { at: now, actor: 'guard', type: 'collected' });
}

/** Owner: "Looks good · release deposit". Allowed once returned (owner may release before collecting). */
export function release(loan: Loan, now: string): Loan {
  must(loan, ['returned', 'in_review'], 'release');
  return ev(releaseDeposit({ ...loan, state: 'closed', closedReason: 'completed' }), { at: now, actor: 'owner', type: 'released' });
}
/** Deposit auto-released 24 h after return if no issue was raised. */
export function shouldAutoRelease(loan: Loan, now: string) {
  return (loan.state === 'in_review' || loan.state === 'returned') && !!loan.returnedAt && ms(now) - ms(loan.returnedAt) >= REVIEW_WINDOW_HOURS * HOUR;
}
export function autoRelease(loan: Loan, now: string): Loan {
  if (!shouldAutoRelease(loan, now)) throw new TransitionError('Not yet');
  return ev(releaseDeposit({ ...loan, state: 'closed', closedReason: 'completed' }), { at: now, actor: 'system', type: 'auto_released' });
}

/** R8: issues only within 24 h of return. */
export function reportIssue(loan: Loan, issue: Omit<Issue, 'raisedAt'>, now: string): Loan {
  must(loan, ['returned', 'in_review'], 'report an issue');
  if (!loan.returnedAt || ms(now) - ms(loan.returnedAt) > REVIEW_WINDOW_HOURS * HOUR) throw new TransitionError('The 24 h window has passed');
  return ev({ ...loan, state: 'issue_open', issue: { ...issue, raisedAt: now } }, { at: now, actor: 'owner', type: 'issue_raised', note: issue.note });
}
export function respondToIssue(loan: Loan, response: 'accepted' | 'disputed' | 'offered_fix', now: string, note?: string): Loan {
  must(loan, ['issue_open'], 'respond');
  return ev({ ...loan, issue: { ...loan.issue!, borrowerResponse: response } }, { at: now, actor: 'borrower', type: 'note', note: note ?? response });
}
/** R9 ladder. depositPercent of the held deposit goes to the owner; the rest is released. */
export function resolveIssue(loan: Loan, kind: ResolutionKind, depositPercent: number, decidedBy: 'owner' | 'borrower' | 'support', now: string): Loan {
  must(loan, ['issue_open'], 'resolve');
  const pct = kind === 'deposit' ? Math.min(100, Math.max(0, depositPercent)) : 0;
  const claimed = Math.round((loan.deposit.amount * pct) / 100);
  const deposit: Loan['deposit'] = loan.deposit.mode === 'none'
    ? loan.deposit
    : { ...loan.deposit, status: claimed === 0 ? 'released' : claimed >= loan.deposit.amount ? 'claimed' : 'partly_released', releasedAmount: loan.deposit.amount - claimed };
  return ev({ ...loan, state: 'closed', closedReason: 'resolved', deposit, issue: { ...loan.issue!, resolution: { kind, depositPercent: pct, decidedBy, at: now } } }, { at: now, actor: decidedBy === 'support' ? 'system' : decidedBy, type: 'issue_resolved', note: kind });
}

function releaseDeposit(loan: Loan): Loan {
  if (loan.deposit.mode === 'none') return loan;
  return { ...loan, deposit: { ...loan.deposit, status: 'released', releasedAmount: loan.deposit.amount } };
}
