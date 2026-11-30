import type { ReactNode } from 'react'
import { CaretLeftIcon } from '@phosphor-icons/react'
import clsx from 'clsx'
import './controls.css'

export interface TopBarProps {
  title?: string
  subtitle?: string
  onBack?: () => void
  right?: ReactNode
  /** Large-title variant (Explore): eyebrow + big title under the bar. */
  large?: boolean
  eyebrow?: string
  transparent?: boolean
  /** iOS-style back label (module root: "NoBrokerHood"). */
  backLabel?: string
}

export function TopBar({ title, subtitle, onBack, right, large, eyebrow, transparent, backLabel }: TopBarProps) {
  if (large) {
    return (
      <header className={clsx('topbar topbar--large', transparent && 'topbar--transparent')}>
        <div className="topbar__row">
          {onBack ? <BackButton onClick={onBack} label={backLabel} /> : <span />}
          <div className="topbar__right">{right}</div>
        </div>
        <div className="topbar__hero">
          {eyebrow && <span className="t-micro topbar__eyebrow">{eyebrow}</span>}
          <h1 className="t-display">{title}</h1>
          {subtitle && <p className="t-caption t-muted">{subtitle}</p>}
        </div>
      </header>
    )
  }
  return (
    <header className={clsx('topbar', transparent && 'topbar--transparent')}>
      <div className="topbar__row">
        <div className="topbar__left">{onBack && <BackButton onClick={onBack} />}</div>
        <div className="topbar__title">
          {title && <h1 className="t-body-strong">{title}</h1>}
          {subtitle && <p className="t-caption t-muted">{subtitle}</p>}
        </div>
        <div className="topbar__right">{right}</div>
      </div>
    </header>
  )
}

function BackButton({ onClick, label }: { onClick: () => void; label?: string }) {
  if (label) {
    return (
      <button className="topbar__back-label" onClick={onClick} aria-label={`Back to ${label}`}>
        <CaretLeftIcon size={22} /> {label}
      </button>
    )
  }
  return (
    <button className="icon-btn icon-btn--plain topbar__back" onClick={onClick} aria-label="Back">
      <CaretLeftIcon size={24} />
    </button>
  )
}
