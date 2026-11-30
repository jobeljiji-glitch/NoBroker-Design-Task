import { useState } from 'react'
import { CalendarPlusIcon, CheckIcon } from '@phosphor-icons/react'
import clsx from 'clsx'
import type { Loan, Resident } from '../../domain/types'
import { addDays, dayKey } from '../../lib/dateKeys'
import { useClock } from '../../store/hooks'
import { useHood } from '../../store/useHood'
import { Button, Dialog, RangeCalendar, Sheet, StickyCTA, useToast, type DayRange } from '../../ui'

const DECLINE_REASONS = ['Not free those days', 'I need it myself', 'Rather not lend it right now']
const CANCEL_NOTES = ['Plans changed', 'Found one at home', 'Running late, sorry']

/** Owner's bar: approve / decline / suggest (E9), drop code at the desk (R6), cancel after yes (E15). */
export function OwnerActions({ loan, borrower }: { loan: Loan; borrower: Resident }) {
  const toast = useToast()
  const now = useClock()
  const [decline, setDecline] = useState(false)
  const [suggest, setSuggest] = useState(false)
  const [cancel, setCancel] = useState(false)
  const [reason, setReason] = useState<string>()
  const [range, setRange] = useState<DayRange>({ from: addDays(dayKey(loan.to), 1), to: addDays(dayKey(loan.to), 2) })
  const st = () => useHood.getState()

  if (loan.state === 'requested') {
    return (
      <>
        <StickyCTA aside={<Button variant="secondary" size="L" onClick={() => setDecline(true)} data-demo="owner-decline">Decline</Button>}>
          <Button variant="share" full icon={CheckIcon} data-demo="owner-approve" onClick={() => {
            const r = st().approve(loan.id)
            toast(r.ok ? { text: `Approved. ${borrower.firstName} has been told.`, tone: 'success' } : { text: r.message, tone: 'warning' })
          }}>Approve</Button>
        </StickyCTA>
        <Sheet open={decline} onClose={() => setDecline(false)} title="Not this time?"
          footer={<div className="sheet-actions">
            <Button variant="secondary" size="M" icon={CalendarPlusIcon} onClick={() => { setDecline(false); setSuggest(true) }}>Suggest dates</Button>
            <Button variant="destructive" size="M" onClick={() => { st().decline(loan.id, reason); setDecline(false); toast({ text: `Declined. ${borrower.firstName} sees other neighbours with one.` }) }}>Decline</Button>
          </div>}>
          <p className="t-body sheet-lead">{borrower.firstName} won't see who declined or why. We'll show them other neighbours with one.</p>
          <p className="t-micro t-muted">Reason, just for you (optional)</p>
          <div className="reason-chips">
            {DECLINE_REASONS.map((r) => <button key={r} className={clsx('chip chip--filter', reason === r && 'is-selected')} onClick={() => setReason(reason === r ? undefined : r)}>{r}</button>)}
          </div>
        </Sheet>
        <Sheet open={suggest} onClose={() => setSuggest(false)} title="Suggest other dates"
          footer={<Button full disabled={!range.from} onClick={() => {
            if (!range.from) return
            st().decline(loan.id, `suggest:${range.from}|${range.to ?? range.from}`)
            setSuggest(false)
            toast({ text: `Sent. ${borrower.firstName} can ask for these dates in one tap.`, tone: 'success' })
          }}>Send suggestion</Button>}>
          <p className="t-caption t-muted sheet-lead">{borrower.firstName} gets them as "the owner suggested", still without your name.</p>
          <RangeCalendar now={now} value={range} onChange={setRange} maxDays={7} variant="month" />
        </Sheet>
      </>
    )
  }

  if (loan.state === 'approved') {
    return (
      <>
        <div className="loan-bar">
          <Button variant="tertiary" size="M" full onClick={() => setCancel(true)}>Can't lend it after all?</Button>
        </div>
        <Dialog open={cancel} onClose={() => setCancel(false)} title="Cancel this loan?"
          body={`${borrower.firstName} will be told kindly and shown other neighbours with one. Cancelling after a yes counts against your "Quick replier" badge, so do it only if you must.`}
          actions={<>
            <Button variant="secondary" size="M" onClick={() => setCancel(false)}>Keep it</Button>
            <Button variant="destructive" size="M" onClick={() => { st().cancel(loan.id, 'owner'); setCancel(false) }}>Cancel loan</Button>
          </>} />
      </>
    )
  }
  return null
}

/** Borrower's bar: cancel while requested/approved for free; after the drop, with a one-line note (E14). */
export function BorrowerActions({ loan, owner }: { loan: Loan; owner: Resident }) {
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState<string>()
  if (!['requested', 'approved', 'at_desk'].includes(loan.state)) return null
  const afterDrop = loan.state === 'at_desk'
  const label = loan.state === 'requested' ? 'Cancel request' : 'Cancel'
  return (
    <>
      <div className="loan-bar">
        {loan.state === 'approved' && (
          <Button variant="secondary" full icon={CalendarPlusIcon} onClick={() => toast({ text: 'Added to your calendar with the desk location.', tone: 'success' })}>Add to calendar</Button>
        )}
        <Button variant="tertiary" size="M" full onClick={() => setOpen(true)} data-demo="borrower-cancel">{label}</Button>
      </div>
      <Dialog open={open} onClose={() => setOpen(false)} title={afterDrop ? `Let ${owner.firstName} know?` : 'Cancel this?'}
        body={afterDrop
          ? <>
            <p>It's already on the shelf, so {owner.firstName} will collect it back. A one-line note helps.</p>
            <div className="reason-chips">{CANCEL_NOTES.map((n) => <button key={n} className={clsx('chip chip--filter', note === n && 'is-selected')} onClick={() => setNote(note === n ? undefined : n)}>{n}</button>)}</div>
          </>
          : 'Free to cancel until it\'s dropped at the desk. Any deposit block is released straight away.'}
        actions={<>
          <Button variant="secondary" size="M" onClick={() => setOpen(false)}>Keep it</Button>
          <Button variant="destructive" size="M" onClick={() => { useHood.getState().cancel(loan.id, 'borrower', note); setOpen(false); toast({ text: 'Cancelled. Nothing is held.' }) }}>Cancel</Button>
        </>} />
    </>
  )
}

