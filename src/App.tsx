import { lazy, Suspense } from 'react'
import { LazyMotion, MotionConfig } from 'motion/react'
import { useHashPath } from './lib/useHashPath'
import { Stage } from './features/stage/Stage'

const KitPage = lazy(() => import('./features/kit/KitPage'))
const WireframesPage = lazy(() => import('./features/wireframes/WireframesPage'))
const loadFeatures = () => import('./lib/motionFeatures').then((m) => m.default)

/**
 * Top level. `/#/kit` and `/#/wireframes` are full-page routes.
 * Everything else is the device stage. Each phone owns its own router
 * (MemoryRouter in the two-phone layout, HashRouter in the single-phone layout),
 * so we never nest routers here.
 * Motion: lightweight `m` components; animation features load after first paint;
 * `reducedMotion="user"` honours prefers-reduced-motion.
 */
export default function App() {
  const path = useHashPath()
  const page = path.startsWith('/kit')
    ? <Suspense fallback={null}><KitPage /></Suspense>
    : path.startsWith('/wireframes')
      ? <Suspense fallback={null}><WireframesPage /></Suspense>
      : <Stage />
  return (
    <LazyMotion features={loadFeatures}>
      <MotionConfig reducedMotion="user">{page}</MotionConfig>
    </LazyMotion>
  )
}
