import { ChatCircleDotsIcon, ClockIcon, HouseLineIcon } from '@phosphor-icons/react'
import type { Loan, Resident } from '../../domain/types'
import { badges, reliability } from '../../domain/rules'
import { Avatar, BadgePill, Card } from '../../ui'

/**
 * What the lender sees at decision time (R4): first name, tower, tenure, positive badges and the
 * factual record ("Returned on time 3/3"). Full name, face and flat appear after a yes.
 * New residents read as neutral (E5), never as a warning.
 */
export function RequesterCard({ loan, borrower, now }: { loan: Loan; borrower: Resident; now: string }) {
  const rel = reliability(borrower)
  const b = badges(borrower)
  const months = Math.max(0, Math.round((Date.parse(now) - Date.parse(borrower.residentSince)) / (30 * 86_400_000)))
  const weeks = Math.max(1, Math.round((Date.parse(now) - Date.parse(borrower.residentSince)) / (7 * 86_400_000)))
  const tenure = months < 2 ? `New resident · ${weeks} ${weeks === 1 ? 'week' : 'weeks'}` : months < 12 ? `Resident for ${months} months` : `Resident since ${new Date(borrower.residentSince).getFullYear()}`
  return (
    <Card tone="white" className="loan-sec requester">
      <div className="requester__head">
        <Avatar src={borrower.avatar} name={borrower.name} size={52} hidden tower={borrower.tower} />
        <span className="requester__who">
          <span className="t-micro t-muted">Request from</span>
          <span className="t-h2">{borrower.firstName} · Tower {borrower.tower}</span>
          <span className="t-caption t-muted">{tenure} · {borrower.occupancy === 'owner' ? 'Owner' : 'Tenant'} · verified flat</span>
        </span>
      </div>
      <dl className="requester__record">
        <div className={rel.total && rel.onTime === rel.total ? 'is-trust' : undefined}><dt><ClockIcon size={14} /> On time</dt><dd className="tnum">{rel.total ? `${rel.onTime}/${rel.total}` : 'New'}</dd></div>
        <div><dt><HouseLineIcon size={14} /> Borrowed · lent</dt><dd className="tnum">{borrower.stats.borrowed} · {borrower.stats.lent}</dd></div>
      </dl>
      {b.length > 0 && <div className="owner-card__badges">{b.map((id) => <BadgePill key={id} id={id} size="S" />)}</div>}
      {loan.note && <p className="requester__note"><ChatCircleDotsIcon size={16} /> “{loan.note}”</p>}
      <p className="t-caption t-muted">Only you see this record. You'll see {borrower.firstName}'s full name and flat after you say yes.</p>
    </Card>
  )
}
