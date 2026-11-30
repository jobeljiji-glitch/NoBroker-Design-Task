import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { m as motion } from 'motion/react'
import { CheckCircleIcon, CheckIcon, MapPinSimpleIcon, PlusIcon, WarningCircleIcon, XIcon } from '@phosphor-icons/react'
import clsx from 'clsx'
import type { KnownMark, PhotoCheck } from '../../domain/types'
import { copy } from '../../content/copy'
import { whenPhrase } from '../../lib/format'
import { asset } from '../../lib/asset'
import { useClock } from '../../store/hooks'
import { useHood } from '../../store/useHood'
import { Button, ChecklistRow, Confetti, Dialog, EmptyState, IconButton, OtpBlock, PhotoCapture, Screen, StickyCTA, TopBar, type Capture } from '../../ui'
import { useBack } from '../shell/nav'
import { useMeHere } from '../shell/phoneRole'
import { photoSlots } from './photoPlan'
import './pickup.css'

type Step = 'photos' | 'check' | 'marks' | 'code' | 'done'
const MARK_WORDS = ['Scratch', 'Dent', 'Stain', 'Crack', 'Loose part']

/**
 * Pickup check (spec 9, R3/R6/R8): photos matched to the owner's originals with a ghost overlay,
 * "All there" in one tap (E18 when something's missing), new marks pinned (E19), then the pickup code.
 * The check is saved before the code is shown, so the guard's "Handed over" keeps it.
 */
export function PickupScreen() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const back = useBack(`/library/loan/${id}`)
  const me = useMeHere()
  const now = useClock()
  const loan = useHood((s) => s.loans.find((l) => l.id === id))
  const item = useHood((s) => s.items.find((i) => i.id === loan?.itemId))
  const owner = useHood((s) => s.residents.find((r) => r.id === loan?.ownerId))
  const saved = loan?.checks.pickup
  const [step, setStep] = useState<Step>(() => (params.get('step') === 'code' && saved ? 'code' : params.get('step') === 'check' ? 'check' : 'photos'))
  // the demo can ask an already-open screen to jump to the code (?step=code)
  const wantCode = params.get('step') === 'code' && !!saved
  const [codeAsked, setCodeAsked] = useState(wantCode)
  if (wantCode !== codeAsked) { setCodeAsked(wantCode); if (wantCode) setStep('code') }
  const [slot, setSlot] = useState(0)
  const [shots, setShots] = useState<(Capture | undefined)[]>([])
  const [included, setIncluded] = useState<Record<string, boolean>>(() => Object.fromEntries((item?.included ?? []).map((x) => [x, true])))
  const [editList, setEditList] = useState(false)
  const [missing, setMissing] = useState<string>()
  const [marks, setMarks] = useState<KnownMark[]>([])
  const [draft, setDraft] = useState<{ x: number; y: number; photo: number } | null>(null)
  const [markPhoto, setMarkPhoto] = useState(0)

  // The guard (or the owner at the door) entered the code: celebrate.
  const handedOver = loan?.state === 'on_loan' && (step === 'code' || step === 'done')
  if (handedOver && step !== 'done') setStep('done')

  if (!loan || !item || !owner || loan.borrowerId !== me.id) {
    return <Screen top={<TopBar title="Pickup" onBack={back} />}><EmptyState art="box" title="Nothing to pick up here" /></Screen>
  }
  const slots = photoSlots(item, 'pickup')
  const desk = loan.handover === 'desk'
  const stepsDone = { photos: 0, check: 1, marks: 2, code: 3, done: 3 }[step]

  const capture = (i: number, c: Capture | undefined) => {
    setShots((cur) => { const n = [...cur]; n[i] = c; return n })
    if (c && i < slots.length - 1) window.setTimeout(() => setSlot(i + 1), 450)
  }
  const toggle = (k: string) => {
    if (included[k]) setMissing(k)
    else setIncluded((cur) => ({ ...cur, [k]: true }))
  }
  const finish = () => {
    const check: PhotoCheck = {
      at: now,
      photos: slots.map((s, i) => ({ slot: s.slot, src: shots[i]?.src ?? s.sample ?? '', matchedGhost: shots[i]?.matchedGhost ?? true })),
      included,
      newMarks: marks,
    }
    useHood.getState().savePickupCheck(loan.id, check)
    setStep('code')
  }

  const header = step !== 'done' && (
    <div className="pk-progress" aria-label={`Step ${Math.min(stepsDone + 1, 3)} of 3`}>
      {['Photos', 'What\'s included', 'Marks'].map((l, i) => (
        <span key={l} className={clsx('pk-progress__seg', i < stepsDone && 'is-done', i === stepsDone && 'is-current')}><i /><b>{l}</b></span>
      ))}
    </div>
  )

  // ---------------------------------------------------------------- steps
  let body
  let cta
  if (step === 'photos') {
    const all = slots.every((_, i) => shots[i])
    body = (
      <>
        <p className="t-body pk-lead">{slots.length === 1 ? 'One photo, lined up with the owner\'s.' : `${slots.length} quick photos, each lined up with the owner's.`} It protects you: anything already there is on record.</p>
        {slots.length > 1 && (
          <div className="pk-thumbs">
            {slots.map((s, i) => (
              <button key={s.slot} className={clsx('pk-thumb', i === slot && 'is-on', shots[i] && 'is-done')} onClick={() => setSlot(i)}>
                <img src={asset(shots[i]?.src ?? s.ghost ?? '')} alt="" />
                {shots[i] && <span className="pk-thumb__tick"><CheckIcon size={12} weight="bold" /></span>}
                <span className="pk-thumb__label">{s.label}</span>
              </button>
            ))}
          </div>
        )}
        <PhotoCapture key={slot} slotLabel={`${slots[slot].label} · ${slot + 1} of ${slots.length}`} ghost={slots[slot].ghost} sample={slots[slot].sample} value={shots[slot]} onCapture={(c) => capture(slot, c)} />
      </>
    )
    cta = <StickyCTA note={all ? undefined : copy.pickup.lineUp}><Button full disabled={!all} onClick={() => setStep('check')} data-demo="pk-next">Next: what's included</Button></StickyCTA>
  } else if (step === 'check') {
    const missingNow = Object.entries(included).filter(([, v]) => !v).map(([k]) => k)
    body = (
      <>
        <h2 className="t-h1">Is everything there?</h2>
        <p className="t-body t-muted pk-lead">The owner listed {item.included.length} {item.included.length === 1 ? 'thing' : 'things'}.</p>
        <div className="pk-list">
          {editList
            ? item.included.map((x) => <ChecklistRow key={x} label={x} checked={!!included[x]} onToggle={() => toggle(x)} sub={!included[x] ? 'Noted as missing' : undefined} />)
            : <ul className="pk-incl">{item.included.map((x) => <li key={x}><CheckIcon size={16} weight="bold" /> {x}</li>)}</ul>}
        </div>
        {!editList && <Button variant="tertiary" size="M" onClick={() => setEditList(true)} data-demo="pk-missing">Something's missing?</Button>}
        {missingNow.length > 0 && <p className="pk-note"><WarningCircleIcon size={16} /> Noted: {missingNow.join(', ')}. {owner.firstName} will see it, so it's never counted against you.</p>}
      </>
    )
    cta = <StickyCTA><Button full icon={editList ? undefined : CheckIcon} onClick={() => setStep('marks')} data-demo="pk-all-there">{editList ? 'Continue' : copy.pickup.allThere}</Button></StickyCTA>
  } else if (step === 'marks') {
    const photo = shots[markPhoto]?.src ?? slots[markPhoto]?.sample ?? item.photos[0]
    const known = item.knownMarks.filter((m) => m.photo === markPhoto)
    body = (
      <>
        <h2 className="t-h1">Any new marks?</h2>
        <p className="t-body t-muted pk-lead">Tap the photo where you see one. Amber pins are already on record from the owner.</p>
        {slots.length > 1 && (
          <div className="pk-tabs">{slots.map((s, i) => <button key={s.slot} className={clsx('chip chip--filter', i === markPhoto && 'is-selected')} onClick={() => setMarkPhoto(i)}>{s.label}</button>)}</div>
        )}
        <div className="pk-markbox" onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          setDraft({ x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, photo: markPhoto })
        }} role="button" aria-label="Tap to add a mark">
          <img src={asset(photo)} alt="Your pickup photo" />
          {known.map((m, i) => <span key={`k${i}`} className="pk-pin pk-pin--known" style={{ left: `${m.x * 100}%`, top: `${m.y * 100}%` }} title={m.note} />)}
          {marks.filter((m) => m.photo === markPhoto).map((m, i) => <span key={`n${i}`} className="pk-pin pk-pin--new" style={{ left: `${m.x * 100}%`, top: `${m.y * 100}%` }}>{i + 1}</span>)}
          {draft && draft.photo === markPhoto && <span className="pk-pin pk-pin--draft" style={{ left: `${draft.x * 100}%`, top: `${draft.y * 100}%` }}><PlusIcon size={12} weight="bold" /></span>}
        </div>
        {draft && (
          <motion.div className="pk-draft" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
            <span className="t-caption t-muted">What is it?</span>
            <div className="pk-tabs">{MARK_WORDS.map((w) => (
              <button key={w} className="chip chip--filter" onClick={() => { setMarks((m) => [...m, { ...draft, note: `${w} on the ${slots[draft.photo]?.label.toLowerCase() ?? 'item'}` }]); setDraft(null) }}>{w}</button>
            ))}</div>
            <IconButton icon={XIcon} label="Cancel mark" tone="soft" onClick={() => setDraft(null)} />
          </motion.div>
        )}
        {item.knownMarks.length > 0 && <p className="t-caption t-muted pk-known"><MapPinSimpleIcon size={14} /> On record: {item.knownMarks.map((m) => m.note).join(' · ')}</p>}
        {marks.length > 0 && (
          <ul className="pk-marks">
            {marks.map((m, i) => (
              <li key={i}><span className="pk-pin pk-pin--new pk-pin--inline">{i + 1}</span> {m.note}
                <button className="pk-marks__x" onClick={() => setMarks((ms) => ms.filter((_, j) => j !== i))} aria-label="Remove mark"><XIcon size={14} /></button></li>
            ))}
          </ul>
        )}
        {marks.length > 0 && <p className="pk-note pk-note--share"><CheckCircleIcon size={16} /> {copy.pickup.newMark}</p>}
      </>
    )
    cta = <StickyCTA><Button full onClick={finish} data-demo="pk-show-code">{marks.length ? 'Save marks · show my code' : 'No new marks · show my code'}</Button></StickyCTA>
  } else if (step === 'code') {
    body = (
      <div className="pk-code">
        <OtpBlock code={loan.codes.pickup} label="Pickup code" sub={desk ? `${copy.pickup.showCode} Tower ${owner.tower} desk. Ramesh enters it and hands it over.` : `Read it to ${owner.firstName} at ${owner.flat}.`} validity="Single use · only you can see it" />
        <p className="t-caption t-muted pk-wait"><span className="pk-wait__dot" /> Waiting for {desk ? 'the guard' : owner.firstName} to enter it…</p>
      </div>
    )
    cta = undefined
  } else {
    body = (
      <div className="pk-done">
        <Confetti />
        <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 18 }}><CheckCircleIcon size={72} weight="fill" className="pk-done__tick" /></motion.span>
        <h2 className="t-display">It's yours</h2>
        <p className="t-body t-muted">{copy.loan.onLoan(whenPhrase(loan.to, now))}. We'll remind you the day before.</p>
        {item.ownerNote && <p className="pk-tip">Tip from {owner.firstName}: “{item.ownerNote}”</p>}
      </div>
    )
    cta = <StickyCTA><Button full onClick={() => navigate(`/library/loan/${loan.id}`, { replace: true, state: { dir: 'back' } })}>Done</Button></StickyCTA>
  }

  return (
    <Screen top={<TopBar title={step === 'done' ? 'On loan' : desk ? `At Tower ${owner.tower} desk` : `At ${owner.flat}`} subtitle={item.title} onBack={back} />} bottom={cta}>
      {header}
      {body}
      <Dialog
        open={!!missing}
        onClose={() => setMissing(undefined)}
        title={`${missing ?? ''} not there?`}
        body={`Take it anyway and we'll note it, so ${owner.firstName} knows it was missing before you had it. Or don't take it: cancelling now is free.`}
        actions={<>
          <Button variant="secondary" size="M" onClick={() => { useHood.getState().cancel(loan.id, 'borrower', `${missing} missing at pickup`); setMissing(undefined); navigate(`/library/loan/${loan.id}`, { replace: true, state: { dir: 'back' } }) }}>Don't take it</Button>
          <Button size="M" onClick={() => { if (missing) setIncluded((c) => ({ ...c, [missing]: false })); setMissing(undefined) }}>Take it, noted</Button>
        </>}
      />
    </Screen>
  )
}
