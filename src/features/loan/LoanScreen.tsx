import { useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { CalendarBlankIcon, ChatsCircleIcon, DoorOpenIcon, LifebuoyIcon, MapPinIcon, WarningCircleIcon } from '@phosphor-icons/react'
import { findBackup, ownerDisplay, stepper } from '../../domain/rules'
import { availabilityOf } from '../../domain/discover'
import { dayKey, keyLabel } from '../../lib/dateKeys'
import { dayTime, inr, time } from '../../lib/format'
import { useClock } from '../../store/hooks'
import { useHood } from '../../store/useHood'
import { Button, Card, DepositCard, EmptyState, Img, InfoRow, LoanStepper, OtpBlock, PersonRow, Screen, Section, StatusHero, TopBar, useToast, type LedgerRow } from '../../ui'
import { ItemTile } from '../explore/discoverKit'
import { useBack, type NavState } from '../shell/nav'
import { useMeHere } from '../shell/phoneRole'
import { eventLabel, story, suggestion, type Side } from './loanStory'
import { BorrowerActions, OwnerActions } from './LoanActions'
import { RequesterCard } from './RequesterCard'
import { ClosedPanel, DuePanel, ReturnReview } from '../onloan/OnLoan'
import { IssuePanel } from '../issue/IssuePanel'
import { BorrowerLaterActions, LATER_STATES, OwnerLaterActions } from '../onloan/LaterActions'
import './loan.css'
import '../issue/issue.css'

/**
 * Loan detail: the single source of truth for one loan, from either side (spec 8).
 * Stepper, status hero, context actions, counterpart (flat revealed after approval, D15), deposit, timeline.
 */
export function LoanScreen() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const fromBooking = (location.state as (NavState & { fromBooking?: boolean }) | null)?.fromBooking
  const goBack = useBack('/library/loans')
  const back = fromBooking ? () => navigate('/library/loans', { replace: true, state: { dir: 'back' } satisfies NavState }) : goBack
  const me = useMeHere()
  const now = useClock()
  const toast = useToast()
  const [showAll, setShowAll] = useState(false)
  const loan = useHood((s) => s.loans.find((l) => l.id === id))
  const items = useHood((s) => s.items)
  const loans = useHood((s) => s.loans)
  const residents = useHood((s) => s.residents)
  const item = items.find((i) => i.id === loan?.itemId)
  const owner = residents.find((r) => r.id === loan?.ownerId)
  const borrower = residents.find((r) => r.id === loan?.borrowerId)

  if (!loan || !item || !owner || !borrower || (loan.ownerId !== me.id && loan.borrowerId !== me.id)) {
    return <Screen top={<TopBar title="Loan" onBack={back} />}><EmptyState art="box" title="This loan isn't yours to see" body="Loans are only visible to the two neighbours involved." /></Screen>
  }

  const side: Side = loan.ownerId === me.id ? 'owner' : 'borrower'
  const s = story({ loan, item, owner, borrower, side, now })
  const step = stepper(loan)
  const closedEarly = loan.state === 'closed' && loan.closedReason !== 'completed' && loan.closedReason !== 'resolved'
  // D15 / R4: the borrower sees the owner only after a yes; declines and lapses stay anonymous.
  const ownerRevealed = side === 'owner' || !(loan.state === 'requested' || loan.closedReason === 'declined' || loan.closedReason === 'expired')
  const range = `from=${dayKey(loan.from)}&to=${dayKey(loan.to)}`
  const rangeIso = { from: loan.from, to: loan.to }
  const sug = suggestion(loan)

  const alternatives = side === 'borrower' && closedEarly
    ? items.filter((i) => i.id !== item.id && i.status === 'listed' && i.ownerId !== me.id && i.category === item.category && availabilityOf(i, loans, now, rangeIso).free)
      .sort((a, b) => (a.tags ?? []).filter((t) => (item.tags ?? []).includes(t)).length > (b.tags ?? []).filter((t) => (item.tags ?? []).includes(t)).length ? -1 : 1)
      .slice(0, 2)
    : []
  const backup = side === 'borrower' && loan.closedReason === 'expired' ? findBackup(loan, items, loans, residents) : undefined

  const times = step.steps.map((label) => {
    const type = { Requested: 'requested', Approved: 'approved', 'At desk': 'dropped', 'On loan': 'picked_up', Returned: 'returned', Closed: 'released' }[label]
    const e = loan.timeline.find((x) => x.type === type || (label === 'Closed' && x.type === 'auto_released'))
    return e && !closedEarly ? time(e.at) : undefined
  })
  const events = [...loan.timeline].reverse()
  const ledger: LedgerRow[] = loan.deposit.amount ? [
    { label: loan.deposit.mode === 'pay_refund' ? 'Paid, to be refunded' : 'Block authorised', amount: inr(loan.deposit.amount), at: dayTime(loan.requestedAt) },
    ...(loan.deposit.status === 'released' ? [{ label: 'Released', amount: inr(loan.deposit.amount), tone: 'released' as const }] : []),
  ] : []

  return (
    <Screen
      tone="soft"
      top={<TopBar title={item.short ? item.short[0].toUpperCase() + item.short.slice(1) : item.title} subtitle={side === 'owner' ? 'You\'re lending' : 'You\'re borrowing'} onBack={back} />}
      bottom={LATER_STATES.includes(loan.state)
        ? (side === 'owner' ? <OwnerLaterActions loan={loan} me={me} borrower={borrower} /> : <BorrowerLaterActions loan={loan} item={item} me={me} owner={owner} />)
        : (side === 'owner' ? <OwnerActions loan={loan} borrower={borrower} /> : <BorrowerActions loan={loan} owner={owner} />)}
    >
      <StatusHero icon={s.icon} tone={s.tone} eyebrow={s.eyebrow} title={s.title} subtitle={s.subtitle} time={s.time} />

      {loan.issue && <IssuePanel loan={loan} item={item} side={side} owner={owner} borrower={borrower} />}
      {loan.problem && loan.state !== 'closed' && (
        <Card tone="warning" className="loan-sec"><div className="problem-card"><WarningCircleIcon size={20} /><span><b>{side === 'owner' ? `${borrower.firstName} reported a problem` : 'You reported a problem'}</b><span className="t-caption" style={{ display: 'block' }}>“{loan.problem.note}” · reported early, which counts in their favour.</span></span></div></Card>
      )}
      {loan.state === 'on_loan' && <DuePanel loan={loan} item={item} owner={owner} now={now} side={side} />}
      {side === 'owner' && loan.state === 'returned' && (
        <div className="loan-sec"><OtpBlock code={loan.codes.collect} label="Collect code" sub={`Show it at Tower ${owner.tower} desk to take it back off shelf ${loan.shelfSlot ?? ''}`} validity="Single use · only you can see it" tone="share" /></div>
      )}
      {side === 'owner' && (loan.state === 'in_review' || loan.state === 'returned') && loan.checks.return && <ReturnReview loan={loan} item={item} />}
      {side === 'borrower' && loan.state === 'closed' && (loan.closedReason === 'completed' || loan.closedReason === 'resolved') && <ClosedPanel loan={loan} item={item} owner={owner} me={me} />}
      {side === 'owner' && loan.state === 'approved' && loan.handover === 'desk' && (
        <div className="loan-sec"><OtpBlock code={loan.codes.drop} label="Drop code" sub={`Show this to Ramesh at the Tower ${owner.tower} desk`} validity="Single use · only you can see it" tone="share" /></div>
      )}

      {!closedEarly && (
        <Card tone="white" className="loan-sec">
          <LoanStepper steps={step.steps} index={loan.state === 'closed' ? step.steps.length : step.index} times={times} tone={s.tone === 'warning' ? 'warning' : 'brand'} />
        </Card>
      )}

      {/* E9: the owner suggested other dates */}
      {side === 'borrower' && sug && (
        <Card tone="share" className="loan-sec">
          <div className="lead-card">
            <span className="lead-card__icon"><CalendarBlankIcon size={22} weight="fill" /></span>
            <span className="lead-card__text">
              <span className="t-body-strong">The owner suggested other dates</span>
              <span className="t-caption t-muted">{keyLabel(sug.from)} – {keyLabel(sug.to)}. One tap to ask again.</span>
              <Button size="M" onClick={() => navigate(`/library/item/${item.id}/book?from=${sug.from}&to=${sug.to}`)}>Ask for these dates</Button>
            </span>
          </div>
        </Card>
      )}

      {/* E10: backup owner after a lapse */}
      {backup && (
        <Section title="Another neighbour has one" className="loan-sec">
          <ItemTile item={backup} variant="compact" range={rangeIso} rangeQuery={range} />
        </Section>
      )}

      {/* E9: alternatives + Ask */}
      {side === 'borrower' && closedEarly && (
        <>
          {alternatives.length > 0 && !backup && (
            <Section title="Free on your dates" className="loan-sec">
              <div className="stack-list">{alternatives.map((i) => <ItemTile key={i.id} item={i} variant="compact" range={rangeIso} rangeQuery={range} />)}</div>
            </Section>
          )}
          <Card tone="white" className="loan-sec">
            <div className="lead-card">
              <span className="lead-card__icon lead-card__icon--brand"><ChatsCircleIcon size={22} weight="fill" /></span>
              <span className="lead-card__text">
                <span className="t-body-strong">Ask the society</span>
                <span className="t-caption t-muted">Neighbours who might have a {item.short ?? 'one'} get a quiet ping.</span>
                <Button variant="secondary" size="M" onClick={() => navigate(`/library/ask/new?q=${encodeURIComponent(item.short ?? item.title)}&${range}`)}>Ask the society</Button>
              </span>
            </div>
          </Card>
        </>
      )}

      {side === 'owner' && loan.state === 'requested' && <RequesterCard loan={loan} borrower={borrower} now={now} />}

      <Section title="Details" className="loan-sec">
        <Card tone="white" className="loan-details">
          <button className="loan-item" onClick={() => navigate(`/library/item/${item.id}`)}>
            <Img src={item.photos[0]} alt={item.title} ratio="1 / 1" className="loan-item__img" />
            <span className="loan-item__text"><span className="t-body-strong">{item.title}</span>{item.brandModel && <span className="t-caption t-muted">{item.brandModel}</span>}</span>
          </button>
          <InfoRow icon={CalendarBlankIcon}><b>{dayTime(loan.from)}</b> → <b>{dayTime(loan.extension?.status === 'approved' ? loan.extension.newTo : loan.to)}</b></InfoRow>
          {loan.handover === 'desk'
            ? <InfoRow icon={MapPinIcon} tone="share">Tower {owner.tower} desk{loan.shelfSlot ? ` · shelf ${loan.shelfSlot}` : ''} · 7 am–11 pm</InfoRow>
            : <InfoRow icon={DoorOpenIcon}>Doorstep{ownerRevealed ? ` · ${owner.flat}` : ''} · {loan.slotLabel}</InfoRow>}
          {loan.note && <p className="loan-note">“{loan.note}”{side === 'owner' ? '' : ' · your note'}</p>}
          {(side !== 'owner' || loan.state !== 'requested') && (
            <div className="loan-person">
              {side === 'owner'
                ? <PersonRow person={borrower} revealed sub={`Borrower · ${borrower.flat} · ${borrower.occupancy === 'owner' ? 'Owner' : 'Tenant'}`} />
                : <PersonRow person={owner} revealed={ownerRevealed} sub={ownerRevealed ? `Owner · ${owner.flat} · since ${new Date(owner.residentSince).getFullYear()}` : ownerDisplay(owner, false).sub} />}
              {side === 'borrower' && !ownerRevealed && loan.state === 'requested' && <p className="t-caption t-muted loan-reveal">You'll see their name and flat once they say yes.</p>}
            </div>
          )}
        </Card>
      </Section>

      {(loan.deposit.amount > 0 || loan.price > 0) && !(closedEarly && side === 'owner') && (
        <Section title={side === 'owner' ? 'Deposit (held for you)' : 'Deposit'} className="loan-sec">
          {loan.deposit.amount > 0 && <DepositCard amount={inr(loan.deposit.amount)} status={loan.deposit.status === 'claimed' ? 'partly_released' : loan.deposit.status} ledger={ledger}
            subOverride={side === 'owner' ? (loan.deposit.status === 'released' ? `Released back to ${borrower.firstName}. Nothing was claimed.` : `Held in ${borrower.firstName}'s account. If something's damaged, settle it from this, never more.`) : undefined} />}
          {loan.price > 0 && <p className="t-caption t-muted loan-price">Rent {inr(loan.price)}{side === 'owner' ? ' · paid to you after approval' : ' · paid after approval'}</p>}
        </Section>
      )}

      <Section className="loan-sec">
        <button className="loan-history" onClick={() => setShowAll((v) => !v)} aria-expanded={showAll}>
          <span className="t-body-strong">{showAll ? 'Hide history' : 'Show history'}</span>
          <span className="t-caption t-muted">{events.length} {events.length === 1 ? 'update' : 'updates'}</span>
        </button>
        {showAll && <ol className="loan-timeline">
          {events.map((e, n) => (
            <li key={n} className="loan-timeline__row">
              <span className="loan-timeline__dot" />
              <span className="loan-timeline__text">
                <span className="t-body">{eventLabel(e, side, { owner: owner.firstName, borrower: borrower.firstName, ownerRevealed })}</span>
                {e.note && e.type !== 'declined' && <span className="t-caption t-muted">{e.note}</span>}
              </span>
              <span className="t-caption t-muted tnum">{dayTime(e.at)}</span>
            </li>
          ))}
        </ol>}
      </Section>

      <button className="loan-help" onClick={() => toast({ text: 'Hood Library support replies within a few hours. Not in this prototype.' })}>
        <LifebuoyIcon size={18} /> Something not right? Get help
      </button>
    </Screen>
  )
}

