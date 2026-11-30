import { useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { LightningIcon, XIcon } from '@phosphor-icons/react'
import clsx from 'clsx'
import { checkPlan, defaultPlan, planDays, planFromParams, planQuery, planTimes, slotsFor, type Plan } from '../../domain/booking'
import { handoverAllowed, isRangeFree, ownerDisplay } from '../../domain/rules'
import type { Handover, Item } from '../../domain/types'
import { copy } from '../../content/copy'
import { dayKey, keyLabel, type DayKey } from '../../lib/dateKeys'
import { dayTime, inr, plural } from '../../lib/format'
import { Button, EmptyState, HandoverOption, IconButton, Img, RangeCalendar, Screen, StickyCTA, TopBar } from '../../ui'
import { useBack } from '../shell/nav'
import { useDiscoverCtx } from '../explore/discoverKit'
import './book.css'

/**
 * Book sheet (spec 6), presented as a slide-up screen. R3: dates prefilled (search filter or
 * next weekend), desk + earliest slot preselected, so "Review" is usually the only tap here.
 */
export function BookScreen() {
  const { id } = useParams()
  const navigate = useNavigate()
  const back = useBack(`/library/item/${id}`)
  const [params] = useSearchParams()
  const { items, loans, residents, society, now } = useDiscoverCtx()
  const item = items.find((i) => i.id === id)
  const bundleIds = (params.get('items') ?? '').split(',').filter(Boolean)
  const bundle = bundleIds.map((x) => items.find((i) => i.id === x)).filter((i): i is Item => !!i)
  const all = bundle.length > 1 ? bundle : item ? [item] : []
  const maxDays = Math.min(...all.map((i) => i.maxDays))

  const [plan, setPlan] = useState<Plan | null>(() => {
    if (!item) return null
    const p = planFromParams(params)
    const base = defaultPlan({ ...item, maxDays: maxDays as Item['maxDays'] }, loans, society, now, p.from ? { from: p.from, to: p.to } : undefined)
    return { ...base, ...(p.mode ? { mode: p.mode } : {}), ...(p.slot ? { slot: p.slot } : {}), urgent: p.urgent }
  })
  const [note, setNote] = useState(params.get('note') ?? '')

  const unavailable = useMemo(() => (k: DayKey) => {
    for (const i of all) {
      const r = isRangeFree({ ...i, maxDays: 7 }, loans, `${k}T08:00:00+05:30`, `${k}T21:00:00+05:30`)
      if (!r.ok) return r.reason === 'Owner is away' ? 'Away' : 'Booked'
    }
    return undefined
  }, [all, loans])

  if (!item || !plan) {
    return <Screen top={<TopBar title="Choose dates" onBack={back} />}><EmptyState art="search" title="This isn't on the shelf any more" /></Screen>
  }
  const owner = residents.find((r) => r.id === item.ownerId)
  const deskAllowed = all.every((i) => handoverAllowed(i, 'desk', society).ok)
  const deskReason = all.map((i) => handoverAllowed(i, 'desk', society)).find((r) => !r.ok)?.reason
  const doorAllowed = all.every((i) => i.handover.includes('doorstep'))
  const slots = plan.urgent ? [] : slotsFor(plan.mode, plan.from, now)
  const problems = all.map((i) => ({ i, r: checkPlan(i, loans, society, plan, now) })).filter((x) => !x.r.ok)
  const ok = problems.length === 0 && (plan.urgent || slots.includes(plan.slot))
  const days = planDays(plan)
  const price = all.reduce((n, i) => n + i.pricePerDay * days, 0)
  const deposit = all.reduce((n, i) => n + i.deposit, 0)
  const times = planTimes(plan, now)

  const set = (p: Partial<Plan>) => setPlan((cur) => {
    if (!cur) return cur
    const next = { ...cur, ...p }
    // keep a valid slot selected after date / mode changes
    if (!next.urgent && !slotsFor(next.mode, next.from, now).includes(next.slot)) next.slot = slotsFor(next.mode, next.from, now)[0] ?? next.slot
    return next
  })
  const pickDates = (r: { from?: DayKey; to?: DayKey }) => { if (r.from) set({ from: r.from, to: r.to ?? r.from, urgent: false }) }
  const setMode = (m: Handover) => set({ mode: m, urgent: m === 'desk' ? false : plan.urgent })
  const today = dayKey(now)
  const urgentToggle = () => (plan.urgent
    ? set({ urgent: false, mode: deskAllowed ? 'desk' : 'doorstep' })
    : set({ urgent: true, mode: 'doorstep', from: today, to: today < plan.to ? plan.to : today }))

  const review = () => navigate(`/library/item/${item.id}/review?${planQuery(plan, { note: note.trim() || undefined, items: bundle.length > 1 ? bundleIds.join(',') : undefined })}`)

  return (
    <Screen
      top={<TopBar title={bundle.length > 1 ? `Borrow ${bundle.length} things` : 'When and where'} right={<IconButton icon={XIcon} label="Close" onClick={back} />} />}
      bottom={
        <StickyCTA
          note={ok ? `${dayTime(times.from)} → ${dayTime(times.to)}` : problems[0]?.r.reason ?? 'Pick a pickup time'}
          aside={<span className="cta-aside"><b>{price ? inr(price) : 'Free'}</b><span className="t-caption t-muted">{deposit ? `${inr(deposit)} held` : 'No deposit'}</span></span>}
        >
          <Button full disabled={!ok} onClick={review} data-demo="book-review">Review</Button>
        </StickyCTA>
      }
    >
      <div className="book-item">
        {all.slice(0, 3).map((i) => <Img key={i.id} src={i.photos[0]} alt={i.title} ratio="1 / 1" className="book-item__img" />)}
        <span className="book-item__text">
          <span className="t-body-strong">{bundle.length > 1 ? all.map((i) => i.short ?? i.title).join(', ') : item.title}</span>
          <span className="t-caption t-muted">{bundle.length > 1 ? 'Same dates for all · each owner approves their own' : owner ? ownerDisplay(owner, false).name : ''}</span>
        </span>
      </div>

      <section className="book-sec">
        <div className="book-sec__head">
          <h2 className="t-h2">Dates</h2>
          <span className="t-caption t-muted">{plural(maxDays, 'day')} max</span>
        </div>
        <RangeCalendar now={now} value={{ from: plan.from, to: plan.to }} onChange={pickDates} unavailable={unavailable} maxDays={maxDays} variant="month" />
      </section>

      <section className="book-sec">
        <h2 className="t-h2">Handover</h2>
        <div className="book-modes" role="radiogroup" aria-label="Handover">
          <HandoverOption
            mode="desk" title={copy.book.desk.title} badge={copy.book.desk.badge}
            body={`Tower ${owner?.tower ?? 'B'} desk. ${copy.book.desk.body}`}
            selected={plan.mode === 'desk'} disabled={!deskAllowed || plan.urgent} reason={plan.urgent ? 'Desk handover needs a day’s notice' : deskReason}
            onSelect={() => setMode('desk')}
          />
          <HandoverOption
            mode="doorstep" title={copy.book.doorstep.title} body={copy.book.doorstep.body}
            selected={plan.mode === 'doorstep'} disabled={!doorAllowed} reason="The owner only hands over at the desk"
            onSelect={() => setMode('doorstep')}
          />
        </div>
        {doorAllowed && (
          <button className={clsx('book-urgent', plan.urgent && 'is-on')} onClick={urgentToggle} aria-pressed={!!plan.urgent}>
            <LightningIcon size={18} weight={plan.urgent ? 'fill' : 'regular'} />
            <span><b>Need it now?</b> {plan.urgent ? 'Doorstep in about an hour. The owner confirms the exact time.' : copy.book.urgent}</span>
          </button>
        )}
      </section>

      {!plan.urgent && (
        <section className="book-sec">
          <h2 className="t-h2">{plan.mode === 'desk' ? `Collect from ${keyLabel(plan.from)}` : `Meet at their door, ${keyLabel(plan.from)}`}</h2>
          <p className="t-caption t-muted book-sub">{plan.mode === 'desk' ? 'Any time after this. The owner drops it off before, so you never need to meet.' : 'A 30-minute window the owner offers.'}</p>
          {slots.length ? (
            <div className="book-slots" role="radiogroup" aria-label="Pickup time">
              {slots.map((s) => (
                <button key={s} role="radio" aria-checked={plan.slot === s} className={clsx('chip chip--filter', plan.slot === s && 'is-selected')} onClick={() => set({ slot: s })}>
                  {plan.mode === 'desk' ? `From ${s}` : s}
                </button>
              ))}
            </div>
          ) : <p className="t-caption book-none">No times left that day. Pick a later day.</p>}
          <p className="t-caption t-muted book-sub">Return by {RETURN_LABEL} on {keyLabel(plan.to)}.</p>
        </section>
      )}

      <section className="book-sec">
        <h2 className="t-h2">Note to the owner <span className="t-caption t-muted">optional</span></h2>
        <textarea className="book-note" rows={2} maxLength={160} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Mounting 2 shelves, I've used drills before" />
      </section>
    </Screen>
  )
}

const RETURN_LABEL = '8 pm'
