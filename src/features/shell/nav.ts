/** Navigation model for one phone: how each route is presented and how "back" works. */
import { createContext, useContext } from 'react'
import { useNavigate } from 'react-router'

export type TabKey = 'explore' | 'ask' | 'loans' | 'profile'
export const TAB_PATHS: Record<TabKey, string> = {
  explore: '/library',
  ask: '/library/ask',
  loans: '/library/loans',
  profile: '/library/profile',
}
export const TAB_ORDER: TabKey[] = ['explore', 'ask', 'loans', 'profile']

export const tabFor = (pathname: string): TabKey | undefined =>
  TAB_ORDER.find((k) => TAB_PATHS[k] === pathname.replace(/\/$/, '') || (k === 'explore' && pathname === '/library/'))

/**
 * root  · NBH home / guard home (bottom of the stack)
 * tabs  · the four Library tab roots (share one screen; switching crossfades)
 * push  · drill-down screens (slide in from the right, iOS style)
 * modal · task flows that slide up from the bottom (book, compose an Ask, list an item)
 */
export type Presentation = 'root' | 'tabs' | 'push' | 'modal'

const MODAL = /^\/library\/(ask\/new|item\/[^/]+\/book|lend\/start|lend\/new)$/

export function presentationFor(pathname: string): Presentation {
  if (pathname === '/' || pathname === '/guard') return 'root'
  if (tabFor(pathname)) return 'tabs'
  if (MODAL.test(pathname)) return 'modal'
  return 'push'
}

/** Navigation state we attach to a location. */
export interface NavState { dir?: 'back' }

/** How many entries this phone can go back (tracked per phone, because MemoryRouter hides its history). */
export const HistoryDepthContext = createContext(0)

/**
 * Back: pops when there is history, otherwise replaces with `fallback` (animated as a back move),
 * e.g. Srinivasan's phone starts on My Loans with nothing behind it.
 */
export function useBack(fallback = '/library'): () => void {
  const navigate = useNavigate()
  const depth = useContext(HistoryDepthContext)
  return () => {
    if (depth > 0) navigate(-1)
    else navigate(fallback, { replace: true, state: { dir: 'back' } satisfies NavState })
  }
}
