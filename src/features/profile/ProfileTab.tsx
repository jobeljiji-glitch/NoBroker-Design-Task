import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { BellSimpleIcon, BookOpenTextIcon, CheckSquareOffsetIcon, KeyIcon, LockSimpleIcon, SealCheckIcon, ShieldCheckIcon, StorefrontIcon, CameraIcon, WalletIcon } from '@phosphor-icons/react'
import { badges } from '../../domain/rules'
import { copy } from '../../content/copy'
import { inr, plural } from '../../lib/format'
import { asset } from '../../lib/asset'
import { useUnreadCount } from '../../store/hooks'
import { useHood } from '../../store/useHood'
import { Avatar, BadgePill, InfoRow, ListRow, Screen, Sheet, TopBar, useToast } from '../../ui'
import { BellButton } from '../shell/LibraryTabs'
import { useMeHere } from '../shell/phoneRole'
import './profile.css'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/**
 * Profile tab (P15 C2): a standard profile. Header (72 px avatar, flat, verified), one stats row,
 * earned badges as chips (positive only, R4), then inset-grouped lists. No card inside a card.
 */
export function ProfileTab() {
  const navigate = useNavigate()
  const toast = useToast()
  const me = useMeHere()
  const unread = useUnreadCount(me.id)
  const items = useHood((s) => s.items)
  const loans = useHood((s) => s.loans)
  const residents = useHood((s) => s.residents)
  const [how, setHow] = useState(false)
  const stickers = useMemo(() => loans.filter((l) => l.ownerId === me.id && l.stickerSent), [loans, me.id])
  const mine = useMemo(() => items.filter((i) => i.ownerId === me.id), [items, me.id])
  const listed = mine.filter((i) => i.status === 'listed').length
  const lazy = mine.filter((i) => i.status === 'lazy').length
  const shelfSub = mine.length === 0
    ? 'Nothing yet. Tick what you own in 20 seconds.'
    : [listed ? `${listed} listed` : '', lazy ? `${lazy} ticked, not listed` : ''].filter(Boolean).join(' · ')
  const since = new Date(me.residentSince)
  const st = me.stats
  const earned = badges(me)

  return (
    <Screen top={<TopBar large title="Profile" subtitle="What neighbours see about you is only ever positive." right={<BellButton />} />}>
      <header className="pf-head">
        <Avatar src={me.avatar} name={me.name} size={72} />
        <div className="pf-head__text">
          <h2 className="pf-head__name">{me.name} <SealCheckIcon size={20} weight="fill" className="pf-head__verified" aria-label="Verified resident" /></h2>
          <p className="pf-head__meta">{me.flat} · {me.occupancy === 'owner' ? 'Owner' : 'Tenant'} · Moved in {MONTHS[since.getMonth()]} {since.getFullYear()}</p>
        </div>
      </header>

      <dl className="pf-stats">
        <div><dt>Lent</dt><dd className="tnum">{st.lent}</dd></div>
        <div><dt>Borrowed</dt><dd className="tnum">{st.borrowed}</dd></div>
        <div><dt>On time</dt><dd className="tnum">{st.totalReturns ? `${st.onTimeReturns}/${st.totalReturns}` : 'New'}</dd></div>
      </dl>
      {st.savedForNeighbours > 0 && <p className="pf-saved">{inr(st.savedForNeighbours)} saved for neighbours · {plural(st.lent, 'thing')} nobody had to buy</p>}

      {(earned.length > 0 || me.isNewResident) && (
        <section className="pf-sec">
          <h3 className="pf-sec__title">Badges</h3>
          {earned.length > 0
            ? <div className="pf-badges">{earned.map((id) => <BadgePill key={id} id={id} />)}</div>
            : <p className="t-caption t-muted">New to Palm Grove. Verified flat, so everyone starts with a clean slate. Badges come from lending and returning.</p>}
        </section>
      )}

      {stickers.length > 0 && (
        <section className="pf-sec">
          <h3 className="pf-sec__title">Thank-you stickers</h3>
          <div className="pf-stickers">
            {stickers.map((l) => {
              const from = residents.find((r) => r.id === l.borrowerId)
              return (
                <span key={l.id} className="pf-sticker">
                  <img src={asset(`img/stickers/${l.stickerSent}.svg`)} alt="" />
                  <span>{copy.closed.stickers.find((s) => s.id === l.stickerSent)?.label} · {from?.firstName}</span>
                </span>
              )
            })}
          </div>
        </section>
      )}

      <section className="pf-sec">
        <h3 className="pf-sec__title">Lending</h3>
        <div className="pf-group">
          <ListRow icon={StorefrontIcon} title="My shelf" sub={shelfSub} onClick={() => navigate('/library/loans?tab=lending')} />
          <ListRow icon={CheckSquareOffsetIcon} title="Help your neighbours" sub="Tick what you own. Photos only when someone asks." onClick={() => navigate('/library/lend/start')} />
        </div>
      </section>

      <section className="pf-sec">
        <h3 className="pf-sec__title">Activity</h3>
        <div className="pf-group">
          <ListRow icon={BellSimpleIcon} title="Notifications" sub={unread ? plural(unread, 'unread update') : 'All caught up'} onClick={() => navigate('/library/notifications')} />
        </div>
      </section>

      <section className="pf-sec">
        <h3 className="pf-sec__title">Privacy &amp; help</h3>
        <div className="pf-group">
          <ListRow icon={LockSimpleIcon} title="Privacy" sub="Your flat number shows only after you say yes" onClick={() => toast({ text: 'Before approval, neighbours see your tower, never your flat.', tone: 'info' })} />
          <ListRow icon={BookOpenTextIcon} title="How Hood Library works" sub="Desk handover, codes, photos and deposits" onClick={() => setHow(true)} />
        </div>
      </section>
      <p className="t-caption t-muted pf-foot">{copy.brand.concept}</p>

      <Sheet open={how} onClose={() => setHow(false)} title="How Hood Library works">
        <div className="pf-how">
          <InfoRow icon={StorefrontIcon} tone="brand">Borrow from verified neighbours in Palm Grove. Most things are free.</InfoRow>
          <InfoRow icon={KeyIcon} tone="share">Hand over at your tower's security desk with a one-time code, like a parcel. Or doorstep, any time.</InfoRow>
          <InfoRow icon={CameraIcon} tone="info">Photos at pickup and return, matched to the owner's, so nobody argues about condition.</InfoRow>
          <InfoRow icon={WalletIcon} tone="share">Deposits are held on UPI, never paid, and released after the return.</InfoRow>
          <InfoRow icon={ShieldCheckIcon} tone="neutral">No ratings, no fines. Only kind badges are public.</InfoRow>
        </div>
      </Sheet>
    </Screen>
  )
}
