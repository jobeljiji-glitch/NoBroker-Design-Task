import { lazy, Suspense, useEffect, useRef } from 'react'
import { HashRouter, MemoryRouter } from 'react-router'
import { AnimatePresence, m as motion } from 'motion/react'
import { SlidersHorizontalIcon } from '@phosphor-icons/react'
import type { DemoRole } from '../../domain/types'
import { useClock, useClockTicker } from '../../store/hooks'
import { useHood } from '../../store/useHood'
import { time } from '../../lib/format'
import { useHashPath } from '../../lib/useHashPath'
import { useElementSize } from '../../lib/useElementSize'
import { Sheet, Surface } from '../../ui'
import { DeviceFrame } from './DeviceFrame'
import { PhoneApp } from '../shell/PhoneApp'
import { FRAME_H, FRAME_W, layoutFor, ROLES, type StageLayout as Layout } from './roles'
import { allSteps, stepIndex } from '../../demo/runner'
import { Coach } from './Coach'
import { Welcome } from './Welcome'
import { useCoachUi } from './coachUi'
import './stage.css'

const LazyPanel = lazy(() => import('./DemoPanel').then((m) => ({ default: m.DemoPanel })))
/** The demo panel loads after the phone (it's not needed for first paint). */
function DemoPanel(props: Parameters<typeof LazyPanel>[0]) {
  return <Suspense fallback={null}><LazyPanel {...props} /></Suspense>
}

const PANEL_W = 360
const PAD = 24
const GAP = 32
const LABEL_H = 36

/**
 * Scale that fits a frame (plus its role label) inside the measured stage with PAD on every side.
 * Floored to 3 decimals so sub-pixel rounding can never push the bottom corners off screen.
 */
const fitScale = (availW: number, availH: number) =>
  Math.max(0.3, Math.floor(Math.min(1, availW / FRAME_W, (availH - PAD * 2 - LABEL_H) / FRAME_H) * 1000) / 1000)

/** Device stage (R12): two phones ≥ 1280, one phone + switcher ≥ 768, full screen below. */
export function Stage() {
  // Measure the stage element itself (not window.innerHeight), so browser chrome, zoom
  // and dvh changes are all accounted for.
  const ref = useRef<HTMLDivElement>(null)
  const { w, h } = useElementSize(ref)
  const clock = time(useClock())
  useClockTicker()
  return (
    <div ref={ref} className="stage-root">
      <StageLayout w={w} h={h} clock={clock} />
      {w > 0 && <Overlays layout={layoutFor(w)} />}
    </div>
  )
}

/** Welcome card + coach marks, above whichever layout is showing. */
function Overlays({ layout }: { layout: Layout }) {
  return <><Welcome /><Coach layout={layout} /></>
}

function StageLayout({ w, h, clock }: { w: number; h: number; clock: string }) {
  const focus = useHood((s) => s.prefs.currentRole)
  const setRole = useHood((s) => s.setRole)
  const dimOthers = useHood((s) => (s.prefs.demoMode ?? 'guided') === 'guided' && !!s.prefs.demoStep && s.prefs.currentRole !== 'ramesh')
  // Wait for the first measurement, so phones mount once in the right layout (deep links, route requests).
  if (!w) return null
  const layout = layoutFor(w)
  if (layout === 'dual') {
    const scale = fitScale((w - PAD * 2 - PANEL_W - GAP * 2) / 2, h)
    return (
      <div className="stage stage--dual">
        <div className="stage__phones" style={{ gap: GAP }}>
          {(['riya', 'srinivasan'] as const).map((id) => (
            <div key={id} className={`device-focus${focus === id ? ' is-focused' : dimOthers ? ' is-dim' : ''}`} onPointerDownCapture={() => { if (focus !== id) setRole(id) }}>
              <DeviceFrame scale={scale} time={clock} label={<RoleLabel role={id} />}>
                <MemoryRouter initialEntries={[ROLES[id].initialRoute]}>
                  <PhoneApp role={id} />
                </MemoryRouter>
              </DeviceFrame>
            </div>
          ))}
        </div>
        <aside className="stage__panel" style={{ width: PANEL_W, height: FRAME_H * scale + LABEL_H }}>
          <DemoPanel layout="dual" />
        </aside>
      </div>
    )
  }

  return <SingleStage layout={layout} clock={clock} w={w} h={h} />
}

function SingleStage({ layout, clock, w, h }: { layout: 'single' | 'mobile'; clock: string; w: number; h: number }) {
  const role = useHood((s) => s.prefs.currentRole)
  const path = useHashPath()
  const lastRoute = useRef<Partial<Record<DemoRole, string>>>({})
  const lastPath = useRef(path)
  const shownRole = useRef(role)
  const demoOpen = useCoachUi((s) => s.sheetOpen)
  const setDemoOpen = (v: boolean) => useCoachUi.getState().set({ sheetOpen: v })

  // Each role keeps its own place: switching saves where this phone was and restores the other's.
  useEffect(() => {
    if (shownRole.current !== role) {
      lastRoute.current[shownRole.current] = lastPath.current
      shownRole.current = role
      window.location.hash = '#' + (lastRoute.current[role] ?? ROLES[role].initialRoute)
      return
    }
    lastPath.current = path
  }, [role, path])

  const phone = (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={role}
        className="handoff"
        initial={{ opacity: 0, x: 24, scale: 0.98 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        exit={{ opacity: 0, x: -24, scale: 0.98 }}
        transition={{ duration: 0.24, ease: [0.2, 0.8, 0.2, 1] }}
      >
        <HashRouter>
          <PhoneApp role={role} />
        </HashRouter>
      </motion.div>
    </AnimatePresence>
  )

  if (layout === 'mobile') {
    return (
      <div className="stage stage--mobile">
        <Surface className="surface--strip">
          <DemoStrip onOpen={() => setDemoOpen(true)} />
          {phone}
          <Sheet open={demoOpen} onClose={() => setDemoOpen(false)} title="Guided demo">
            <DemoPanel layout="mobile" onRolePicked={() => setDemoOpen(false)} />
          </Sheet>
        </Surface>
      </div>
    )
  }

  const scale = fitScale(w - PAD * 2 - 320 - GAP, h)
  const panelW = Math.min(PANEL_W, Math.max(300, w - PAD * 2 - GAP - FRAME_W * scale))
  return (
    <div className="stage stage--single">
      <DeviceFrame scale={scale} time={clock} label={<RoleLabel role={role} />}>
        {phone}
      </DeviceFrame>
      <aside className="stage__panel" style={{ width: panelW, height: FRAME_H * scale + LABEL_H }}>
        <DemoPanel layout="single" />
      </aside>
    </div>
  )
}

/** Mobile (A4): a slim strip at the top with the Demo button. It takes layout space, so it never covers content. */
function DemoStrip({ onOpen }: { onOpen: () => void }) {
  const role = useHood((s) => s.prefs.currentRole)
  const step = useHood((s) => ((s.prefs.demoMode ?? 'guided') === 'guided' ? s.prefs.demoStep : undefined))
  const minimised = useCoachUi((s) => s.minimised)
  return (
    <div className="demo-strip">
      <span className="demo-strip__label"><b>{ROLES[role].name}'s phone</b> · Hood Library concept</span>
      {step && minimised && (
        <button className="demo-strip__btn demo-strip__btn--resume" onClick={() => useCoachUi.getState().set({ minimised: false })}>
          Step {stepIndex(step) + 1}/{allSteps.length}
        </button>
      )}
      <button className="demo-strip__btn" onClick={onOpen} aria-haspopup="dialog"><SlidersHorizontalIcon size={14} weight="bold" /> Demo</button>
    </div>
  )
}

function RoleLabel({ role }: { role: DemoRole }) {
  const r = ROLES[role]
  return (
    <span className={`role-label role-label--${role}`}>
      <span className="role-label__dot" />
      <b>{r.name}</b> · {r.role} · {r.flat}
    </span>
  )
}
