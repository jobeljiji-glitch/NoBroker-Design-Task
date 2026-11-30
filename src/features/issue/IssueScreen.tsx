import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { HandHeartIcon, PlusIcon, VideoCameraIcon, WrenchIcon } from '@phosphor-icons/react'
import clsx from 'clsx'
import type { IssueKind, KnownMark, ResolutionKind } from '../../domain/types'
import { copy } from '../../content/copy'
import { asset } from '../../lib/asset'
import { addHours, dayTime, inr } from '../../lib/format'
import { useHood } from '../../store/useHood'
import { BeforeAfterSlider, Button, Card, EmptyState, Screen, StickyCTA, TopBar, useToast } from '../../ui'
import { photoSlots } from '../pickup/photoPlan'
import { useBack } from '../shell/nav'
import { useMeHere } from '../shell/phoneRole'
import '../pickup/pickup.css'
import '../book/book.css'
import './issue.css'

type Step = 'first' | 'evidence' | 'remedy'
const KINDS: [IssueKind, string][] = [['damage', 'New damage'], ['part_missing', 'Part missing'], ['not_working', 'Doesn\'t work any more']]
const FIXES: [ResolutionKind, string, string][] = [
  ['repair', 'Repair it', 'Book a NoBroker repair, or fix it themselves'],
  ['replace_part', 'Replace the part', 'Bring back the missing or broken part'],
  ['replace_item', 'Replace the item', 'For something beyond repair'],
]

/**
 * Owner's issue flow (E32, R8, R9): least money first. "Let it go" comes first; then evidence from the
 * return photos (only new damage can be raised); then "make it right" or a preset from the held deposit.
 */
export function IssueScreen() {
  const { id } = useParams()
  const navigate = useNavigate()
  const back = useBack(`/library/loan/${id}`)
  const toast = useToast()
  const me = useMeHere()
  const loan = useHood((s) => s.loans.find((l) => l.id === id))
  const item = useHood((s) => s.items.find((i) => i.id === loan?.itemId))
  const borrower = useHood((s) => s.residents.find((r) => r.id === loan?.borrowerId))
  const [step, setStep] = useState<Step>('first')
  const [kind, setKind] = useState<IssueKind>('damage')
  const [pins, setPins] = useState<KnownMark[]>([])
  const [note, setNote] = useState('')
  const [video, setVideo] = useState(false)
  const [remedy, setRemedy] = useState<{ kind: ResolutionKind; pct?: 10 | 25 | 50 | 100 }>({ kind: 'repair' })

  if (!loan || !item || !borrower || loan.ownerId !== me.id || !['returned', 'in_review'].includes(loan.state)) {
    return <Screen top={<TopBar title="Report an issue" onBack={back} />}><EmptyState art="box" title="Nothing to report here" body="Issues can be raised within 24 h of a return." /></Screen>
  }
  const slots = photoSlots(item, 'return')
  const before = loan.checks.pickup?.photos[0]?.src || slots[0].sample || item.photos[0]
  const after = loan.checks.return?.photos[0]?.src || item.photos[0]
  const deposit = loan.deposit.amount
  const until = dayTime(addHours(loan.returnedAt ?? loan.to, 24))

  const submit = () => {
    const r = useHood.getState().reportIssue(loan.id, {
      kind, note: note.trim() || KINDS.find(([k]) => k === kind)?.[1] || 'Issue', pins,
      proposed: remedy.kind === 'deposit' ? { kind: 'deposit', depositPercent: remedy.pct } : { kind: remedy.kind },
    })
    if (r.ok) { toast({ text: `Sent to ${borrower.firstName}. Nothing is charged until you both agree.` }); navigate(`/library/loan/${loan.id}`, { replace: true, state: { dir: 'back' } }) }
    else toast({ text: r.message, tone: 'warning' })
  }

  let body
  let cta
  if (step === 'first') {
    body = (
      <>
        <h2 className="t-h1">Something not right?</h2>
        <p className="t-subhead t-muted pk-lead">You can raise it until {until}. Most things settle without any money moving.</p>
        <Card tone="share" className="iss-letgo">
          <span className="iss-letgo__row">
            <span className="iss-letgo__icon"><HandHeartIcon size={22} weight="fill" /></span>
            <span className="iss-letgo__text"><b className="t-body-strong">{copy.issue.letGo.title}</b><span className="t-subhead t-muted">{copy.issue.letGo.body}</span></span>
          </span>
          <Button size="M" full onClick={() => { useHood.getState().release(loan.id); toast({ text: 'Let go. Deposit released. That\'s neighbourly.', tone: 'success' }); navigate(`/library/loan/${loan.id}`, { replace: true, state: { dir: 'back' } }) }}>Let it go · release deposit</Button>
        </Card>
        <div className="iss-compare"><BeforeAfterSlider before={before} after={after} beforeLabel="At pickup" afterLabel="Returned" /></div>
      </>
    )
    cta = <StickyCTA><Button variant="secondary" full onClick={() => setStep('evidence')} data-demo="iss-raise">It needs sorting out</Button></StickyCTA>
  } else if (step === 'evidence') {
    body = (
      <>
        <h2 className="t-h1">What happened?</h2>
        <div className="reason-chips iss-kinds">{KINDS.map(([k, l]) => <button key={k} className={clsx('chip chip--filter', k === kind && 'is-selected')} onClick={() => setKind(k)}>{l}</button>)}</div>
        <p className="t-caption t-muted iss-rule">Only damage you can see in the return photos, and not in the pickup record, can be raised. Normal wear isn't claimable.</p>
        <span className="t-micro t-muted">Tap the return photo where it is</span>
        <div className="pk-markbox" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setPins((p) => [...p, { photo: 0, x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, note: kind === 'damage' ? 'New damage' : 'Here' }]) }} role="button" aria-label="Add a pin">
          <img src={asset(after)} alt="Returned photo" />
          {(loan.checks.pickup?.newMarks ?? []).filter((m) => m.photo === 0).map((m, i) => <span key={`p${i}`} className="pk-pin pk-pin--known" style={{ left: `${m.x * 100}%`, top: `${m.y * 100}%` }} title={m.note} />)}
          {pins.map((m, i) => <span key={i} className="pk-pin pk-pin--new" style={{ left: `${m.x * 100}%`, top: `${m.y * 100}%` }}>{i + 1}</span>)}
        </div>
        {pins.length > 0 && <Button variant="tertiary" size="S" onClick={() => setPins([])}>Clear pins</Button>}
        {kind === 'not_working' && (
          <button className={clsx('iss-video', video && 'is-on')} onClick={() => setVideo((v) => !v)}><VideoCameraIcon size={20} /> {video ? 'Video added (12 s)' : 'Add a short video showing it (within 24 h)'}</button>
        )}
        <textarea className="book-note iss-note" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="The case lid has a new crack near the hinge." />
      </>
    )
    cta = <StickyCTA><Button full disabled={kind === 'damage' ? pins.length === 0 : kind === 'not_working' ? !video : false} onClick={() => setStep('remedy')} data-demo="iss-next">Next: how to make it right</Button></StickyCTA>
  } else {
    body = (
      <>
        <h2 className="t-h1">How should it be made right?</h2>
        <p className="t-body t-muted pk-lead">{borrower.firstName} sees the photos and chooses: accept, offer a fix, or ask for a neutral review.</p>
        <span className="t-micro t-muted">{copy.issue.fix.title} · no money</span>
        <div className="stack-list iss-opts">
          {FIXES.map(([k, l, d]) => (
            <button key={k} className={clsx('iss-opt', remedy.kind === k && 'is-on')} onClick={() => setRemedy({ kind: k })}>
              <WrenchIcon size={20} /><span><b>{l}</b><span className="t-caption t-muted">{d}</span></span>
            </button>
          ))}
        </div>
        {deposit > 0 && (
          <>
            <span className="t-micro t-muted iss-sub">{copy.issue.deposit.title} · {inr(deposit)} held</span>
            <div className="iss-presets">
              {copy.issue.deposit.presets.map((p) => (
                <button key={p.pct} className={clsx('iss-preset', remedy.kind === 'deposit' && remedy.pct === p.pct && 'is-on')} onClick={() => setRemedy({ kind: 'deposit', pct: p.pct as 10 | 25 | 50 | 100 })}>
                  <b>{p.label}</b><span className="tnum">{inr(Math.round((deposit * p.pct) / 100))}</span><span className="t-caption t-muted">{p.pct} %</span>
                </button>
              ))}
            </div>
            <p className="t-caption t-muted">Never more than the deposit. The rest goes back to {borrower.firstName}.</p>
          </>
        )}
        <p className="iss-support t-caption"><PlusIcon size={14} /> If you can't agree: {copy.issue.support}</p>
      </>
    )
    cta = <StickyCTA><Button full onClick={submit} data-demo="iss-send">Send to {borrower.firstName}</Button></StickyCTA>
  }

  return <Screen top={<TopBar title="Report an issue" subtitle={item.title} onBack={step === 'first' ? back : () => setStep(step === 'remedy' ? 'evidence' : 'first')} />} bottom={cta}>{body}</Screen>
}
