import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { m as motion } from 'motion/react'
import { CheckCircleIcon } from '@phosphor-icons/react'
import clsx from 'clsx'
import type { PhotoCheck } from '../../domain/types'
import { copy } from '../../content/copy'
import { addHours, dayTime } from '../../lib/format'
import { useClock } from '../../store/hooks'
import { useHood } from '../../store/useHood'
import { BeforeAfterSlider, Button, ChecklistRow, Confetti, EmptyState, OtpBlock, PhotoCapture, Screen, StickyCTA, TopBar, type Capture } from '../../ui'
import { useBack } from '../shell/nav'
import { useMeHere } from '../shell/phoneRole'
import { photoSlots } from '../pickup/photoPlan'
import '../pickup/pickup.css'

type Step = 'photos' | 'compare' | 'code' | 'done'

/**
 * Return check (spec 11): the same angles, ghosted on the pickup photos → before/after slider
 * → Cleaned / Charged / All included (Cleaned is required for hygiene items, E38) → return code.
 */
export function ReturnScreen() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const back = useBack(`/library/loan/${id}`)
  const me = useMeHere()
  const now = useClock()
  const loan = useHood((s) => s.loans.find((l) => l.id === id))
  const item = useHood((s) => s.items.find((i) => i.id === loan?.itemId))
  const owner = useHood((s) => s.residents.find((r) => r.id === loan?.ownerId))
  const [step, setStep] = useState<Step>(() => (params.get('step') === 'code' && loan?.checks.return ? 'code' : 'photos'))
  const wantCode = params.get('step') === 'code' && !!loan?.checks.return
  const [codeAsked, setCodeAsked] = useState(wantCode)
  if (wantCode !== codeAsked) { setCodeAsked(wantCode); if (wantCode && step !== 'done') setStep('code') }
  const [slot, setSlot] = useState(0)
  const [cmp, setCmp] = useState(0)
  const [shots, setShots] = useState<(Capture | undefined)[]>([])
  const [cleaned, setCleaned] = useState(false)
  const [charged, setCharged] = useState(false)
  const [allIn, setAllIn] = useState(true)

  const returned = !!loan && ['returned', 'in_review', 'closed'].includes(loan.state)
  if (returned && step === 'code') setStep('done')

  if (!loan || !item || !owner || loan.borrowerId !== me.id) {
    return <Screen top={<TopBar title="Return" onBack={back} />}><EmptyState art="box" title="Nothing to return here" /></Screen>
  }
  const slots = photoSlots(item, 'return')
  const pickupPhotos = loan.checks.pickup?.photos ?? []
  const desk = loan.handover === 'desk'
  const ticksOk = (!item.hygiene || cleaned)

  const capture = (i: number, c: Capture | undefined) => {
    setShots((cur) => { const n = [...cur]; n[i] = c; return n })
    if (c && i < slots.length - 1) window.setTimeout(() => setSlot(i + 1), 450)
  }
  const finish = () => {
    const check: PhotoCheck = {
      at: now,
      photos: slots.map((s, i) => ({ slot: s.slot, src: shots[i]?.src ?? s.sample ?? '', matchedGhost: shots[i]?.matchedGhost ?? true })),
      included: Object.fromEntries(item.included.map((x) => [x, allIn])),
      newMarks: [],
      ticks: { cleaned, charged: item.battery || item.category === 'tools' ? charged : undefined },
    }
    useHood.getState().saveReturnCheck(loan.id, check)
    setStep('code')
  }

  let body
  let cta
  if (step === 'photos') {
    const all = slots.every((_, i) => shots[i])
    body = (
      <>
        <p className="t-subhead t-muted pk-lead">Same angles as at pickup. The faint photo is yours from then.</p>
        <PhotoCapture key={slot} slotLabel={`${slots[slot].label} · ${slot + 1} of ${slots.length}`} ghost={pickupPhotos[slot]?.src || slots[slot].ghost} sample={slots[slot].sample} value={shots[slot]} onCapture={(c) => capture(slot, c)} />
      </>
    )
    cta = <StickyCTA><Button full disabled={!all} onClick={() => setStep('compare')} data-demo="rt-next">Compare with pickup</Button></StickyCTA>
  } else if (step === 'compare') {
    body = (
      <>
        <h2 className="t-h1">Looks the same?</h2>
        <p className="t-subhead t-muted pk-lead">Drag to compare. Marks you noted at pickup are pinned, so they don't count.</p>
        {slots.length > 1 && (
          <div className="rr-angles" role="tablist" aria-label="Angle">
            {slots.map((x, n) => <button key={x.slot} role="tab" aria-selected={n === cmp} className={clsx('chip chip--filter', n === cmp && 'is-selected')} onClick={() => setCmp(n)}>{x.label}</button>)}
          </div>
        )}
        <BeforeAfterSlider key={slots[cmp].slot}
          before={pickupPhotos[cmp]?.src || slots[cmp].ghost || item.photos[0]} after={shots[cmp]?.src || slots[cmp].sample || item.photos[0]} beforeLabel="At pickup" afterLabel="Now"
          pins={[...item.knownMarks.filter((m) => m.photo === cmp).map((m) => ({ ...m, kind: 'known' as const })), ...(loan.checks.pickup?.newMarks ?? []).filter((m) => m.photo === cmp).map((m) => ({ ...m, kind: 'new' as const }))]} />
        <div className="rt-ticks">
          <ChecklistRow label={copy.return.cleaned} sub={item.hygiene ? 'Needed for this one: it\'s used close to the skin' : undefined} checked={cleaned} onToggle={() => setCleaned((v) => !v)} />
          {(item.battery || item.category === 'tools') && <ChecklistRow label={copy.return.charged} sub="Battery topped up for the next neighbour" checked={charged} onToggle={() => setCharged((v) => !v)} />}
          <ChecklistRow label={copy.return.allIncluded} sub={item.included.join(', ')} checked={allIn} onToggle={() => setAllIn((v) => !v)} />
        </div>
      </>
    )
    cta = <StickyCTA note={!ticksOk ? 'Tick "Cleaned" to return this one.' : undefined}><Button full disabled={!ticksOk} onClick={finish} data-demo="rt-code">Show my return code</Button></StickyCTA>
  } else if (step === 'code') {
    body = (
      <div className="pk-code">
        <OtpBlock code={loan.codes.return} label="Return code" sub={desk ? `Show it at Tower ${owner.tower} desk. Ramesh logs it with a photo.` : `Read it to ${owner.firstName} at ${owner.flat}.`} validity="Single use · only you can see it" />
        <p className="t-caption t-muted pk-wait"><span className="pk-wait__dot" /> Waiting for {desk ? 'the guard' : owner.firstName} to enter it…</p>
      </div>
    )
  } else {
    body = (
      <div className="pk-done">
        <Confetti />
        <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 18 }}><CheckCircleIcon size={72} weight="fill" className="pk-done__tick" /></motion.span>
        <h2 className="t-display">Returned. Thank you!</h2>
        <p className="t-body t-muted">{owner.firstName} has been told. Your deposit is released when they confirm, or automatically at {dayTime(addHours(loan.returnedAt ?? now, 24))}.</p>
      </div>
    )
    cta = <StickyCTA><Button full onClick={() => navigate(`/library/loan/${loan.id}`, { replace: true, state: { dir: 'back' } })}>Done</Button></StickyCTA>
  }

  return (
    <Screen top={<TopBar title="Return" subtitle={item.title} onBack={back} />} bottom={cta}>
      {step !== 'done' && (
        <div className="pk-progress">
          {['Photos', 'Compare', 'Code'].map((l, i) => {
            const cur = { photos: 0, compare: 1, code: 2, done: 3 }[step]
            return <span key={l} className={clsx('pk-progress__seg', i < cur && 'is-done', i === cur && 'is-current')}><i /><b>{l}</b></span>
          })}
        </div>
      )}
      {body}
    </Screen>
  )
}
