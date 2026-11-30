import {
  CheckIcon, CheckCircleIcon, LockSimpleIcon, ShieldCheckIcon, InfoIcon, ProhibitIcon, MapPinIcon,
  CalendarBlankIcon, ClockIcon, BellRingingIcon, PlusIcon, SparkleIcon, MinusIcon, AirplaneTiltIcon, StorefrontIcon, ArrowRightIcon,
} from '@phosphor-icons/react'
import {
  AskCard, Button, Card, HandoverOption, InfoRow, ItemCard, ListRow, PersonRow, Screen, Section, Segmented,
  StatusHero, StickyCTA, Switch, Tag, TopBar, iconByName,
} from '../../ui'
import { society, starter30 } from '../../data/seed'
import { BUFFER_HOURS, PRICING_MIN_VALUE, PROHIBITED } from '../../domain/rules'
import { Choice, Field, Hatch, Label, Pin } from './parts'
import { TICKED, asha, askStud, askTent, dep, deskHours, farhan, inr, owner, poles, tent } from './story'

const noop = (): void => {}

const back = <TopBar onBack={noop} />
function Bar({ title, step }: { title: string; step?: string }) {
  return <TopBar title={title} subtitle={step} onBack={noop} />
}

/* L2 · Starter-30 -------------------------------------------------------- */
export function StarterFrame() {
  const shown = starter30.slice(0, 18)
  return (
    <Screen
      top={<Bar title="What could you lend?" step="Takes about 10 seconds" />}
      bottom={<StickyCTA note="No photos now. You add them only when someone asks.">
        <Button full>Save {TICKED.size} items</Button>
      </StickyCTA>}
    >
      <Pin n={2}>
        <Card tone="soft">
          <p className="t-h2">You could help 120 neighbours</p>
          <p className="t-caption t-muted">Based on what people in {society.name} asked for in the last 3 months.</p>
        </Card>
      </Pin>
      <div style={{ height: 16 }} />
      <Pin n={1}>
        <div className="wf-grid">
          {shown.map((s) => {
            const I = iconByName(s.icon)
            const on = TICKED.has(s.key)
            return (
              <div key={s.key} className={`wf-tile${on ? ' is-on' : ''}`}>
                {on && <span className="wf-tile__tick"><CheckIcon size={12} weight="bold" /></span>}
                <I size={24} />
                <span className="t-caption">{s.label}</span>
              </div>
            )
          })}
        </div>
      </Pin>
      <p className="t-caption t-muted wf-center">+{starter30.length - shown.length} more · Kids, games, fitness</p>
      <Pin n={3}>
        <InfoRow icon={SparkleIcon}>Ticked items stay private. We only match them to Asks.</InfoRow>
      </Pin>
    </Screen>
  )
}

/* L3 · Ask inbox --------------------------------------------------------- */
export function AskInboxFrame() {
  return (
    <Screen tone="soft" top={<TopBar title="Asks" subtitle="2 neighbours need something" onBack={noop} />}>
      <Pin n={1}>
        <Section title="You have this">
          <Card><p className="t-caption t-muted">Nothing right now. Your drill and ladder are on the shelf.</p></Card>
        </Section>
      </Pin>
      <Section title="You might have this">
        <Pin n={2}>
          <AskCard
            who={asha.firstName} avatar={asha.avatar} tower={asha.tower} text={askTent.text}
            when="Sat 5 – Sun 6 Dec · 45 min ago" sentTo={askTent.sentTo}
            hint={`You ticked: ${tent.title}`} primary="Add photos & lend" secondary="Not now"
          />
        </Pin>
        <div className="wf-caption-row">
          <Pin n={3} inset><span className="t-caption t-muted">You see Asha's first name and tower. She sees you only after you lend.</span></Pin>
        </div>
      </Section>
      <Section title="Other asks">
        <AskCard
          who={farhan.firstName} avatar={farhan.avatar} tower={farhan.tower} text={askStud.text}
          when="Sun 6 Dec · 2 h ago" sentTo={askStud.sentTo} primary="I have one" secondary="Not now"
        />
        <Pin n={4} inset><p className="t-caption t-muted wf-pad-top">“Not now” is silent. Nobody is told you said no.</p></Pin>
      </Section>
    </Screen>
  )
}

/* L4 · Photos ------------------------------------------------------------ */
export function PhotosFrame() {
  return (
    <Screen
      top={<Bar title="Add photos" step={`${tent.title} · 1 of 5`} />}
      bottom={<StickyCTA><Button full iconRight={ArrowRightIcon}>Next: details</Button></StickyCTA>}
    >
      <p className="t-body wf-lead">3 photos protect you both. The borrower matches the same angles at pickup and return.</p>
      <Pin n={1}>
        <Hatch label="1 · Whole item, packed" />
      </Pin>
      <Pin n={2}>
        <div className="wf-two">
          <Hatch label="2 · What's included" small />
          <Hatch label="3 · Label or marks" small empty />
        </div>
      </Pin>
      <Pin n={3}>
        <ListRow icon={PlusIcon} title="Add a known mark" sub="Pin scratches that are already there, so nobody is blamed later" onClick={noop} />
      </Pin>
      <InfoRow icon={InfoIcon}>Books and games need 1 photo. Tools, electronics and outdoor gear need 3.</InfoRow>
    </Screen>
  )
}

/* L5 · Details ----------------------------------------------------------- */
export function DetailsFrame() {
  return (
    <Screen
      top={<Bar title="Details" step="2 of 5" />}
      bottom={<StickyCTA><Button full iconRight={ArrowRightIcon}>Next: rules</Button></StickyCTA>}
    >
      <Pin n={1}>
        <Field label="Title" value={tent.title} suffix={<Tag kind="neutral" icon={SparkleIcon}>Suggested</Tag>} hint="Category: Travel & Outdoors (from your tick)" />
      </Pin>
      <Pin n={2}>
        <Label>Size</Label>
        <div className="wf-choices">
          <Choice sub="Desk shelf">S</Choice>
          <Choice on sub="One person">M</Choice>
          <Choice sub="Doorstep only">L</Choice>
        </div>
      </Pin>
      <Label>Condition</Label>
      <div className="wf-choices">
        <Choice>Like new</Choice><Choice on>Good</Choice><Choice>Well used</Choice>
      </div>
      <Pin n={3}>
        <Label>What's included</Label>
        <div className="wf-chips">
          {tent.included.map((x) => <span key={x} className="chip chip--filter is-selected"><CheckIcon size={14} weight="bold" />{x}</span>)}
          <span className="chip chip--filter"><PlusIcon size={14} />Add</span>
        </div>
      </Pin>
      <Field label="Note for the borrower (optional)" value="Rain fly is in the side pocket. Please dry it before packing." />
      <Pin n={4}>
        <Card tone="soft">
          <InfoRow icon={ProhibitIcon}>Some things can't be lent: {PROHIBITED.slice(0, 3).map((p) => p.label.toLowerCase().split(' and ')[0]).join(', ')} and items over ₹50,000. <u>See why</u></InfoRow>
        </Card>
      </Pin>
    </Screen>
  )
}

/* L6 · Rules ------------------------------------------------------------- */
export function RulesFrame() {
  const pct = (dep.suggested / dep.max) * 100
  return (
    <Screen
      top={<Bar title="Your rules" step="3 of 5 · presets, change any time" />}
      bottom={<StickyCTA><Button full iconRight={ArrowRightIcon}>Next: when & where</Button></StickyCTA>}
    >
      <Pin n={1}>
        <Label>Who can borrow</Label>
        <div className="wf-choices">
          <Choice on>Anyone in Palm Grove</Choice>
          <Choice>Good history only</Choice>
        </div>
        <Label>Approval</Label>
        <Segmented id="wf-approval" value="ask" onChange={noop} options={[{ key: 'ask', label: 'Ask me first' }, { key: 'instant', label: 'Instant for reliable' }]} />
        <div className="wf-stepper">
          <span className="t-body-strong">Max days</span>
          <span className="wf-stepper__ctl"><MinusIcon size={16} /><b className="tnum">{tent.maxDays} days</b><PlusIcon size={16} /></span>
        </div>
      </Pin>
      <Pin n={2}>
        <ListRow icon={LockSimpleIcon} title="Free to borrow" sub={`Charging opens for items worth ${inr(PRICING_MIN_VALUE)} or more`} />
      </Pin>
      <Pin n={3}>
        <Label>Deposit</Label>
        <div className="wf-slider">
          <div className="wf-slider__track"><span style={{ width: `${pct}%` }} /></div>
          <span className="wf-slider__thumb" style={{ left: `${pct}%` }} />
          <div className="wf-slider__ends t-caption t-muted"><span>₹0</span><span>{inr(dep.max)}</span></div>
        </div>
        <p className="t-body-strong">{inr(dep.suggested)} held <span className="t-caption t-muted">· suggested, 25% of the {inr(tent.estValue)} value</span></p>
      </Pin>
      <Pin n={4}>
        <InfoRow icon={ShieldCheckIcon}>Why a deposit? It's a UPI block, not a payment. It's released when you tap Looks good, or 24 h after return.</InfoRow>
      </Pin>
    </Screen>
  )
}

/* L7 · Availability & handover ------------------------------------------ */
const WEEK = [
  ['F', '4'], ['S', '5'], ['S', '6'], ['M', '7'], ['T', '8'], ['W', '9'], ['T', '10'],
] as const
export function AvailabilityFrame() {
  return (
    <Screen
      top={<Bar title="When & where" step="4 of 5" />}
      bottom={<StickyCTA><Button full iconRight={ArrowRightIcon}>Preview</Button></StickyCTA>}
    >
      <Pin n={1}>
        <Segmented id="wf-avail" value="always" onChange={noop} options={[{ key: 'always', label: 'Always' }, { key: 'weekends', label: 'Weekends' }, { key: 'custom', label: 'Custom' }]} />
        <div className="wf-week">
          {WEEK.map(([d, n], i) => (
            <span key={n} className={`wf-day${i === 0 ? ' is-past' : ''}${i === 1 || i === 2 ? ' is-ask' : ''}`}>
              <span className="t-micro">{d}</span><b className="tnum">{n}</b>
            </span>
          ))}
        </div>
        <p className="t-caption t-muted"><CalendarBlankIcon size={14} /> Asha's dates (5–6 Dec) are free. {BUFFER_HOURS} h gap kept between loans.</p>
      </Pin>
      <Switch checked={false} onChange={noop} label="Away mode" sub="Pause lending while you travel" />
      <Label>Handover</Label>
      <Pin n={2}>
        <HandoverOption mode="desk" selected title={`Security desk · Tower ${owner.tower}`} badge="Default"
          body={`Drop any time before pickup. Desk open ${deskHours}.`}>
          <p className="t-caption t-muted"><StorefrontIcon size={14} /> Sizes S and M accepted at this desk.</p>
        </HandoverOption>
      </Pin>
      <Pin n={3}>
        <HandoverOption mode="doorstep" selected title="Doorstep too" body={`Hand it over at ${owner.flat}. Used for “need it now” and when the desk is closed.`} />
      </Pin>
    </Screen>
  )
}

/* L8 · Preview ----------------------------------------------------------- */
export function PreviewFrame() {
  return (
    <Screen
      tone="soft"
      top={<Bar title="Preview" step="5 of 5 · exactly what neighbours see" />}
      bottom={<StickyCTA note={`Asha gets a ready request for Sat 5 – Sun 6 Dec. She confirms with one tap.`}>
        <Button full>Publish & offer to {asha.firstName}</Button>
      </StickyCTA>}
    >
      <Pin n={1}>
        <div className="wf-preview">
          <Hatch label="Photo 1 of 3" />
          <ItemCard variant="compact" title={tent.title} owner={{ name: owner.name, hidden: true, tower: owner.tower }}
            availability={{ label: 'Free this weekend', ready: true }} pricePerDay={0} deposit={dep.suggested} atDesk />
        </div>
      </Pin>
      <Card>
        <InfoRow icon={MapPinIcon}>Collect any time {deskHours} on day 1, Tower {owner.tower} desk</InfoRow>
        <InfoRow icon={ClockIcon}>Up to {tent.maxDays} days</InfoRow>
        <InfoRow icon={ShieldCheckIcon}>{inr(dep.suggested)} held on UPI, released after return</InfoRow>
      </Card>
      <Pin n={2}>
        <Card tone="share">
          <PersonRow person={asha} revealed={false} sub={`Asked for: ${askTent.text.toLowerCase().replace(/^need /, '')}`} size={36} />
        </Card>
      </Pin>
    </Screen>
  )
}

/* Published -------------------------------------------------------------- */
export function PublishedFrame() {
  return (
    <Screen top={back}>
      <Pin n={1}>
        <StatusHero icon={CheckCircleIcon} tone="share" eyebrow="Listed" title="Your tent is on the shelf"
          subtitle={<>{asha.firstName} has your offer for Sat 5 – Sun 6 Dec. We'll tell you when she confirms.</>} />
      </Pin>
      <Section title="What happens next">
        <Pin n={2}>
          <Card>
            <Next icon={BellRingingIcon} title="Asha confirms" sub="You'll get a push. No need to approve again." />
            <Next icon={StorefrontIcon} title={`Drop at Tower ${owner.tower} desk`} sub="Any time before Sat 6:00 am. We remind you Friday evening." />
            <Next icon={AirplaneTiltIcon} title="Back by Sun 8:00 pm" sub="Collect it at your convenience." last />
          </Card>
        </Pin>
      </Section>
      <Pin n={3}>
        <Card tone="soft">
          <p className="t-body-strong">Trekking trip? Add your {poles.title.toLowerCase().replace(' (pair)', '')} too</p>
          <p className="t-caption t-muted">You ticked them. 1 photo, 20 seconds.</p>
          <div className="wf-pad-top"><Button variant="secondary" size="S" icon={PlusIcon}>Add photos</Button></div>
        </Card>
      </Pin>
    </Screen>
  )
}

function Next({ icon: I, title, sub, last }: { icon: typeof CheckIcon; title: string; sub: string; last?: boolean }) {
  return (
    <div className={`wf-next${last ? ' is-last' : ''}`}>
      <span className="wf-next__icon"><I size={18} /></span>
      <span><span className="t-body-strong">{title}</span><br /><span className="t-caption t-muted">{sub}</span></span>
    </div>
  )
}

