import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, m as motion } from 'motion/react'
import { ArrowRightIcon, CaretDownIcon, CheckIcon, MagicWandIcon, MinusIcon, XIcon } from '@phosphor-icons/react'
import type { DemoRole } from '../../domain/types'
import { allSteps, chapterOf, doForMe, enterStep, skipTour, stepIndex } from '../../demo/runner'
import { useHood } from '../../store/useHood'
import { requestRoute } from '../shell/navBus'
import { Avatar } from '../../ui'
import { ROLES, type StageLayout } from './roles'
import { markWelcomeSeen, useCoachUi } from './coachUi'
import './coach.css'

/** Reads `#/?step=3.2` (deep link into the guided demo). */
const deepLinkStep = () => {
  const q = window.location.hash.split('?')[1]
  return q ? new URLSearchParams(q).get('step') ?? undefined : undefined
}

export const goToStep = (i: number) => enterStep(allSteps[Math.min(allSteps.length - 1, Math.max(0, i))])

interface Box { left: number; top: number; width: number; height: number }
interface Geo {
  /** Phone screen in page px (null: the target lives outside a phone, e.g. the guard tablet in the side panel). */
  screen: Box | null
  radius: number
  target: Box | null
  /** Usable vertical band for the bubble (below the status bar, above the tab bar / home indicator). */
  minY: number
  maxY: number
  /** Hard limits: status bar / home indicator only (used when the target leaves no room in the band). */
  hardMinY: number
  hardMaxY: number
}

const boxOf = (r: DOMRect): Box => ({ left: r.left, top: r.top, width: r.width, height: r.height })
const sameGeo = (a: Geo | null, b: Geo | null) => JSON.stringify(a) === JSON.stringify(b)
const round = (b: Box): Box => ({ left: Math.round(b.left), top: Math.round(b.top), width: Math.round(b.width), height: Math.round(b.height) })

/** Where the step's phone and target are on the page right now. */
function measure(role: DemoRole, selector: string | undefined, layout: StageLayout): Geo | null {
  const offPhone = role === 'ramesh' && layout === 'dual'
  const phone = offPhone ? null : document.querySelector<HTMLElement>(`.phone-root[data-phone="${role}"]`)
  if (!offPhone && !phone) return null
  const vh = window.innerHeight
  let screen: Box | null = null
  let radius = 0
  let minY = 8
  let maxY = vh - 8
  if (phone) {
    const surface = phone.closest<HTMLElement>('.surface') ?? phone
    const framed = surface.classList.contains('surface--framed')
    const sr = surface.getBoundingClientRect()
    // .phone-root is display: contents, so the surface gives the screen box
    const strip = surface.querySelector<HTMLElement>('.demo-strip')
    const scale = framed ? sr.width / 402 : 1
    screen = round(boxOf(sr))
    radius = framed ? 55 * scale : 0
    minY = framed ? sr.top + 54 * scale : (strip ? strip.getBoundingClientRect().bottom : sr.top) + 8
    maxY = sr.bottom - (framed ? 34 * scale : 12)
  }
  const hardMinY = minY, hardMaxY = maxY
  const el = selector ? (phone ?? document).querySelector<HTMLElement>(selector) : null
  if (phone) {
    // The visible band also excludes the screen's fixed bars (top bar, tab bar, sticky CTA)
    // unless the target is inside one of them. Bars of screens sliding off-screen are ignored.
    const sr = (phone.closest<HTMLElement>('.surface') ?? phone).getBoundingClientRect()
    const onScreen = (b: DOMRect) => b.width > 0 && b.left > sr.left - 2 && b.right < sr.right + 2
    for (const bar of phone.querySelectorAll<HTMLElement>('.topbar')) {
      const b = bar.getBoundingClientRect()
      if (onScreen(b) && !bar.contains(el)) minY = Math.max(minY, b.bottom + 8)
    }
    for (const bar of phone.querySelectorAll<HTMLElement>('.tabbar, .sticky-cta, .loan-bar')) {
      const b = bar.getBoundingClientRect()
      if (onScreen(b) && !bar.contains(el)) maxY = Math.min(maxY, b.top - 8)
    }
  }
  let target: Box | null = null
  if (el) {
    if (el.getClientRects().length) {
      const r = el.getBoundingClientRect()
      const clip = screen ?? { left: 0, top: 0, width: window.innerWidth, height: vh }
      const left = Math.max(r.left, clip.left), top = Math.max(r.top, clip.top)
      const right = Math.min(r.right, clip.left + clip.width), bottom = Math.min(r.bottom, clip.top + clip.height)
      if (right - left > 4 && bottom - top > 4) target = round({ left, top, width: right - left, height: bottom - top })
    }
  }
  return { screen, radius: Math.round(radius), target, minY: Math.round(minY), maxY: Math.round(maxY), hardMinY: Math.round(hardMinY), hardMaxY: Math.round(hardMaxY) }
}

/**
 * Scrolls the step's target so that it and the bubble both fit in the visible band (below the
 * status bar, above the tab bar), with the bubble beside the target rather than on it.
 * Only the screen's own scroller moves.
 */
function revealTarget(role: DemoRole, selector: string, layout: StageLayout, bubbleH: number) {
  const scope: ParentNode = (role === 'ramesh' && layout === 'dual') ? document : document.querySelector(`.phone-root[data-phone="${role}"]`) ?? document
  const el = scope.querySelector<HTMLElement>(selector)
  if (!el) return
  // Scroll only the screen's own scroller (scrollIntoView would also move the desktop stage).
  let box = el.parentElement
  while (box && box !== document.body) {
    const oy = getComputedStyle(box).overflowY
    if ((oy === 'auto' || oy === 'scroll') && box.scrollHeight > box.clientHeight + 1) break
    box = box.parentElement
  }
  if (!box || box === document.body) return
  const g = measure(role, selector, layout)
  const r = el.getBoundingClientRect()
  const minY = g?.minY ?? box.getBoundingClientRect().top
  const maxY = Math.min(g?.maxY ?? Infinity, box.getBoundingClientRect().bottom)
  const visible = r.top >= minY && r.bottom <= maxY
  const fitsBelow = maxY - (r.bottom + BUBBLE_GAP) >= bubbleH
  const fitsAbove = r.top - BUBBLE_GAP - minY >= bubbleH
  if (visible && (fitsBelow || fitsAbove)) return
  // Put the target at the top of the band so the bubble fits below it (or at least the target shows).
  const wantTop = minY + 4
  box.scrollBy({ top: r.top - wantTop, behavior: 'smooth' })
}

const BUBBLE_GAP = 14

/**
 * Guided demo as coach marks (P15 A2): one speech bubble anchored to the step's target, the target
 * ringed and the rest of that phone dimmed 40%. Bubble placement is automatic (below or above the
 * target), clamped inside the phone, above the tab bar and home indicator. Also owns the hand-off
 * card between phones (A3), ← → keys and `#/?step=` deep links.
 */
export function Coach({ layout }: { layout: StageLayout }) {
  const mode = useHood((s) => s.prefs.demoMode ?? 'guided')
  const current = useHood((s) => s.prefs.demoStep)
  const shownRole = useHood((s) => s.prefs.currentRole)
  const { welcome, minimised, sheetOpen, handoff } = useCoachUi()
  const ui = useCoachUi.getState
  const started = mode === 'guided' && !!current
  const idx = stepIndex(current)
  const step = allSteps[idx]

  // deep link #/?step=3.2 (on load and when the hash changes)
  const linked = useRef(false)
  useEffect(() => {
    const apply = (force = false) => {
      const id = deepLinkStep()
      if (id && allSteps.some((st) => st.id === id) && (force || id !== useHood.getState().prefs.demoStep)) {
        markWelcomeSeen()
        useHood.getState().setDemo({ mode: 'guided' })
        enterStep(allSteps[stepIndex(id)])
      }
    }
    const onHash = () => apply()
    if (!linked.current) { linked.current = true; window.setTimeout(() => apply(true), 250) }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // ← → keys
  useEffect(() => {
    if (!started || welcome) return
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return
      if (e.key === 'ArrowRight') goToStep(idx + 1)
      if (e.key === 'ArrowLeft') goToStep(idx - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [started, welcome, idx])

  // A3: hand-off card when the next step is on someone else's phone (single-phone layouts only)
  const lastRole = useRef<DemoRole | null>(null)
  useEffect(() => {
    if (!started) { lastRole.current = null; return }
    const prev = lastRole.current
    lastRole.current = step.role
    if (layout === 'dual' || !prev || prev === step.role || step.action?.startsWith('scenario:')) return
    ui().set({ handoff: step.role })
    const t = window.setTimeout(() => { if (ui().handoff === step.role) ui().set({ handoff: null }) }, 1900)
    return () => window.clearTimeout(t)
  }, [started, step.id, step.role, step.action, layout, ui])

  // a new step always opens the bubble again
  useEffect(() => { ui().set({ minimised: false }) }, [current, ui])

  const visible = started && !welcome && !minimised && !sheetOpen && !handoff
  const onScreen = layout === 'dual' || step.role === shownRole
  return createPortal(
    <>
      <AnimatePresence>{handoff && started && <Handoff key={handoff} role={handoff} />}</AnimatePresence>
      {visible && onScreen && <Bubble key={step.id} idx={idx} layout={layout} />}
    </>,
    document.body,
  )
}

function Bubble({ idx, layout }: { idx: number; layout: StageLayout }) {
  const step = allSteps[idx]
  const chapter = chapterOf(step.id)
  const ref = useRef<HTMLDivElement>(null)
  const [geo, setGeo] = useState<Geo | null>(null)
  const [bubbleH, setBubbleH] = useState(180)
  const heightRef = useRef(180)
  heightRef.current = bubbleH
  const [why, setWhy] = useState(false)
  const [done, setDone] = useState(false)
  const last = idx === allSteps.length - 1
  const external = step.action && !step.action.startsWith('scenario:')

  // follow the target every frame (screens slide, sheets open, content scrolls)
  useEffect(() => {
    let raf = 0
    let prev: Geo | null = null
    const tick = () => {
      const g = measure(step.role, step.target, layout)
      if (!sameGeo(g, prev)) { prev = g; setGeo(g) }
      raf = requestAnimationFrame(tick)
    }
    tick()
    const reveal = window.setTimeout(() => { if (step.target) revealTarget(step.role, step.target, layout, heightRef.current) }, 650)
    return () => { cancelAnimationFrame(raf); window.clearTimeout(reveal) }
  }, [step.role, step.target, layout])

  useLayoutEffect(() => {
    const h = ref.current?.offsetHeight
    if (h && Math.abs(h - bubbleH) > 1) setBubbleH(h)
  })

  if (!geo) return null
  const area = geo.screen ?? { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight }
  const width = Math.min(320, area.width - 24)
  const t = geo.target
  const GAP = 14
  let top: number
  let arrow: 'up' | 'down' | null = null
  // Preferred band avoids the screen's bars; if the target leaves no room there, the bubble may sit
  // over a top bar or sticky bar (hard band) rather than ever covering the target.
  let lo = geo.minY, hi = geo.maxY
  if (t) {
    const fits = (min: number, max: number) => ({ below: max - (t.top + t.height + GAP) >= bubbleH, above: t.top - GAP - min >= bubbleH })
    const soft = fits(geo.minY, geo.maxY)
    const hard = fits(geo.hardMinY, geo.hardMaxY)
    const pick: 'below' | 'above' | null =
      soft.below ? 'below' : soft.above ? 'above' : hard.below ? 'below' : hard.above ? 'above' : null
    if (pick && !soft.below && !soft.above) { lo = geo.hardMinY; hi = geo.hardMaxY }
    const side = pick ?? (geo.maxY - (t.top + t.height) >= t.top - geo.minY ? 'below' : 'above')
    if (side === 'below') { top = t.top + t.height + GAP; arrow = 'up' }
    else { top = t.top - GAP - bubbleH; arrow = 'down' }
  } else {
    top = geo.maxY - bubbleH
  }
  const clamped = Math.min(Math.max(top, lo), hi - bubbleH)
  if (clamped !== top) arrow = null // pushed onto the target: no arrow pointing at the wrong place
  const cx = t ? t.left + t.width / 2 : area.left + area.width / 2
  const left = Math.min(Math.max(cx - width / 2, area.left + 12), area.left + area.width - 12 - width)
  const arrowX = Math.min(Math.max(cx - left, 22), width - 22)

  const next = () => (last ? skipTour() : goToStep(idx + 1))
  const doIt = () => {
    const to = doForMe(step)
    if (to) requestRoute(to.role, to.route)
    setDone(true)
  }

  return (
    <>
      {geo.screen && t && (
        <div className="coach-clip" style={{ left: geo.screen.left, top: geo.screen.top, width: geo.screen.width, height: geo.screen.height, borderRadius: geo.radius }} aria-hidden>
          <div className="coach-spot" style={{ left: t.left - geo.screen.left - 4, top: t.top - geo.screen.top - 4, width: t.width + 8, height: t.height + 8 }} />
        </div>
      )}
      {!geo.screen && t && <div className="coach-ring" style={{ left: t.left - 4, top: t.top - 4, width: t.width + 8, height: t.height + 8 }} aria-hidden />}
      <motion.div
        ref={ref}
        className="coach"
        role="dialog"
        aria-label={`Guided demo, step ${idx + 1} of ${allSteps.length}`}
        style={{ left, top: clamped, width }}
        initial={{ opacity: 0, y: arrow === 'down' ? -6 : 6, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
      >
        {arrow && <span className={`coach__arrow coach__arrow--${arrow}`} style={{ left: arrowX }} aria-hidden />}
        <div className="coach__head">
          <span className="coach__count">
            <span className={`role-dot role-dot--${step.role}`} />
            Step {idx + 1} of {allSteps.length}
            <span className="coach__who"> · {chapter?.title}</span>
          </span>
          <button className="coach__icon" onClick={() => useCoachUi.getState().set({ minimised: true })} aria-label="Minimise the guide" title="Minimise"><MinusIcon size={16} weight="bold" /></button>
          <button className="coach__skip" onClick={skipTour}>Skip tour <XIcon size={12} weight="bold" /></button>
        </div>
        <h3 className="coach__title">{step.title}</h3>
        <p className="coach__text">{step.narration}</p>
        {step.why && (
          <div className={`coach__why${why ? ' is-open' : ''}`}>
            <button onClick={() => setWhy((v) => !v)} aria-expanded={why}>Why · {step.why.decision} <CaretDownIcon size={12} weight="bold" /></button>
            {why && <p>{step.why.text}</p>}
          </div>
        )}
        <div className="coach__btns">
          {idx > 0 && <button className="coach__text-btn" onClick={() => goToStep(idx - 1)}>Back</button>}
          {external && (
            done
              ? <span className="coach__done"><CheckIcon size={14} weight="bold" /> Done</span>
              : <button className="coach__text-btn coach__do" onClick={doIt} data-demo="do-it"><MagicWandIcon size={14} weight="fill" /> Do it for me</button>
          )}
          <button className="coach__next" onClick={next} data-demo="guided-next">{last ? 'Finish' : 'Next'}{!last && <ArrowRightIcon size={14} weight="bold" />}</button>
        </div>
      </motion.div>
    </>
  )
}

/** "Meanwhile, on Srinivasan's phone…" (A3), over the single phone for a moment. */
function Handoff({ role }: { role: DemoRole }) {
  const host = document.querySelector<HTMLElement>('.stage--single .device__screen, .stage--mobile > .surface')
  const r = host?.getBoundingClientRect()
  const p = ROLES[role]
  const line = role === 'ramesh' ? 'Meanwhile, at the Tower B desk…' : `Meanwhile, on ${p.name}'s phone…`
  const sub = role === 'ramesh' ? 'Ramesh · security guard' : `${p.name} · ${p.role === 'owner' ? 'lends the drill' : 'borrows the drill'} · ${p.flat}`
  return (
    <motion.button
      className="handoff-card"
      style={r ? { left: r.left, top: r.top, width: r.width, height: r.height, borderRadius: host?.classList.contains('device__screen') ? 55 * (r.width / 402) : 0 } : { inset: 0 }}
      onClick={() => useCoachUi.getState().set({ handoff: null })}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
    >
      <motion.span className="handoff-card__inner" initial={{ y: 12, scale: 0.96 }} animate={{ y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 28 }}>
        <Avatar name={p.name} src={p.avatar} size={72} />
        <b>{line}</b>
        <span>{sub}</span>
        <em>Tap to continue</em>
      </motion.span>
    </motion.button>
  )
}
