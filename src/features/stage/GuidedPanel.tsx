import { useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, m as motion } from 'motion/react'
import { ArrowCounterClockwiseIcon, BookOpenTextIcon, PlayIcon, XIcon } from '@phosphor-icons/react'
import clsx from 'clsx'
import { demoScript } from '../../demo/script'
import { allSteps, chapterOf, skipTour, startTour, stepIndex } from '../../demo/runner'
import { goToStep } from './Coach'
import { useCoachUi } from './coachUi'
import { useHood } from '../../store/useHood'
import { Segmented } from '../../ui'

/**
 * Guided demo, panel side (P15): the narration now lives in coach-mark bubbles on the phone
 * (Coach.tsx). The panel keeps the mode, progress, the chapter list and Restart.
 */
export function GuidedPanel({ onStep }: { onStep?: () => void }) {
  const mode = useHood((s) => s.prefs.demoMode ?? 'guided')
  const current = useHood((s) => s.prefs.demoStep)
  const minimised = useCoachUi((s) => s.minimised)
  const started = !!current
  const idx = stepIndex(current)
  const chapter = chapterOf(allSteps[idx].id)
  const jump = (i: number) => { goToStep(i); onStep?.() }
  const restart = () => { startTour(); onStep?.() }
  const setMode = (m: 'guided' | 'free') => { if (m === 'free') skipTour(); else useHood.getState().setDemo({ mode: 'guided' }) }

  return (
    <section className="panel__sec guided">
      <Segmented id="demo-mode" value={mode} onChange={setMode} options={[{ key: 'guided', label: 'Guided' }, { key: 'free', label: 'Free explore' }]} />
      {mode === 'guided' && !started && (
        <div className="guided__intro">
          <b>About 3 minutes, {demoScript.length} chapters</b>
          <p className="t-caption t-muted">Riya borrows Mr. Srinivasan's drill through the Tower B desk. Tips appear on the phone; press Next, or "Do it for me". Every step also works by hand.</p>
          <button className="guided__start" onClick={restart} data-demo="guided-start-panel"><PlayIcon size={16} weight="fill" /> Start the guided demo</button>
        </div>
      )}
      {mode === 'guided' && started && (
        <>
          <div className="guided__meta">
            <span className="t-micro">Chapter {chapter?.id} · {chapter?.title}</span>
            <span className="t-caption t-muted tnum">Step {idx + 1} of {allSteps.length}</span>
          </div>
          <div className="guided__bar"><motion.span animate={{ width: ((idx + 1) / allSteps.length) * 100 + "%" }} transition={{ duration: 0.35 }} /></div>
          {minimised && <button className="guided__start" onClick={() => { useCoachUi.getState().set({ minimised: false }); onStep?.() }}>Show step {idx + 1} on the phone</button>}
          <ol className="guided__chapters">
            {demoScript.map((c) => {
              const first = stepIndex(c.steps[0].id)
              const last = stepIndex(c.steps[c.steps.length - 1].id)
              const state = idx > last ? 'done' : idx >= first ? 'current' : 'todo'
              return (
                <li key={c.id}>
                  <button className={clsx('guided__ch', 'is-' + state)} onClick={() => jump(first)}>
                    <span className="guided__num tnum">{c.id}</span><span>{c.title}</span>
                  </button>
                </li>
              )
            })}
          </ol>
          <button className="guided__again t-caption" onClick={restart}><ArrowCounterClockwiseIcon size={14} /> Restart demo</button>
        </>
      )}
      {mode === 'free' && (
        <div className="guided__free">
          <p className="t-caption t-muted">Everything works without the guide. Switch phones, jump the clock, try the scenarios below.</p>
          <button className="guided__again t-caption" onClick={restart}><ArrowCounterClockwiseIcon size={14} /> Restart the guided demo</button>
        </div>
      )}
    </section>
  )
}

/** "Research in 60 seconds" (builder/01): problem, five insights, key decisions. */
export function ResearchButton() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button className="panel__link" onClick={() => setOpen(true)}><BookOpenTextIcon size={16} /> Research in 60 s</button>
      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.div className="research" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
              <motion.div className="research__card" role="dialog" aria-modal aria-label="Research in 60 seconds" initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 12, opacity: 0 }} onClick={(e) => e.stopPropagation()}>
                <button className="research__x" onClick={() => setOpen(false)} aria-label="Close"><XIcon size={18} /></button>
                <span className="t-micro panel__eyebrow">Research in 60 seconds</span>
                <h2 className="t-h1">Lending fails on structure, not trust</h2>
                <p className="t-body">Neighbours already trust each other enough to lend. Loans fail because availability, timing, condition and return live in WhatsApp and memory: the <b>borrower carries the uncertainty</b>, the <b>lender carries the risk</b>, and <b>both carry the awkwardness</b>. A ₹500–5,000 item loses to a 10-minute delivery app because the hassle costs more than the item.</p>
                <h3 className="t-h2">Five insights → five moves</h3>
                <ol className="research__list">
                  <li><b>Certainty is scarce, not items.</b> Borrowers quit after one try because of uncertainty (Peerby study). → Slots, availability on every card, backup owners.</li>
                  <li><b>Lending is reactive.</b> Nobody lists in advance for a favour. → Ask the society + lazy listing (tick, list only when asked).</li>
                  <li><b>A loan is a parcel that comes back.</b> NoBrokerHood already runs OTP parcel handovers. → Security-desk handover, no meeting needed.</li>
                  <li><b>Money changes the relationship.</b> Fines raised lateness (Gneezy &amp; Rustichini 2000). → Free by default, no late fines, deposit held not paid.</li>
                  <li><b>Neighbours need a referee, not ratings.</b> Photos moved bookings, stars didn't (Ert et al. 2016). → Matched photos at both ends, behaviour not stars.</li>
                </ol>
                <h3 className="t-h2">Decisions to look for</h3>
                <p className="t-caption">D1 inside NoBrokerHood · D3 Explore + Ask · D4 lazy listing · D5 desk by default · D6 ghost-overlay photos · D7 UPI Reserve Pay deposit · D8 no fines · D11 behaviour not stars · D15 flat hidden until yes · R4 anonymous declines · R9 least money first · R13 quiet NoBroker services.</p>
                <p className="t-caption t-muted">Personas are assumptions; sources and full reasoning are in the repo's builder docs.</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  )
}
