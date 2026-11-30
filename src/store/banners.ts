/**
 * In-app banner events: every new notification is announced to the phone of the
 * person it's for (both phones listen; each shows only its own). Not persisted.
 */
import { useEffect, useState } from 'react'
import type { Notification } from '../domain/types'

type Listener = (n: Notification) => void
const listeners = new Set<Listener>()

export function emitBanner(n: Notification): void {
  listeners.forEach((l) => l(n))
}

export function onBanner(listener: Listener): () => void {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

/** Latest banner for one resident; auto-dismisses after `ms`. */
export function useBanner(residentId: string | undefined, ms = 4500): [Notification | null, () => void] {
  const [current, setCurrent] = useState<Notification | null>(null)
  useEffect(() => {
    if (!residentId) return
    return onBanner((n) => { if (n.to === residentId) setCurrent(n) })
  }, [residentId])
  useEffect(() => {
    if (!current) return
    const t = setTimeout(() => setCurrent(null), ms)
    return () => clearTimeout(t)
  }, [current, ms])
  return [current, () => setCurrent(null)]
}
