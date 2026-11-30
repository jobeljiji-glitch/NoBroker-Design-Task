import { useMemo } from 'react'
import { m as motion, useReducedMotion } from 'motion/react'

const COLORS = ['var(--brand)', 'var(--share)', '#F5B544', 'var(--info)', '#FF8FA0']

/** Light confetti burst (≤ 1.2 s, 28 pieces). Renders nothing with reduced motion. */
export function Confetti({ pieces = 28 }: { pieces?: number }) {
  const reduce = useReducedMotion()
  const bits = useMemo(() => Array.from({ length: pieces }, (_, i) => {
    const a = (i / pieces) * Math.PI * 2 + (i % 3) * 0.3
    const d = 90 + ((i * 37) % 70)
    return { x: Math.cos(a) * d, y: Math.sin(a) * d - 40, r: (i * 53) % 360, c: COLORS[i % COLORS.length], w: 6 + (i % 3) * 2, delay: (i % 5) * 0.02 }
  }), [pieces])
  if (reduce) return null
  return (
    <span className="confetti" aria-hidden>
      {bits.map((b, i) => (
        <motion.i
          key={i}
          style={{ background: b.c, width: b.w, height: b.w * 0.6 }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 0.6 }}
          animate={{ x: b.x, y: [0, b.y, b.y + 120], opacity: [1, 1, 0], rotate: b.r + 180, scale: 1 }}
          transition={{ duration: 1.15, delay: b.delay, ease: [0.2, 0.8, 0.4, 1] }}
        />
      ))}
    </span>
  )
}
