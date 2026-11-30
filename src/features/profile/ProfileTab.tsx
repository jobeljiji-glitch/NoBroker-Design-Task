import { useMemo } from 'react'
import { useNavigate } from 'react-router'
import { BellSimpleIcon, BookOpenTextIcon, CheckSquareOffsetIcon, HandHeartIcon, ShieldCheckIcon, StorefrontIcon } from '@phosphor-icons/react'
import { copy } from '../../content/copy'
import { inr, plural } from '../../lib/format'
import { asset } from '../../lib/asset'
import { useClock, useUnreadCount } from '../../store/hooks'
import { useHood } from '../../store/useHood'
import { Card, ListRow, Screen, Section, TopBar, TrustCard, useToast } from '../../ui'
import { BellButton } from '../shell/LibraryTabs'
import { useBack } from '../shell/nav'
import { useMeHere } from '../shell/phoneRole'

/** Profile tab: your trust card (positive only, R4), your shelf, and settings. P10 builds the shelf and starter-30. */
export function ProfileTab() {
  const navigate = useNavigate()
  const back = useBack('/')
  const toast = useToast()
  const me = useMeHere()
  const now = useClock()
  const unread = useUnreadCount(me.id)
  const items = useHood((s) => s.items)
  const loans = useHood((s) => s.loans)
  const residents = useHood((s) => s.residents)
  const stickers = useMemo(() => loans.filter((l) => l.ownerId === me.id && l.stickerSent), [loans, me.id])
  const mine = useMemo(() => items.filter((i) => i.ownerId === me.id), [items, me.id])
  const listed = mine.filter((i) => i.status === 'listed').length
  const lazy = mine.filter((i) => i.status === 'lazy').length
  const shelfSub = mine.length === 0
    ? 'Nothing yet. Tick what you own in 20 seconds.'
    : [listed ? `${listed} listed` : '', lazy ? `${lazy} ticked, not listed` : ''].filter(Boolean).join(' · ')

  return (
    <Screen tone="soft" top={<TopBar large onBack={back} title="Profile" subtitle="What neighbours see about you is only ever positive." right={<BellButton />} />}>
      <Card tone="white"><TrustCard person={me} now={now} /></Card>

      {me.stats.savedForNeighbours > 0 && (
        <Card tone="share" className="explore-sec">
          <div className="lead-card">
            <span className="lead-card__icon"><HandHeartIcon size={24} weight="fill" /></span>
            <span className="lead-card__text">
              <span className="t-body-strong">{inr(me.stats.savedForNeighbours)} saved for neighbours</span>
              <span className="t-caption t-muted">Lent {plural(me.stats.lent, 'time')}. That's {plural(me.stats.lent, 'thing')} nobody had to buy.</span>
            </span>
          </div>
        </Card>
      )}

      {stickers.length > 0 && (
        <Section title="Thank-you stickers" className="explore-sec">
          <div className="profile-stickers">
            {stickers.map((l) => {
              const from = residents.find((r) => r.id === l.borrowerId)
              return (
                <span key={l.id} className="profile-sticker">
                  <img src={asset(`img/stickers/${l.stickerSent}.svg`)} alt="" />
                  <span className="t-caption">{copy.closed.stickers.find((s) => s.id === l.stickerSent)?.label} · {from?.firstName}</span>
                </span>
              )
            })}
          </div>
        </Section>
      )}

      <Section title="Lending" className="explore-sec">
        <Card tone="white" padded={false}>
          <ListRow icon={StorefrontIcon} tone="share" title="My shelf" sub={shelfSub} onClick={() => navigate('/library/loans?tab=lending')} />
          <ListRow icon={CheckSquareOffsetIcon} tone="share" title="Help your neighbours" sub="Tick what you own. Photos only when someone asks." onClick={() => navigate('/library/lend/start')} />
        </Card>
      </Section>

      <Section title="Settings" className="explore-sec">
        <Card tone="white" padded={false}>
          <ListRow icon={BellSimpleIcon} title="Notifications" sub={unread ? `${unread} unread` : 'All caught up'} onClick={() => navigate('/library/notifications')} />
          <ListRow icon={ShieldCheckIcon} title="Privacy" sub="Your flat number shows only after you say yes" onClick={() => toast({ text: 'Before approval, neighbours see your tower, never your flat.', tone: 'info' })} />
          <ListRow icon={BookOpenTextIcon} title="How Hood Library works" sub="Desk handover, codes, photos and deposits" onClick={() => navigate('/library/how-it-works')} />
        </Card>
      </Section>
      <p className="t-caption t-muted profile-foot">{copy.brand.concept}</p>
    </Screen>
  )
}
