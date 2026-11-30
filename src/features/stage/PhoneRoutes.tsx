import { Route, Routes } from 'react-router'
import type { DemoRole } from '../../domain/types'
import { RiyaPreview, SrinivasanPreview, GuardPreview, RoutePending } from './previews'
import { PhoneBanner } from './PhoneBanner'

/**
 * Routes rendered inside one phone. The same tree runs under a MemoryRouter
 * (two-phone stage) or the HashRouter (single phone). P04 replaces the previews
 * with the real NoBrokerHood shell and Library tabs.
 */
export function PhoneRoutes({ role }: { role: DemoRole }) {
  return (
    <>
      <Routes>
        <Route path="/" element={role === 'ramesh' ? <GuardPreview /> : <RiyaPreview role={role} />} />
        <Route path="/guard" element={<GuardPreview />} />
        <Route path="/library/loans" element={<SrinivasanPreview />} />
        <Route path="*" element={<RoutePending />} />
      </Routes>
      <PhoneBanner role={role} />
    </>
  )
}
