/**
 * In-app banner events: every new notification is announced to the phone of the
 * person it's for (both phones listen; each shows only its own). Not persisted.
 */
import { useEffect, useState } from 'react'
import type { Notification } from '../domain/types'

type Listener = (n: Notification) => void
const listeners = new Set<Listener>()

let muted = 0
export function emitBanner(n: Notification): void {
  if (muted) return
  listeners.forEach((l) => l(n))
}

/** Run store changes without in-app banners (loading a demo scenario shouldn't spray pushes). */
export function withMutedBanners<T>(fn: () => T): T {
  muted++
  try { return fn() } finally { muted-- }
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
