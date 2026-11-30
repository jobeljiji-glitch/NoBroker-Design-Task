import { useMemo } from 'react'
import { useNavigate } from 'react-router'
import { ChatsCircleIcon } from '@phosphor-icons/react'
import type { Ask } from '../../domain/types'
import { relative } from '../../lib/format'
import { useAsksICanHelp, useClock } from '../../store/hooks'
import { useHood } from '../../store/useHood'
import { AskCard, Button, Card, Screen, Section, TopBar } from '../../ui'
import { BellButton } from '../shell/LibraryTabs'
import { useBack } from '../shell/nav'
import { useMeHere } from '../shell/phoneRole'

/** Ask tab root: ask the society, your Asks, and Asks you can help with (R10 order). P06 builds the composer and live view. */
export function AskTab() {
  const navigate = useNavigate()
  const back = useBack('/')
  const me = useMeHere()
  const now = useClock()
  const asks = useHood((s) => s.asks)
  const residents = useHood((s) => s.residents)
  const items = useHood((s) => s.items)
  const canHelp = useAsksICanHelp(me.id)

  const mine = useMemo(() => asks.filter((a) => a.byId === me.id), [asks, me.id])
  const others = useMemo(() => asks.filter((a) => a.byId !== me.id && a.state === 'open' && !canHelp.some((h) => h.askId === a.id)), [asks, me.id, canHelp])

  const card = (a: Ask, extra: Partial<Parameters<typeof AskCard>[0]> = {}) => {
    const by = residents.find((r) => r.id === a.byId)
    if (!by) return null
    return (
      <AskCard
        key={a.id}
        who={by.id === me.id ? 'You' : by.firstName}
        avatar={by.avatar}
        tower={by.tower}
        text={a.text}
        when={relative(a.createdAt, now)}
        sentTo={a.sentTo}
        replies={a.replies.length}
        {...extra}
      />
    )
  }

  return (
    <Screen top={<TopBar large onBack={back} title="Ask" subtitle="Can't find it? Neighbours who have one get a quiet ping." right={<BellButton />} />}>
      <Card tone="brand">
        <div className="lead-card">
          <span className="lead-card__icon lead-card__icon--brand"><ChatsCircleIcon size={24} weight="fill" /></span>
          <span className="lead-card__text">
            <span className="t-h2">Ask the society</span>
            <span className="t-caption t-muted">Not a group message. Only neighbours likely to have it are asked, and nobody sees who said no.</span>
            <Button size="M" onClick={() => navigate('/library/ask/new')} data-demo="ask-new">New Ask</Button>
          </span>
        </div>
      </Card>

      {canHelp.length > 0 && (
        <Section title="You can help" className="explore-sec">
          <div className="stack-list">
            {canHelp.map((h) => {
              const a = asks.find((x) => x.id === h.askId)
              const it = items.find((i) => i.id === h.itemId)
              if (!a || !it) return null
              return card(a, {
                hint: h.listed ? `Your ${it.short ?? it.title} is on your shelf` : `You said you have a ${it.short ?? it.title}`,
                primary: h.listed ? 'Lend it' : 'Add photos & lend',
                secondary: 'Not now',
                onPrimary: () => navigate(`/library/lend/new?fromAsk=${a.id}`),
                onSecondary: () => navigate(`/library/ask/${a.id}`),
              })
            })}
          </div>
        </Section>
      )}

      {mine.length > 0 && (
        <Section title="Your Asks" className="explore-sec">
          <div className="stack-list">{mine.map((a) => card(a, { primary: 'Open', onPrimary: () => navigate(`/library/ask/${a.id}`) }))}</div>
        </Section>
      )}

      {others.length > 0 && (
        <Section title="Other Asks in your society" className="explore-sec">
          <div className="stack-list">{others.map((a) => card(a, { secondary: 'I have one', onSecondary: () => navigate(`/library/lend/new?fromAsk=${a.id}`) }))}</div>
        </Section>
      )}
    </Screen>
  )
}
