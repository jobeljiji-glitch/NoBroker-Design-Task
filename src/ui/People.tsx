import type { ReactNode } from 'react'
import { HouseLineIcon, ClockIcon, ArrowsClockwiseIcon, ChatCircleIcon, LockSimpleIcon } from '@phosphor-icons/react'
import type { Resident } from '../domain/types'
import { badges, ownerDisplay } from '../domain/rules'
import { CLOCK_START } from '../data/seed'
import { Avatar } from './Img'
import { BadgePill } from './Chip'
import './cards.css'

/**
 * Privacy (R4): before approval a borrower sees the owner as "A neighbour in Tower B",
 * no face, no name. After approval both sides see name, face and flat.
 */
export function PersonRow({ person, revealed = true, trailing, sub, size = 44 }: { person: Resident; revealed?: boolean; trailing?: ReactNode; sub?: string; size?: number }) {
  const d = ownerDisplay(person, revealed)
  return (
    <div className="person-row">
      <Avatar src={person.avatar} name={person.name} size={size} hidden={!d.showFace} tower={person.tower} />
      <span className="person-row__text">
        <span className="t-body-strong">{d.name}</span>
        <span className="t-caption t-muted">{sub ?? d.sub}</span>
      </span>
      {trailing}
    </div>
  )
}

/** Owner card on item detail. Tappable to open the owner sheet. */
export function OwnerCard({ owner, revealed = false, onClick }: { owner: Resident; revealed?: boolean; onClick?: () => void }) {
  const d = ownerDisplay(owner, revealed)
  const b = badges(owner)
  const Wrapper = onClick ? 'button' : 'div'
  return (
    <Wrapper className="owner-card" onClick={onClick}>
      <div className="owner-card__head">
        <Avatar src={owner.avatar} name={owner.name} size={52} hidden={!d.showFace} tower={owner.tower} />
        <span className="person-row__text">
          <span className="t-micro t-muted">Lent by</span>
          <span className="t-body-strong">{d.name}</span>
          <span className="t-caption t-muted">{d.sub}</span>
        </span>
      </div>
      {b.length > 0 && <div className="owner-card__badges">{b.map((id) => <BadgePill key={id} id={id} size="S" />)}</div>}
      {!revealed && (
        <p className="owner-card__note t-caption"><LockSimpleIcon size={14} /> You'll see who it is once they say yes.</p>
      )}
    </Wrapper>
  )
}

/**
 * Trust card: what a lender sees when deciding (factual record only here, R4),
 * or the public profile (badges only, `publicView`).
 */
export function TrustCard({ person, publicView = false, now = CLOCK_START }: { person: Resident; publicView?: boolean; now?: string }) {
  const b = badges(person)
  const since = new Date(person.residentSince)
  const months = Math.max(0, Math.round((Date.parse(now) - since.getTime()) / (30 * 86400000)))
  const tenure = months < 12 ? (months <= 1 ? 'Moved in this month' : `Resident for ${months} months`) : `Resident since ${since.getFullYear()}`
  const st = person.stats
  return (
    <div className="trust-card">
      <div className="trust-card__head">
        <Avatar src={person.avatar} name={person.name} size={56} ring="share" />
        <div className="person-row__text">
          <span className="t-h2">{person.name}</span>
          <span className="t-caption t-muted">{person.flat} · {person.occupancy === 'owner' ? 'Owner' : 'Tenant'} · {tenure}</span>
        </div>
      </div>
      <div className="trust-card__stats">
        <Stat icon={HouseLineIcon} value={String(st.lent)} label="Lent" />
        <Stat icon={ArrowsClockwiseIcon} value={String(st.borrowed)} label="Borrowed" />
        {publicView
          ? <Stat icon={ChatCircleIcon} value={st.replyMins ? `~${st.replyMins} min` : '—'} label="Replies in" />
          : <Stat icon={ClockIcon} value={st.totalReturns ? `${st.onTimeReturns}/${st.totalReturns}` : 'New'} label="On time" tone={st.totalReturns && st.onTimeReturns === st.totalReturns ? 'share' : undefined} />}
      </div>
      {b.length > 0 && <div className="owner-card__badges">{b.map((id) => <BadgePill key={id} id={id} />)}</div>}
      {person.isNewResident && <p className="trust-card__new t-caption">New to Palm Grove. Verified flat, so everyone starts with a clean slate.</p>}
    </div>
  )
}

function Stat({ icon: I, value, label, tone }: { icon: typeof ClockIcon; value: string; label: string; tone?: 'share' }) {
  return (
    <div className="stat">
      <I size={16} className="stat__icon" />
      <span className={`t-body-strong tnum${tone ? ' stat--share' : ''}`}>{value}</span>
      <span className="t-caption t-muted">{label}</span>
    </div>
  )
}
