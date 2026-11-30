import {
  ArrowCounterClockwiseIcon, ClockIcon, FastForwardIcon, InfoIcon, PauseIcon, PlayIcon, SquaresFourIcon, TreeStructureIcon,
} from '@phosphor-icons/react'
import clsx from 'clsx'
import { copy } from '../../content/copy'
import { demoScript } from '../../demo/script'
import { nextMoment } from '../../store/actions'
import type { DemoRole } from '../../domain/types'
import { dayTime, time, HOUR, DAY } from '../../lib/format'
import { useClock } from '../../store/hooks'
import { pickData, useHood } from '../../store/useHood'
import { Avatar, LockScreenPush, Switch, useToast } from '../../ui'
import { GuardDesk } from '../guard/GuardDesk'
import { loadScenario, scenarios } from '../../demo/scenarios'
import { requestRoute } from '../shell/navBus'
import { ROLE_ORDER, ROLES, type StageLayout } from './roles'
import { resetDemo } from './resetDemo'

export function RoleSwitcher({ value, onChange }: { value: DemoRole; onChange: (r: DemoRole) => void }) {
  return (
    <div className="roles" role="radiogroup" aria-label="Whose phone">
      {ROLE_ORDER.map((id) => {
        const r = ROLES[id]
        const on = id === value
        return (
          <button key={id} role="radio" aria-checked={on} className={clsx('roles__opt', on && 'is-active')} onClick={() => onChange(id)}>
            <Avatar name={r.name} src={r.avatar} size={28} />
            <span className="roles__text"><b>{r.name}</b><span>{r.role}</span></span>
          </button>
        )
      })}
    </div>
  )
}

/** Simulated clock: day + time, run/pause, +1 h, +1 day, skip to the next scheduled moment. */
function ClockControls() {
  const now = useClock()
  const running = useHood((s) => s.prefs.clockRunning)
  const next = useHood((s) => nextMoment(pickData(s)))
  const toast = useToast()
  const st = () => useHood.getState()
  return (
    <div className="clock">
      <div className="clock__now">
        <ClockIcon size={20} className="clock__icon" />
        <span className="clock__text">
          <b className="tnum">{dayTime(now)}</b>
          <span className="t-caption t-muted">{running ? 'Simulated time · running' : 'Simulated time · paused'}</span>
        </span>
        <button className="clock__toggle" onClick={() => st().setClockRunning(!running)} aria-label={running ? 'Pause the clock' : 'Run the clock'}>
          {running ? <PauseIcon size={18} weight="fill" /> : <PlayIcon size={18} weight="fill" />}
        </button>
      </div>
      <div className="clock__btns">
        <button className="clock__btn" onClick={() => st().advanceClock(HOUR)}>+1 h</button>
        <button className="clock__btn" onClick={() => st().advanceClock(DAY)}>+1 day</button>
        <button
          className="clock__btn clock__btn--next"
          disabled={!next}
          title={next ? `Jump to ${dayTime(next)}` : 'Nothing scheduled'}
          onClick={() => { const r = st().skipToNextMoment(); if (r.ok) toast({ text: `Jumped to ${dayTime(r.at)}` }) }}
        >
          <FastForwardIcon size={16} weight="fill" /> Next moment{next ? ` · ${time(next)}` : ''}
        </button>
      </div>
    </div>
  )
}

function UpiToggle() {
  const on = useHood((s) => !!s.prefs.upiFallback)
  return <Switch checked={on} onChange={(v) => useHood.getState().setUpiFallback(v)} label="Bank without Reserve Pay" sub="E12 · the deposit is paid and refunded instead of held" />
}

/** Latest notification for someone whose phone isn't on screen, shown as a lock-screen push. */
function OffscreenPush({ who }: { who: 'riya' | 'srinivasan' }) {
  const n = useHood((s) => s.notifications.find((x) => x.to === who && !x.read))
  const switchTo = () => useHood.getState().setRole(who)
  return (
    <section className="panel__sec">
      <h3 className="t-micro t-muted">{ROLES[who].name}'s lock screen</h3>
      {n
        ? <LockScreenPush key={n.id} title={n.title} body={n.body} time={time(n.at)} onClick={switchTo} />
        : <p className="t-caption t-muted panel__quiet">No new notifications.</p>}
    </section>
  )
}

/**
 * Guided-demo panel. P12 turns chapters into a stepper with "do it for me".
 * Here: concept label, whose phone, the simulated clock, Ramesh's desk and reset.
 */
export function DemoPanel({ layout, onRolePicked }: { layout: StageLayout; onRolePicked?: () => void }) {
  const role = useHood((s) => s.prefs.currentRole)
  const pick = (r: DemoRole) => { useHood.getState().setRole(r); onRolePicked?.() }
  const offscreen: 'riya' | 'srinivasan' | undefined = layout === 'dual' ? undefined : role === 'srinivasan' ? 'riya' : 'srinivasan'
  return (
    <div className="panel">
      <header className="panel__head">
        <span className="panel__logo">N</span>
        <div>
          <span className="t-micro panel__eyebrow">NoBrokerHood · Hood Library</span>
          <h2 className="t-h2">Guided demo</h2>
        </div>
      </header>
      <p className="panel__concept t-caption"><InfoIcon size={14} /> {copy.brand.concept}</p>

      <section className="panel__sec">
        <h3 className="t-micro t-muted">{layout === 'dual' ? 'In focus' : 'Whose phone'}</h3>
        <RoleSwitcher value={role} onChange={pick} />
        {layout === 'dual' && <p className="t-caption t-muted">Riya borrows on the left, Srinivasan lends on the right. Ramesh works the Tower B desk below.</p>}
      </section>

      <section className="panel__sec">
        <h3 className="t-micro t-muted">Clock</h3>
        <ClockControls />
      </section>

      <section className="panel__sec">
        <h3 className="t-micro t-muted">Scenarios</h3>
        <UpiToggle />
      </section>

      <section className="panel__sec">
        <h3 className="t-micro t-muted">Chapters · guided steps arrive in P12</h3>
        <ol className="panel__chapters">
          {demoScript.map((ch, i) => (
            <li key={ch.id} className={clsx('panel__chapter', i === 0 && 'is-current')}>
              <span className="panel__num tnum">{ch.id}</span>
              <span className="panel__ch-text">
                <span className="t-body-strong">{ch.title}</span>
                <span className="t-caption t-muted">{ch.steps.length} {ch.steps.length === 1 ? 'step' : 'steps'}</span>
              </span>
              {i === 0 && <PlayIcon size={16} weight="fill" className="panel__play" />}
            </li>
          ))}
        </ol>
      </section>

      <section className="panel__sec">
        <h3 className="t-micro t-muted">When things go wrong · one click each</h3>
        <ul className="scen">
          {scenarios.map((sc) => (
            <li key={sc.id}>
              <button className="scen__btn" onClick={() => { loadScenario(sc, requestRoute); onRolePicked?.() }} data-demo={`scenario-${sc.id}`}>
                <span className="scen__code">{sc.code}</span>
                <span className="scen__text"><b>{sc.title}</b><span>{sc.line}</span>{sc.hint && <em>{sc.hint}</em>}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      {offscreen && <OffscreenPush who={offscreen} />}

      {!(layout !== 'dual' && role === 'ramesh') && (
        <section className={clsx('panel__sec', layout === 'dual' && role === 'ramesh' && 'is-focused')}>
          <h3 className="t-micro t-muted">Guard tablet · Tower B desk</h3>
          <GuardDesk />
        </section>
      )}

      <footer className="panel__foot">
        <a className="panel__link" href="#/kit"><SquaresFourIcon size={16} /> Design system</a>
        <a className="panel__link" href="#/wireframes"><TreeStructureIcon size={16} /> Lender wireframes</a>
        <button className="panel__link panel__reset" onClick={resetDemo}><ArrowCounterClockwiseIcon size={16} /> Reset demo</button>
      </footer>
    </div>
  )
}
