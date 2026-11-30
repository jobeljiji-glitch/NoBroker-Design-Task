import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { m as motion } from 'motion/react'
import { ArrowDownIcon, ChatsCircleIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { bundles, categories } from '../../data/seed'
import { freeForHours } from '../../domain/discover'
import { copy } from '../../content/copy'
import { relative } from '../../lib/format'
import { useHood } from '../../store/useHood'
import { AskCard, BundleCard, Button, Card, CategoryTile, ItemCardSkeleton, Screen, Section, TopBar, iconByName } from '../../ui'
import { BellButton } from '../shell/LibraryTabs'
import { useBack } from '../shell/nav'
import { ItemTile, useDiscoverCtx, useListed } from './discoverKit'

const PULL = 64

/** Explore (spec screen 2): search, ready at your desk, moment bundles, categories, neighbours asking, Ask CTA. */
export function ExploreScreen() {
  const navigate = useNavigate()
  const back = useBack('/')
  const { loans, residents, society, me, now } = useDiscoverCtx()
  const asks = useHood((s) => s.asks)
  const listed = useListed()
  const [refreshing, setRefreshing] = useState(false)
  const [pull, setPull] = useState(0)
  const start = useRef<number | null>(null)

  // Desk handover, not mine, free for the next day: collect any time in desk hours (R5).
  const ready = useMemo(() => listed
    .filter((i) => i.ownerId !== me.id && i.handover.includes('desk') && i.size !== 'L' && freeForHours(i, loans, now, 20))
    .sort((a, b) => {
      const t = (x: typeof a) => (residents.find((r) => r.id === x.ownerId)?.tower === me.tower ? 0 : 1)
      return t(a) - t(b) || b.timesLent - a.timesLent
    })
    .slice(0, 8), [listed, loans, now, me, residents])
  const asking = asks.filter((a) => a.state === 'open' && a.byId !== me.id)

  // Pull to refresh (touch or mouse drag at the top of the list); shows a skeleton shimmer once.
  const onDown = (e: React.PointerEvent) => {
    const body = (e.currentTarget as HTMLElement).closest('.screen__body')
    if (body && body.scrollTop <= 0 && !refreshing) start.current = e.clientY
  }
  const onMove = (e: React.PointerEvent) => {
    if (start.current === null) return
    setPull(Math.max(0, Math.min(96, (e.clientY - start.current) * 0.5)))
  }
  const onUp = () => {
    if (start.current === null) return
    start.current = null
    if (pull >= PULL) {
      setRefreshing(true)
      window.setTimeout(() => setRefreshing(false), 900)
    }
    setPull(0)
  }

  return (
    <Screen top={<TopBar large onBack={back} backLabel="NoBrokerHood" eyebrow={society.name} title={copy.brand.module} subtitle={`${listed.length} things to borrow from neighbours`} right={<BellButton />} />}>
      <div className="ptr" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onPointerLeave={onUp}>
        <motion.div className="ptr__hint" animate={{ height: refreshing ? 36 : pull, opacity: refreshing || pull > 8 ? 1 : 0 }} transition={{ duration: pull === 0 ? 0.2 : 0 }}>
          <ArrowDownIcon size={16} style={{ transform: `rotate(${pull >= PULL || refreshing ? 180 : 0}deg)` }} />
          <span className="t-caption">{refreshing ? 'Checking the shelf…' : pull >= PULL ? 'Release to refresh' : 'Pull to refresh'}</span>
        </motion.div>

        <button className="tab-search" onClick={() => navigate('/library/search')} data-demo="search">
          <MagnifyingGlassIcon size={20} /> {copy.explore.search}
        </button>

        <Section title={copy.explore.readyToday} className="explore-sec" demo="ready-today">
          <p className="t-caption t-muted explore-lead">Desk handover in your tower: no need to meet. Collect any time 7 am–11 pm with a code.</p>
          <div className="h-scroll">
            {refreshing
              ? [0, 1].map((n) => <div key={n} className="explore-card"><ItemCardSkeleton /></div>)
              : ready.map((i) => <div key={i.id} className="explore-card"><ItemTile item={i} /></div>)}
          </div>
        </Section>

        <Section title={copy.explore.bundles} className="explore-sec">
          <div className="h-scroll">
            {bundles.map((b) => (
              <div key={b.id} className="explore-bundle">
                <BundleCard title={b.title} subtitle={b.subtitle} cover={b.cover} count={b.itemIds.length} onClick={() => navigate(`/library/bundle/${b.id}`)} />
              </div>
            ))}
          </div>
        </Section>

        <Section title="Browse" className="explore-sec">
          <div className="cat-grid">
            {categories.map((c) => (
              <CategoryTile key={c.id} icon={iconByName(c.icon)} label={c.label} count={listed.filter((i) => i.category === c.id && i.ownerId !== me.id).length} onClick={() => navigate(`/library/category/${c.id}`)} />
            ))}
          </div>
        </Section>

        {asking.length > 0 && (
          <Section title={copy.explore.asking} action={<Button variant="tertiary" size="S" onClick={() => navigate('/library/ask')}>See all</Button>} className="explore-sec">
            <div className="h-scroll">
              {asking.map((a) => {
                const by = residents.find((r) => r.id === a.byId)
                if (!by) return null
                return (
                  <div key={a.id} className="explore-ask">
                    <AskCard who={by.firstName} avatar={by.avatar} tower={by.tower} text={a.text} when={relative(a.createdAt, now)} sentTo={a.sentTo}
                      secondary="I have one" onSecondary={() => navigate(`/library/lend/new?fromAsk=${a.id}`)} />
                  </div>
                )
              })}
            </div>
          </Section>
        )}

        <Card tone="share" className="explore-sec">
          <div className="lead-card">
            <span className="lead-card__icon"><ChatsCircleIcon size={24} weight="fill" /></span>
            <span className="lead-card__text">
              <span className="t-h2">{copy.explore.askCta.title}</span>
              <span className="t-caption t-muted">{copy.explore.askCta.body}</span>
              <Button size="M" onClick={() => navigate('/library/ask/new')}>{copy.explore.askCta.cta}</Button>
            </span>
          </div>
        </Card>
      </div>
    </Screen>
  )
}
