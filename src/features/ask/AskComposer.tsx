import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { LockSimpleIcon, UsersThreeIcon, XIcon } from '@phosphor-icons/react'
import clsx from 'clsx'
import { categories, starter30 } from '../../data/seed'
import { CATEGORY_NOUN, guessCategory, rangeIso } from '../../domain/discover'
import type { CategoryId } from '../../domain/types'
import { estimateReach } from '../../store/actions'
import { useHood } from '../../store/useHood'
import { Button, IconButton, RangeCalendar, Screen, StickyCTA, Switch, TopBar, type DayRange } from '../../ui'
import { nextWeekend, useDiscoverCtx } from '../explore/discoverKit'
import { useBack } from '../shell/nav'
import '../book/book.css'
import './ask.css'

/**
 * Ask composer (P06 · 1): what, a suggested category, when, "Happy to pay" / "Deposit OK",
 * and a live preview of how many neighbours it quietly reaches (never who).
 */
export function AskComposer() {
  const navigate = useNavigate()
  const back = useBack('/library/ask')
  const [params] = useSearchParams()
  const { items, me, now } = useDiscoverCtx()
  const q = params.get('q') ?? ''
  const [text, setText] = useState(q ? `Need a ${q}` : '')
  const [picked, setPicked] = useState<CategoryId>()
  const [range, setRange] = useState<DayRange>(() => (params.get('from') ? { from: params.get('from') ?? undefined, to: params.get('to') ?? undefined } : nextWeekend(now)))
  const [pay, setPay] = useState(false)
  const [deposit, setDeposit] = useState(true)
  const guessed = guessCategory(text, items, starter30)
  const category = picked ?? guessed
  const reach = text.trim().length > 2 ? estimateReach(text, category) : 0

  const send = () => {
    if (!range.from) return
    const t = rangeIso(range.from, range.to)
    const r = useHood.getState().createAsk({ byId: me.id, text, category, from: t.from, to: t.to, willingToPay: pay, depositOk: deposit })
    if (r.ok) navigate(`/library/ask/${r.askId}`, { replace: true, state: { fresh: true } })
  }

  return (
    <Screen
      top={<TopBar title="Ask the society" right={<IconButton icon={XIcon} label="Close" onClick={back} />} />}
      bottom={
        <StickyCTA note={<span className="ask-reach"><LockSimpleIcon size={14} /> A quiet ping, not a group message. Nobody sees who says no.</span>}>
          <Button full disabled={!reach || !range.from} onClick={send} data-demo="ask-send">{reach ? `Ask ${reach} neighbours` : 'Say what you need'}</Button>
        </StickyCTA>
      }
    >
      <label className="ask-field">
        <span className="t-micro t-muted">What do you need?</span>
        <textarea autoFocus rows={2} value={text} maxLength={120} onChange={(e) => setText(e.target.value)} placeholder="Need a stud finder to mount a TV on Sunday" data-demo="ask-text" />
      </label>

      <div className="ask-cats">
        <span className="t-micro t-muted">Looks like</span>
        <div className="reason-chips">
          {categories.map((c) => (
            <button key={c.id} className={clsx('chip chip--filter', c.id === category && 'is-selected')} onClick={() => setPicked(c.id)}>{c.label}</button>
          ))}
        </div>
      </div>

      <section className="book-sec">
        <h2 className="t-h2">When?</h2>
        <RangeCalendar now={now} value={range} onChange={setRange} maxDays={7} variant="strip" />
      </section>

      <section className="book-sec">
        <div className="ask-switches">
          <Switch checked={pay} onChange={setPay} label="Happy to pay" sub="Only matters for things worth ₹5,000 or more" />
          <Switch checked={deposit} onChange={setDeposit} label="Deposit OK" sub="Held, never paid. Owners say yes faster." />
        </div>
      </section>

      {reach > 0 && (
        <div className="ask-preview">
          <span className="ask-preview__icon"><UsersThreeIcon size={22} weight="fill" /></span>
          <span>
            <b>Will reach {reach} neighbours</b>
            <span className="t-caption t-muted"> who own {CATEGORY_NOUN[category]}, from their listings and "what I could lend" ticks. You won't see who they are.</span>
          </span>
        </div>
      )}
    </Screen>
  )
}
