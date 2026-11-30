import type { ReactNode } from 'react'
import { CameraIcon } from '@phosphor-icons/react'
import clsx from 'clsx'

/** Wraps an element and puts a numbered annotation pin on its top-left corner. */
export function Pin({ n, children, className, inset }: { n: number; children: ReactNode; className?: string; inset?: boolean }) {
  return (
    <div className={clsx('wf-anchor', className)} data-pin={n}>
      {children}
      <span className={clsx('wf-pin', inset && 'wf-pin--inset')} aria-label={`Note ${n}`}>{n}</span>
    </div>
  )
}

/** Hatched photo placeholder (wireframes never show real photos). */
export function Hatch({ label, ratio = '4 / 3', empty, small }: { label: string; ratio?: string; empty?: boolean; small?: boolean }) {
  return (
    <div className={clsx('wf-hatch', empty && 'wf-hatch--empty', small && 'wf-hatch--small')} style={{ aspectRatio: ratio }}>
      {empty && <CameraIcon size={small ? 20 : 26} />}
      <span>{label}</span>
    </div>
  )
}

/** Static text field: label + value (or placeholder). */
export function Field({ label, value, hint, suffix }: { label: string; value: ReactNode; hint?: ReactNode; suffix?: ReactNode }) {
  return (
    <div className="wf-field">
      <span className="t-caption wf-field__label">{label}</span>
      <div className="wf-field__box">
        <span className="t-body">{value}</span>
        {suffix}
      </div>
      {hint && <span className="t-caption t-muted">{hint}</span>}
    </div>
  )
}

/** Static choice pill (radio/chip look without behaviour). */
export function Choice({ children, on, sub }: { children: ReactNode; on?: boolean; sub?: string }) {
  return (
    <span className={clsx('wf-choice', on && 'is-on')}>
      <span className="t-body-strong">{children}</span>
      {sub && <span className="t-micro wf-choice__sub">{sub}</span>}
    </span>
  )
}

export function Label({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="wf-label">
      <span className="t-micro t-muted">{children}</span>
      {aside}
    </div>
  )
}

