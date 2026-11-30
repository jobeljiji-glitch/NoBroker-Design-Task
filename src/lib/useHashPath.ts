import { useSyncExternalStore } from 'react'

const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}
const read = () => window.location.hash.replace(/^#/, '') || '/'

/** The current hash path ("/kit", "/library/item/drill" …). */
export function useHashPath(): string {
  return useSyncExternalStore(subscribe, read, () => '/')
}

export interface Viewport { w: number; h: number }
let vp: Viewport = { w: typeof window === 'undefined' ? 1440 : window.innerWidth, h: typeof window === 'undefined' ? 900 : window.innerHeight }
const subscribeVp = (cb: () => void) => {
  const on = () => { vp = { w: window.innerWidth, h: window.innerHeight }; cb() }
  window.addEventListener('resize', on)
  return () => window.removeEventListener('resize', on)
}
/** Window size, re-rendering on resize. */
export function useViewport(): Viewport {
  return useSyncExternalStore(subscribeVp, () => vp, () => vp)
}
