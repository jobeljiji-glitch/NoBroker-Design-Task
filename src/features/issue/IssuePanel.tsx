import { useNavigate } from 'react-router'
import { CheckCircleIcon, ScalesIcon, WrenchIcon } from '@phosphor-icons/react'
import type { Item, Loan, Resident } from '../../domain/types'
import { inr } from '../../lib/format'
import { useHood } from '../../store/useHood'
import { BeforeAfterSlider, Button, Card, useToast } from '../../ui'
import { photoSlots } from '../pickup/photoPlan'
import './issue.css'

const FIX_LABEL: Record<string, string> = { repair: 'repair it', replace_part: 'replace the part', replace_item: 'replace the item', let_go: 'let it go', deposit: 'settle from the deposit' }

export const proposalText = (loan: Loan) => {
  const p = loan.issue?.proposed
  if (!p) return 'Sort it out together'
  if (p.kind === 'deposit') return `${inr(Math.round((loan.deposit.amount * (p.depositPercent ?? 0)) / 100))} from the deposit (${p.depositPercent} %)`
  return `Asks you to ${FIX_LABEL[p.kind]}`
}

/** E32 on Loan detail: the claim with photos and pins; borrower responds, owner follows up, support decides (R9). */
export function IssuePanel({ loan, item, side, owner, borrower }: { loan: Loan; item: Item; side: 'borrower' | 'owner'; owner: Resident; borrower: Resident }) {
  const navigate = useNavigate()
  const toast = useToast()
  const issue = loan.issue
  if (!issue) return null
  const st = () => useHood.getState()
  const slots = photoSlots(item, 'return')
  const before = loan.checks.pickup?.photos[0]?.src || slots[0].sample || item.photos[0]
  const after = loan.checks.return?.photos[0]?.src || item.photos[0]
  const resp = issue.borrowerResponse
  const res = issue.resolution
  const p = issue.proposed

  if (res) {
    const claimed = loan.deposit.amount - (loan.deposit.releasedAmount ?? loan.deposit.amount)
    return (
      <Card tone="white" className="loan-sec iss-card">
        <span className="t-micro t-muted">Settled{res.decidedBy === 'support' ? ' by Hood Library support' : ''}</span>
        <b>{res.kind === 'deposit' ? `${inr(claimed)} to ${owner.firstName} · ${inr(loan.deposit.releasedAmount ?? 0)} back to ${borrower.firstName}` : `No money moved: ${borrower.firstName} will ${FIX_LABEL[res.kind]}`}</b>
        <span className="t-caption t-muted">This stays private between the two of you. It never shows on anyone's profile.</span>
      </Card>
    )
  }

  return (
    <Card tone="white" className="loan-sec iss-card">
      <span className="t-micro t-muted">{side === 'owner' ? 'Your claim' : `${owner.firstName} raised this`}</span>
      <b>{issue.note}</b>
      <BeforeAfterSlider before={before} after={after} beforeLabel="At pickup" afterLabel="Returned" pins={issue.pins.map((m) => ({ ...m, kind: 'new' as const }))} initial={0.35} />
      <div className="iss-prop"><ScalesIcon size={18} /> <span><b>Proposed:</b> {proposalText(loan)}</span></div>

      {side === 'borrower' && !resp && (
        <div className="iss-actions">
          <Button full onClick={() => { st().resolveIssue(loan.id, p?.kind ?? 'repair', p?.kind === 'deposit' ? p.depositPercent ?? 0 : 0, 'borrower'); toast({ text: 'Settled. Thanks for sorting it out kindly.', tone: 'success' }) }} data-demo="iss-accept">Accept</Button>
          {p?.kind === 'deposit' && <Button variant="secondary" full icon={WrenchIcon} onClick={() => { st().respondToIssue(loan.id, 'offered_fix', 'I\'ll get it repaired with NoBroker'); toast({ text: `Offered a fix. ${owner.firstName} will confirm.` }) }}>Make it right instead (no money)</Button>}
          <Button variant="tertiary" full onClick={() => { st().respondToIssue(loan.id, 'disputed', 'I\'d like a neutral review'); toast({ text: 'Sent for a neutral review. Decision within 48 h.' }) }} data-demo="iss-dispute">Ask for a neutral review</Button>
        </div>
      )}
      {side === 'borrower' && resp === 'offered_fix' && <p className="iss-wait">You offered to make it right. Waiting for {owner.firstName}.</p>}
      {side === 'owner' && !resp && <p className="iss-wait">Waiting for {borrower.firstName}. Nothing is charged until you both agree or support decides.</p>}
      {side === 'owner' && resp === 'offered_fix' && (
        <div className="iss-actions">
          <p className="iss-wait">{borrower.firstName} offered to repair it with NoBroker, no money.</p>
          <Button variant="share" full icon={CheckCircleIcon} onClick={() => { st().resolveIssue(loan.id, 'repair', 0, 'owner'); toast({ text: 'Agreed. Deposit released.', tone: 'success' }) }}>Accept the fix</Button>
        </div>
      )}
      {resp === 'disputed' && (
        <div className="iss-actions">
          <p className="iss-wait">With Hood Library support for a neutral review from the photo record. Decision within 48 h.</p>
          <Button variant="secondary" full onClick={() => navigate(`/library/loan/${loan.id}/support`)} data-demo="iss-support">See the review</Button>
        </div>
      )}
    </Card>
  )
}
