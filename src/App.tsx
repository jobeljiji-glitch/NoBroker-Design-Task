import { lazy, Suspense } from 'react'
import { useHashPath } from './lib/useHashPath'
import { Stage } from './features/stage/Stage'

const KitPage = lazy(() => import('./features/kit/KitPage'))
const WireframesPage = lazy(() => import('./features/wireframes/WireframesPage'))

/**
 * Top level. `/#/kit` and `/#/wireframes` are full-page routes.
 * Everything else is the device stage. Each phone owns its own router
 * (MemoryRouter in the two-phone layout, HashRouter in the single-phone layout),
 * so we never nest routers here.
 */
export default function App() {
  const path = useHashPath()
  if (path.startsWith('/kit')) return <Suspense fallback={null}><KitPage /></Suspense>
  if (path.startsWith('/wireframes')) return <Suspense fallback={null}><WireframesPage /></Suspense>
  return <Stage />
}
