import { createPortal } from 'react-dom'
import { AnimatePresence, m as motion } from 'motion/react'
import { CompassIcon, PlayIcon } from '@phosphor-icons/react'
import { copy } from '../../content/copy'
import { skipTour, startTour } from '../../demo/runner'
import { Avatar } from '../../ui'
import { ROLE_ORDER, ROLES } from './roles'
import { markWelcomeSeen, useCoachUi } from './coachUi'

/** P15 A1: the first thing a reviewer sees, on every screen size. Answered once per session. */
export function Welcome() {
  const open = useCoachUi((s) => s.welcome)
  const start = () => { markWelcomeSeen(); startTour() }
  const explore = () => { markWelcomeSeen(); skipTour() }
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="welcome" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          <motion.div
            className="welcome__card" role="dialog" aria-modal aria-labelledby="welcome-title"
            initial={{ y: 20, opacity: 0, scale: 0.97 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 10, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
          >
            <div className="welcome__people" aria-hidden>
              {ROLE_ORDER.map((r) => <Avatar key={r} name={ROLES[r].name} src={ROLES[r].avatar} size={44} />)}
            </div>
            <span className="welcome__eyebrow">Hood Library · concept prototype</span>
            <h1 id="welcome-title" className="welcome__title">Riya needs a drill on Saturday. She shouldn't have to buy one.</h1>
            <p className="welcome__line">A 3-minute walk through one borrow, on Riya's and her neighbour's phones. No real payments.</p>
            <div className="welcome__btns">
              <button className="welcome__start" onClick={start} autoFocus data-demo="guided-start"><PlayIcon size={18} weight="fill" /> Start guided demo</button>
              <button className="welcome__free" onClick={explore}><CompassIcon size={18} /> Explore freely</button>
            </div>
            <p className="welcome__concept">{copy.brand.concept}</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
