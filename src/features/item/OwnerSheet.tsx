import { useNavigate } from 'react-router'
import { CalendarCheckIcon, HouseLineIcon, LockSimpleIcon, TimerIcon } from '@phosphor-icons/react'
import type { Resident } from '../../domain/types'
import { badges, ownerDisplay } from '../../domain/rules'
import { copy } from '../../content/copy'
import { useHood } from '../../store/useHood'
import { Avatar, BadgePill, Img, Sheet } from '../../ui'

/**
 * Owner sheet (spec 5) with the privacy rule (R4): before approval the borrower sees
 * "A neighbour in Tower B", tenure, how often they lend and how fast they reply. No name, face or flat.
 */
export function OwnerSheet({ open, onClose, owner, revealed, excludeItemId }: { open: boolean; onClose: () => void; owner: Resident; revealed: boolean; excludeItemId?: string }) {
  const navigate = useNavigate()
  const items = useHood((s) => s.items)
  const others = items.filter((i) => i.ownerId === owner.id && i.status === 'listed' && i.id !== excludeItemId)
  const d = ownerDisplay(owner, revealed)
  const b = badges(owner)
  const since = new Date(owner.residentSince).getFullYear()
  return (
    <Sheet open={open} onClose={onClose}>
      <div className="owner-sheet">
        <Avatar src={owner.avatar} name={owner.name} size={80} hidden={!d.showFace} tower={owner.tower} ring="share" />
        <h2 className="t-h1">{d.name}</h2>
        <p className="t-caption t-muted">{revealed ? owner.flat : `Tower ${owner.tower}`} · {owner.occupancy === 'owner' ? 'Owner' : 'Tenant'} · resident since {since}</p>
        {b.length > 0 && <div className="owner-sheet__badges">{b.map((id) => <BadgePill key={id} id={id} />)}</div>}
        <div className="owner-sheet__stats">
          <span><HouseLineIcon size={18} /><b className="tnum">{owner.stats.lent}</b><span className="t-caption t-muted">times lent</span></span>
          <span><TimerIcon size={18} /><b className="tnum">{owner.stats.replyMins ? `~${owner.stats.replyMins} min` : 'New'}</b><span className="t-caption t-muted">usual reply</span></span>
          <span><CalendarCheckIcon size={18} /><b className="tnum">{since}</b><span className="t-caption t-muted">in Palm Grove</span></span>
        </div>
        {!revealed && <p className="owner-sheet__privacy t-caption"><LockSimpleIcon size={16} /> {copy.owner.revealNote} Declines stay anonymous, so nobody has to feel awkward.</p>}
      </div>
      {others.length > 0 && (
        <section className="owner-sheet__more">
          <h3 className="t-micro t-muted">Also lends</h3>
          <div className="owner-sheet__grid">
            {others.slice(0, 6).map((i) => (
              <button key={i.id} className="owner-sheet__item" onClick={() => { onClose(); navigate(`/library/item/${i.id}`) }}>
                <Img src={i.photos[0]} alt={i.title} ratio="1 / 1" />
                <span className="t-caption">{i.short ? i.short[0].toUpperCase() + i.short.slice(1) : i.title}</span>
              </button>
            ))}
          </div>
        </section>
      )}
    </Sheet>
  )
}
