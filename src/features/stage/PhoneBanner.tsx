import { AnimatePresence, motion } from 'motion/react'
import { useNavigate } from 'react-router'
import type { DemoRole } from '../../domain/types'
import { useBanner } from '../../store/banners'
import { useHood } from '../../store/useHood'
import { LockScreenPush } from '../../ui'

/**
 * In-app push banner for one phone: shows notifications addressed to this phone's person
 * as they happen (e.g. Srinivasan approves → Riya's phone shows "Approved!").
 * Tapping opens the linked screen and marks it read.
 */
export function PhoneBanner({ role }: { role: DemoRole }) {
  const [banner, dismiss] = useBanner(role === 'ramesh' ? undefined : role)
  const navigate = useNavigate()
  return (
    <div className="phone-banner" aria-live="polite">
      <AnimatePresence>
        {banner && (
          <motion.div key={banner.id} exit={{ opacity: 0, y: -16, transition: { duration: 0.18 } }}>
            <LockScreenPush
              title={banner.title}
              body={banner.body}
              onClick={() => { useHood.getState().markRead(banner.id); dismiss(); navigate(banner.link) }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
