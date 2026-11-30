import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { m as motion } from 'motion/react'
import { CheckCircleIcon, InfoIcon, PlusIcon, ProhibitIcon, XIcon } from '@phosphor-icons/react'
import clsx from 'clsx'
import { categories, LAZY_PHOTOS, starter30 } from '../../data/seed'
import { guessCategory } from '../../domain/discover'
import { canCharge, depositBounds, depositFor, MAX_ITEM_VALUE, prohibitedFor, suggestedPricePerDay } from '../../domain/rules'
import type { AvailabilityRule, CategoryId, Condition, Item, Size, WhoCanBorrow } from '../../domain/types'
import { copy } from '../../content/copy'
import { inr } from '../../lib/format'
import { asset } from '../../lib/asset'
import { useHood } from '../../store/useHood'
import { Button, Confetti, IconButton, ItemCard, PhotoCapture, Screen, Segmented, Sheet, StickyCTA, Switch, TopBar, type Capture } from '../../ui'
import { useBack } from '../shell/nav'
import { useMeHere } from '../shell/phoneRole'
import '../book/book.css'
import '../pickup/pickup.css'
import './lend.css'

type Step = 'photos' | 'details' | 'rules' | 'when' | 'preview' | 'done'
const STEPS: Step[] = ['photos', 'details', 'rules', 'when', 'preview']
const STEP_LABEL: Record<Step, string> = { photos: 'Photos', details: 'Details', rules: 'Rules', when: 'When', preview: 'Preview', done: '' }
const SLOTS = ['Front', 'Accessories laid out', 'Model label']
const CONDITIONS: [Condition, string][] = [['like_new', 'Like new'], ['good', 'Good'], ['well_used', 'Well used']]
const SIZES: [Size, string, string][] = [['S', 'S', 'Fits the desk shelf'], ['M', 'M', 'One person can carry'], ['L', 'L', 'Two people / furniture']]
const MAX_DAYS: Item['maxDays'][] = [1, 2, 3, 5, 7]

/**
 * Quick listing (L4–L8): answering an Ask or listing a ticked item in about a minute.
 * Everything is prefilled from the Ask / starter tick, so most steps are one "Next".
 */
export function ListingFlow() {
  const navigate = useNavigate()
  const back = useBack('/library/loans?tab=lending')
  const [params] = useSearchParams()
  const me = useMeHere()
  const items = useHood((s) => s.items)
  const asks = useHood((s) => s.asks)
  const residents = useHood((s) => s.residents)
  const society = useHood((s) => s.society)
  const ask = asks.find((a) => a.id === params.get('fromAsk'))
  const asker = residents.find((r) => r.id === ask?.byId)
  const base = useMemo(() => {
    const byId = items.find((i) => i.id === params.get('item') && i.ownerId === me.id)
    if (byId) return byId
    if (!ask) return undefined
    const cat = guessCategory(ask.text, items, starter30)
    return items.find((i) => i.ownerId === me.id && i.status === 'lazy' && i.category === cat && (i.tags ?? []).some((t) => ask.text.toLowerCase().includes(t)))
  }, [items, params, me.id, ask])

  const suggestions = useMemo(() => {
    const s = new Set<string>()
    if (base) s.add(base.title)
    if (ask) { const m = ask.text.match(/(?:need|want|anyone have)\s+(?:an?\s+)?(.+?)(?:\s+for|\s+to|\?|$)/i); if (m) s.add(m[1][0].toUpperCase() + m[1].slice(1)) }
    return [...s].slice(0, 3)
  }, [base, ask])

  const [step, setStep] = useState<Step>('photos')
  // null = retaken (don't fall back to the sample)
  const [shots, setShots] = useState<(Capture | null | undefined)[]>([])
  const [slot, setSlot] = useState(0)
  const [title, setTitle] = useState(base?.title ?? suggestions[0] ?? '')
  const [category, setCategory] = useState<CategoryId>(base?.category ?? (ask ? guessCategory(ask.text, items, starter30) : 'tools'))
  const [size, setSize] = useState<Size>(base?.size ?? 'S')
  const [condition, setCondition] = useState<Condition>(base?.condition ?? 'good')
  const [included, setIncluded] = useState<string[]>(base?.included ?? [])
  const [newPart, setNewPart] = useState('')
  const [note, setNote] = useState(base?.ownerNote ?? '')
  const [value, setValue] = useState(base?.estValue ?? 2000)
  const [who, setWho] = useState<WhoCanBorrow>(base?.who ?? 'society')
  const [instant, setInstant] = useState(base?.approval === 'instant_reliable')
  const [autoExtend, setAutoExtend] = useState(!!base?.autoExtend)
  const [maxDays, setMaxDays] = useState<Item['maxDays']>(base?.maxDays ?? 3)
  const [charge, setCharge] = useState(false)
  const [price, setPrice] = useState(() => suggestedPricePerDay(base?.estValue ?? 2000)[0])
  const [deposit, setDeposit] = useState(base?.deposit ?? depositFor(base?.estValue ?? 2000))
  const [availability, setAvailability] = useState<AvailabilityRule>(base?.availability ?? 'always')
  const [desk, setDesk] = useState(base ? base.handover.includes('desk') : true)
  const [door, setDoor] = useState(base ? base.handover.includes('doorstep') : true)
  const [dropOff, setDropOff] = useState(false)
  const [whyDeposit, setWhyDeposit] = useState(false)
  const [publishedId, setPublishedId] = useState<string>()

  const samples = (base && LAZY_PHOTOS[base.id]) ?? base?.photos ?? []
  const blocked = prohibitedFor(title)
  const tooValuable = value > MAX_ITEM_VALUE
  const bounds = depositBounds(value)
  const priceRange = suggestedPricePerDay(value)
  const idx = STEPS.indexOf(step)
  const photos = SLOTS.map((_, i) => (shots[i] === null ? undefined : shots[i]?.src ?? samples[i])).filter((x): x is string => !!x)

  const setVal = (v: number) => { setValue(v); setDeposit(depositFor(v)); setPrice(suggestedPricePerDay(v)[0]); if (!canCharge(v)) setCharge(false); if (v > 25000) setWho('good_history') }
  const next = () => setStep(STEPS[idx + 1])
  const deskOk = size !== 'L' && society.desk.sizes.includes(size)

  const publish = () => {
    const r = useHood.getState().publishItem({
      id: base?.id, ownerId: me.id, title, short: base?.short ?? title.toLowerCase(), category, estValue: value, photos: photos.length ? photos : samples,
      size, condition, included: included.length ? included : [title], ownerNote: note || undefined, deposit: value < 1500 ? 0 : deposit,
      pricePerDay: charge ? price : 0, maxDays, who, approval: instant ? 'instant_reliable' : 'manual', autoExtend,
      handover: [...(desk && deskOk ? ['desk' as const] : []), ...(door ? ['doorstep' as const] : [])], availability,
    }, ask?.id)
    if (r.ok) { setPublishedId(r.itemId); setStep('done') }
  }

  // ---------------------------------------------------------------- body per step
  let body
  let cta
  if (step === 'photos') {
    body = (
      <>
        <p className="t-subhead t-muted pk-lead">Three angles. They protect you at pickup and return.</p>
        <div className="pk-thumbs">
          {SLOTS.map((l, i) => (
            <button key={l} className={clsx('pk-thumb', i === slot && 'is-on', shots[i] !== null && (shots[i] || samples[i]) && 'is-done')} onClick={() => setSlot(i)}>
              {shots[i] !== null && (shots[i]?.src ?? samples[i]) ? <img src={asset(shots[i]?.src ?? samples[i])} alt="" /> : <span className="ls-empty" />}
              <span className="pk-thumb__label">{l}</span>
            </button>
          ))}
        </div>
        <PhotoCapture key={slot} slotLabel={`${SLOTS[slot]} · ${slot + 1} of 3`} sample={samples[slot] ?? samples[0]} value={shots[slot] === null ? undefined : shots[slot] ?? (samples[slot] ? { src: samples[slot], sample: true, matchedGhost: false } : undefined)} onCapture={(c) => { setShots((cur) => { const n = [...cur]; n[slot] = c ?? null; return n }); if (c && slot < 2) window.setTimeout(() => setSlot(slot + 1), 400) }} />
      </>
    )
    cta = <StickyCTA note={photos.length ? undefined : 'At least one photo'}><Button full disabled={!photos.length} onClick={next} data-demo="ls-next">Next: details</Button></StickyCTA>
  } else if (step === 'details') {
    body = (
      <>
        <label className="ask-field"><span className="t-micro t-muted">Title</span>
          <input className="ls-input" value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        {suggestions.length > 1 && <div className="reason-chips">{suggestions.map((s) => <button key={s} className={clsx('chip chip--filter', s === title && 'is-selected')} onClick={() => setTitle(s)}>{s}</button>)}</div>}
        {(blocked || tooValuable) && (
          <div className="ls-block"><ProhibitIcon size={20} /><span><b>{tooValuable ? 'Items worth over ₹50,000 can\'t be lent here yet' : `${blocked?.label} can't be lent here`}</b><br />{tooValuable ? 'A deposit can\'t cover them, and neighbours are least willing to lend these anyway.' : blocked?.why}</span></div>
        )}
        <div className="ls-field"><span className="t-micro t-muted">Category</span>
          <div className="reason-chips">{categories.map((c) => <button key={c.id} className={clsx('chip chip--filter', c.id === category && 'is-selected')} onClick={() => setCategory(c.id)}>{c.label}</button>)}</div>
        </div>
        <div className="ls-field"><span className="t-micro t-muted">Condition</span>
          <Segmented id="ls-cond" value={condition} onChange={setCondition} options={CONDITIONS.map(([k, l]) => ({ key: k, label: l }))} />
        </div>
        <div className="ls-field"><span className="t-micro t-muted">Size</span>
          <div className="ls-sizes">{SIZES.map(([k, l, d]) => <button key={k} className={clsx('ls-size', size === k && 'is-on')} onClick={() => setSize(k)}><b>{l}</b><span>{d}</span></button>)}</div>
        </div>
        <div className="ls-field"><span className="t-micro t-muted">What's included</span>
          <div className="reason-chips">
            {included.map((x) => <button key={x} className="chip chip--filter is-selected" onClick={() => setIncluded((c) => c.filter((y) => y !== x))}>{x} <XIcon size={12} /></button>)}
            <form className="ls-add" onSubmit={(e) => { e.preventDefault(); if (newPart.trim()) { setIncluded((c) => [...c, newPart.trim()]); setNewPart('') } }}>
              <input value={newPart} onChange={(e) => setNewPart(e.target.value)} placeholder="Add a part" /><button aria-label="Add"><PlusIcon size={14} /></button>
            </form>
          </div>
        </div>
        <label className="ask-field ls-field"><span className="t-micro t-muted">Rough value (what a new one costs)</span>
          <span className="ls-money">₹<input inputMode="numeric" value={value} onChange={(e) => setVal(Number(e.target.value.replace(/\D/g, '')) || 0)} /></span>
        </label>
        <label className="ask-field ls-field"><span className="t-micro t-muted">A tip for borrowers (optional)</span>
          <textarea className="book-note" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Lock the side braces before climbing." />
        </label>
      </>
    )
    cta = <StickyCTA><Button full disabled={!title.trim() || !!blocked || tooValuable || value <= 0} onClick={next} data-demo="ls-next">Next: rules</Button></StickyCTA>
  } else if (step === 'rules') {
    body = (
      <>
        <div className="ls-field"><span className="t-micro t-muted">Who can borrow</span>
          <Segmented id="ls-who" value={who} onChange={setWho} options={[{ key: 'society', label: 'Society' }, { key: 'tower', label: 'My tower' }, { key: 'good_history', label: 'Good history' }]} />
        </div>
        <div className="ls-field"><span className="t-micro t-muted">Lend for up to</span>
          <Segmented id="ls-days" value={String(maxDays)} onChange={(v) => setMaxDays(Number(v) as Item['maxDays'])} options={MAX_DAYS.map((d) => ({ key: String(d), label: d === 1 ? '1 day' : `${d} days` }))} />
        </div>
        <div className="ls-field"><span className="t-micro t-muted">Your presets</span>
          <div className="ls-group">
            <Switch checked={instant} onChange={setInstant} label="Instant book for reliable borrowers" sub="Always-on-time neighbours skip the wait" />
            <Switch checked={autoExtend} onChange={setAutoExtend} label="Auto-approve extensions" sub="Only when nobody has booked it next. Off: you decide." />
          </div>
        </div>
        <div className="ls-field ls-group ls-group--pad">
          <Switch checked={charge} onChange={(v) => canCharge(value) && setCharge(v)} label="Charge per day" sub={canCharge(value) ? `Suggested ${inr(priceRange[0])}–${inr(priceRange[1])}/day` : 'Free under ₹5,000. Small favours stay favours.'} />
          {charge && <input type="range" min={priceRange[0]} max={priceRange[1] * 2} step={10} value={price} onChange={(e) => setPrice(Number(e.target.value))} className="ls-range" aria-label="Price per day" />}
          {charge && <b className="tnum">{inr(price)}/day</b>}
        </div>
        <div className="ls-field">
          <span className="ls-row"><span className="t-micro t-muted">Deposit · held, never paid</span><button className="ls-why" onClick={() => setWhyDeposit(true)}><InfoIcon size={14} /> Why a deposit?</button></span>
          {value < 1500
            ? <p className="t-caption t-muted">No deposit for things worth under {inr(1500)}.</p>
            : <>
              <input type="range" min={bounds.min} max={bounds.max} step={100} value={deposit} onChange={(e) => setDeposit(Number(e.target.value))} className="ls-range" aria-label="Deposit" />
              <span className="ls-row"><b className="tnum">{inr(deposit)}</b><span className="t-caption t-muted">Suggested {inr(bounds.suggested)} (25 % of value)</span></span>
            </>}
        </div>
        <Sheet open={whyDeposit} onClose={() => setWhyDeposit(false)} title="Why a deposit?"><p className="t-body">{copy.lender.whyDeposit}</p></Sheet>
      </>
    )
    cta = <StickyCTA><Button full onClick={next} data-demo="ls-next">Next: when and where</Button></StickyCTA>
  } else if (step === 'when') {
    body = (
      <>
        <div className="ls-field"><span className="t-micro t-muted">Available</span>
          <Segmented id="ls-avail" value={availability} onChange={setAvailability} options={[{ key: 'always', label: 'Always' }, { key: 'weekends', label: 'Weekends' }, { key: 'custom', label: 'I\'ll set dates' }]} />
          <p className="t-caption t-muted">12 h kept free between loans. Away mode any time.</p>
        </div>
        <div className="ls-field"><span className="t-micro t-muted">Handover</span>
          <div className="ls-group">
            <Switch checked={desk && deskOk} onChange={(v) => deskOk && setDesk(v)} label={`Tower ${me.tower} desk`} sub={deskOk ? 'Drop it any time before pickup, like a parcel' : 'Too big for the desk shelf. Doorstep only.'} />
            <Switch checked={door} onChange={setDoor} label="Doorstep" sub="Weekdays 6–9 pm · weekends 9–12" />
            {door && <Switch checked={dropOff} onChange={setDropOff} label="I can drop it off" sub="To their flat, in your slot" />}
          </div>
        </div>
      </>
    )
    cta = <StickyCTA><Button full disabled={!(desk && deskOk) && !door} onClick={next} data-demo="ls-next">Preview</Button></StickyCTA>
  } else if (step === 'preview') {
    body = (
      <>
        <p className="t-subhead t-muted pk-lead">How neighbours see it. Your name and flat stay hidden until you say yes.</p>
        <ItemCard photo={photos[0] ?? samples[0]} title={title} brandModel={undefined} owner={{ name: `A neighbour in Tower ${me.tower}`, tower: me.tower, hidden: true }}
          availability={{ label: 'Available today', ready: true }} pricePerDay={charge ? price : 0} deposit={value < 1500 ? 0 : deposit} bulky={size === 'L'} atDesk={desk && deskOk} />
        <ul className="ls-summary">
          <li>{maxDays} {maxDays === 1 ? 'day' : 'days'} max · {who === 'society' ? 'anyone in Palm Grove' : who === 'tower' ? `Tower ${me.tower} only` : 'neighbours with a good record'}</li>
          <li>{instant ? 'Instant book for reliable borrowers' : 'You approve each request'}</li>
          <li>{autoExtend ? 'Extensions approved automatically when nobody has booked it' : 'You approve each extension'}</li>
          <li>{[desk && deskOk && 'Desk', door && 'Doorstep'].filter(Boolean).join(' or ')} · {availability === 'always' ? 'any day' : availability === 'weekends' ? 'Fri–Sun' : 'dates you set'}</li>
          {ask && asker && <li>Answers {asker.firstName}'s Ask: “{ask.text}”</li>}
        </ul>
      </>
    )
    cta = <StickyCTA><Button full onClick={publish} data-demo="ls-publish">Publish</Button></StickyCTA>
  } else {
    body = (
      <div className="pk-done">
        <Confetti />
        <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 18 }}><CheckCircleIcon size={72} weight="fill" className="pk-done__tick" /></motion.span>
        <h2 className="t-display">Live</h2>
        <p className="t-body t-muted">{copy.lender.published(society.name)}{asker ? ` ${asker.firstName} has been notified.` : ''}</p>
      </div>
    )
    cta = (
      <StickyCTA aside={<Button variant="secondary" size="L" onClick={() => navigate(`/library/item/${publishedId}`, { replace: true })}>View</Button>}>
        <Button full onClick={() => navigate('/library/loans?tab=lending', { replace: true, state: { dir: 'back' } })}>Done</Button>
      </StickyCTA>
    )
  }

  return (
    <Screen top={<TopBar title={ask ? `For ${asker?.firstName ?? 'a neighbour'}` : base ? 'List it' : 'Lend something'} subtitle={step === 'done' ? undefined : title || undefined} right={<IconButton icon={XIcon} label="Close" onClick={back} />} />} bottom={cta}>
      {step !== 'done' && (
        <div className="pk-progress ls-progress">
          {STEPS.map((s, i) => <button key={s} disabled={i >= idx} onClick={() => setStep(s)} className={clsx('pk-progress__seg', i < idx && 'is-done', i === idx && 'is-current')} aria-label={STEP_LABEL[s]}><i /><b>{STEP_LABEL[s]}</b></button>)}
        </div>
      )}
      {step !== 'done' && <p className="t-caption t-muted ls-stepname">Step {idx + 1} of {STEPS.length} · {STEP_LABEL[step]}</p>}
      {body}
    </Screen>
  )
}
