import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, m as motion } from 'motion/react'
import { ArrowLeftIcon, ArrowRightIcon, BookOpenTextIcon, LightbulbIcon, MagicWandIcon, PlayIcon, XIcon } from '@phosphor-icons/react'
import clsx from 'clsx'
import { demoScript } from '../../demo/script'
import { allSteps, chapterOf, doForMe, enterStep, pulse, stepIndex } from '../../demo/runner'
import { useHood } from '../../store/useHood'
import { requestRoute } from '../shell/navBus'
import { LockScreenPush, Segmented, useToast } from '../../ui'
import { ROLES } from './roles'

/** Reads `#/?step=3.2` once (deep link into the guided demo). */
const deepLinkStep = () => {
  const q = window.location.hash.split('?')[1]
  return q ? new URLSearchParams(q).get('step') ?? undefined : undefined
}

/**
 * Guided demo (P12, builder/06): the current step with narration and the decision behind it,
 * Back / Next / "Do it for me", chapter progress, ← → keys, deep links. Free explore hides the script.
 */
export function GuidedPanel({ onStep }: { onStep?: () => void }) {
  const mode = useHood((s) => s.prefs.demoMode ?? 'guided')
  const current = useHood((s) => s.prefs.demoStep)
  const toast = useToast()
  const [done, setDone] = useState<Record<string, boolean>>({})
  const started = !!current
  const idx = stepIndex(current)
  const step = allSteps[idx]
  const chapter = chapterOf(step.id)
  const linked = useRef(false)

  const go = (i: number) => {
    const st = allSteps[Math.min(allSteps.length - 1, Math.max(0, i))]
    enterStep(st)
    onStep?.()
  }

  // deep link #/?step=3.2 (on load and when the hash changes)
  useEffect(() => {
    const apply = (force = false) => {
      const id = deepLinkStep()
      if (id && allSteps.some((s) => s.id === id) && (force || id !== useHood.getState().prefs.demoStep)) {
        useHood.getState().setDemo({ mode: 'guided' })
        enterStep(allSteps[stepIndex(id)])
      }
    }
    const onHash = () => apply()
    if (!linked.current) { linked.current = true; window.setTimeout(() => apply(true), 250) }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // ← → keys
  useEffect(() => {
    if (mode !== 'guided') return
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return
      if (e.key === 'ArrowRight') go(started ? idx + 1 : 0)
      if (e.key === 'ArrowLeft' && started) go(idx - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const doIt = () => {
    const next = doForMe(step)
    if (next) requestRoute(next.role, next.route)
    setDone((d) => ({ ...d, [step.id]: true }))
    if (!step.action?.startsWith('scenario:')) toast({ text: 'Done. Press Next when you\'re ready.', tone: 'success' })
    onStep?.()
  }

  return (
    <section className="panel__sec guided">
      <Segmented id="demo-mode" value={mode} onChange={(m) => useHood.getState().setDemo({ mode: m })} options={[{ key: 'guided', label: 'Guided' }, { key: 'free', label: 'Free explore' }]} />
      {mode === 'guided' && !started && (
        <div className="guided__intro">
          <b>About 4 minutes, 7 chapters</b>
          <p className="t-caption t-muted">Riya borrows Mr. Srinivasan's drill through the Tower B desk. Click Next to follow along, or "Do it for me" on any step. Every step also works by hand on the phones.</p>
          <button className="guided__start" onClick={() => go(0)} data-demo="guided-start"><PlayIcon size={16} weight="fill" /> Start the guided demo</button>
        </div>
      )}
      {mode === 'guided' && started && (
        <>
          <div className="guided__meta">
            <span className="t-micro">Chapter {chapter?.id} · {chapter?.title}</span>
            <span className="t-caption t-muted tnum">{idx + 1} / {allSteps.length}</span>
          </div>
          <div className="guided__bar"><motion.span animate={{ width: `${((idx + 1) / allSteps.length) * 100}%` }} transition={{ duration: 0.35 }} /></div>
          <AnimatePresence mode="wait">
            <motion.div key={step.id} className="guided__card" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
              <span className="guided__who"><span className={`role-dot role-dot--${step.role}`} /> {ROLES[step.role].name}'s phone · step {step.id}</span>
              <h3 className="t-h2">{step.title}</h3>
              <p className="t-body guided__narr">{step.narration}</p>
              {step.why && (
                <p className="guided__why"><LightbulbIcon size={16} weight="fill" /><span><b>{step.why.decision}</b> {step.why.text}</span></p>
              )}
              {step.lockScreen && (
                <div className="guided__push">
                  <span className="t-micro t-muted">{ROLES[step.lockScreen.to].name}'s lock screen</span>
                  <LockScreenPush title={step.lockScreen.title} body={step.lockScreen.body} time="now" />
                </div>
              )}
              {step.guardCard && <p className="t-caption guided__guard">The guard tablet is below. Enter the code there, or let "Do it for me" handle it.</p>}
            </motion.div>
          </AnimatePresence>
          <div className="guided__btns">
            <button className="guided__nav" onClick={() => go(idx - 1)} disabled={idx === 0} aria-label="Back (←)"><ArrowLeftIcon size={18} /></button>
            {step.action && (
              <button className={clsx('guided__do', done[step.id] && 'is-done')} onClick={doIt} data-demo="do-it">
                <MagicWandIcon size={16} weight="fill" /> {done[step.id] ? 'Done' : 'Do it for me'}
              </button>
            )}
            <button className="guided__next" onClick={() => go(idx + 1)} disabled={idx === allSteps.length - 1} data-demo="guided-next">Next <ArrowRightIcon size={16} /></button>
          </div>
          <button className="guided__again t-caption" onClick={() => step.target && pulse(step.role, step.target, 0)}>Where do I tap?</button>
          <ol className="guided__chapters">
            {demoScript.map((c) => {
              const first = stepIndex(c.steps[0].id)
              const last = stepIndex(c.steps[c.steps.length - 1].id)
              const state = idx > last ? 'done' : idx >= first ? 'current' : 'todo'
              return (
                <li key={c.id}>
                  <button className={clsx('guided__ch', `is-${state}`)} onClick={() => go(first)}>
                    <span className="guided__num tnum">{c.id}</span><span>{c.title}</span>
                  </button>
                </li>
              )
            })}
          </ol>
        </>
      )}
      {mode === 'free' && <p className="t-caption t-muted">Everything works without the guide. Switch phones, jump the clock, try the scenarios below. Reset restores the start.</p>}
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
