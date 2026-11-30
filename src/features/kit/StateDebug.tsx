/**
 * /#/kit "State debug": the live store behind both phones. Clock controls jump the
 * simulated time (the scheduler runs on every jump); the loans table shows each loan's
 * state, codes and last event; per-row buttons drive a loan through the machine.
 */
import { useState } from 'react'
import { ArrowClockwiseIcon, FastForwardIcon, PauseIcon, PlayIcon, PlusIcon } from '@phosphor-icons/react'
import type { Loan } from '../../domain/types'
import { isDueSoon, isOverdue } from '../../domain/rules'
import { dayTime, inr, relative } from '../../lib/format'
import { nextMoment } from '../../store/actions'
import { useClock } from '../../store/hooks'
import { useHood } from '../../store/useHood'
import { Button, StatusChip, type StatusKey } from '../../ui'

const JUMPS: [string, string][] = [
  ['Fri 19:05 · drop reminder', '2026-12-04T19:05:00+05:30'],
  ['Fri 21:00 · requests lapse', '2026-12-04T21:00:00+05:30'],
  ['Sat 10:05 · pickup', '2026-12-05T10:05:00+05:30'],
  ['Mon 09:00 · due soon', '2026-12-07T09:00:00+05:30'],
  ['Tue 20:30 · overdue day 1', '2026-12-08T20:30:00+05:30'],
  ['Thu 21:00 · overdue day 3', '2026-12-10T21:00:00+05:30'],
]

function statusOf(l: Loan, now: string): StatusKey {
  if (l.state === 'closed') return l.closedReason === 'declined' ? 'declined' : 'closed'
  if (l.state === 'issue_open') return 'issue'
  if (l.extension?.status === 'pending') return 'extension'
  if (isOverdue(l, now)) return 'overdue'
  if (isDueSoon(l, now)) return 'due_soon'
  return l.state
}

export function StateDebug() {
  const now = useClock()
  const loans = useHood((s) => s.loans)
  const notifications = useHood((s) => s.notifications)
  const running = useHood((s) => s.prefs.clockRunning)
  const items = useHood((s) => s.items)
  const residents = useHood((s) => s.residents)
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null)
  const st = useHood.getState
  const name = (id: string) => residents.find((r) => r.id === id)?.firstName ?? id
  const title = (id: string) => items.find((i) => i.id === id)?.short ?? id
  const report = (r: { ok: boolean; message?: string }, done: string) => setMsg({ text: r.ok ? (r.message ?? done) : (r.message ?? 'Failed'), ok: r.ok })
  const [custom, setCustom] = useState('')

  const book = () => report(st().requestLoan({ itemId: 'drill', borrowerId: 'riya', from: '2026-12-05T10:00:00+05:30', to: '2026-12-07T20:00:00+05:30', handover: 'desk' }), 'Drill booked for Riya')
  const ask = () => report(st().createAsk({ byId: 'riya', text: 'Need a stud finder to mount a TV', category: 'tools', from: '2026-12-06T10:00:00+05:30', to: '2026-12-06T20:00:00+05:30' }), 'Ask sent · replies in 3 s and 6 s')
  const moment = nextMoment(st())

  /** The next machine step for a loan, as a button. */
  const next = (l: Loan): [string, () => void] | null => {
    switch (l.state) {
      case 'requested': return ['Approve', () => report(st().approve(l.id), 'Approved')]
      case 'approved': return l.handover === 'desk'
        ? ['Drop', () => report(st().drop(l.id, l.codes.drop), 'Dropped at the desk')]
        : ['Hand over', () => report(st().pickup(l.id, l.codes.pickup), 'On loan')]
      case 'at_desk': return ['Pick up', () => report(st().pickup(l.id, l.codes.pickup), 'On loan')]
      case 'on_loan': return ['Return', () => report(st().returnItem(l.id, l.codes.return), 'Returned')]
      case 'returned': return ['Collect', () => report(st().collect(l.id, l.codes.collect), 'Collected')]
      case 'in_review': return ['Release', () => report(st().release(l.id), 'Deposit released')]
      default: return null
    }
  }

  return (
    <section id="state" className="kit-block">
      <header className="kit-block__head">
        <h2 className="kit-h2">State debug</h2>
        <p className="kit-intro">The live store behind both phones (persisted as <code>hood-library-v1</code>). Jump the simulated clock and the scheduler expires requests, marks no-shows, sends nudges once each and auto-releases deposits.</p>
      </header>

      <div className="dbg-clock">
        <div className="dbg-clock__now">
          <span className="t-micro t-muted">Simulated clock · IST</span>
          <b className="dbg-clock__time tnum">{dayTime(now)}</b>
          <span className="t-caption t-muted">{running ? 'Running in real time' : 'Paused'}{moment ? ` · next moment ${dayTime(moment)}` : ''}</span>
        </div>
        <div className="dbg-row">
          <Button size="S" variant="secondary" icon={running ? PauseIcon : PlayIcon} onClick={() => st().setClockRunning(!running)}>{running ? 'Pause' : 'Run'}</Button>
          <Button size="S" variant="secondary" icon={PlusIcon} onClick={() => st().advanceClock(3_600_000)}>1 h</Button>
          <Button size="S" variant="secondary" icon={PlusIcon} onClick={() => st().advanceClock(86_400_000)}>1 day</Button>
          <Button size="S" variant="secondary" icon={FastForwardIcon} disabled={!moment} onClick={() => moment && st().jumpTo(moment)}>Next moment</Button>
          <Button size="S" variant="tertiary" icon={ArrowClockwiseIcon} onClick={() => st().reset()}>Reset store</Button>
        </div>
        <div className="dbg-row">
          {JUMPS.map(([label, t]) => <button key={t} className="dbg-chip" onClick={() => st().jumpTo(t)}>{label}</button>)}
          <form className="dbg-jump" onSubmit={(e) => { e.preventDefault(); if (custom) report(st().jumpTo(`${custom}:00+05:30`), 'Jumped') }}>
            <input type="datetime-local" aria-label="Jump to time (IST)" value={custom} onChange={(e) => setCustom(e.target.value)} />
            <button className="dbg-chip" type="submit">Jump</button>
          </form>
        </div>
        <div className="dbg-row">
          <Button size="S" onClick={book}>Book drill as Riya</Button>
          <Button size="S" variant="share" onClick={ask}>Riya asks for a stud finder</Button>
          {msg && <span className={`dbg-msg${msg.ok ? "" : " is-error"}`} role="status">{msg.text}</span>}
        </div>
      </div>

      <div className="dbg-table-wrap">
        <table className="dbg-table">
          <thead>
            <tr><th>Loan</th><th>Item</th><th>Borrower → owner</th><th>Status</th><th>From</th><th>Due</th><th>Deposit</th><th>Codes D·P·R·C</th><th>Last event</th><th /></tr>
          </thead>
          <tbody>
            {loans.map((l) => {
              const last = l.timeline[l.timeline.length - 1]
              const n = next(l)
              return (
                <tr key={l.id}>
                  <td className="dbg-mono">{l.id}</td>
                  <td>{title(l.itemId)}<span className="dbg-sub">{l.handover}{l.shelfSlot ? ` · ${l.shelfSlot}` : ''}</span></td>
                  <td>{name(l.borrowerId)} → {name(l.ownerId)}</td>
                  <td><StatusChip status={statusOf(l, now)} />{l.closedReason && <span className="dbg-sub">{l.closedReason.replace(/_/g, ' ')}</span>}</td>
                  <td className="tnum">{dayTime(l.from)}</td>
                  <td className="tnum">{dayTime(l.to)}<span className="dbg-sub">{relative(l.to, now)}</span></td>
                  <td className="tnum">{l.deposit.amount ? inr(l.deposit.amount) : '–'}<span className="dbg-sub">{l.deposit.status}</span></td>
                  <td className="dbg-mono">{l.codes.drop}·{l.codes.pickup}·{l.codes.return}·{l.codes.collect}</td>
                  <td>{last ? `${last.type.replace(/_/g, ' ')} · ${last.actor}` : '–'}<span className="dbg-sub">{last ? dayTime(last.at) : ''}</span></td>
                  <td>{n && <Button size="S" variant="secondary" onClick={n[1]}>{n[0]}</Button>}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <h3 className="kit-h3 dbg-h3">Latest notifications</h3>
      <ol className="dbg-notifs">
        {notifications.slice(0, 10).map((x) => (
          <li key={x.id}>
            <span className="dbg-to">{name(x.to)}</span>
            <span><b>{x.title}</b> {x.body}</span>
            <span className="dbg-sub tnum">{dayTime(x.at)}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
