import { useEffect, useRef, useState } from 'react'
import { HashRouter, MemoryRouter } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { SlidersHorizontalIcon } from '@phosphor-icons/react'
import type { DemoRole } from '../../domain/types'
import { useClock, useClockTicker } from '../../store/hooks'
import { time } from '../../lib/format'
import { useHashPath } from '../../lib/useHashPath'
import { useElementSize } from '../../lib/useElementSize'
import { Sheet, Surface } from '../../ui'
import { DeviceFrame } from './DeviceFrame'
import { DemoPanel } from './DemoPanel'
import { PhoneRoutes } from './PhoneRoutes'
import { FRAME_H, FRAME_W, layoutFor, ROLES } from './roles'
import './stage.css'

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
    </div>
  )
}

function StageLayout({ w, h, clock }: { w: number; h: number; clock: string }) {
  const layout = layoutFor(w)
  if (layout === 'dual') {
    const scale = fitScale((w - PAD * 2 - PANEL_W - GAP * 2) / 2, h)
    return (
      <div className="stage stage--dual">
        <div className="stage__phones" style={{ gap: GAP }}>
          {(['riya', 'srinivasan'] as const).map((id) => (
            <DeviceFrame key={id} scale={scale} time={clock} label={<RoleLabel role={id} />}>
              <MemoryRouter initialEntries={[ROLES[id].initialRoute]}>
                <PhoneRoutes role={id} />
              </MemoryRouter>
            </DeviceFrame>
          ))}
        </div>
        <aside className="stage__panel" style={{ width: PANEL_W, height: FRAME_H * scale + LABEL_H }}>
          <DemoPanel />
        </aside>
      </div>
    )
  }

  return <SingleStage layout={layout} clock={clock} w={w} h={h} />
}

function SingleStage({ layout, clock, w, h }: { layout: 'single' | 'mobile'; clock: string; w: number; h: number }) {
  const [role, setRole] = useState<DemoRole>('riya')
  const path = useHashPath()
  const lastRoute = useRef<Partial<Record<DemoRole, string>>>({})
  const [demoOpen, setDemoOpen] = useState(false)

  useEffect(() => { lastRoute.current[role] = path }, [path, role])

  const switchRole = (r: DemoRole) => {
    if (r === role) return
    lastRoute.current[role] = path
    setRole(r)
    window.location.hash = '#' + (lastRoute.current[r] ?? ROLES[r].initialRoute)
    setDemoOpen(false)
  }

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
          <PhoneRoutes role={role} />
        </HashRouter>
      </motion.div>
    </AnimatePresence>
  )

  if (layout === 'mobile') {
    return (
      <div className="stage stage--mobile">
        <Surface>
          {phone}
          <button className="demo-pill" onClick={() => setDemoOpen(true)}>
            <SlidersHorizontalIcon size={16} weight="bold" /> Demo
            <span className="demo-pill__who">{ROLES[role].name}</span>
          </button>
          <Sheet open={demoOpen} onClose={() => setDemoOpen(false)} title="Guided demo">
            <DemoPanel role={role} onRole={switchRole} />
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
        <DemoPanel role={role} onRole={switchRole} />
      </aside>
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
