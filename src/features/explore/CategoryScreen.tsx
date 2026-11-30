import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { categories } from '../../data/seed'
import { applyFilters, sortItems, type DiscoverFilters, type SortKey } from '../../domain/discover'
import { Button, EmptyState, Screen, Section, TopBar } from '../../ui'
import { plural } from '../../lib/format'
import { useBack } from '../shell/nav'
import { FilterBar, ItemTile, useDiscoverCtx, useRangeParam } from './discoverKit'

/** Category page: filters + sort, then "Away for now" (paused items are hidden from Explore but reachable here, E3). */
export function CategoryScreen() {
  const { id } = useParams()
  const navigate = useNavigate()
  const back = useBack()
  const ctx = useDiscoverCtx()
  const range = useRangeParam()
  const [filters, setFilters] = useState<DiscoverFilters>({})
  const [sort, setSort] = useState<SortKey>('nearest')
  const cat = categories.find((c) => c.id === id)

  const inCat = useMemo(() => ctx.items.filter((i) => i.category === id && i.ownerId !== ctx.me.id), [ctx.items, id, ctx.me.id])
  const shown = useMemo(
    () => sortItems(applyFilters(inCat.filter((i) => i.status === 'listed'), { ...filters, range: range.iso }, ctx), sort, ctx.me, ctx.residents),
    [inCat, filters, range.iso, ctx, sort],
  )
  const away = inCat.filter((i) => i.status === 'paused')

  return (
    <Screen top={<TopBar title={cat?.label ?? 'Category'} subtitle={`${plural(inCat.filter((i) => i.status === 'listed').length, 'thing')} in Palm Grove`} onBack={back} />}>
      <div className="filter-wrap"><FilterBar filters={filters} onFilters={setFilters} sort={sort} onSort={setSort} dates={range.keys} onDates={range.set} /></div>
      {shown.length > 0
        ? <div className="stack-list">{shown.map((i) => <ItemTile key={i.id} item={i} variant="compact" range={range.iso} rangeQuery={range.query} />)}</div>
        : <EmptyState art="search" title="Nothing matches those filters" body="Try other dates, or ask the society. Someone might have one they haven't listed." action={<Button size="M" onClick={() => navigate('/library/ask/new')}>Ask the society</Button>} />}
      {away.length > 0 && (
        <Section title="Away for now" className="explore-sec">
          <div className="stack-list is-dimmed">{away.map((i) => <ItemTile key={i.id} item={i} variant="compact" />)}</div>
        </Section>
      )}
    </Screen>
  )
}
