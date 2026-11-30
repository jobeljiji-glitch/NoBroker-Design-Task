import { useState, type ReactNode } from 'react'
import {
  ArrowLeftIcon, ArrowRightIcon, BellSimpleIcon, CalendarCheckIcon, CameraIcon, ChatsCircleIcon, CheckCircleIcon,
  ClockIcon, CompassIcon, HandshakeIcon, HeartIcon, MagnifyingGlassIcon, PackageIcon, PlusIcon, ShareNetworkIcon,
  ShieldCheckIcon, StorefrontIcon, TrashIcon, UserIcon, WarningIcon, ChatTeardropTextIcon, ArrowUUpLeftIcon, CalendarPlusIcon,
} from '@phosphor-icons/react'
import { bundles, categories, CLOCK_START, items, residents } from '../../data/seed'
import { copy } from '../../content/copy'
import { codesFor } from '../../domain/rules'
import { addDays, dayKey, type DayKey } from '../../lib/dateKeys'
import {
  AskCard, Avatar, BadgePill, BeforeAfterSlider, BundleCard, Button, Card, CategoryTile, ChecklistRow, DepositCard, Dialog,
  DueRing, EmptyState, FilterChip, GuardTabletCard, HandoverOption, HomeIndicator, IconButton, iconByName, InfoRow,
  ItemCard, ItemCardSkeleton, ListRow, LoanStepper, LockScreenPush, NotificationRow, OtpBlock, OwnerCard, PersonRow,
  PhotoCapture, RangeCalendar, Segmented, Sheet, Skeleton, StatusBar, StatusChip, STATUS_KEYS, StatusHero, StickyCTA,
  Surface, Switch, TabBar, Tag, TopBar, TrustCard, useToast, type Capture, type DayRange,
} from '../../ui'
import { kitCaseAfter, kitCaseBefore, kitCaseGhost } from './kitArt'
import { StateDebug } from './StateDebug'
import './kit.css'

const person = (id: string) => residents.find((r) => r.id === id)!
const item = (id: string) => items.find((i) => i.id === id)!

const COLORS: { group: string; tokens: [string, string, string][] }[] = [
  { group: 'Brand', tokens: [['--brand', '#FD3753', 'Primary CTA, active tab, NEW'], ['--brand-600', '#E42A46', 'Pressed CTA'], ['--brand-50', '#FFF0F2', 'Selected chips, NEW tile']] },
  { group: 'Sharing', tokens: [['--share', '#0E7C6B', 'Trust, desk handover, badges'], ['--share-600', '#0A6457', 'Pressed share'], ['--share-50', '#E7F5F2', 'Trust cards, held deposit']] },
  { group: 'Ink & surface', tokens: [['--ink-900', '#1C1F24', 'Primary text'], ['--ink-700', '#3D434C', 'Secondary headings'], ['--ink-500', '#6B7280', 'Secondary text 4.8:1'], ['--ink-300', '#C9CDD3', 'Disabled, dividers on tint'], ['--line', '#ECEEF1', 'Card borders'], ['--bg-soft', '#F6F7F9', 'Grouped backgrounds']] },
  { group: 'Semantic', tokens: [['--success', '#1F9D63', 'Approved, returned, released'], ['--warning', '#B26A00', 'Due soon, overdue (muted)'], ['--danger', '#C2413A', 'Destructive and true errors'], ['--info', '#2F6FDE', 'Tips, how it works']] },
]
const TYPE: [string, string, string][] = [
  ['t-display', 'Display · 28/34 · 700', 'Returned on time'],
  ['t-h1', 'H1 · 22/28 · 700', 'Impact drill with 13 bits'],
  ['t-h2', 'H2 · 18/24 · 600', 'Ready at your desk today'],
  ['t-body', 'Body · 15/22 · 400', 'Drop it at Tower B desk. Ramesh logs it with a photo, just like a parcel.'],
  ['t-body-strong', 'Body strong · 15/22 · 600', '₹800 held via UPI Reserve Pay'],
  ['t-caption', 'Caption · 13/18 · 500', 'Srinivasan · Tower B · replies in ~20 min'],
  ['t-micro', 'Micro · 11/14 · 600 · caps', 'Lent by'],
  ['t-otp', 'OTP · 40/48 · 700 · tabular', '4821'],
]
const NAV = [
  ['foundations', 'Foundations'], ['chrome', 'Device chrome'], ['navigation', 'Navigation'], ['buttons', 'Buttons'],
  ['chips', 'Chips & tags'], ['items', 'Items & discovery'], ['people', 'People & trust'], ['loan', 'Loan status'],
  ['booking', 'Booking'], ['evidence', 'Condition evidence'], ['overlays', 'Sheets & feedback'], ['ask', 'Ask & notifications'], ['guard', 'Guard'], ['state', 'State debug'],
] as const

function Block({ id, title, intro, children }: { id: string; title: string; intro: string; children: ReactNode }) {
  return (
    <section id={id} className="kit-block">
      <header className="kit-block__head">
        <h2 className="kit-h2">{title}</h2>
        <p className="kit-intro">{intro}</p>
      </header>
      {children}
    </section>
  )
}
function Spec({ name, note, children, wide, phone, tone }: { name: string; note?: string; children: ReactNode; wide?: boolean; phone?: boolean; tone?: 'soft' }) {
  return (
    <div className={`kit-spec${wide ? ' kit-spec--wide' : ''}`}>
      <div className="kit-spec__label"><span className="kit-spec__name">{name}</span>{note && <span className="kit-spec__note">{note}</span>}</div>
      <div className={`kit-spec__stage${phone ? ' kit-spec__stage--phone' : ''}${tone ? ' kit-spec__stage--soft' : ''}`}>{children}</div>
    </div>
  )
}

export default function KitPage() {
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  return (
    <div className="kit">
      <aside className="kit-nav">
        <a href="#/" className="kit-nav__back"><ArrowLeftIcon size={16} /> Prototype</a>
        <div className="kit-nav__brand">
          <span className="kit-nav__logo">N</span>
          <span><b>Hood Library</b><span>Design system · v1.0</span></span>
        </div>
        <nav>
          {NAV.map(([id, label]) => <button key={id} onClick={() => go(id)}>{label}</button>)}
        </nav>
        <p className="kit-nav__concept">{copy.brand.concept}</p>
      </aside>

      <main className="kit-main">
        <header className="kit-hero">
          <span className="t-micro kit-hero__eyebrow">NoBrokerHood · Hood Library</span>
          <h1 className="kit-h1">Design system</h1>
          <p className="kit-hero__lede">Warm, neighbourly, calm, trustworthy. One brand red used with restraint, a sharing teal for trust, real photos, and status that is always <b>icon + text + colour</b>, never colour alone. Every component below is the one the app uses.</p>
          <div className="kit-hero__facts">
            <span><b>21</b> components</span><span><b>Inter</b> Variable</span><span><b>4/8</b> grid</span><span><b>402×874</b> iPhone 17</span><span><b>≥ 44 px</b> targets</span>
          </div>
        </header>

        <Foundations />
        <Chrome />
        <Navigation />
        <Buttons />
        <Chips />
        <Items />
        <People />
        <LoanStatus />
        <Booking />
        <Evidence />
        <Overlays />
        <AskNotifs />
        <Guard />
        <StateDebug />
        <footer className="kit-foot">Hood Library · concept for NoBrokerHood · Palm Grove Residency, Baner, Pune (fictional)</footer>
      </main>
    </div>
  )
}

/* ---------------- Foundations ---------------- */
function Foundations() {
  return (
    <Block id="foundations" title="Foundations" intro="Tokens live in src/styles/tokens.css. Brand red is for action, never errors. Teal carries trust and sharing.">
      <div className="kit-colors">
        {COLORS.map((g) => (
          <div key={g.group} className="kit-colors__group">
            <h3 className="kit-h3">{g.group}</h3>
            <div className="kit-swatches">
              {g.tokens.map(([t, hex, use]) => (
                <div key={t} className="kit-swatch">
                  <span className="kit-swatch__chip" style={{ background: `var(${t})` }} />
                  <span className="kit-swatch__t"><code>{t}</code><span className="tnum">{hex}</span></span>
                  <span className="kit-swatch__use">{use}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="kit-grid kit-grid--2">
        <Spec name="Type scale" note="Inter Variable" wide>
          <div className="kit-type">
            {TYPE.map(([cls, meta, sample]) => (
              <div key={cls} className="kit-type__row"><span className="kit-type__meta">{meta}</span><span className={cls}>{sample}</span></div>
            ))}
          </div>
        </Spec>
        <Spec name="Radius" note="chips 999 · buttons 14 · cards 16 · sheets 24 · photos 12">
          <div className="kit-radii">
            {[['Pill', 999], ['Button', 14], ['Card', 16], ['Sheet', 24], ['Photo', 12]].map(([l, r]) => (
              <div key={l} className="kit-radius"><span style={{ borderRadius: Number(r) > 100 ? 999 : Number(r) }} /><b>{l}</b><span className="tnum">{r}</span></div>
            ))}
          </div>
        </Spec>
        <Spec name="Elevation & spacing" note="4/8 grid · page margin 16 · section gap 24">
          <div className="kit-elev">
            <div className="kit-elev__card" style={{ boxShadow: 'var(--shadow-1)' }}><b>shadow-1</b><span>Cards</span></div>
            <div className="kit-elev__card" style={{ boxShadow: 'var(--shadow-2)' }}><b>shadow-2</b><span>Sheets, sticky CTA</span></div>
          </div>
          <div className="kit-space">
            {[4, 8, 12, 16, 24, 32, 48].map((s) => <span key={s}><i style={{ width: s, height: s }} /><b className="tnum">{s}</b></span>)}
          </div>
        </Spec>
      </div>
    </Block>
  )
}

/* ---------------- Device chrome ---------------- */
function Chrome() {
  return (
    <Block id="chrome" title="Device chrome & top bars" intro="Status bar time comes from the simulated clock. Inside the frame the safe areas are 59 pt top and 34 pt bottom.">
      <div className="kit-grid kit-grid--3">
        <Spec name="StatusBar + HomeIndicator" phone>
          <div className="kit-chrome"><StatusBar time="18:40" /><div className="kit-chrome__mid t-caption t-muted">Screen content</div><HomeIndicator /></div>
        </Spec>
        <Spec name="TopBar" note="standard · back + actions" phone>
          <div className="kit-safe0">
            <TopBar title="Impact drill" subtitle="Tower B · Srinivasan" onBack={() => {}} right={<><IconButton icon={ShareNetworkIcon} label="Share" /><IconButton icon={HeartIcon} label="Save" /></>} />
            <TopBar title="My Loans" right={<IconButton icon={BellSimpleIcon} label="Notifications" badge={3} />} />
          </div>
        </Spec>
        <Spec name="TopBar · large title" note="Explore" phone>
          <div className="kit-safe0">
            <TopBar large eyebrow="Palm Grove Residency" title="Hood Library" subtitle="26 things to borrow from neighbours" right={<IconButton icon={BellSimpleIcon} label="Notifications" badge />} onBack={() => {}} />
          </div>
        </Spec>
      </div>
    </Block>
  )
}

/* ---------------- Navigation ---------------- */
function Navigation() {
  const [tab, setTab] = useState<'explore' | 'ask' | 'loans' | 'profile'>('explore')
  const [seg, setSeg] = useState<'borrowing' | 'lending'>('borrowing')
  const [seg2, setSeg2] = useState<'active' | 'upcoming' | 'past'>('active')
  return (
    <Block id="navigation" title="Navigation" intro="Four tabs inside the Library module. Active = brand red, filled icon, soft pill. Segmented controls split Borrowing and Lending.">
      <div className="kit-grid kit-grid--2">
        <Spec name="TabBar" note="tap to try" phone>
          <div className="kit-safe0">
            <TabBar layoutId="kit-tab" active={tab} onChange={setTab} items={[
              { key: 'explore', label: 'Explore', icon: CompassIcon },
              { key: 'ask', label: 'Ask', icon: ChatsCircleIcon, badge: 2 },
              { key: 'loans', label: 'My Loans', icon: HandshakeIcon },
              { key: 'profile', label: 'Profile', icon: UserIcon },
            ]} />
          </div>
        </Spec>
        <Spec name="Segmented" phone>
          <div className="kit-stack">
            <Segmented id="kit-seg" value={seg} onChange={setSeg} options={[{ key: 'borrowing', label: 'Borrowing' }, { key: 'lending', label: 'Lending', count: 1 }]} />
            <Segmented id="kit-seg2" value={seg2} onChange={setSeg2} options={[{ key: 'active', label: 'Active' }, { key: 'upcoming', label: 'Upcoming' }, { key: 'past', label: 'Past' }]} />
          </div>
        </Spec>
        <Spec name="ListRow · InfoRow" note="rows ≥ 56 px" phone>
          <ListRow icon={StorefrontIcon} tone="share" title="Tower B desk" sub="Open 7 am–11 pm · Ramesh on duty" onClick={() => {}} />
          <ListRow icon={CalendarCheckIcon} title="Sat 5 Dec → Mon 7 Dec" sub="3 days · collect any time on day 1" trailing="Edit" />
          <InfoRow icon={ClockIcon}>{copy.rules.maxDays(3)}</InfoRow>
          <InfoRow icon={ShieldCheckIcon} tone="share">{copy.rules.deposit('₹800')}</InfoRow>
        </Spec>
        <Spec name="Switch" phone><SwitchDemo /></Spec>
      </div>
    </Block>
  )
}
function SwitchDemo() {
  const [a, setA] = useState(true)
  const [b, setB] = useState(false)
  return (<><Switch checked={a} onChange={setA} label="Deposit OK" sub="Neighbours can hold a deposit" /><Switch checked={b} onChange={setB} label="Happy to pay" sub="Only for items worth ₹5,000+" /></>)
}

/* ---------------- Buttons ---------------- */
function Buttons() {
  return (
    <Block id="buttons" title="Buttons" intro="L 52 for screen CTAs, M 44 inline, S 36 inside cards. One primary per screen. Loading keeps the width.">
      <div className="kit-grid kit-grid--2">
        <Spec name="Variants · L" phone>
          <div className="kit-stack">
            <Button full>Request to borrow</Button>
            <Button full variant="secondary">Choose dates</Button>
            <Button full variant="share" icon={StorefrontIcon}>Show pickup code</Button>
            <Button full variant="destructive" icon={TrashIcon}>Cancel request</Button>
            <Button full variant="tertiary">Not now</Button>
          </div>
        </Spec>
        <Spec name="Sizes & states" phone>
          <div className="kit-stack">
            <div className="kit-row"><Button size="M" icon={PlusIcon}>List an item</Button><Button size="M" variant="secondary">Message</Button></div>
            <div className="kit-row"><Button size="S" variant="share">Lend it</Button><Button size="S" variant="secondary">Suggest dates</Button><Button size="S" variant="tertiary">Decline</Button></div>
            <div className="kit-row"><Button size="M" loading>Requesting</Button><Button size="M" disabled>Unavailable</Button></div>
            <div className="kit-row"><IconButton icon={MagnifyingGlassIcon} label="Search" tone="soft" /><IconButton icon={BellSimpleIcon} label="Notifications" badge={3} /><IconButton icon={HeartIcon} label="Save" tone="glass" /></div>
          </div>
        </Spec>
        <Spec name="StickyCTA" note="safe-area padding · one-line consent" wide phone tone="soft">
          <div className="kit-safe0 kit-cta">
            <StickyCTA note={copy.book.consent} aside={<span className="kit-cta__price"><b>Free</b><span>₹800 held</span></span>}>
              <Button>{copy.book.ctaInstant}</Button>
            </StickyCTA>
          </div>
        </Spec>
      </div>
    </Block>
  )
}

/* ---------------- Chips ---------------- */
function Chips() {
  const [sel, setSel] = useState<string[]>(['free'])
  const t = (k: string) => setSel((s) => (s.includes(k) ? s.filter((x) => x !== k) : [...s, k]))
  return (
    <Block id="chips" title="Chips, status & badges" intro="Status is always icon + label + colour. Badges are earned and positive only: no stars, no scores, no negative labels.">
      <div className="kit-grid kit-grid--2">
        <Spec name="Filter chips" note="toggle">
          <div className="kit-wrap">
            {[['sat', 'Available Sat 5 Dec'], ['free', 'Free only'], ['desk', 'Desk handover'], ['tower', 'My tower']].map(([k, l]) => (
              <FilterChip key={k} label={l} selected={sel.includes(k)} onToggle={() => t(k)} icon={k === 'sat' ? CalendarCheckIcon : undefined} />
            ))}
          </div>
        </Spec>
        <Spec name="Status chips">
          <div className="kit-wrap">{STATUS_KEYS.map((s) => <StatusChip key={s} status={s} />)}</div>
        </Spec>
        <Spec name="Tags">
          <div className="kit-wrap">
            <Tag kind="free">Free</Tag><Tag kind="price">₹199/day</Tag><Tag kind="deposit" icon={ShieldCheckIcon}>₹800 held</Tag>
            <Tag kind="neutral">No deposit</Tag><Tag kind="new">NEW</Tag><Tag kind="bulky">Bulky</Tag>
            <Tag kind="available" icon={PackageIcon}>Ready at desk</Tag><Tag kind="later">From Tue</Tag><Tag kind="share">Instant book</Tag>
          </div>
        </Spec>
        <Spec name="Earned badges" note="R4 · public = positive only">
          <div className="kit-wrap">
            <BadgePill id="always_on_time" /><BadgePill id="returns_clean" /><BadgePill id="quick_replier" /><BadgePill id="good_neighbour" />
          </div>
        </Spec>
      </div>
    </Block>
  )
}

/* ---------------- Items ---------------- */
function Items() {
  const card = (id: string, avail: { label: string; ready?: boolean }, hidden = true) => {
    const i = item(id), o = person(i.ownerId)
    return <ItemCard photo={i.photos[0]} title={i.title} brandModel={i.brandModel} owner={{ name: o.firstName, avatar: o.avatar, tower: o.tower, hidden }} availability={avail} pricePerDay={i.pricePerDay} deposit={i.deposit} bulky={i.size === 'L'} atDesk={avail.ready} />
  }
  return (
    <Block id="items" title="Items & discovery" intro="Every card answers will I get it, when, where: availability on the photo, price and deposit as tags. Owners stay anonymous until they say yes.">
      <div className="kit-grid kit-grid--3">
        <Spec name="ItemCard · large" note="carousel">{card('drill', { label: 'Ready at desk today', ready: true })}</Spec>
        <Spec name="ItemCard · large" note="paid, from a later date">{card('projector', { label: 'From Tue 8 Dec' })}</Spec>
        <Spec name="ItemCard · compact" note="list rows">
          {card('drill', { label: 'Available today', ready: true })}
          <ItemCard variant="compact" photo={item('ladder').photos[0]} title={item('ladder').title} owner={{ name: 'Srinivasan', tower: 'B', hidden: true }} availability={{ label: 'From Sun' }} pricePerDay={0} deposit={item('ladder').deposit} />
          <ItemCard variant="compact" photo={item('toolkit').photos[0]} title={item('toolkit').title} owner={{ name: 'Deepak', tower: 'B', hidden: true }} availability={{ label: 'Available today', ready: true }} pricePerDay={0} deposit={item('toolkit').deposit} />
        </Spec>
        <Spec name="CategoryTile" wide>
          <div className="kit-cats">{categories.map((c) => <CategoryTile key={c.id} icon={iconByName(c.icon)} label={c.label} count={items.filter((i) => i.category === c.id).length} />)}</div>
        </Spec>
        <Spec name="BundleCard" note="moment bundles">
          <div className="kit-bundles">{bundles.slice(0, 2).map((b) => <BundleCard key={b.id} title={b.title} subtitle={b.subtitle} cover={b.cover} count={b.itemIds.length} />)}</div>
        </Spec>
        <Spec name="Skeleton" note="loading">
          <div className="kit-bundles"><ItemCardSkeleton /><div className="kit-stack"><Skeleton h={14} w="70%" /><Skeleton h={14} /><Skeleton h={14} w="50%" /></div></div>
        </Spec>
      </div>
    </Block>
  )
}

/* ---------------- People ---------------- */
function People() {
  return (
    <Block id="people" title="People & trust" intro="Before approval the borrower sees “A neighbour in Tower B” with no name or face, so declines stay anonymous. After approval both sides see name, face and flat.">
      <div className="kit-grid kit-grid--3">
        <Spec name="PersonRow" note="hidden · revealed">
          <PersonRow person={person('srinivasan')} revealed={false} />
          <PersonRow person={person('srinivasan')} />
          <PersonRow person={person('riya')} sub="B-1104 · Returned on time 3/3" trailing={<Tag kind="share">Instant book</Tag>} />
        </Spec>
        <Spec name="OwnerCard" note="before approval"><OwnerCard owner={person('srinivasan')} onClick={() => {}} /></Spec>
        <Spec name="OwnerCard" note="after approval"><OwnerCard owner={person('srinivasan')} revealed /></Spec>
        <Spec name="TrustCard" note="lender's decision view · factual record"><TrustCard person={person('riya')} /></Spec>
        <Spec name="TrustCard" note="public profile · badges only"><TrustCard person={person('srinivasan')} publicView /></Spec>
        <Spec name="Avatar" note="photo · initials · hidden">
          <div className="kit-row kit-row--center">
            <Avatar name="Riya Sharma" src={person('riya').avatar} size={56} ring="brand" />
            <Avatar name="Asha Kulkarni" size={48} />
            <Avatar name="Farhan Shaikh" size={40} />
            <Avatar name="Neighbour" hidden tower="B" size={48} />
            <Avatar name="Gurpreet Singh" size={32} />
          </div>
        </Spec>
      </div>
    </Block>
  )
}

/* ---------------- Loan ---------------- */
function LoanStatus() {
  const [i, setI] = useState(3)
  const desk = ['Requested', 'Approved', 'At desk', 'On loan', 'Returned', 'Closed']
  return (
    <Block id="loan" title="Loan status" intro="One loan timeline from request to return, the heart of consistency. The stepper appears on every loan; the hero says what's happening now and what to do next.">
      <div className="kit-grid kit-grid--2">
        <Spec name="LoanStepper · full" note="desk: 6 steps · tap to advance" wide>
          <div className="kit-stack" style={{ gap: 28 }}>
            <LoanStepper steps={desk} index={i} times={['Fri 18:52', 'Fri 19:10', 'Sat 08:15', i >= 3 ? 'Sat 10:20' : undefined]} />
            <LoanStepper steps={['Requested', 'Approved', 'On loan', 'Returned', 'Closed']} index={2} tone="warning" />
            <div className="kit-row"><Button size="S" variant="secondary" onClick={() => setI((x) => Math.max(0, x - 1))}>Back</Button><Button size="S" variant="secondary" onClick={() => setI((x) => Math.min(desk.length - 1, x + 1))}>Next step</Button></div>
          </div>
        </Spec>
        <Spec name="LoanStepper · compact" note="list cards">
          <div className="kit-stack">
            <LoanStepper variant="compact" steps={desk} index={1} />
            <LoanStepper variant="compact" steps={desk} index={3} tone="warning" />
            <LoanStepper variant="compact" steps={desk} index={5} tone="success" />
          </div>
        </Spec>
        <Spec name="DueRing" note="on loan · due soon · overdue">
          <div className="kit-row kit-row--center kit-row--rings">
            <DueRing progress={0.35} value="2" unit="days left" caption="On loan" size={116} />
            <DueRing progress={0.9} value="6" unit="hours left" caption="Due soon" tone="due_soon" size={116} />
            <DueRing progress={1} value="1" unit="day late" caption="Overdue" tone="overdue" size={116} />
          </div>
        </Spec>
        <Spec name="StatusHero" note="approved · at desk">
          <div className="kit-stack">
            <StatusHero icon={CheckCircleIcon} tone="success" eyebrow="Approved" title="Srinivasan said yes" subtitle="He'll drop it at Tower B desk by Sat 9 am." time="Fri 19:10" />
            <StatusHero icon={PackageIcon} tone="share" eyebrow="At desk · shelf LIB-B3" title="Ready to collect" subtitle={copy.loan.approved('any time from Sat 7 am', 'Tower B desk')} action={<Button variant="share" icon={CameraIcon}>Start pickup check</Button>} />
          </div>
        </Spec>
        <Spec name="StatusHero" note="overdue (calm) · closed">
          <div className="kit-stack">
            <StatusHero icon={ClockIcon} tone="warning" eyebrow="Overdue · day 1" title="Due yesterday, 8 pm" subtitle={copy.nudges.overdue1('drill', 'Tower B desk')} action={<><Button variant="secondary" size="M" icon={CalendarPlusIcon}>Extend</Button><Button size="M" icon={ArrowUUpLeftIcon}>Return</Button></>} />
            <StatusHero icon={HeartIcon} tone="brand" eyebrow="Closed" title={copy.closed.hero} subtitle="Returned on time 4/4 · ₹800 released" />
          </div>
        </Spec>
        <Spec name="DepositCard" note="held · released · none">
          <div className="kit-stack">
            <DepositCard amount="₹800" status="held" onInfo={() => {}} ledger={[{ label: 'Blocked on HDFC Bank ••4821', amount: '₹800', at: 'Fri 18:52' }]} />
            <DepositCard amount="₹800" status="released" ledger={[{ label: 'Blocked', amount: '₹800', at: 'Fri 18:52' }, { label: 'Released by Srinivasan', amount: '₹800', at: 'Mon 21:05', tone: 'released' }]} />
            <DepositCard amount="₹0" status="none" />
          </div>
        </Spec>
        <Spec name="OtpBlock" note="single-use · shown, not copied">
          <OtpBlock code={codesFor('kit-demo').pickup} label="Pickup code" sub="Show this to Ramesh at Tower B desk" validity="Works once · until Sun 11 pm" />
        </Spec>
      </div>
    </Block>
  )
}

/* ---------------- Booking ---------------- */
function Booking() {
  const today = dayKey(CLOCK_START)
  const booked = new Set<DayKey>([addDays(today, 5), addDays(today, 6)])
  const unavailable = (k: DayKey) => (booked.has(k) ? 'Booked' : undefined)
  const [range, setRange] = useState<DayRange>({ from: addDays(today, 1), to: addDays(today, 3) })
  const [range2, setRange2] = useState<DayRange>({ from: addDays(today, 1) })
  const [mode, setMode] = useState<'desk' | 'doorstep'>('desk')
  const [slot, setSlot] = useState('10:00')
  return (
    <Block id="booking" title="Booking" intro="Dates are prefilled, the Security desk is preselected and the earliest slot is chosen, so a borrow takes ≤ 7 taps. Unbookable days and the max-days cap are visible before you tap.">
      <div className="kit-grid kit-grid--2">
        <Spec name="RangeCalendar · 14-day strip" note="3 days max · booked days hatched" phone>
          <RangeCalendar now={CLOCK_START} value={range} onChange={setRange} maxDays={3} unavailable={unavailable} />
        </Spec>
        <Spec name="RangeCalendar · month" phone>
          <RangeCalendar variant="month" now={CLOCK_START} value={range2} onChange={setRange2} maxDays={3} unavailable={unavailable} />
        </Spec>
        <Spec name="HandoverOption" note="radio cards · disabled with reason" phone wide>
          <div className="kit-stack" role="radiogroup">
            <HandoverOption mode="desk" title={copy.book.desk.title} badge={copy.book.desk.badge} body={copy.book.desk.body} selected={mode === 'desk'} onSelect={() => setMode('desk')} />
            <HandoverOption mode="doorstep" title={copy.book.doorstep.title} body={copy.book.doorstep.body} selected={mode === 'doorstep'} onSelect={() => setMode('doorstep')}>
              <div className="kit-wrap">{['10:00', '12:00', '16:00'].map((s) => <FilterChip key={s} label={`Sat ${s}`} selected={slot === s} onToggle={() => setSlot(s)} />)}</div>
            </HandoverOption>
            <HandoverOption mode="desk" title={copy.book.desk.title} body={copy.book.desk.body} disabled reason="Too big for the desk shelf · doorstep only" />
          </div>
        </Spec>
      </div>
    </Block>
  )
}

/* ---------------- Evidence ---------------- */
function Evidence() {
  const [shot, setShot] = useState<Capture | undefined>()
  const included = item('drill').included
  const [ticks, setTicks] = useState<Record<string, boolean>>({ Drill: true, '13 drill bits': true })
  return (
    <Block id="evidence" title="Condition evidence" intro="Evidence over accusation. The borrower matches each angle to the owner's photo through a 30% ghost overlay, then compares pickup and return with a slider. Pins mark known (blue) and new (amber) marks.">
      <div className="kit-grid kit-grid--3">
        <Spec name="PhotoCapture" note="ghost overlay · sample fallback">
          <PhotoCapture slotLabel="Front · 1 of 3" ghost={kitCaseGhost} sample={kitCaseBefore} value={shot} onCapture={setShot} />
        </Spec>
        <Spec name="BeforeAfterSlider" note="drag or ← →">
          <BeforeAfterSlider before={kitCaseBefore} after={kitCaseAfter} pins={[{ photo: 0, x: 0.3, y: 0.55, note: 'Known scuff', kind: 'known' }, { photo: 0, x: 0.56, y: 0.62, note: 'New scratch', kind: 'new' }]} />
        </Spec>
        <Spec name="ChecklistRow" note="What's included">
          <Button size="S" variant="share" icon={CheckCircleIcon} onClick={() => setTicks(Object.fromEntries(included.map((k) => [k, true])))}>{copy.pickup.allThere}</Button>
          <div style={{ marginTop: 8 }}>
            {included.map((k) => <ChecklistRow key={k} label={k} checked={!!ticks[k]} onToggle={() => setTicks((t) => ({ ...t, [k]: !t[k] }))} />)}
          </div>
        </Spec>
      </div>
    </Block>
  )
}

/* ---------------- Overlays ---------------- */
function Overlays() {
  return (
    <Block id="overlays" title="Sheets, dialogs, toasts & empty states" intro="Overlays render inside the phone, never over the page. Sheets have a grabber and two snap points (drag up to expand, down to close).">
      <div className="kit-grid kit-grid--2">
        <Spec name="Sheet · Dialog · Toast" note="interactive" phone>
          <div className="kit-mini"><Surface><OverlayDemo /></Surface></div>
        </Spec>
        <Spec name="EmptyState" phone>
          <EmptyState art="search" title={copy.empty.search('stud finder').title} body={copy.empty.search('stud finder').body} action={<Button size="M" icon={ChatTeardropTextIcon}>{copy.empty.search('').cta}</Button>} />
        </Spec>
        <Spec name="EmptyState · variants" wide>
          <div className="kit-grid kit-grid--3 kit-grid--flush">
            <EmptyState compact art="box" title={copy.empty.borrowing.title} body={copy.empty.borrowing.body} />
            <EmptyState compact art="shelf" title={copy.empty.lending.title} body={copy.empty.lending.body} />
            <EmptyState compact art="bell" title="You're all caught up" body="Reminders and replies land here." />
          </div>
        </Spec>
      </div>
    </Block>
  )
}
function OverlayDemo() {
  const toast = useToast()
  const [sheet, setSheet] = useState(false)
  const [dialog, setDialog] = useState(false)
  return (
    <div className="kit-mini__body">
      <span className="t-micro t-muted">Try them</span>
      <Button full variant="secondary" onClick={() => setSheet(true)}>Open sheet</Button>
      <Button full variant="secondary" onClick={() => setDialog(true)}>Open dialog</Button>
      <div className="kit-row">
        <Button size="S" variant="secondary" onClick={() => toast({ text: copy.extend.auto, tone: 'success' })}>Success toast</Button>
        <Button size="S" variant="secondary" onClick={() => toast({ text: 'Part of NoBrokerHood. Not in this prototype.' })}>Info toast</Button>
      </div>
      <Sheet open={sheet} onClose={() => setSheet(false)} title="How deposits work" footer={<Button onClick={() => setSheet(false)}>Got it</Button>}>
        <InfoRow icon={ShieldCheckIcon} tone="share">₹800 is <b>blocked</b> on your UPI account, not paid. Nothing leaves your bank.</InfoRow>
        <InfoRow icon={CameraIcon} tone="share">Photos at pickup and return are the record. Only new damage visible in both sets can be raised.</InfoRow>
        <InfoRow icon={ClockIcon} tone="share">Released when the owner taps “Looks good”, or automatically 24 h after return.</InfoRow>
        <p className="t-caption t-muted" style={{ marginTop: 8 }}>Drag the grabber up to expand this sheet.</p>
      </Sheet>
      <Dialog open={dialog} onClose={() => setDialog(false)} icon={<WarningIcon size={26} weight="fill" />} title="Cancel this request?" body="Srinivasan hasn't replied yet. Cancelling is free and he won't be notified."
        actions={<><Button variant="destructive" onClick={() => setDialog(false)}>Cancel request</Button><Button variant="tertiary" onClick={() => setDialog(false)}>Keep it</Button></>} />
    </div>
  )
}

/* ---------------- Ask & notifications ---------------- */
function AskNotifs() {
  const a = person('asha'), f = person('farhan')
  return (
    <Block id="ask" title="Ask & notifications" intro="Lending is reactive, so Asks are first-class. Pushes are rendered on a lock screen in the demo panel so reviewers see both phones react.">
      <div className="kit-grid kit-grid--3">
        <Spec name="AskCard" note="lender inbox · You have this">
          <AskCard who={f.firstName} avatar={f.avatar} tower={f.tower} text="Anyone have a stud finder? Mounting a TV on Sunday" when="Sun 6 Dec, 10 am–8 pm" sentTo={34} replies={1} hint="You have a Bosch drill listed. A stud finder? Add it in 60 s." primary="I have one" secondary="Not now" />
        </Spec>
        <Spec name="AskCard" note="my ask">
          <AskCard who={a.firstName} avatar={a.avatar} tower={a.tower} text="Need a 2-person tent for a Rajmachi trek this weekend" when="Sat 5 – Sun 6 Dec" sentTo={28} replies={2} primary="See replies" />
        </Spec>
        <Spec name="LockScreenPush" tone="soft">
          <div className="kit-lock">
            <span className="kit-lock__time tnum">18:40</span>
            <LockScreenPush title="Riya wants your drill" body="Sat 10:00 → Mon 20:00 · Returned on time 3/3 · Tap to approve" time="now" onClick={() => {}} />
            <LockScreenPush title="Ready at Tower B desk" body="Your drill is on shelf LIB-B3. Collect any time from 7 am." time="8:15" />
          </div>
        </Spec>
        <Spec name="NotificationRow" note="unread · read" wide>
          <NotificationRow icon={HandshakeIcon} tone="share" title="Srinivasan approved your request" body="Collect the drill at Tower B desk from Sat 7 am." time="19:10" unread />
          <NotificationRow icon={ClockIcon} tone="warning" title="Drill due tomorrow, 8 pm" body={copy.nudges.dueSoon('drill', 'tomorrow at 8 pm')} time="Sun" />
          <NotificationRow icon={ChatsCircleIcon} tone="info" title="2 neighbours replied to your Ask" body="A neighbour in Tower C and a neighbour in Tower E have a tent." time="Fri" />
        </Spec>
      </div>
    </Block>
  )
}

/* ---------------- Guard ---------------- */
function Guard() {
  const c = codesFor('kit-demo')
  return (
    <Block id="guard" title="Guard tablet" intro="The guard is a timestamp witness, not a judge of condition. Enter code → one photo → shelf, about 15 seconds. Library items sit under Parcels with a Library tag and a shelf slot.">
      <div className="kit-grid kit-grid--2">
        <Spec name="GuardTabletCard" note={`try pickup code ${c.pickup} · wrong code shakes`}>
          <GuardTabletCard
            tasks={[
              { id: 'p', kind: 'pickup', item: 'Bosch drill', person: 'Riya', flat: 'B-1104', shelf: 'LIB-B3' },
              { id: 'd', kind: 'drop', item: '6-step ladder', person: 'Srinivasan', flat: 'B-1204' },
            ]}
            onVerify={(id, code) => code === (id === 'p' ? c.pickup : c.drop)}
          />
        </Spec>
        <Spec name="Principles" note="why it's built this way">
          <div className="kit-stack">
            <Card tone="share"><InfoRow icon={StorefrontIcon} tone="share">Same OTP + 1 photo as parcels. No new habit for guards.</InfoRow></Card>
            <Card tone="info"><InfoRow icon={ShieldCheckIcon} tone="info">Bilingual labels: “Received · प्राप्त”, “Handed over · सौंप दिया”.</InfoRow></Card>
            <Card tone="soft"><InfoRow icon={ArrowRightIcon}>Codes are single-use and only shown in the window they work. No rotation timer: guards type once.</InfoRow></Card>
          </div>
        </Spec>
      </div>
    </Block>
  )
}
