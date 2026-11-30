import type { ButtonHTMLAttributes, ReactNode } from 'react'
import type { Icon } from '@phosphor-icons/react'
import clsx from 'clsx'
import './controls.css'

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'destructive' | 'share'
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: 'L' | 'M' | 'S'
  icon?: Icon
  iconRight?: Icon
  loading?: boolean
  full?: boolean
}

export function Button({ variant = 'primary', size = 'L', icon: IconL, iconRight: IconR, loading, full, className, children, disabled, ...rest }: ButtonProps) {
  const iconSize = size === 'S' ? 16 : 20
  return (
    <button
      className={clsx('btn', `btn--${variant}`, `btn--${size}`, full && 'btn--full', loading && 'is-loading', className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading && <span className="btn__spinner" aria-hidden />}
      <span className="btn__content">
        {IconL && <IconL size={iconSize} weight={variant === 'primary' || variant === 'share' ? 'bold' : 'regular'} />}
        {children && <span>{children}</span>}
        {IconR && <IconR size={iconSize} />}
      </span>
    </button>
  )
}

export function IconButton({ icon: I, label, badge, tone = 'plain', className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { icon: Icon; label: string; badge?: number | boolean; tone?: 'plain' | 'soft' | 'glass' }) {
  return (
    <button className={clsx('icon-btn', `icon-btn--${tone}`, className)} aria-label={label} title={label} {...rest}>
      <I size={22} />
      {badge ? <span className="icon-btn__badge">{typeof badge === 'number' ? (badge > 9 ? '9+' : badge) : ''}</span> : null}
    </button>
  )
}

/** Full-width sticky CTA bar with safe-area padding. `note` is the one-line consent/explainer above the button. */
export function StickyCTA({ children, note, aside }: { children: ReactNode; note?: ReactNode; aside?: ReactNode }) {
  return (
    <div className="sticky-cta">
      {note && <p className="sticky-cta__note">{note}</p>}
      <div className="sticky-cta__row">
        {aside && <div className="sticky-cta__aside">{aside}</div>}
        <div className="sticky-cta__main">{children}</div>
      </div>
    </div>
  )
}
