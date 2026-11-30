import { useEffect, useState } from 'react'
import { animate, m as motion } from 'motion/react'
import { CheckCircleIcon, LightbulbIcon, SealCheckIcon, WrenchIcon, XIcon } from '@phosphor-icons/react'
import clsx from 'clsx'
import { serviceOffers } from '../../data/seed'
import type { Item, Loan, Resident } from '../../domain/types'
import { isDueSoon, isOverdue } from '../../domain/rules'
import { copy } from '../../content/copy'
import { asset } from '../../lib/asset'
import { addHours, dayTime, DAY, HOUR, inr, ms, plural, whenPhrase } from '../../lib/format'
import { useHood } from '../../store/useHood'
import { BeforeAfterSlider, Button, Card, DueRing, Sheet, useToast } from '../../ui'
import { photoSlots } from '../pickup/photoPlan'
import './onloan.css'

/* ---------------------------------------------------------------- Due ring */
export function DuePanel({ loan, item, owner, now, side }: { loan: Loan; item: Item; owner: Resident; now: string; side: 'borrower' | 'owner' }) {
  const start = ms(loan.pickedUpAt ?? loan.from)
  const end = ms(loan.to)
  const left = end - ms(now)
  const over = isOverdue(loan, now)
  const soon = isDueSoon(loan, now)
  const abs = Math.abs(left)
  const value = abs >= 2 * DAY ? String(Math.round(abs / DAY)) : abs >= HOUR ? String(Math.round(abs / HOUR)) : String(Math.max(1, Math.round(abs / 60000)))
  const unit = abs >= 2 * DAY ? 'days' : abs >= HOUR ? (Math.round(abs / HOUR) === 1 ? 'hour' : 'hours') : 'min'
  return (
    <Card tone="white" className="loan-sec due-panel">
      <DueRing progress={(ms(now) - start) / Math.max(1, end - start)} value={value} unit={unit} caption={over ? 'late' : 'left'} tone={over ? 'overdue' : soon ? 'due_soon' : 'on_loan'} size={96} />
      <div className="due-panel__text">
        <span className="t-micro t-muted">{over ? 'Was due' : 'Due back'}</span>
        <span className="t-body-strong tnum">{dayTime(loan.to)}</span>
        <span className="t-caption t-muted">{whenPhrase(loan.to, now)}</span>
        {loan.extension?.status === 'pending' && <span className="t-caption due-panel__ext">{side === 'borrower' ? `Waiting for ${owner.firstName} · asked till ${dayTime(loan.extension.newTo)}` : `Asked to keep it till ${dayTime(loan.extension.newTo)}`}</span>}
      </div>
      {side === 'borrower' && item.ownerNote && (
        <p className="due-panel__tip"><LightbulbIcon size={16} weight="fill" /> {owner.firstName}'s tip: “{item.ownerNote}”</p>
      )}
    </Card>
  )
}

/* ---------------------------------------------------------------- Extend (E24/E25) */
export function ExtendSheet({ open, onClose, loan, item, owner }: { open: boolean; onClose: () => void; loan: Loan; item: Item; owner: Resident }) {
  const toast = useToast()
  const [result, setResult] = useState<{ decision: string; message: string }>()
  const [pick, setPick] = useState(0)
  const options = [1, 2].map((n) => addHours(loan.to, 24 * n))
  const close = () => { setResult(undefined); setPick(0); onClose() }
  const ask = () => {
    const r = useHood.getState().requestExtension(loan.id, options[pick])
    if (!r.ok) { toast({ text: r.message, tone: 'warning' }); return }
    setResult({ decision: r.decision, message: r.message })
  }
  return (
    <Sheet open={open} onClose={close} title={result ? undefined : 'Keep it a bit longer?'}>
      {!result ? (
        <div className="ext">
          <p className="t-body t-muted">{owner.firstName} decides. {copy.extend.onTimeNote}</p>
          <div className="ext__opts" role="radiogroup" aria-label="How much longer">
            {options.map((to, i) => (
              <button key={to} role="radio" aria-checked={pick === i} className={clsx('ext__opt', pick === i && 'is-selected')} onClick={() => setPick(i)} data-demo={`extend-${i + 1}`}>
                <b>+{plural(i + 1, 'day')}</b>
                <span className="t-caption t-muted">Return by {dayTime(to)}</span>
              </button>
            ))}
          </div>
          <p className="t-caption t-muted">{item.short ? `The ${item.short}` : 'It'} is lent for up to {plural(item.maxDays, 'day')} at a time.</p>
          <Button full onClick={ask} data-demo="extend-ask">Ask {owner.firstName}</Button>
        </div>
      ) : (
        <motion.div className="ext ext--done" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <span className={clsx('ext__icon', result.decision === 'approved' ? 'is-ok' : result.decision === 'denied' ? 'is-no' : 'is-wait')}>
            {result.decision === 'approved' ? <CheckCircleIcon size={40} weight="fill" /> : <SealCheckIcon size={40} weight="fill" />}
          </span>
          <h3 className="t-h2">{result.decision === 'approved' ? 'Extended' : result.decision === 'denied' ? 'Can’t extend this time' : `Asked ${owner.firstName}`}</h3>
          <p className="t-body t-muted">{result.message}</p>
          <Button full onClick={close}>OK</Button>
        </motion.div>
      )}
    </Sheet>
  )
}

/* ---------------------------------------------------------------- Report a problem (E26) */
const PROBLEMS = ['It stopped working', 'A part broke', 'Battery won\'t charge', 'Something else']
export function ProblemSheet({ open, onClose, loan, owner }: { open: boolean; onClose: () => void; loan: Loan; owner: Resident }) {
  const [what, setWhat] = useState<string>()
  const [note, setNote] = useState('')
  const [done, setDone] = useState(false)
  const close = () => { setDone(false); setWhat(undefined); setNote(''); onClose() }
  return (
    <Sheet open={open} onClose={close} title={done ? undefined : 'Report a problem'}>
      {!done ? (
        <div className="ext">
          <p className="t-body t-muted">Things break. Telling us early is the right thing, and it counts in your favour.</p>
          <div className="reason-chips">{PROBLEMS.map((p) => <button key={p} className={clsx('chip chip--filter', what === p && 'is-selected')} onClick={() => setWhat(p)}>{p}</button>)}</div>
          <textarea className="book-note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="What happened? A line is enough." />
          <Button full disabled={!what} onClick={() => { useHood.getState().reportProblem(loan.id, [what, note.trim()].filter(Boolean).join(' · ')); setDone(true) }}>Send to {owner.firstName}</Button>
        </div>
      ) : (
        <div className="ext ext--done">
          <span className="ext__icon is-ok"><CheckCircleIcon size={40} weight="fill" /></span>
          <h3 className="t-h2">Thanks for telling us early</h3>
          <p className="t-body t-muted">{owner.firstName} has been told. You can return it as it is; the photos will show it was reported, so nobody argues about it later.</p>
          <Button full onClick={close}>OK</Button>
        </div>
      )}
    </Sheet>
  )
}

/* ---------------------------------------------------------------- Templated messages */
const MESSAGES = {
  borrower: ['Thank you!', 'Running 30 min late, sorry!', 'All good, returning on time', 'How do I use the attachment?'],
  owner: ['Hope it\'s useful!', 'No rush, return when you can', 'Could you return it on time? I need it after.', 'Thanks for taking care of it'],
}
export function MessageSheet({ open, onClose, loan, from, to }: { open: boolean; onClose: () => void; loan: Loan; from: Resident; to: Resident }) {
  const toast = useToast()
  const side = from.id === loan.ownerId ? 'owner' : 'borrower'
  return (
    <Sheet open={open} onClose={onClose} title={`Message ${to.firstName}`}>
      <p className="t-caption t-muted sheet-lead">Quick, kind templates. No chat threads, no phone numbers.</p>
      <div className="msg-list">
        {MESSAGES[side].map((m) => (
          <button key={m} className="msg-opt" onClick={() => { useHood.getState().sendMessage(loan.id, from.id, m); onClose(); toast({ text: `Sent to ${to.firstName}`, tone: 'success' }) }}>{m}</button>
        ))}
      </div>
    </Sheet>
  )
}

/* ---------------------------------------------------------------- Owner return review */
export function ReturnReview({ loan, item }: { loan: Loan; item: Item }) {
  const slots = photoSlots(item, 'return')
  const before = loan.checks.pickup?.photos ?? []
  const after = loan.checks.return?.photos ?? []
  const ticks = loan.checks.return?.ticks
  const due = addHours(loan.returnedAt ?? loan.to, 24)
  const [angle, setAngle] = useState(0)
  const i = Math.min(angle, slots.length - 1)
  const s = slots[i]
  return (
    <section className="section loan-sec">
      <div className="section__head"><h2 className="t-h2">At pickup vs returned</h2><span className="t-caption t-muted">Drag to compare</span></div>
      {slots.length > 1 && (
        <div className="rr-angles" role="tablist" aria-label="Angle">
          {slots.map((x, n) => <button key={x.slot} role="tab" aria-selected={n === i} className={clsx('chip chip--filter', n === i && 'is-selected')} onClick={() => setAngle(n)}>{x.label}</button>)}
        </div>
      )}
      <div className="rr">
        <BeforeAfterSlider
          key={s.slot}
          before={before[i]?.src || s.sample || item.photos[0]} after={after[i]?.src || before[i]?.src || item.photos[0]}
          beforeLabel="At pickup" afterLabel="Returned"
          pins={[...item.knownMarks.filter((m) => m.photo === i).map((m) => ({ ...m, kind: 'known' as const })), ...(loan.checks.pickup?.newMarks ?? []).filter((m) => m.photo === i).map((m) => ({ ...m, kind: 'new' as const }))]}
        />
      </div>
      {ticks && (
        <div className="rr-ticks">
          {ticks.cleaned && <span><CheckCircleIcon size={16} weight="fill" /> {copy.return.cleaned}</span>}
          {ticks.charged && <span><CheckCircleIcon size={16} weight="fill" /> {copy.return.charged}</span>}
          {Object.values(loan.checks.return?.included ?? {}).every(Boolean) && <span><CheckCircleIcon size={16} weight="fill" /> {copy.return.allIncluded}</span>}
        </div>
      )}
      <p className="t-caption t-muted rr-window">Only new damage visible in these photos can be raised (R8). The deposit is released automatically at {dayTime(due)}.</p>
    </section>
  )
}

/* ---------------------------------------------------------------- Closed (borrower) */
function Counter({ to }: { to: number }) {
  const [v, setV] = useState(0)
  useEffect(() => { const c = animate(0, to, { duration: 1, ease: [0.2, 0.8, 0.2, 1], onUpdate: (x) => setV(Math.round(x)) }); return () => c.stop() }, [to])
  return <>{inr(v)}</>
}

const STICKER_ART: Record<string, string> = { thank_you: 'img/stickers/thank_you.svg', lifesaver: 'img/stickers/lifesaver.svg', neighbour_of_the_year: 'img/stickers/neighbour_of_the_year.svg' }

export function ClosedPanel({ loan, item, owner, me }: { loan: Loan; item: Item; owner: Resident; me: Resident }) {
  const toast = useToast()
  const [described, setDescribed] = useState<'yes' | 'no'>()
  const [hideOffer, setHideOffer] = useState(false)
  const offer = serviceOffers.find((o) => o.whenTags?.some((t) => (item.tags ?? []).includes(t)))
  const sent = loan.stickerSent
  return (
    <>
      <Card tone="white" className="loan-sec closed-summary">
        <dl className="closed-summary__stats">
          {loan.deposit.amount > 0 && (
            <div className="is-trust">
              <dt>{loan.deposit.status === 'released' ? 'Deposit released' : 'Deposit'}</dt>
              <dd className="t-amount"><Counter to={loan.deposit.releasedAmount ?? loan.deposit.amount} /></dd>
              <span className="t-caption t-muted">Nothing was paid</span>
            </div>
          )}
          <div>
            <dt>On time</dt>
            <dd className="t-amount">{me.stats.onTimeReturns}/{me.stats.totalReturns}</dd>
            <span className="t-caption t-muted">Only lenders see it</span>
          </div>
        </dl>
        <p className="closed-summary__impact t-subhead">{copy.closed.saved(inr(item.estValue))}. One less {item.short ?? 'thing'} bought for two uses.</p>
      </Card>

      <Card tone="white" className="loan-sec">
        <span className="t-micro t-muted">Say thanks to {owner.firstName}</span>
        <div className="stickers">
          {copy.closed.stickers.map((s) => (
            <button key={s.id} className={clsx('sticker', sent === s.id && 'is-sent', sent && sent !== s.id && 'is-dim')} disabled={!!sent} data-demo={`sticker-${s.id}`}
              onClick={() => { useHood.getState().sendSticker(loan.id, s.id as NonNullable<Loan['stickerSent']>); toast({ text: `Sent to ${owner.firstName}'s inbox`, tone: 'success' }) }}>
              <motion.img src={asset(STICKER_ART[s.id])} alt="" whileTap={{ scale: 0.9 }} animate={sent === s.id ? { rotate: [0, -8, 8, 0], scale: [1, 1.12, 1] } : {}} />
              <span className="t-caption">{s.label}</span>
            </button>
          ))}
        </div>
        {sent && <p className="t-caption closed-sent"><CheckCircleIcon size={14} weight="fill" /> Sent. It shows on {owner.firstName}'s profile.</p>}
      </Card>

      <Card tone="white" className="loan-sec closed-row">
        <span className="t-body-strong closed-row__q">{copy.closed.asDescribed}</span>
        <span className="closed-yn">
          {(['yes', 'no'] as const).map((v) => (
            <button key={v} className={clsx('chip chip--filter', described === v && 'is-selected')} onClick={() => { setDescribed(v); toast({ text: v === 'yes' ? 'Thanks! Private, just helps us.' : 'Thanks. Support may follow up, privately.' }) }}>{v === 'yes' ? 'Yes' : 'Not quite'}</button>
          ))}
        </span>
        <span className="t-caption t-muted">Private. {owner.firstName} never sees this.</span>
      </Card>


      {offer && !hideOffer && (
        <div className="closed-offer">
          <WrenchIcon size={18} />
          <span className="t-caption"><b>{offer.title}</b> · {offer.body}</span>
          <button onClick={() => setHideOffer(true)} aria-label="Dismiss"><XIcon size={16} /></button>
        </div>
      )}
    </>
  )
}

