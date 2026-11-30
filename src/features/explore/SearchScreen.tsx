import { useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { ArrowUpLeftIcon, ClockCounterClockwiseIcon, MagnifyingGlassIcon, XCircleIcon } from '@phosphor-icons/react'
import { categories, starter30 } from '../../data/seed'
import { applyFilters, CATEGORY_NOUN, guessCategory, searchItems, sortItems, type DiscoverFilters, type SortKey } from '../../domain/discover'
import { estimateReach } from '../../store/actions'
import { useHood } from '../../store/useHood'
import { Button, EmptyState, Screen } from '../../ui'
import { copy } from '../../content/copy'
import { useBack } from '../shell/nav'
import { FilterBar, ItemTile, useDiscoverCtx, useRangeParam } from './discoverKit'

const NO_RECENT: string[] = []
const POPULAR = ['drill', 'ladder', 'mattress', 'projector', 'tent', 'Catan']

/** Search: instant results, synonyms, filters, sort, recent searches, and E1 (empty → Ask the society). */
export function SearchScreen() {
  const navigate = useNavigate()
  const back = useBack()
  const ctx = useDiscoverCtx()
  const [params, setParams] = useSearchParams()
  const range = useRangeParam()
  const urlQ = params.get('q') ?? ''
  const [q, setQ] = useState(urlQ)
  const [seenQ, setSeenQ] = useState(urlQ)
  // A new ?q= from outside (deep link, guided demo) replaces what's typed.
  if (urlQ !== seenQ) { setSeenQ(urlQ); setQ(urlQ) }
  const [filters, setFilters] = useState<DiscoverFilters>({})
  const [sort, setSort] = useState<SortKey>('nearest')
  const recent = useHood((s) => s.prefs.recent?.[ctx.me.id] ?? NO_RECENT)
  const input = useRef<HTMLInputElement>(null)

  const query = q.trim()
  const results = useMemo(() => {
    if (!query) return []
    const found = searchItems(ctx.items, query, categories)
    return sortItems(applyFilters(found, { ...filters, range: range.iso }, ctx), sort, ctx.me, ctx.residents)
  }, [query, ctx, filters, range.iso, sort])
  const unfilteredCount = useMemo(() => (query ? searchItems(ctx.items, query, categories).filter((i) => i.ownerId !== ctx.me.id).length : 0), [query, ctx.items, ctx.me.id])

  const commit = (text: string) => {
    const t = text.trim()
    setQ(t)
    const next = new URLSearchParams(params)
    if (t) next.set('q', t); else next.delete('q')
    setSeenQ(t)
    setParams(next, { replace: true })
    if (t) useHood.getState().addRecentSearch(ctx.me.id, t)
  }

  const cat = guessCategory(query, ctx.items, starter30)
  const reach = estimateReach(query, cat)

  return (
    <Screen
      top={
        <header className="search-head">
          <form className="search-head__row" onSubmit={(e) => { e.preventDefault(); commit(q); input.current?.blur() }}>
            <label className="search-field">
              <MagnifyingGlassIcon size={20} />
              <input
                ref={input}
                autoFocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onBlur={() => commit(q)}
                placeholder={copy.explore.search}
                aria-label="Search the Library"
                enterKeyHint="search"
                data-demo="search-input"
              />
              {q && <button type="button" className="search-field__clear" onClick={() => { setQ(''); input.current?.focus() }} aria-label="Clear"><XCircleIcon size={20} weight="fill" /></button>}
            </label>
            <Button type="button" variant="tertiary" size="M" onClick={back}>Cancel</Button>
          </form>
          {query && <FilterBar filters={filters} onFilters={setFilters} sort={sort} onSort={setSort} dates={range.keys} onDates={range.set} />}
        </header>
      }
    >
      {!query && (
        <>
          {recent.length > 0 && (
            <section className="search-sec">
              <h2 className="t-micro t-muted">Recent</h2>
              {recent.map((r) => (
                <button key={r} className="search-row" onClick={() => commit(r)}>
                  <ClockCounterClockwiseIcon size={18} /> <span>{r}</span> <ArrowUpLeftIcon size={16} className="search-row__fill" />
                </button>
              ))}
            </section>
          )}
          <section className="search-sec">
            <h2 className="t-micro t-muted">Neighbours often borrow</h2>
            <div className="search-pop">
              {POPULAR.map((p) => <button key={p} className="chip chip--filter" onClick={() => commit(p)}>{p}</button>)}
            </div>
          </section>
        </>
      )}

      {query && results.length > 0 && (
        <>
          <p className="t-caption t-muted search-count">{results.length} {results.length === 1 ? 'thing' : 'things'}{range.keys.from ? ' free on your dates' : ''}</p>
          <div className="stack-list">{results.map((i) => <ItemTile key={i.id} item={i} variant="compact" range={range.iso} rangeQuery={range.query} />)}</div>
        </>
      )}

      {query && results.length === 0 && (unfilteredCount > 0 ? (
        <EmptyState
          art="search"
          title={`Nothing matches those filters`}
          body={`${unfilteredCount} ${unfilteredCount === 1 ? 'neighbour has' : 'neighbours have'} a ${query}, just not with these filters.`}
          action={<Button variant="secondary" size="M" onClick={() => { setFilters({}); range.set({}) }}>Clear filters</Button>}
        />
      ) : (
        <EmptyState
          art="search"
          title={copy.empty.search(query).title}
          body={copy.empty.search(query).body}
          action={
            <div className="empty-ask">
              <Button size="M" onClick={() => navigate(`/library/ask/new?q=${encodeURIComponent(query)}${range.query ? `&${range.query}` : ''}`)} data-demo="ask-society">{copy.empty.search(query).cta}</Button>
              <span className="t-caption t-muted">{reach} neighbours own {CATEGORY_NOUN[cat]} · they get a quiet ping</span>
            </div>
          }
        />
      ))}
    </Screen>
  )
}
