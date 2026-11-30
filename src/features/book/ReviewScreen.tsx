import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { CalendarBlankIcon, ChatCircleDotsIcon, CheckIcon, DoorOpenIcon, InfoIcon, LightningIcon, MapPinIcon, ShieldCheckIcon } from '@phosphor-icons/react'
import { planDays, planFromParams, planTimes, type Plan } from '../../domain/booking'
import { canBorrow, ownerDisplay } from '../../domain/rules'
import type { Item } from '../../domain/types'
import { copy } from '../../content/copy'
import { dayTime, inr, plural } from '../../lib/format'
import { useHood } from '../../store/useHood'
import { Button, Card, DepositCard, EmptyState, Img, InfoRow, Screen, Section, Sheet, StickyCTA, TopBar, useToast } from '../../ui'
import { useBack } from '../shell/nav'
import { useDiscoverCtx } from '../explore/discoverKit'
import { UpiSheet, type DepositMode } from './UpiSheet'
import './book.css'


/** Review & request (spec 7): summary, deposit held not paid, how you're protected, one consent line (R3), UPI. */
export function ReviewScreen() {
  const { id } = useParams()
  const navigate = useNavigate()
  const back = useBack(`/library/item/${id}/book`)
  const toast = useToast()
  const [params] = useSearchParams()
  const { items, residents, me, now } = useDiscoverCtx()
  const [upi, setUpi] = useState(false)
  const [busy, setBusy] = useState(false)
  const [depInfo, setDepInfo] = useState(false)
  const item = items.find((i) => i.id === id)
  const ids = (params.get('items') ?? '').split(',').filter(Boolean)
  const all = (ids.length > 1 ? ids.map((x) => items.find((i) => i.id === x)) : [item]).filter((i): i is Item => !!i)
  const p = planFromParams(params)
  const note = params.get('note') ?? undefined

  if (!item || !p.from || !p.to || !p.mode || !all.length) {
    return <Screen top={<TopBar title="Review" onBack={back} />}><EmptyState art="search" title="Let's pick the dates again" action={<Button size="M" onClick={() => navigate(`/library/item/${id}/book`, { replace: true })}>Choose dates</Button>} /></Screen>
  }
  const plan: Plan = { from: p.from, to: p.to, slot: p.slot ?? '10:00', mode: p.mode, urgent: p.urgent }
  const t = planTimes(plan, now)
  const days = planDays(plan)
  const lines = all.map((i) => {
    const owner = residents.find((r) => r.id === i.ownerId)
    // bundle: an L item can't use the desk, so it goes to the doorstep (R1/R5)
    const mode = plan.mode === 'desk' && i.size === 'L' ? 'doorstep' : plan.mode
    return { i, owner, mode, can: owner ? canBorrow(me, i, owner) : { ok: false, instant: false } }
  })
  const deposit = all.reduce((n, i) => n + i.deposit, 0)
  const rent = all.reduce((n, i) => n + i.pricePerDay * days, 0)
  const instant = lines.every((l) => l.can.instant)
  const desk = `Tower ${lines[0].owner?.tower ?? 'B'} desk`

  const submit = (mode: DepositMode) => {
    setUpi(false)
    setBusy(true)
    const st = useHood.getState()
    const ok: string[] = []
    const failed: string[] = []
    for (const l of lines) {
      const r = st.requestLoan({ itemId: l.i.id, borrowerId: me.id, from: t.from, to: t.to, handover: l.mode, note, depositMode: mode })
      if (r.ok) ok.push(r.loanId); else failed.push(`${l.i.short ?? l.i.title}: ${r.message}`)
    }
    setBusy(false)
    if (failed.length) toast({ text: failed[0], tone: 'warning' })
    if (ok.length === 1) navigate(`/library/loan/${ok[0]}`, { replace: true, state: { fromBooking: true } })
    else if (ok.length > 1) navigate('/library/loans', { replace: true, state: { dir: 'back' } })
  }
  const go = () => (deposit > 0 || rent > 0 ? setUpi(true) : submit('reserve_pay'))

  return (
    <Screen
      tone="soft"
      top={<TopBar title="Review" onBack={back} />}
      bottom={
        <StickyCTA note={copy.book.consent}>
          <Button full loading={busy} icon={instant ? LightningIcon : undefined} onClick={go} data-demo="book-request">
            {instant ? copy.book.ctaInstant : all.length > 1 ? `Request ${all.length} things` : copy.book.cta}
          </Button>
        </StickyCTA>
      }
    >
      {instant && (
        <p className="review-instant"><LightningIcon size={16} weight="fill" /> {copy.book.instantBadge(me.stats.onTimeReturns, me.stats.totalReturns)}</p>
      )}

      <Card tone="white" className="review-card">
        {lines.map((l) => (
          <div key={l.i.id} className="review-item">
            <Img src={l.i.photos[0]} alt={l.i.title} ratio="1 / 1" className="review-item__img" />
            <span className="review-item__text">
              <span className="t-body-strong">{l.i.title}</span>
              <span className="t-caption t-muted">{l.owner ? ownerDisplay(l.owner, false).name : ''}{l.mode !== plan.mode ? ' · doorstep (too big for the desk)' : ''}</span>
              <span className="t-caption review-item__terms">{l.i.pricePerDay ? `${inr(l.i.pricePerDay)}/day` : 'Free'} · {l.can.instant ? 'Instant book' : 'Owner approves'}</span>
            </span>
          </div>
        ))}
        <div className="review-rows">
          <InfoRow icon={CalendarBlankIcon}><b>{dayTime(t.from)}</b> → <b>{dayTime(t.to)}</b> · {plural(days, 'day')}</InfoRow>
          {plan.mode === 'desk'
            ? <InfoRow icon={MapPinIcon}>{desk} · from {plan.urgent ? 'now' : plan.slot}, any time to 11 pm</InfoRow>
            : <InfoRow icon={DoorOpenIcon}>{plan.urgent ? 'Doorstep in about an hour' : `Doorstep, ${plan.slot}–${addHalf(plan.slot)}`} · flat shown once they say yes</InfoRow>}
          {note && <InfoRow icon={ChatCircleDotsIcon}>“{note}”</InfoRow>}
        </div>
      </Card>

      {rent > 0 && (
        <Card tone="white" className="review-money">
          <div className="upi__line"><span>Rent · {all.filter((i) => i.pricePerDay).map((i) => `${inr(i.pricePerDay)} × ${plural(days, 'day')}`).join(' + ')}</span><b className="tnum">{inr(rent)}</b></div>
          <p className="t-caption t-muted">Paid to the owner only if they say yes. Neighbours set prices only for things worth ₹5,000 or more.</p>
        </Card>
      )}

      {/* one deposit line; the ledger moves into the ⓘ sheet (class "deposit" kept: guided-demo target) */}
      <div className={`deposit review-deposit${deposit ? '' : ' deposit--none'}`}>
        <ShieldCheckIcon size={20} weight="fill" className="review-deposit__icon" />
        <span className="review-deposit__text">
          {deposit ? <><b className="tnum">{inr(deposit)} held</b> via UPI Reserve Pay · not paid</> : <><b>No deposit</b> · worth under ₹1,500</>}
        </span>
        {deposit > 0 && <button className="review-deposit__info" onClick={() => setDepInfo(true)} aria-label="How the deposit works"><InfoIcon size={18} /></button>}
      </div>

      <Section title="How you're protected" className="item-sec">
        <ul className="review-protect">
          {copy.protection.map((row) => <li key={row.text}><CheckIcon size={16} weight="bold" /> {row.text}</li>)}
        </ul>
      </Section>

      <Sheet open={depInfo} onClose={() => setDepInfo(false)} title="How the deposit works">
        <DepositCard
          amount={inr(deposit)}
          status="held"
          ledger={[{ label: 'Blocked when the owner says yes', amount: inr(deposit) }, { label: 'Released after the return (or 24 h later, automatically)', amount: inr(deposit), tone: 'released' }]}
        />
        <p className="t-subhead t-muted review-why">{copy.lender.whyDeposit}</p>
      </Sheet>

      <UpiSheet open={upi} onClose={() => setUpi(false)} deposit={deposit} rent={rent} onDone={submit} />
    </Screen>
  )
}

const addHalf = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  const t = h * 60 + m + 30
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`
}

