import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { animate, AnimatePresence, m as motion } from 'motion/react'
import { CameraIcon, ChatsCircleIcon, CheckCircleIcon, HouseLineIcon } from '@phosphor-icons/react'
import { availabilityOf, rangeIso } from '../../domain/discover'
import { ownerDisplay } from '../../domain/rules'
import { copy } from '../../content/copy'
import { LAZY_PHOTOS } from '../../data/seed'
import { dayKey } from '../../lib/dateKeys'
import { day, ms, relative } from '../../lib/format'
import { useClock } from '../../store/hooks'
import { useHood } from '../../store/useHood'
import { Avatar, Button, Card, EmptyState, Img, Screen, Sheet, Tag, TopBar, useToast } from '../../ui'
import { useBack } from '../shell/nav'
import { useMeHere } from '../shell/phoneRole'
import './ask.css'

/**
 * Ask live (P06 · 2): a quiet radar while neighbours are pinged, replies arrive as anonymous cards
 * ("A neighbour in Tower B has one", R4), an unlisted one turns into a listing, one tap to book (E8 on match).
 */
export function AskLive() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()
  const [help, setHelp] = useState<0 | 1 | 2>(0)
  const back = useBack('/library/ask')
  const me = useMeHere()
  const now = useClock()
  const ask = useHood((s) => s.asks.find((a) => a.id === id))
  const items = useHood((s) => s.items)
  const loans = useHood((s) => s.loans)
  const residents = useHood((s) => s.residents)
  const fresh = !!(location.state as { fresh?: boolean } | null)?.fresh
  const [count, setCount] = useState(fresh ? 0 : ask?.sentTo ?? 0)

  useEffect(() => {
    if (!fresh || !ask) return
    const c = animate(0, ask.sentTo, { duration: 2.2, ease: [0.2, 0.8, 0.2, 1], onUpdate: (v) => setCount(Math.round(v)) })
    return () => c.stop()
  }, [fresh, ask?.sentTo]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!ask) return <Screen top={<TopBar title="Ask" onBack={back} />}><EmptyState art="ask" title="This Ask has closed" /></Screen>
  const asker = residents.find((r) => r.id === ask.byId)
  const mine = ask.byId === me.id
  const range = { from: dayKey(ask.from), to: dayKey(ask.to) }
  const rangeQ = `from=${range.from}&to=${range.to}`
  const quiet = mine && ask.replies.length === 0 && ms(now) - ms(ask.createdAt) > 6 * 3_600_000

  // Someone else's Ask (lender view)
  if (!mine) {
    const myItem = items.find((i) => i.ownerId === me.id && (i.status === 'listed' || i.status === 'lazy') && (i.tags ?? []).some((t) => ask.text.toLowerCase().includes(t)))
    const replied = ask.replies.some((r) => r.residentId === me.id)
    return (
      <Screen tone="soft" top={<TopBar title="Ask" onBack={back} />}>
        <Card tone="white">
          <div className="ask-head">
            <Avatar src={asker?.avatar} name={asker?.name ?? ''} size={48} />
            <span><b>{asker?.firstName} · Tower {asker?.tower}</b><span className="t-caption t-muted"> {relative(ask.createdAt, now)}</span></span>
          </div>
          <p className="ask-quote">“{ask.text}”</p>
          <p className="t-caption t-muted">{day(ask.from)} – {day(ask.to)} · {ask.depositOk ? 'Deposit OK' : 'Prefers no deposit'}{ask.willingToPay ? ' · happy to pay' : ''}</p>
        </Card>
        {replied
          ? <p className="ask-done"><CheckCircleIcon size={18} weight="fill" /> You replied. {asker?.firstName} sees "a neighbour in Tower {me.tower} has one".</p>
          : <div className="ask-lend">
              {myItem
                ? <Button full onClick={() => navigate(`/library/lend/new?fromAsk=${ask.id}&item=${myItem.id}`)} data-demo="ask-i-have-one">
                    {myItem.status === 'listed' ? 'I have one · lend it' : 'I have one · add photos'}
                  </Button>
                : <Button full onClick={() => setHelp(1)} data-demo="ask-can-help">Can you help?</Button>}
              <span className="t-caption t-muted">{myItem?.status === 'lazy' ? `You ticked a ${myItem.short ?? myItem.title} in "what I could lend". It takes about a minute.` : myItem ? `Your ${myItem.short ?? myItem.title} is on your shelf.` : 'Nothing on your shelf matches. If you own one, it takes about a minute to add.'}</span>
            </div>}
        <Sheet open={help > 0} onClose={() => setHelp(0)} title={help === 1 ? 'Do you have one?' : 'Add it to your shelf'}>
          {help === 1 ? (
            <div className="ask-help">
              <p className="t-body t-muted">{asker?.firstName} needs it {day(ask.from)} – {day(ask.to)}. Nobody sees that you looked.</p>
              <Button full onClick={() => setHelp(2)}>Yes, I have one</Button>
              <Button full variant="secondary" onClick={() => { setHelp(0); toast({ text: 'No worries. Thanks for looking.' }) }}>Not this time</Button>
            </div>
          ) : (
            <div className="ask-help">
              <ol className="ask-help__steps">
                <li><CameraIcon size={18} /> 1–3 photos, or a sample to start</li>
                <li><HouseLineIcon size={18} /> A rough value and your rules (deposit is suggested)</li>
              </ol>
              <p className="t-caption t-muted">{asker?.firstName} sees "a neighbour in Tower {me.tower} has one" until you say yes.</p>
              <Button full onClick={() => navigate(`/library/lend/new?fromAsk=${ask.id}`)} data-demo="ask-add-shelf">Add it to my shelf</Button>
            </div>
          )}
        </Sheet>
      </Screen>
    )
  }

  return (
    <Screen tone="soft" top={<TopBar title="Your Ask" onBack={back} />}>
      <Card tone="white" className="ask-live">
        <div className="radar" aria-hidden>
          {[0, 1, 2].map((i) => <motion.span key={i} className="radar__ring" initial={{ scale: 0.2, opacity: 0.6 }} animate={{ scale: 1.6, opacity: 0 }} transition={{ duration: 2.4, delay: i * 0.8, repeat: ask.state === 'open' ? Infinity : 0, ease: 'easeOut' }} />)}
          <span className="radar__core"><ChatsCircleIcon size={26} weight="fill" /></span>
        </div>
        <b className="ask-count tnum">{count}</b>
        <span className="t-caption t-muted">{ask.state === 'open' ? 'neighbours quietly asked' : ask.state === 'matched' ? 'neighbours asked · found one' : 'neighbours asked · closed'}</span>
        <p className="ask-quote">“{ask.text}”</p>
        <p className="t-caption t-muted">{day(ask.from)} – {day(ask.to)}</p>
      </Card>

      <h2 className="t-h2 ask-replies-title">{ask.replies.length ? `${ask.replies.length} ${ask.replies.length === 1 ? 'reply' : 'replies'}` : 'Waiting for replies…'}</h2>
      {!ask.replies.length && <p className="t-caption t-muted">Most Asks get a reply within the hour. We'll ping you.</p>}

      <div className="stack-list ui-group ui-group--replies">
        <AnimatePresence initial={false}>
          {ask.replies.map((r) => {
            const who = residents.find((x) => x.id === r.residentId)
            const it = items.find((x) => x.id === r.itemId)
            if (!who) return null
            const o = ownerDisplay(who, false)
            const listed = it?.status === 'listed'
            const avail = it && listed ? availabilityOf(it, loans, now, rangeIso(range.from, range.to)) : undefined
            const chosen = ask.matchedItemId && ask.matchedItemId === it?.id
            return (
              <motion.div key={r.residentId} initial={{ opacity: 0, y: 12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 30 }}>
                <Card tone="white" className="reply">
                  <div className="reply__head">
                    {listed && it ? <Img src={it.photos[0]} alt={it.title} ratio="1 / 1" className="reply__img" /> : <span className="reply__ph"><HouseLineIcon size={22} /></span>}
                    <span className="reply__text">
                      <b>{o.name} has one</b>
                      <span className="t-caption t-muted">{it ? `${it.title}${it.brandModel ? ` · ${it.brandModel}` : ''}` : 'Details coming'}</span>
                      <span className="reply__tags">
                        {listed ? <Tag kind={avail?.free ? 'available' : 'later'}>{avail?.label}</Tag> : it && LAZY_PHOTOS[it.id] ? <Tag kind="neutral" icon={CameraIcon}>Adding photos…</Tag> : <Tag kind="neutral">Not listed yet</Tag>}
                        <Tag kind="neutral">{o.sub}</Tag>
                      </span>
                    </span>
                  </div>
                  {listed && it && (
                    <Button variant={chosen ? 'secondary' : 'primary'} size="M" full data-demo="ask-book"
                      onClick={() => { useHood.getState().matchAskReply(ask.id, it.id); navigate(`/library/item/${it.id}?${rangeQ}`) }}>
                      {chosen ? 'Open it' : 'See it and book'}
                    </Button>
                  )}
                </Card>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>

      {quiet && (
        <Card tone="info" className="explore-sec">
          <b>No replies yet</b>
          <p className="t-caption">Try flexible dates or all towers, or we'll tell you as soon as someone lists one.</p>
        </Card>
      )}
      {ask.state === 'open' && <Button variant="tertiary" size="M" full onClick={() => { useHood.getState().closeAsk(ask.id); back() }}>Close this Ask</Button>}
      <p className="t-caption t-muted ask-foot">{copy.owner.revealNote}</p>
    </Screen>
  )
}
