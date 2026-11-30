import { useMemo } from 'react'
import { useNavigate } from 'react-router'
import { ChatsCircleIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { categories } from '../../data/seed'
import { ownerDisplay } from '../../domain/rules'
import { copy } from '../../content/copy'
import { useHood } from '../../store/useHood'
import { Button, Card, CategoryTile, ItemCard, Screen, Section, TopBar, iconByName } from '../../ui'
import { BellButton } from '../shell/LibraryTabs'
import { useBack } from '../shell/nav'
import { useMeHere } from '../shell/phoneRole'

/** Explore tab root. P05 adds bundles, "Neighbours are asking" and search. */
export function ExploreScreen() {
  const navigate = useNavigate()
  const back = useBack('/')
  const me = useMeHere()
  const society = useHood((s) => s.society)
  const items = useHood((s) => s.items)
  const residents = useHood((s) => s.residents)
  const listed = useMemo(() => items.filter((i) => i.status === 'listed'), [items])
  // Desk handover in my tower: collect any time on day 1, no need to meet.
  const ready = useMemo(() => listed.filter((i) => i.ownerId !== me.id && i.handover.includes('desk') && i.size !== 'L'
    && residents.find((r) => r.id === i.ownerId)?.tower === me.tower), [listed, residents, me])

  return (
    <Screen
      top={<TopBar large onBack={back} eyebrow={society.name} title={copy.brand.module} subtitle={`${listed.length} things to borrow from neighbours`} right={<BellButton />} />}
    >
      <button className="tab-search" onClick={() => navigate('/library/search')} data-demo="search">
        <MagnifyingGlassIcon size={20} /> {copy.explore.search}
      </button>

      {ready.length > 0 && (
        <Section title={copy.explore.readyToday} className="explore-sec">
          <div className="h-scroll">
            {ready.map((i) => {
              const owner = residents.find((r) => r.id === i.ownerId)
              if (!owner) return null
              const o = ownerDisplay(owner, false)
              return (
                <div key={i.id} className="explore-card">
                  <ItemCard
                    photo={i.photos[0]} title={i.title} brandModel={i.brandModel}
                    owner={{ name: o.name, avatar: owner.avatar, tower: owner.tower, hidden: !o.showFace }}
                    availability={{ label: `Tower ${owner.tower} desk`, ready: true }} atDesk
                    pricePerDay={i.pricePerDay} deposit={i.deposit}
                    onClick={() => navigate(`/library/item/${i.id}`)}
                  />
                </div>
              )
            })}
          </div>
        </Section>
      )}

      <Section title="Browse" className="explore-sec">
        <div className="cat-grid">
          {categories.map((c) => (
            <CategoryTile key={c.id} icon={iconByName(c.icon)} label={c.label} count={listed.filter((i) => i.category === c.id).length} onClick={() => navigate(`/library/category/${c.id}`)} />
          ))}
        </div>
      </Section>

      <Card tone="share" className="explore-sec">
        <div className="lead-card">
          <span className="lead-card__icon"><ChatsCircleIcon size={24} weight="fill" /></span>
          <span className="lead-card__text">
            <span className="t-h2">{copy.explore.askCta.title}</span>
            <span className="t-caption t-muted">{copy.explore.askCta.body}</span>
            <Button variant="share" size="M" onClick={() => navigate('/library/ask/new')}>{copy.explore.askCta.cta}</Button>
          </span>
        </div>
      </Card>
    </Screen>
  )
}
