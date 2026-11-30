/** Booking plan: defaults (R3), slots, desk hours (R5) and availability (R11). Pure. */
import type { Handover, Item, Loan, Society } from './types'
import { handoverAllowed, isRangeFree } from './rules'
import { addDays, dayKey, diffDays, type DayKey } from '../lib/dateKeys'
import { HOUR, ms } from '../lib/format'

/** Desk: collect any time in desk hours; these are the suggested "from" times. Doorstep: the owner's slots. */
export const DESK_SLOTS = ['10:00', '12:00', '16:00', '19:00']
export const DOOR_SLOTS = ['09:00', '18:00', '20:00']
export const RETURN_TIME = '20:00'

export interface Plan { from: DayKey; to: DayKey; slot: string; mode: Handover; urgent?: boolean }

export const isoAt = (k: DayKey, hhmm: string) => `${k}T${hhmm}:00+05:30`

/** Pickup/return instants for a plan. "Need it now" starts an hour from now (rounded up to 15 min). */
export function planTimes(p: Plan, now: string): { from: string; to: string } {
  if (p.urgent) {
    const t = Math.ceil((ms(now) + HOUR) / (15 * 60_000)) * 15 * 60_000
    return { from: new Date(t).toISOString(), to: isoAt(p.to, RETURN_TIME) }
  }
  return { from: isoAt(p.from, p.slot), to: isoAt(p.to, RETURN_TIME) }
}

/** Slots on a day, without the ones already past (with an hour's notice). */
export function slotsFor(mode: Handover, k: DayKey, now: string): string[] {
  const all = mode === 'desk' ? DESK_SLOTS : DOOR_SLOTS
  return all.filter((s) => ms(isoAt(k, s)) >= ms(now) + HOUR)
}

/** Default handover (R5): desk if the item and society allow it, else doorstep. */
export function defaultMode(item: Item, society: Society): Handover {
  return handoverAllowed(item, 'desk', society).ok ? 'desk' : 'doorstep'
}

/** Days in a plan, counting both ends ("Sat → Mon" = 3 days). */
export const planDays = (p: Pick<Plan, 'from' | 'to'>) => diffDays(p.from, p.to) + 1

/** Next Saturday (or today if it's Saturday morning) → +2 days, capped at maxDays. */
export function weekendRange(now: string, maxDays: number): { from: DayKey; to: DayKey } {
  const today = dayKey(now)
  const wd = new Date(`${today}T12:00:00Z`).getUTCDay()
  const add = wd === 6 ? 0 : (6 - wd + 7) % 7
  const from = addDays(today, add)
  return { from, to: addDays(from, Math.min(maxDays, 3) - 1) }
}

/** Is this whole plan possible? Returns a reason when not. */
export function checkPlan(item: Item, loans: Loan[], society: Society, p: Plan, now: string): { ok: boolean; reason?: string } {
  const t = planTimes(p, now)
  if (ms(t.from) < ms(now)) return { ok: false, reason: 'Pick a time from now on' }
  const mode = handoverAllowed(item, p.mode, society, t.from)
  if (!mode.ok) return mode
  return isRangeFree(item, loans, t.from, t.to)
}

/**
 * Starting plan (R3): the dates the person already chose (search filter / item calendar),
 * else next weekend; the earliest open slot; desk preselected. If that's taken, the first
 * free window of the same length in the next two weeks.
 */
export function defaultPlan(item: Item, loans: Loan[], society: Society, now: string, wanted?: { from?: DayKey; to?: DayKey }): Plan {
  const mode = defaultMode(item, society)
  const base = wanted?.from ? { from: wanted.from, to: wanted.to ?? wanted.from } : weekendRange(now, item.maxDays)
  const len = Math.min(item.maxDays, Math.max(1, planDays(base)))
  const tryFrom = (from: DayKey): Plan | undefined => {
    for (let n = len; n >= 1; n--) {
      const to = addDays(from, n - 1)
      for (const slot of slotsFor(mode, from, now)) {
        const p = { from, to, slot, mode }
        if (checkPlan(item, loans, society, p, now).ok) return p
      }
    }
    return undefined
  }
  const first = tryFrom(base.from)
  if (first) return first
  const today = dayKey(now)
  for (let i = 0; i < 14; i++) {
    const p = tryFrom(addDays(today, i))
    if (p) return p
  }
  return { from: base.from, to: addDays(base.from, len - 1), slot: (mode === 'desk' ? DESK_SLOTS : DOOR_SLOTS)[0], mode }
}

export const planQuery = (p: Plan, extra: Record<string, string | undefined> = {}) => {
  const q = new URLSearchParams({ from: p.from, to: p.to, slot: p.slot, mode: p.mode })
  if (p.urgent) q.set('now', '1')
  for (const [k, v] of Object.entries(extra)) if (v) q.set(k, v)
  return q.toString()
}

export function planFromParams(params: URLSearchParams): Partial<Plan> {
  const mode = params.get('mode')
  return {
    from: params.get('from') ?? undefined,
    to: params.get('to') ?? undefined,
    slot: params.get('slot') ?? undefined,
    mode: mode === 'desk' || mode === 'doorstep' ? mode : undefined,
    urgent: params.get('now') === '1' || undefined,
  }
}
