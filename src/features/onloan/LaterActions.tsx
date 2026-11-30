import { useState } from 'react'
import { useNavigate } from 'react-router'
import { ArrowUUpLeftIcon, CalendarPlusIcon, ChatTextIcon, CheckIcon, KeyIcon, WarningCircleIcon } from '@phosphor-icons/react'
import type { Item, Loan, Resident } from '../../domain/types'
import { dayTime } from '../../lib/format'
import { nextBookingAfter, overdueDays } from '../../domain/rules'
import { useClock } from '../../store/hooks'
import { useHood } from '../../store/useHood'
import { Button, StickyCTA, useToast } from '../../ui'
import { CodeEntrySheet } from '../loan/CodeEntrySheet'
import { ExtendSheet, MessageSheet, ProblemSheet } from './OnLoan'
import './onloan.css'

export const LATER_STATES: Loan['state'][] = ['on_loan', 'returned', 'in_review']

/** Borrower while on loan: Return (primary), Extend, Report a problem, Message. */
export function BorrowerLaterActions({ loan, item, me, owner }: { loan: Loan; item: Item; me: Resident; owner: Resident }) {
  const navigate = useNavigate()
  const [sheet, setSheet] = useState<'extend' | 'problem' | 'message' | null>(null)
  if (loan.state !== 'on_loan') return null
  const close = () => setSheet(null)
  return (
    <>
      <div className="loan-bar">
        <div className="loan-actions">
          <button className="loan-act" onClick={() => setSheet('extend')} disabled={loan.extension?.status === 'pending'} data-demo="extend"><CalendarPlusIcon size={20} /> Extend</button>
          <button className="loan-act" onClick={() => setSheet('problem')}><WarningCircleIcon size={20} /> Problem</button>
          <button className="loan-act" onClick={() => setSheet('message')}><ChatTextIcon size={20} /> Message</button>
        </div>
        <Button full icon={ArrowUUpLeftIcon} onClick={() => navigate(`/library/loan/${loan.id}/return${loan.checks.return ? '?step=code' : ''}`)} data-demo="return">
          {loan.checks.return ? 'Show my return code' : 'Return it'}
        </Button>
      </div>
      <ExtendSheet open={sheet === 'extend'} onClose={close} loan={loan} item={item} owner={owner} />
      <ProblemSheet open={sheet === 'problem'} onClose={close} loan={loan} owner={owner} />
      <MessageSheet open={sheet === 'message'} onClose={close} loan={loan} from={me} to={owner} />
    </>
  )
}

/**
 * Owner after handover: extension decisions, doorstep return code, desk collect code is shown in
 * the content; review: "Looks good · release deposit" / "Report an issue" (R14 24 h window).
 */
export function OwnerLaterActions({ loan, me, borrower }: { loan: Loan; me: Resident; borrower: Resident }) {
  const toast = useToast()
  const now = useClock()
  const navigate = useNavigate()
  const [message, setMessage] = useState(false)
  const [code, setCode] = useState(false)
  const st = () => useHood.getState()

  if (loan.state === 'on_loan' && loan.extension?.status === 'pending') {
    const to = loan.extension.newTo
    const next = nextBookingAfter(loan, st().loans)
    const nextWho = next && st().residents.find((r) => r.id === next.borrowerId)
    const booked = next ? `${nextWho?.firstName ?? 'A neighbour'} has it booked from ${dayTime(next.from)}` : 'Nobody has booked it next'
    return (
      <StickyCTA note={`${borrower.firstName} asks to keep it till ${dayTime(to)}. ${booked}.`}
        aside={<Button variant="secondary" size="L" onClick={() => { st().decideExtension(loan.id, false, 'I need it back on the original date'); toast({ text: 'Kept the original date. We told them kindly.' }) }} data-demo="ext-decline">Decline</Button>}>
        <Button full icon={CheckIcon} onClick={() => { st().decideExtension(loan.id, true); toast({ text: `Extended till ${dayTime(to)}.`, tone: 'success' }) }} data-demo="ext-approve">Approve</Button>
      </StickyCTA>
    )
  }
  if (loan.state === 'on_loan' && overdueDays(loan, now) >= 3) {
    return (
      <div className="loan-bar">
        <Button full icon={ChatTextIcon} onClick={() => { st().sendMessage(loan.id, me.id, `Hi ${borrower.firstName}, hope all's well! Could you drop the ${loan.itemId.replace(/-/g, ' ')} back at the desk when you can?`); toast({ text: 'Sent a friendly note from Hood Library’s template.', tone: 'success' }) }} data-demo="owner-nudge">Send a friendly note</Button>
        <Button variant="secondary" full onClick={() => { st().escalate(loan.id); toast({ text: 'Support will help. Nothing is charged; it stays private.' }) }} data-demo="owner-escalate">Ask support to help</Button>
      </div>
    )
  }
  if (loan.state === 'on_loan') {
    return (
      <>
        <div className="loan-bar">
          {loan.handover === 'doorstep' && <Button full icon={KeyIcon} onClick={() => setCode(true)} data-demo="owner-enter-return">Enter {borrower.firstName}'s return code</Button>}
          <Button variant="secondary" full icon={ChatTextIcon} onClick={() => setMessage(true)}>Message {borrower.firstName}</Button>
        </div>
        <MessageSheet open={message} onClose={() => setMessage(false)} loan={loan} from={me} to={borrower} />
        <CodeEntrySheet open={code} onClose={() => setCode(false)} title={`${borrower.firstName}'s return code`} hint={`Ask ${borrower.firstName} to read the code on their screen.`}
          onSubmit={(c) => st().returnItem(loan.id, c).ok} />
      </>
    )
  }
  if (loan.state === 'in_review' || loan.state === 'returned') {
    return (
      <StickyCTA note="You can raise an issue within 24 h of the return. After that the deposit is released automatically."
        aside={<Button variant="secondary" size="L" onClick={() => navigate(`/library/loan/${loan.id}/issue`)} data-demo="owner-issue">Issue</Button>}>
        <Button full icon={CheckIcon} onClick={() => { st().release(loan.id); toast({ text: loan.deposit.amount ? 'Deposit released. Thanks for lending!' : 'All done. Thanks for lending!', tone: 'success' }) }} data-demo="owner-release">
          {loan.deposit.amount ? 'Looks good · release' : 'Looks good'}
        </Button>
      </StickyCTA>
    )
  }
  return null
}
