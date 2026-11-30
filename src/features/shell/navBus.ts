/**
 * Lets the demo panel drive a phone from outside its router (each phone owns a MemoryRouter or the
 * HashRouter). A request waits until that phone is mounted, then navigates it once.
 */
import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import type { DemoRole } from '../../domain/types'

type Listener = (role: DemoRole, route: string) => void
const pending = new Map<DemoRole, string>()
const listeners = new Set<Listener>()

export function requestRoute(role: DemoRole, route: string): void {
  pending.set(role, route)
  listeners.forEach((l) => l(role, route))
}

/** Mount once per phone: applies pending and live route requests for this role. */
export function useRouteRequests(role: DemoRole): void {
  const navigate = useNavigate()
  useEffect(() => {
    const go = (route: string) => { pending.delete(role); navigate(route) }
    const waiting = pending.get(role)
    if (waiting) go(waiting)
    const l: Listener = (r, route) => { if (r === role) go(route) }
    listeners.add(l)
    return () => { listeners.delete(l) }
  }, [role, navigate])
}
