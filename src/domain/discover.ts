/** Discovery logic: search with synonyms, availability labels, filters and sort. Pure, no React. */
import type { Item, Loan, Resident, Society, Category } from './types'
import { handoverAllowed, isRangeFree, shortName } from './rules'
import { addHours, day, HOUR, ms } from '../lib/format'

/** Words people use for the same thing (both directions). */
const SYNONYMS: string[][] = [
  ['drill', 'drilling machine', 'drill machine', 'power drill'],
  ['stud finder', 'wall scanner', 'wire detector', 'detector'],
  ['mattress', 'gadda', 'bed', 'mattresses'],
  ['projector', 'screen', 'movie'],
  ['ladder', 'stool', 'step ladder'],
  ['pressure cooker', 'cooker'],
  ['suitcase', 'luggage', 'trolley bag', 'bag'],
  ['tent', 'camping'],
  ['board game', 'game night', 'catan', 'codenames'],
  ['iron', 'steam iron', 'press'],
  ['extension cord', 'extension board', 'power strip', 'extension'],
  ['speaker', 'music', 'bluetooth speaker'],
  ['tool kit', 'toolkit', 'tools', 'screwdriver', 'hammer'],
  ['lights', 'fairy lights', 'diwali lights', 'decoration'],
  ['chairs', 'seating', 'folding chairs'],
  ['stroller', 'pram', 'baby'],
]

const norm = (s: string) => ` ${s.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim()} `

/** The query plus every synonym group it touches. */
export function expandQuery(q: string): string[] {
  const n = norm(q).trim()
  if (!n) return []
  const out = new Set([n])
  for (const group of SYNONYMS) if (group.some((w) => ` ${n} `.includes(` ${w} `) || w.startsWith(n))) group.forEach((w) => out.add(w))
  return [...out]
}

/** How well an item matches a query (0 = no match). Title beats brand beats tags beats category. */
export function scoreItem(item: Item, q: string, categories: Category[]): number {
  const terms = expandQuery(q)
  if (!terms.length) return 0
  const cat = categories.find((c) => c.id === item.category)?.label ?? ''
  const fields: [string, number][] = [
    [norm(item.title), 6], [norm(shortName(item)), 6], [norm(item.brandModel ?? ''), 4], [norm((item.tags ?? []).join(' , ')), 3], [norm(cat), 1],
  ]
  let best = 0
  for (const t of terms) {
    const isOriginal = t === terms[0]
    for (const [f, w] of fields) {
      // whole-word or word-prefix match ("dri" finds "drill" while typing)
      if (f.includes(` ${t} `) || f.includes(` ${t}`)) best = Math.max(best, w + (isOriginal ? 1 : 0))
    }
  }
  return best
}

export function searchItems(items: Item[], q: string, categories: Category[]): Item[] {
  return items
    .filter((i) => i.status === 'listed')
    .map((i) => ({ i, s: scoreItem(i, q, categories) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || b.i.timesLent - a.i.timesLent)
    .map((x) => x.i)
}

/** Day-key range → ISO pickup/return times (demo convention: pick up 10:00, return 20:00). */
export const rangeIso = (from: string, to?: string) => ({ from: `${from}T10:00:00+05:30`, to: `${to ?? from}T20:00:00+05:30` })

export interface Availability { label: string; ready: boolean; free: boolean; freeFrom?: string }

/**
 * What a card or detail says about availability.
 * With a chosen range: "Free on your dates" or "Free from Tue". Without: "Free today" / "From Sun".
 */
export function availabilityOf(item: Item, loans: Loan[], now: string, range?: { from: string; to: string }): Availability {
  if (item.status === 'paused') return { label: item.away ? `Away till ${day(item.away.to)}` : 'Paused', ready: false, free: false, freeFrom: item.away?.to }
  if (range) {
    const r = isRangeFree(item, loans, range.from, range.to)
    if (r.ok) return { label: 'Available on your dates', ready: true, free: true }
    return { label: r.freeFrom ? `Available from ${weekdayShort(r.freeFrom)}` : r.reason ?? 'Not free', ready: false, free: false, freeFrom: r.freeFrom }
  }
  const r = isRangeFree(item, loans, now, addHours(now, Math.min(20, item.maxDays * 24)))
  if (r.ok) return { label: 'Available today', ready: true, free: true }
  return { label: r.freeFrom ? `From ${weekdayShort(r.freeFrom)}` : 'Booked', ready: false, free: false, freeFrom: r.freeFrom }
}

/** "Tue", or "Tue 8 Dec" when it's more than 6 days away. */
const weekdayShort = (iso: string) => day(iso).split(',')[0].split(' ')[0]

export interface DiscoverFilters { range?: { from: string; to: string }; freeOnly?: boolean; desk?: boolean; myTower?: boolean }
export type SortKey = 'nearest' | 'most_lent'

export function applyFilters(items: Item[], f: DiscoverFilters, ctx: { loans: Loan[]; now: string; me: Resident; residents: Resident[]; society: Society }): Item[] {
  const tower = (i: Item) => ctx.residents.find((r) => r.id === i.ownerId)?.tower
  return items.filter((i) =>
    i.ownerId !== ctx.me.id
    && (!f.freeOnly || i.pricePerDay === 0)
    && (!f.desk || handoverAllowed(i, 'desk', ctx.society).ok)
    && (!f.myTower || tower(i) === ctx.me.tower)
    && (!f.range || availabilityOf(i, ctx.loans, ctx.now, f.range).free))
}

/** Nearest = same tower first, then neighbouring towers (A–F are in a row). Most lent = social proof. */
export function sortItems(items: Item[], key: SortKey, me: Resident, residents: Resident[]): Item[] {
  const dist = (i: Item) => {
    const t = residents.find((r) => r.id === i.ownerId)?.tower ?? 'A'
    return Math.abs(t.charCodeAt(0) - me.tower.charCodeAt(0))
  }
  return [...items].sort((a, b) => (key === 'nearest' ? dist(a) - dist(b) || b.timesLent - a.timesLent : b.timesLent - a.timesLent))
}

/** Is the item at least `hours` away from its next booking? (used for "Ready at your desk today"). */
export const freeForHours = (item: Item, loans: Loan[], now: string, hours: number) =>
  isRangeFree(item, loans, now, new Date(ms(now) + hours * HOUR).toISOString()).ok

/** Best-guess category for free text (Ask prefill, E1 reach line). */
export function guessCategory(q: string, items: Item[], starter: { key: string; label: string; category: Item['category'] }[]): Item['category'] {
  const n = norm(q)
  const s = starter.find((x) => n.includes(` ${x.label.toLowerCase()}`) || n.includes(` ${x.key.replace(/-/g, ' ')}`))
  if (s) return s.category
  const hit = items.find((i) => (i.tags ?? []).some((t) => n.includes(` ${t}`)) || n.includes(` ${shortName(i)}`))
  return hit?.category ?? 'tools'
}

export const CATEGORY_NOUN: Record<Item['category'], string> = {
  tools: 'tools', kitchen: 'kitchen things', hosting: 'hosting gear', outdoors: 'travel and outdoor gear', kids: 'baby gear',
  books_games: 'books and games', electronics: 'electronics', fitness: 'sports gear',
}
