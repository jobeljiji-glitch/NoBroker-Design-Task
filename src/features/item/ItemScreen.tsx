import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import {
  ArrowSquareOutIcon, BellRingingIcon, CalendarBlankIcon, InfoIcon, CheckIcon, CurrencyInrIcon, DoorIcon, HandshakeIcon, LightningIcon, MapPinIcon,
  PackageIcon, PauseCircleIcon, ShareNetworkIcon, ShieldCheckIcon, SparkleIcon, UsersThreeIcon, WarningCircleIcon, WrenchIcon,
} from '@phosphor-icons/react'
import { serviceOffers } from '../../data/seed'
import { availabilityOf } from '../../domain/discover'
import { canBorrow, handoverAllowed, isRangeFree } from '../../domain/rules'
import type { Item } from '../../domain/types'
import { copy } from '../../content/copy'
import { addDays, dayKey, diffDays, type DayKey } from '../../lib/dateKeys'
import { day, inr, plural } from '../../lib/format'
import { Button, Card, EmptyState, IconButton, OwnerCard, AvailabilityStrip, Screen, Section, StickyCTA, Tag, TopBar, useToast } from '../../ui'
import { useBack } from '../shell/nav'
import { ItemTile, useDiscoverCtx, useRangeParam } from '../explore/discoverKit'
import { OwnerSheet } from './OwnerSheet'
import { ManageBar } from '../lend/ManageBar'
import { PhotoCarousel } from './PhotoCarousel'
import './item.css'

const CONDITION: Record<Item['condition'], string> = { like_new: 'Like new', good: 'Good', well_used: 'Well used' }
const SIZE: Record<Item['size'], string> = { S: 'Fits the desk shelf', M: 'One person can carry', L: 'Bulky · two people' }

/**
 * Item detail (spec screen 4) with every variant: available, booked on your dates (E2),
 * restricted (E4), paused (E3), paid, bulky (desk disabled), hygiene, and your own item.
 */
export function ItemScreen() {
  const { id } = useParams()
  const navigate = useNavigate()
  const back = useBack()
  const toast = useToast()
  const { items, loans, residents, society, me, now } = useDiscoverCtx()
  const range = useRangeParam()
  const [ownerOpen, setOwnerOpen] = useState(false)
  const item = items.find((i) => i.id === id)
  const owner = residents.find((r) => r.id === item?.ownerId)

  const unavailable = useMemo(() => {
    if (!item) return () => undefined
    return (k: DayKey) => {
      const r = isRangeFree({ ...item, maxDays: 7 }, loans, `${k}T08:00:00+05:30`, `${k}T21:00:00+05:30`)
      return r.ok ? undefined : r.reason === 'Owner is away' ? 'Away' : 'Booked'
    }
  }, [item, loans])

  if (!item || !owner || item.status === 'lazy') {
    return (
      <Screen top={<TopBar title="Hood Library" onBack={back} />}>
        <EmptyState art="search" title="This isn't on the shelf any more" body="It may have been removed by its owner." action={<Button variant="secondary" size="M" onClick={() => navigate('/library')}>Explore</Button>} />
      </Screen>
    )
  }

  const mine = item.ownerId === me.id
  const can = canBorrow(me, item, owner)
  const avail = availabilityOf(item, loans, now, range.iso)
  const deskOk = handoverAllowed(item, 'desk', society)
  const days = range.keys.from ? diffDays(range.keys.from, range.keys.to ?? range.keys.from) + 1 : 0
  const similar = items.filter((i) => i.id !== item.id && i.status === 'listed' && i.category === item.category && i.ownerId !== me.id
    && availabilityOf(i, loans, now, range.iso).free).slice(0, 2)
  const offer = serviceOffers.find((o) => o.whenTags?.some((t) => (item.tags ?? []).includes(t)))

  const pickDates = (r: { from?: DayKey; to?: DayKey }) => range.set(r)
  const bookHref = `/library/item/${item.id}/book${range.query ? `?${range.query}` : ''}`

  // ---- The sticky bar changes with the variant -------------------------------------------
  let cta
  if (mine) {
    cta = <ManageBar item={item} />
  } else if (item.status === 'paused') {
    cta = undefined
  } else if (!can.ok) {
    cta = undefined
  } else if (range.keys.from && !avail.free) {
    cta = (
      <StickyCTA aside={<IconButton icon={BellRingingIcon} label="Notify me when free" tone="soft" onClick={() => toast({ text: `We'll tell you when it's free${avail.freeFrom ? ` (${day(avail.freeFrom)})` : ''}.`, tone: 'success' })} />}>
        <Button full onClick={() => { if (avail.freeFrom) { const k = dayKey(avail.freeFrom); pickDates({ from: k, to: addDays(k, Math.min(item.maxDays, Math.max(days, 1)) - 1) }) } }}>
          {avail.freeFrom ? `Try from ${day(avail.freeFrom).split(',')[0]}` : 'Choose other dates'}
        </Button>
      </StickyCTA>
    )
  } else {
    const price = item.pricePerDay > 0
      ? (days ? `${inr(item.pricePerDay * days)} for ${plural(days, 'day')}` : `${inr(item.pricePerDay)}/day`)
      : 'Free'
    cta = (
      <StickyCTA
        aside={
          <span className="cta-aside">
            <b>{price}</b>
            <span className="t-caption t-muted">{item.deposit ? `${inr(item.deposit)} held, not paid` : 'No deposit'}</span>
          </span>
        }
      >
        <Button full icon={range.keys.from ? undefined : can.instant ? LightningIcon : CalendarBlankIcon} onClick={() => navigate(bookHref)} data-demo="choose-dates">
          {range.keys.from ? (can.instant ? 'Book these dates' : 'Request these dates') : 'Choose dates'}
        </Button>
      </StickyCTA>
    )
  }

  return (
    <Screen
      top={<TopBar title={item.short ? item.short[0].toUpperCase() + item.short.slice(1) : item.title} onBack={back} right={<IconButton icon={ShareNetworkIcon} label="Share" onClick={() => toast({ text: 'Link copied. Only Palm Grove residents can open it.' })} />} />}
      bottom={cta}
    >
      <PhotoCarousel photos={item.photos} alt={item.title} marks={item.knownMarks} />

      <div className="item-head">
        <h1 className="t-h1">{item.title}</h1>
        {item.brandModel && <p className="t-caption t-muted">{item.brandModel}</p>}
        <div className="item-head__tags">
          <Tag kind="neutral" icon={SparkleIcon}>{CONDITION[item.condition]}</Tag>
          <Tag kind={item.size === 'L' ? 'bulky' : 'neutral'} icon={PackageIcon}>{SIZE[item.size]}</Tag>
        </div>
      </div>

      {/* ---- Variant notices ---- */}
      {item.status === 'paused' && !mine && (
        <Notice icon={PauseCircleIcon} title={item.away ? `The owner is away till ${day(item.away.to)}` : 'Paused for now'} body="Lending is paused while they're away. Here's what's free nearby." />
      )}
      {item.status === 'listed' && !can.ok && !mine && (
        <Notice icon={UsersThreeIcon} title={can.reason ?? 'Not available to borrow'} body="That's the owner's setting for this item, not a judgement about you. Similar things below." />
      )}
      {range.keys.from && !avail.free && item.status === 'listed' && can.ok && (
        <Notice icon={CalendarBlankIcon} title={`Booked on your dates · ${avail.label.replace('Available', 'free')}`} body="Striped days below are taken. Try other days, or get a ping when it's free." />
      )}

      {/* ---- Availability ---- */}
      {item.status === 'listed' && (can.ok || mine) && (
        <Section title="Availability" className="item-sec">
          <p className={`item-avail${avail.free ? ' is-free' : ''}`}>
            <span className="item-avail__dot" />
            {range.keys.from ? (avail.free ? `Available on your dates · ${plural(days, 'day')}` : avail.label) : avail.free ? `Available today · up to ${plural(item.maxDays, 'day')}` : avail.label}
          </p>
          <AvailabilityStrip now={now} unavailable={unavailable} />
        </Section>
      )}

      <Section className="item-sec">
        <div data-demo="owner-card"><OwnerCard owner={owner} revealed={mine} onClick={() => setOwnerOpen(true)} /></div>
      </Section>

      <Section title="The basics" className="item-sec">
        <dl className="item-facts">
          <div><CalendarBlankIcon size={20} /><dt>Lend</dt><dd>Up to {plural(item.maxDays, 'day')}</dd></div>
          <div className={item.deposit ? 'is-trust' : undefined}><ShieldCheckIcon size={20} /><dt>Deposit</dt><dd className="tnum">{item.deposit ? `${inr(item.deposit)} held` : 'None'}</dd></div>
          <div><CurrencyInrIcon size={20} /><dt>Price</dt><dd className="tnum">{item.pricePerDay ? `${inr(item.pricePerDay)}/day` : 'Free'}</dd></div>
          {deskOk.ok && item.handover.includes('desk')
            ? <div><MapPinIcon size={20} /><dt>Handover</dt><dd>{item.handover.includes('doorstep') ? 'Desk or doorstep' : `Tower ${owner.tower} desk`}</dd></div>
            : <div><DoorIcon size={20} /><dt>Handover</dt><dd>Doorstep only</dd></div>}
        </dl>
        <p className="item-approval">
          {item.approval === 'instant_reliable' ? <LightningIcon size={16} weight="fill" /> : <HandshakeIcon size={16} />}
          {can.instant ? 'Instant book for you · no waiting' : item.approval === 'instant_reliable' ? copy.rules.instant : 'Owner approves · usually within the hour'}
        </p>
      </Section>

      <Section title="What's included" className="item-sec">
        <ul className="item-incl">
          {item.included.map((x) => <li key={x}><CheckIcon size={16} weight="bold" /> {x}</li>)}
        </ul>
      </Section>

      {(item.ownerNote || item.knownMarks.length > 0) && (
        <Section title="From the owner" className="item-sec">
          {item.ownerNote && <p className="item-note">“{item.ownerNote}”</p>}
          {item.knownMarks.length > 0 && (
            <button className="t-caption t-muted item-marks" onClick={() => toast({ text: 'Known marks are on record from the start, so they are never counted against you.', tone: 'info' })}>
              <WarningCircleIcon size={16} /> Known marks: {item.knownMarks.map((m) => m.note).join(' · ')} <InfoIcon size={14} aria-label="Why this matters" />
            </button>
          )}
        </Section>
      )}

      {item.hygiene && (
        <Card tone="info" className="item-sec">
          <p className="t-caption"><b>Cleaned before every loan.</b> You'll tick "Cleaned" when you return it, and the owner washes the covers too.</p>
        </Card>
      )}

      {offer && !mine && (
        <button className="item-sec item-offer" onClick={() => toast({ text: 'Opens NoBroker Home Services. Not in this prototype.' })}>
          <WrenchIcon size={20} className="item-offer__ic" />
          <span className="item-offer__text"><b>{offer.title}</b> · NoBroker</span>
          <ArrowSquareOutIcon size={16} className="item-offer__go" />
        </button>
      )}

      {similar.length > 0 && (!can.ok || item.status === 'paused' || (range.keys.from && !avail.free)) && (
        <Section title="Free nearby" className="item-sec">
          <div className="stack-list">{similar.map((i) => <ItemTile key={i.id} item={i} variant="compact" range={range.iso} rangeQuery={range.query} />)}</div>
        </Section>
      )}

      <OwnerSheet open={ownerOpen} onClose={() => setOwnerOpen(false)} owner={owner} revealed={mine} excludeItemId={item.id} />
    </Screen>
  )
}

function Notice({ icon: I, title, body }: { icon: typeof PauseCircleIcon; title: string; body: string }) {
  return (
    <div className="item-notice">
      <I size={22} className="item-notice__icon" />
      <span className="item-notice__text">
        <span className="t-body-strong">{title}</span>
        <span className="t-caption">{body}</span>
      </span>
    </div>
  )
}
