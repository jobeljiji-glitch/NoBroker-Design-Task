import { ArrowCounterClockwiseIcon, InfoIcon, PlayIcon, SquaresFourIcon, TreeStructureIcon } from '@phosphor-icons/react'
import clsx from 'clsx'
import { copy } from '../../content/copy'
import { demoScript } from '../../demo/script'
import { codesFor } from '../../domain/rules'
import { loans } from '../../data/seed'
import type { DemoRole } from '../../domain/types'
import { Avatar, GuardTabletCard, LockScreenPush } from '../../ui'
import { ROLE_ORDER, ROLES } from './roles'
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

/**
 * Guided-demo panel. P12 turns chapters into a stepper with "do it for me";
 * here it carries the role switcher, guard tablet and lock-screen pushes.
 */
export function DemoPanel({ role, onRole }: { role?: DemoRole; onRole?: (r: DemoRole) => void }) {
  const ladder = loans[0]
  const c = codesFor(ladder.id)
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

      {role && onRole && (
        <section className="panel__sec">
          <h3 className="t-micro t-muted">Whose phone</h3>
          <RoleSwitcher value={role} onChange={onRole} />
        </section>
      )}

      <section className="panel__sec">
        <h3 className="t-micro t-muted">Chapters</h3>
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
        <h3 className="t-micro t-muted">Lock screen</h3>
        <LockScreenPush title="Ladder due tomorrow, 8 pm" body="Hope the fans came out sparkling! Extend or plan your return to Tower B desk." time="18:40" />
      </section>

      <section className="panel__sec">
        <h3 className="t-micro t-muted">Guard tablet · Tower B desk</h3>
        <GuardTabletCard
          tasks={[{ id: 'ladder-return', kind: 'return', item: '6-step ladder', person: 'Farhan', flat: 'C-305', shelf: 'LIB-B2' }]}
          onVerify={(_, code) => code === c.return}
        />
        <p className="t-caption t-muted panel__hint">Try it: Farhan's return code is <b className="tnum">{c.return}</b>.</p>
      </section>

      <footer className="panel__foot">
        <a className="panel__link" href="#/kit"><SquaresFourIcon size={16} /> Design system</a>
        <a className="panel__link" href="#/wireframes"><TreeStructureIcon size={16} /> Lender wireframes</a>
        <button className="panel__link panel__reset" onClick={resetDemo}><ArrowCounterClockwiseIcon size={16} /> Reset demo</button>
      </footer>
    </div>
  )
}
