import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation, useNavigationType, type Location } from 'react-router'
import { AnimatePresence, m as motion, type Variants } from 'motion/react'
import { HistoryDepthContext, presentationFor, type NavState, type Presentation } from './nav'

/** forward/back = push/pop slide · up/down = modal slide · none = tab switch (no stack move). */
export type NavDir = 'forward' | 'back' | 'up' | 'down' | 'none'

const NavDirContext = createContext<NavDir>('none')
/** Direction of the navigation that produced the current screen. */
export const useNavDir = () => useContext(NavDirContext)

const ScrollMemoryContext = createContext<Map<string, number>>(new Map())

const EASE = [0.2, 0.8, 0.2, 1] as const
const variants: Variants = {
  enter: (d: NavDir) =>
    d === 'forward' ? { x: '100%', y: 0, zIndex: 2 }
      : d === 'back' ? { x: '-28%', y: 0, zIndex: 1 }
        : d === 'up' ? { x: 0, y: '100%', zIndex: 3 }
          : { x: 0, y: 0, zIndex: 1 },
  center: { x: 0, y: 0, transitionEnd: { zIndex: 1 } },
  exit: (d: NavDir) =>
    d === 'forward' ? { x: '-28%', zIndex: 1 }
      : d === 'back' ? { x: '100%', zIndex: 2 }
        : d === 'down' ? { y: '100%', zIndex: 3 }
          : { zIndex: 0 },
}

interface Track { key: string; depth: number; dir: NavDir; pres: Presentation }

/**
 * The phone's screen stack. Each screen is keyed by its path (all four tab roots share
 * one key, so switching tabs doesn't slide the whole screen). The exiting screen keeps
 * rendering its own (old) location while it animates out.
 */
export function ScreenStack({ render }: { render: (location: Location) => ReactNode }) {
  const location = useLocation()
  const navType = useNavigationType()
  const pres = presentationFor(location.pathname)
  const [memory] = useState(() => new Map<string, number>())
  const [track, setTrack] = useState<Track>({ key: location.key, depth: 0, dir: 'none', pres })

  // Derive direction + history depth when the location changes (state-from-props pattern).
  let current = track
  if (track.key !== location.key) {
    const back = navType === 'POP' || (location.state as NavState | null)?.dir === 'back'
    const dir: NavDir =
      pres === 'tabs' && track.pres === 'tabs' ? 'none'
        : !back && pres === 'modal' ? 'up'
          : back && track.pres === 'modal' ? 'down'
            : back ? 'back' : 'forward'
    const depth = navType === 'PUSH' ? track.depth + 1 : navType === 'POP' ? Math.max(0, track.depth - 1) : track.depth
    current = { key: location.key, depth, dir, pres }
    setTrack(current)
  }

  const groupKey = pres === 'tabs' ? 'tabs' : location.pathname
  const restore = current.dir === 'back' || current.dir === 'down'

  return (
    <HistoryDepthContext.Provider value={current.depth}>
      <NavDirContext.Provider value={current.dir}>
        <ScrollMemoryContext.Provider value={memory}>
          <div className="stack">
            <AnimatePresence initial={false} custom={current.dir}>
              <motion.div
                key={groupKey}
                className="stack__screen"
                layoutRoot
                custom={current.dir}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.34, ease: EASE }}
              >
                {pres === 'tabs'
                  ? render(location)
                  : <ScrollScope id={location.pathname + location.search} restore={restore}>{render(location)}</ScrollScope>}
              </motion.div>
            </AnimatePresence>
          </div>
        </ScrollMemoryContext.Provider>
      </NavDirContext.Provider>
    </HistoryDepthContext.Provider>
  )
}

/**
 * Remembers the scroll position of the `.screen__body` inside it under `id`, and restores
 * it on mount when `restore` is set (going back, switching tabs). A fresh push starts at the top.
 */
export function ScrollScope({ id, restore, children }: { id: string; restore: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const memory = useContext(ScrollMemoryContext)
  const restoreAtMount = useRef(restore)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const body = el.querySelector<HTMLElement>('.screen__body')
    const saved = memory.get(id)
    if (restoreAtMount.current && body && saved) body.scrollTop = saved
    else memory.delete(id)
    const onScroll = (e: Event) => {
      const t = e.target
      if (t instanceof HTMLElement && t.classList.contains('screen__body')) memory.set(id, t.scrollTop)
    }
    el.addEventListener('scroll', onScroll, true)
    return () => el.removeEventListener('scroll', onScroll, true)
  }, [id, memory])
  return <div ref={ref} className="scroll-scope">{children}</div>
}
