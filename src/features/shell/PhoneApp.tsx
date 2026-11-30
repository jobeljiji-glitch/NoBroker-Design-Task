import { Route, Routes } from 'react-router'
import { LayoutGroup } from 'motion/react'
import type { DemoRole } from '../../domain/types'
import { NbhHome } from '../home/NbhHome'
import { GuardHome } from '../guard/GuardHome'
import { ExploreScreen } from '../explore/ExploreScreen'
import { SearchScreen } from '../explore/SearchScreen'
import { CategoryScreen } from '../explore/CategoryScreen'
import { BundleScreen } from '../explore/BundleScreen'
import { ItemScreen } from '../item/ItemScreen'
import { BookScreen } from '../book/BookScreen'
import { ReviewScreen } from '../book/ReviewScreen'
import { LoanScreen } from '../loan/LoanScreen'
import { PickupScreen } from '../pickup/PickupScreen'
import { ReturnScreen } from '../onloan/ReturnScreen'
import { IssueScreen } from '../issue/IssueScreen'
import { SupportScreen } from '../issue/SupportScreen'
import { AskTab } from '../ask/AskTab'
import { AskComposer } from '../ask/AskComposer'
import { AskLive } from '../ask/AskLive'
import { StarterScreen } from '../lend/StarterScreen'
import { ListingFlow } from '../lend/ListingFlow'
import { LoansTab } from '../loans/LoansTab'
import { ProfileTab } from '../profile/ProfileTab'
import { NotificationsScreen } from '../notifications/NotificationsScreen'
import { PhoneBanner } from './PhoneBanner'
import { LibraryTabs } from './LibraryTabs'
import { PhoneRoleContext } from './phoneRole'
import { RoutePending } from './RoutePending'
import { ScreenStack } from './ScreenStack'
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
