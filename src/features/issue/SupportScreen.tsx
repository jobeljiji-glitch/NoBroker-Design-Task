import { useParams } from 'react-router'
import { CheckCircleIcon, ShieldCheckIcon } from '@phosphor-icons/react'
import { inr } from '../../lib/format'
import { asset } from '../../lib/asset'
import { useHood } from '../../store/useHood'
import { Button, Card, EmptyState, Screen, StickyCTA, TopBar, useToast } from '../../ui'
import { photoSlots } from '../pickup/photoPlan'
import { useBack } from '../shell/nav'
import { proposalText } from './IssuePanel'
import './issue.css'

/**
 * Neutral review (R9 step 4), shown as support's decision screen: pickup vs return side by side,
 * the claim, the rule, and a decision that never exceeds the deposit. "Apply" simulates support.
 */
export function SupportScreen() {
  const { id } = useParams()
  const back = useBack(`/library/loan/${id}`)
  const toast = useToast()
  const loan = useHood((s) => s.loans.find((l) => l.id === id))
  const item = useHood((s) => s.items.find((i) => i.id === loan?.itemId))
  const owner = useHood((s) => s.residents.find((r) => r.id === loan?.ownerId))
  const borrower = useHood((s) => s.residents.find((r) => r.id === loan?.borrowerId))
  if (!loan || !item || !owner || !borrower || !loan.issue) return <Screen top={<TopBar title="Neutral review" onBack={back} />}><EmptyState art="box" title="No review open" /></Screen>
  const slots = photoSlots(item, 'return')
  const before = loan.checks.pickup?.photos[0]?.src || slots[0].sample || item.photos[0]
  const after = loan.checks.return?.photos[0]?.src || item.photos[0]
  // Support's call: the pinned mark is new (not in the pickup record) but minor → 10 %; a full claim is halved.
  const asked = loan.issue.proposed?.kind === 'deposit' ? loan.issue.proposed.depositPercent ?? 25 : 25
  const pct = Math.max(10, Math.min(25, asked))
  const claim = Math.round((loan.deposit.amount * pct) / 100)
  const done = loan.state === 'closed'

  return (
    <Screen tone="soft" top={<TopBar title="Neutral review" subtitle="Hood Library support" onBack={back} />}
      bottom={!done ? <StickyCTA note="Prototype: applies support's decision now (normally within 48 h)."><Button variant="share" full icon={CheckCircleIcon} onClick={() => { useHood.getState().resolveIssue(loan.id, 'deposit', pct, 'support'); toast({ text: 'Decision applied. Both of you have been told.', tone: 'success' }) }} data-demo="support-apply">Apply decision</Button></StickyCTA> : undefined}>
      <div className="sup-photos">
        <figure><img src={asset(before)} alt="At pickup" /><figcaption>At pickup · {borrower.firstName}'s photo</figcaption></figure>
        <figure><img src={asset(after)} alt="Returned" />{loan.issue.pins.map((m, i) => <span key={i} className="pk-pin pk-pin--new" style={{ left: `${m.x * 100}%`, top: `${m.y * 100}%` }}>{i + 1}</span>)}<figcaption>Returned · guard + {borrower.firstName}</figcaption></figure>
      </div>
      <Card tone="white" className="loan-sec iss-card">
        <span className="t-micro t-muted">The claim</span>
        <b>{loan.issue.note}</b>
        <span className="t-caption t-muted">{owner.firstName}: {proposalText(loan)} · {borrower.firstName} asked for a review</span>
      </Card>
      <Card tone="white" className="loan-sec iss-card">
        <span className="t-micro t-muted">How we decide</span>
        <ul className="sup-rules">
          <li>Is the mark visible in the return photos and not in the pickup record? <b>Yes</b></li>
          <li>Is it more than normal wear for a "{item.condition === 'well_used' ? 'well used' : item.condition === 'like_new' ? 'like new' : 'good'}" item? <b>Slightly</b></li>
          <li>Does it stop the item working? <b>No</b></li>
        </ul>
      </Card>
      <Card tone="share" className="loan-sec iss-card">
        <span className="t-micro"><ShieldCheckIcon size={14} /> Decision</span>
        <b>{inr(claim)} to {owner.firstName} ({pct} %) · {inr(loan.deposit.amount - claim)} released to {borrower.firstName}</b>
        <span className="t-caption">A small, new mark: a minor share of the deposit, never more than the deposit. Neither profile shows anything about this.</span>
      </Card>
      {done && <p className="iss-wait loan-sec"><CheckCircleIcon size={16} weight="fill" /> Applied. The loan is closed.</p>}
    </Screen>
  )
}
