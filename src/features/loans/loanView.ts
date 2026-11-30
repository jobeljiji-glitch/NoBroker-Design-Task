/** How a loan reads in lists: status chip + one line, from either side (R4 privacy for the borrower). */
import type { Loan, Resident } from '../../domain/types'
import { isDueSoon, isOverdue, ownerDisplay } from '../../domain/rules'
import { day, whenPhrase } from '../../lib/format'
import type { StatusKey } from '../../ui'

export type Side = 'borrowing' | 'lending'

export const isActive = (l: Loan) => l.state !== 'closed'

export function statusKey(loan: Loan, now: string): StatusKey {
  switch (loan.state) {
    case 'requested': return 'requested'
    case 'approved': return 'approved'
    case 'at_desk': return 'at_desk'
    case 'on_loan':
      if (loan.extension?.status === 'pending') return 'extension'
      return isOverdue(loan, now) ? 'overdue' : isDueSoon(loan, now) ? 'due_soon' : 'on_loan'
    case 'returned': return 'returned'
    case 'in_review': return 'in_review'
    case 'issue_open': return 'issue'
    case 'closed': return loan.closedReason === 'declined' || loan.closedReason === 'expired' ? 'declined' : 'closed'
  }
}

const CLOSED: Record<NonNullable<Loan['closedReason']>, string> = {
  completed: 'Returned', resolved: 'Settled', declined: 'Not available those days', expired: 'No reply in time',
  cancelled_by_borrower: 'Cancelled', cancelled_by_owner: 'Cancelled by the owner', no_show: 'Not collected',
}

/** One-line summary for a loan card. `side` = whose list it's in; `other` = the person on the other side. */
export function loanLine(loan: Loan, side: Side, other: Resident, now: string): string {
  const lending = side === 'lending'
  // Before approval the borrower sees "A neighbour in Tower B" (R4); declines stay anonymous.
  const revealed = lending || (loan.state !== 'requested' && loan.closedReason !== 'declined' && loan.closedReason !== 'expired')
  const who = lending ? `${other.firstName} · ${other.flat}` : revealed ? other.firstName : ownerDisplay(other, false).name
  const desk = lending ? 'your desk' : `Tower ${other.tower} desk`
  const range = `${day(loan.from)} – ${day(loan.to)}`
  switch (loan.state) {
    case 'requested': return `${who} · ${range}`
    case 'approved':
      if (loan.handover === 'doorstep') return `${who} · doorstep · ${loan.slotLabel}`
      return lending ? `Drop at your desk before ${whenPhrase(loan.from, now)}` : `${who} drops it at ${desk} · ${loan.slotLabel}`
    case 'at_desk': return lending ? `On the shelf for ${who}` : `Ready at ${desk}${loan.shelfSlot ? ` · ${loan.shelfSlot}` : ''}`
    case 'on_loan': return lending ? `With ${who} · due ${whenPhrase(loan.to, now)}` : `From ${who} · due ${whenPhrase(loan.to, now)}`
    case 'returned': return lending ? 'Back at your desk. Collect when it suits you.' : `Returned to ${desk}`
    case 'in_review': return lending ? 'Back with you · check it within 24 h' : 'Returned · deposit released within 24 h'
    case 'issue_open': return 'Being sorted out from the photos'
    case 'closed': return `${CLOSED[loan.closedReason ?? 'completed']} · ${day(loan.timeline.at(-1)?.at ?? loan.to)}`
  }
}
