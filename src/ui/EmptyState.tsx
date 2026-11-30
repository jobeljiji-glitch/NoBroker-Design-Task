import type { ReactNode } from 'react'
import clsx from 'clsx'
import './misc.css'

export type Illustration = 'search' | 'box' | 'ask' | 'shelf' | 'bell'

/** Simple line illustration with one brand-tint fill (05 §Imagery). */
function Art({ kind }: { kind: Illustration }) {
  const s = { stroke: 'var(--ink-700)', strokeWidth: 2.5, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const
  return (
    <svg width="132" height="104" viewBox="0 0 132 104" aria-hidden>
      <ellipse cx="66" cy="94" rx="46" ry="6" fill="var(--bg-soft)" />
      {kind === 'search' && (<>
        <circle cx="58" cy="46" r="28" fill="var(--brand-50)" />
        <circle cx="58" cy="46" r="28" {...s} />
        <path d="M78 66l18 18" {...s} strokeWidth={6} />
        <path d="M46 40c2-6 7-10 14-10" {...s} />
      </>)}
      {kind === 'box' && (<>
        <path d="M30 40l36-16 36 16v38L66 92 30 78z" fill="var(--brand-50)" />
        <path d="M30 40l36-16 36 16v38L66 92 30 78z M30 40l36 16 36-16 M66 56v36" {...s} />
        <path d="M48 32l36 16" {...s} />
      </>)}
      {kind === 'ask' && (<>
        <path d="M24 24h62a10 10 0 0 1 10 10v28a10 10 0 0 1-10 10H52l-16 14V72H24a10 10 0 0 1-10-10V34a10 10 0 0 1 10-10z" fill="var(--brand-50)" />
        <path d="M24 24h62a10 10 0 0 1 10 10v28a10 10 0 0 1-10 10H52l-16 14V72H24a10 10 0 0 1-10-10V34a10 10 0 0 1 10-10z" {...s} />
        <circle cx="38" cy="48" r="3" fill="var(--ink-700)" /><circle cx="55" cy="48" r="3" fill="var(--ink-700)" /><circle cx="72" cy="48" r="3" fill="var(--ink-700)" />
        <path d="M104 30l8-8 M108 44h10 M104 58l8 8" {...s} />
      </>)}
      {kind === 'shelf' && (<>
        <rect x="26" y="20" width="80" height="66" rx="6" fill="var(--brand-50)" />
        <path d="M26 20h80v66H26z M26 52h80" {...s} />
        <rect x="36" y="30" width="14" height="22" rx="2" {...s} /><rect x="54" y="34" width="12" height="18" rx="2" {...s} />
        <path d="M80 72h16" {...s} />
      </>)}
      {kind === 'bell' && (<>
        <path d="M44 70V48a22 22 0 0 1 44 0v22l8 8H36z" fill="var(--brand-50)" />
        <path d="M44 70V48a22 22 0 0 1 44 0v22l8 8H36z M58 86a8 8 0 0 0 16 0" {...s} />
        <path d="M66 18v8" {...s} />
      </>)}
    </svg>
  )
}

export function EmptyState({ art = 'box', title, body, action, compact }: { art?: Illustration; title: string; body?: string; action?: ReactNode; compact?: boolean }) {
  return (
    <div className={clsx('empty', compact && 'empty--compact')}>
      <Art kind={art} />
      <h3 className="t-h2">{title}</h3>
      {body && <p className="t-body t-muted">{body}</p>}
      {action && <div className="empty__action">{action}</div>}
    </div>
  )
}

export function Skeleton({ w = '100%', h = 16, r = 8, className }: { w?: number | string; h?: number | string; r?: number; className?: string }) {
  return <span className={clsx('skel', className)} style={{ width: w, height: h, borderRadius: r }} aria-hidden />
}

/** Loading placeholder shaped like an ItemCard. */
export function ItemCardSkeleton() {
  return (
    <div className="skel-card" aria-label="Loading">
      <Skeleton h="auto" r={12} className="skel--photo" />
      <Skeleton w="80%" h={16} />
      <Skeleton w="55%" h={12} />
      <span style={{ display: 'flex', gap: 6 }}><Skeleton w={44} h={22} r={6} /><Skeleton w={72} h={22} r={6} /></span>
    </div>
  )
}
