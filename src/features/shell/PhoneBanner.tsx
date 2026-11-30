import { AnimatePresence, m as motion } from 'motion/react'
import { useNavigate } from 'react-router'
import type { DemoRole } from '../../domain/types'
import { useBanner } from '../../store/banners'
import { useClock } from '../../store/hooks'
import { useHood } from '../../store/useHood'
import { time } from '../../lib/format'
import { LockScreenPush } from '../../ui'

/**
 * In-app push banner for one phone: slides down from the top when a notification for
 * this phone's person arrives (e.g. Srinivasan approves → Riya's phone shows "Approved!").
 * Tap opens the linked screen and marks it read; swipe up dismisses.
 */
export function PhoneBanner({ role }: { role: DemoRole }) {
  const [banner, dismiss] = useBanner(role === 'ramesh' ? undefined : role)
  const navigate = useNavigate()
  const now = useClock()
  return (
    <div className="phone-banner" aria-live="polite">
      <AnimatePresence>
        {banner && (
          <motion.div
            key={banner.id}
            initial={{ y: -120, opacity: 0 }}
            animate={{ y: 0, opacity: 1, transition: { type: 'spring', stiffness: 380, damping: 32 } }}
            exit={{ y: -120, opacity: 0, transition: { duration: 0.22, ease: [0.4, 0, 1, 1] } }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.6, bottom: 0.1 }}
            onDragEnd={(_, info) => { if (info.offset.y < -24) dismiss() }}
          >
            <LockScreenPush
              title={banner.title}
              body={banner.body}
              time={banner.at === now ? 'now' : time(banner.at)}
              onClick={() => { useHood.getState().markRead(banner.id); dismiss(); navigate(banner.link) }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
