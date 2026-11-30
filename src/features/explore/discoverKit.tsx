/** Shared discovery pieces: context hook, date-range URL params, item tiles, filter bar. */
import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { CalendarBlankIcon, CaretDownIcon } from '@phosphor-icons/react'
import type { Item } from '../../domain/types'
import { availabilityOf, rangeIso, type DiscoverFilters, type SortKey } from '../../domain/discover'
import { ownerDisplay } from '../../domain/rules'
import { keyLabel, type DayKey } from '../../lib/dateKeys'
import { useClock } from '../../store/hooks'
import { useHood } from '../../store/useHood'
import { Button, FilterChip, ItemCard, RangeCalendar, Sheet, type DayRange } from '../../ui'
import { useMeHere } from '../shell/phoneRole'

export function useDiscoverCtx() {
  const items = useHood((s) => s.items)
  const loans = useHood((s) => s.loans)
  const residents = useHood((s) => s.residents)
  const society = useHood((s) => s.society)
  const me = useMeHere()
  const now = useClock()
  return { items, loans, residents, society, me, now }
}

/** `?from=YYYY-MM-DD&to=YYYY-MM-DD` ↔ chosen dates. R3: these prefill booking. */
export function useRangeParam() {
  const [params, setParams] = useSearchParams()
  const from = params.get('from') ?? undefined
  const to = params.get('to') ?? undefined
  const keys: DayRange = { from, to }
  const iso = from ? rangeIso(from, to) : undefined
  const set = (r: DayRange) => {
    const next = new URLSearchParams(params)
    if (r.from) next.set('from', r.from); else next.delete('from')
    if (r.to) next.set('to', r.to); else next.delete('to')
    setParams(next, { replace: true })
  }
  return { keys, iso, set, query: from ? `from=${from}${to ? `&to=${to}` : ''}` : '' }
}

export const rangeLabel = (r: DayRange) =>
  r.from ? (r.to && r.to !== r.from ? `${keyLabel(r.from).split(' ').slice(0, 2).join(' ')} – ${keyLabel(r.to)}` : keyLabel(r.from)) : ''

/** An item as a card, with owner privacy (R4) and availability for the chosen dates. */
export function ItemTile({ item, variant = 'large', range, rangeQuery }: { item: Item; variant?: 'large' | 'compact'; range?: { from: string; to: string }; rangeQuery?: string }) {
  const navigate = useNavigate()
  const { loans, residents, now } = useDiscoverCtx()
  const owner = residents.find((r) => r.id === item.ownerId)
  if (!owner) return null
  const o = ownerDisplay(owner, false)
  const a = availabilityOf(item, loans, now, range)
  return (
    <ItemCard
      variant={variant}
      photo={item.photos[0]} title={item.title} brandModel={item.brandModel}
      owner={{ name: o.name, avatar: owner.avatar, tower: owner.tower, hidden: !o.showFace }}
      availability={{ label: a.label, ready: a.free }}
      atDesk={a.free && item.handover.includes('desk') && item.size !== 'L'}
      pricePerDay={item.pricePerDay} deposit={item.deposit} bulky={item.size === 'L'}
      onClick={() => navigate(`/library/item/${item.id}${rangeQuery ? `?${rangeQuery}` : ''}`)}
    />
  )
}

/** Filter chips: Available on [dates] (date sheet), Free only, Desk handover, My tower, sort. */
export function FilterBar({ filters, onFilters, sort, onSort, dates, onDates, showSort = true }: {
  filters: DiscoverFilters; onFilters: (f: DiscoverFilters) => void
  sort?: SortKey; onSort?: (s: SortKey) => void
  dates: DayRange; onDates: (r: DayRange) => void; showSort?: boolean
}) {
  const now = useClock()
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<DayRange>(dates)
  const toggle = (k: 'freeOnly' | 'desk' | 'myTower') => onFilters({ ...filters, [k]: !filters[k] })
  return (
    <>
      <div className="filter-bar">
        <FilterChip icon={CalendarBlankIcon} label={dates.from ? rangeLabel(dates) : 'Available on…'} selected={!!dates.from} onToggle={() => { setDraft(dates); setOpen(true) }} />
        <FilterChip label="Free only" selected={!!filters.freeOnly} onToggle={() => toggle('freeOnly')} />
        <FilterChip label="Desk handover" selected={!!filters.desk} onToggle={() => toggle('desk')} />
        <FilterChip label="My tower" selected={!!filters.myTower} onToggle={() => toggle('myTower')} />
        {showSort && sort && onSort && (
          <FilterChip icon={CaretDownIcon} label={sort === 'nearest' ? 'Nearest' : 'Most lent'} onToggle={() => onSort(sort === 'nearest' ? 'most_lent' : 'nearest')} />
        )}
      </div>
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title="When do you need it?"
        footer={
          <div className="sheet-actions">
            <Button variant="secondary" size="M" onClick={() => { onDates({}); setOpen(false) }}>Any day</Button>
            <Button size="M" disabled={!draft.from} onClick={() => { onDates(draft); setOpen(false) }}>Show what's free</Button>
          </div>
        }
      >
        <p className="t-caption t-muted sheet-lead">We'll show what's free on these days, and carry them into your booking.</p>
        <RangeCalendar now={now} value={draft} onChange={setDraft} maxDays={7} variant="month" />
      </Sheet>
    </>
  )
}

/** Next Saturday → Monday (default dates when none are chosen, R3). */
export function nextWeekend(nowIso: string): { from: DayKey; to: DayKey } {
  const d = new Date(nowIso)
  const ist = new Date(d.getTime() + 5.5 * 3_600_000)
  const wd = ist.getUTCDay()
  const add = (6 - wd + 7) % 7 || 7
  const sat = new Date(ist.getTime() + add * 86_400_000)
  const k = (x: Date) => x.toISOString().slice(0, 10)
  return { from: k(sat), to: k(new Date(sat.getTime() + 2 * 86_400_000)) }
}

export function useListed() {
  const items = useHood((s) => s.items)
  return useMemo(() => items.filter((i) => i.status === 'listed'), [items])
}
