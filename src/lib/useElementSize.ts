import { useLayoutEffect, useState, type RefObject } from 'react'

/** Content-box size of an element, kept current with a ResizeObserver (falls back to the window). */
export function useElementSize(ref: RefObject<HTMLElement | null>): { w: number; h: number } {
  const [size, setSize] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }))
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => {
      const w = el.clientWidth, h = el.clientHeight
      setSize((s) => (s.w === w && s.h === h ? s : { w, h }))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    window.visualViewport?.addEventListener('resize', measure)
    return () => { ro.disconnect(); window.visualViewport?.removeEventListener('resize', measure) }
  }, [ref])
  return size
}
