import { useLocation, useNavigate, useOutlet } from 'react-router'
import { AnimatePresence, m as motion } from 'motion/react'
import { BellSimpleIcon, ChatsCircleIcon, CompassIcon, HandshakeIcon, UserIcon } from '@phosphor-icons/react'
import { IconButton, TabBar, type TabItem } from '../../ui'
import { useAsksICanHelp, useOwnerActionCount, useUnreadCount } from '../../store/hooks'
import { TAB_PATHS, tabFor, type TabKey } from './nav'
import { useMeHere } from './phoneRole'
import { ScrollScope, useNavDir } from './ScreenStack'

/**
 * Library tab layout: the active tab's screen above a persistent tab bar.
 * Tabs crossfade (no slide) and each tab remembers its scroll position.
 */
export function LibraryTabs() {
  const location = useLocation()
  const navigate = useNavigate()
  const outlet = useOutlet()
  const dir = useNavDir()
  const me = useMeHere()
  const requests = useOwnerActionCount(me.id)
  const asks = useAsksICanHelp(me.id).length
  const active = tabFor(location.pathname) ?? 'explore'

  const items: TabItem<TabKey>[] = [
    { key: 'explore', label: 'Explore', icon: CompassIcon },
    { key: 'ask', label: 'Ask', icon: ChatsCircleIcon, badge: asks || undefined },
    { key: 'loans', label: 'My Loans', icon: HandshakeIcon, badge: requests || undefined },
    { key: 'profile', label: 'Profile', icon: UserIcon },
  ]

  const go = (k: TabKey) => {
    if (k === active) return
    // Lending requests are what the badge counts, so open that side.
    const to = k === 'loans' && requests ? `${TAB_PATHS.loans}?tab=lending` : TAB_PATHS[k]
    navigate(to, { replace: true })
  }

  return (
    <div className="tabs-layout">
      <div className="tabs-layout__content">
        <AnimatePresence initial={false}>
          <motion.div
            key={active}
            className="tabs-layout__pane"
            layoutRoot
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
          >
            <ScrollScope id={location.pathname} restore={dir !== 'forward' && dir !== 'up'}>{outlet}</ScrollScope>
          </motion.div>
        </AnimatePresence>
      </div>
      <TabBar layoutId="library-tab" active={active} onChange={go} items={items} />
    </div>
  )
}

/** Bell with an unread dot → Notifications inbox. */
export function BellButton({ tone = 'plain' }: { tone?: 'plain' | 'soft' | 'glass' }) {
  const me = useMeHere()
  const unread = useUnreadCount(me.id)
  const navigate = useNavigate()
  return (
    <IconButton
      icon={BellSimpleIcon}
      label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
      badge={unread > 0}
      tone={tone}
      data-demo="bell"
      onClick={() => navigate('/library/notifications')}
    />
  )
}
