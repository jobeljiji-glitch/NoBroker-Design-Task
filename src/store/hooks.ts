/** Read hooks over the Hood store. Components use these, never seed data or Date.now(). */
import { useEffect, useMemo } from 'react'
import { useShallow } from 'zustand/react/shallow'
import type { DemoRole, Item, Loan, Resident } from '../domain/types'
import { canBorrow, isRangeFree, matchAsk } from '../domain/rules'
import { guard } from '../data/seed'
import { useHood } from './useHood'

/** The simulated "now" (ISO). */
export const useClock = (): string => useHood((s) => s.clock)

/** The resident behind a demo role. Ramesh (guard) isn't a resident, so his is undefined. */
export function useMe(role: 'riya' | 'srinivasan'): Resident
export function useMe(role: DemoRole): Resident | undefined
export function useMe(role: DemoRole): Resident | undefined {
  return useHood((s) => (role === 'ramesh' ? undefined : s.residents.find((r) => r.id === role)))
}
export const useGuard = () => guard

export const useResident = (id: string | undefined): Resident | undefined => useHood((s) => s.residents.find((r) => r.id === id))
export const useItem = (id: string | undefined): Item | undefined => useHood((s) => s.items.find((i) => i.id === id))
export const useLoan = (id: string | undefined): Loan | undefined => useHood((s) => s.loans.find((l) => l.id === id))

/** A person's loans on one side, newest first. */
export function useLoansFor(residentId: string, side: 'borrowing' | 'lending'): Loan[] {
  return useHood(useShallow((s) => s.loans
    .filter((l) => (side === 'borrowing' ? l.borrowerId : l.ownerId) === residentId)
    .sort((a, b) => b.requestedAt.localeCompare(a.requestedAt))))
}

/** R11: is [from, to] bookable for this item right now? */
export function useAvailability(itemId: string, from: string, to: string): ReturnType<typeof isRangeFree> {
  const item = useItem(itemId)
  const loans = useHood((s) => s.loans)
  return useMemo(() => (item ? isRangeFree(item, loans, from, to) : { ok: false, reason: 'Item not found' }), [item, loans, from, to])
}

/** Can this person borrow this item (and instantly)? Defaults to Riya. */
export function useCanBorrow(itemId: string, borrowerId = 'riya'): ReturnType<typeof canBorrow> {
  const item = useItem(itemId)
  const borrower = useResident(borrowerId)
  const owner = useResident(item?.ownerId)
  return useMemo(() => (item && borrower && owner ? canBorrow(borrower, item, owner) : { ok: false, instant: false, reason: 'Not found' }), [item, borrower, owner])
}

export const useNotifications = (residentId: string) =>
  useHood(useShallow((s) => s.notifications.filter((n) => n.to === residentId)))
export const useUnreadCount = (residentId: string) =>
  useHood((s) => s.notifications.reduce((n, x) => n + (x.to === residentId && !x.read ? 1 : 0), 0))

/** Runs the simulated clock in real time (1 simulated minute per real minute) while `prefs.clockRunning`. */
export function useClockTicker(): void {
  const running = useHood((s) => s.prefs.clockRunning)
  useEffect(() => {
    if (!running) return
    const t = setInterval(() => useHood.getState().advanceClock(60_000), 60_000)
    return () => clearInterval(t)
  }, [running])
}

/** Things waiting on this person as an owner: new requests and extension asks (My Loans tab badge). */
export const useOwnerActionCount = (residentId: string) =>
  useHood((s) => s.loans.reduce((n, l) => n + (l.ownerId === residentId && (l.state === 'requested' || l.extension?.status === 'pending') ? 1 : 0), 0))

/** Open Asks from neighbours that this person could answer with something they listed or ticked (R10). */
export function useAsksICanHelp(residentId: string): { askId: string; itemId: string; listed: boolean }[] {
  const asks = useHood((s) => s.asks)
  const items = useHood((s) => s.items)
  return useMemo(() => asks
    .filter((a) => a.state === 'open' && a.byId !== residentId && !a.replies.some((r) => r.residentId === residentId))
    .flatMap((a) => {
      const mine = matchAsk(a.text, items, a.byId).find((i) => i.ownerId === residentId)
      return mine ? [{ askId: a.id, itemId: mine.id, listed: mine.status === 'listed' }] : []
    }), [asks, items, residentId])
}
