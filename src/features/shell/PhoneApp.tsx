import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import { LayoutGroup } from 'motion/react'
import type { DemoRole } from '../../domain/types'
import { NbhHome } from '../home/NbhHome'
import { GuardHome } from '../guard/GuardHome'
import { ExploreScreen } from '../explore/ExploreScreen'
import { AskTab } from '../ask/AskTab'
import { LoansTab } from '../loans/LoansTab'
import { ProfileTab } from '../profile/ProfileTab'
import { PhoneBanner } from './PhoneBanner'
import { LibraryTabs } from './LibraryTabs'
import { PhoneRoleContext } from './phoneRole'
import { RoutePending } from './RoutePending'
import { ScreenStack } from './ScreenStack'

// Screens beyond the home and tab roots load on demand (first paint stays small).
const SearchScreen = lazy(() => import('../explore/SearchScreen').then((m) => ({ default: m.SearchScreen })))
const CategoryScreen = lazy(() => import('../explore/CategoryScreen').then((m) => ({ default: m.CategoryScreen })))
const BundleScreen = lazy(() => import('../explore/BundleScreen').then((m) => ({ default: m.BundleScreen })))
const ItemScreen = lazy(() => import('../item/ItemScreen').then((m) => ({ default: m.ItemScreen })))
const BookScreen = lazy(() => import('../book/BookScreen').then((m) => ({ default: m.BookScreen })))
const ReviewScreen = lazy(() => import('../book/ReviewScreen').then((m) => ({ default: m.ReviewScreen })))
const LoanScreen = lazy(() => import('../loan/LoanScreen').then((m) => ({ default: m.LoanScreen })))
const PickupScreen = lazy(() => import('../pickup/PickupScreen').then((m) => ({ default: m.PickupScreen })))
const ReturnScreen = lazy(() => import('../onloan/ReturnScreen').then((m) => ({ default: m.ReturnScreen })))
const IssueScreen = lazy(() => import('../issue/IssueScreen').then((m) => ({ default: m.IssueScreen })))
const SupportScreen = lazy(() => import('../issue/SupportScreen').then((m) => ({ default: m.SupportScreen })))
const AskComposer = lazy(() => import('../ask/AskComposer').then((m) => ({ default: m.AskComposer })))
const AskLive = lazy(() => import('../ask/AskLive').then((m) => ({ default: m.AskLive })))
const StarterScreen = lazy(() => import('../lend/StarterScreen').then((m) => ({ default: m.StarterScreen })))
const ListingFlow = lazy(() => import('../lend/ListingFlow').then((m) => ({ default: m.ListingFlow })))
const NotificationsScreen = lazy(() => import('../notifications/NotificationsScreen').then((m) => ({ default: m.NotificationsScreen })))
import { useRouteRequests } from './navBus'
import './shell.css'

/**
 * Everything inside one phone. The same tree runs under a MemoryRouter (two-phone stage)
 * or the HashRouter (single phone). The role decides who "me" is; Ramesh gets the guard app.
 */
export function PhoneApp({ role }: { role: DemoRole }) {
  return (
    <PhoneRoleContext.Provider value={role}>
      {/* Namespaces motion layoutIds (tab pill, segmented thumb) per phone. */}
      <div className="phone-root" data-phone={role}>
      <LayoutGroup id={`phone-${role}`}>
        <ScreenStack
          render={(location) => (
            <Suspense fallback={<ScreenFallback />}>
            <Routes location={location}>
              <Route path="/" element={role === 'ramesh' ? <GuardHome /> : <NbhHome />} />
              <Route path="/guard" element={<GuardHome />} />
              <Route path="/library" element={<LibraryTabs />}>
                <Route index element={<ExploreScreen />} />
                <Route path="ask" element={<AskTab />} />
                <Route path="loans" element={<LoansTab />} />
                <Route path="profile" element={<ProfileTab />} />
              </Route>
              <Route path="/library/notifications" element={<NotificationsScreen />} />
              <Route path="/library/ask/new" element={<AskComposer />} />
              <Route path="/library/ask/:id" element={<AskLive />} />
              <Route path="/library/lend/start" element={<StarterScreen />} />
              <Route path="/library/lend/new" element={<ListingFlow />} />
              <Route path="/library/search" element={<SearchScreen />} />
              <Route path="/library/category/:id" element={<CategoryScreen />} />
              <Route path="/library/bundle/:id" element={<BundleScreen />} />
              <Route path="/library/item/:id" element={<ItemScreen />} />
              <Route path="/library/item/:id/book" element={<BookScreen />} />
              <Route path="/library/item/:id/review" element={<ReviewScreen />} />
              <Route path="/library/loan/:id" element={<LoanScreen />} />
              <Route path="/library/loan/:id/pickup" element={<PickupScreen />} />
              <Route path="/library/loan/:id/return" element={<ReturnScreen />} />
              <Route path="/library/loan/:id/issue" element={<IssueScreen />} />
              <Route path="/library/loan/:id/support" element={<SupportScreen />} />
              <Route path="/library/lend/request/:id" element={<LoanScreen />} />
              <Route path="*" element={<RoutePending />} />
            </Routes>
            </Suspense>
          )}
        />
        <PhoneBanner role={role} />
        <RouteRequests role={role} />
      </LayoutGroup>
      </div>
    </PhoneRoleContext.Provider>
  )
}

/** Applies route requests from the demo panel to this phone. */
function RouteRequests({ role }: { role: DemoRole }) {
  useRouteRequests(role)
  return null
}

/** Shown for a moment while a screen's code loads. */
function ScreenFallback() {
  return <div className="screen-fallback" aria-busy="true" />
}
