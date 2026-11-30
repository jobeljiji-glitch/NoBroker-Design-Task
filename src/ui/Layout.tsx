import type { ReactNode } from 'react'
import type { Icon } from '@phosphor-icons/react'
import { CaretRightIcon } from '@phosphor-icons/react'
import { m as motion } from 'motion/react'
import clsx from 'clsx'
import './controls.css'

/** Scrollable screen body with page margins and room for the tab bar / CTA. */
export function Screen({ children, top, bottom, tone = 'white' }: { children: ReactNode; top?: ReactNode; bottom?: ReactNode; tone?: 'white' | 'soft' }) {
  return (
    <div className={clsx('screen', tone === 'soft' && 'screen--soft')}>
      {top}
      <div className="screen__body">{children}</div>
      {bottom}
    </div>
  )
}

export function Section({ title, action, children, className, demo }: { title?: string; action?: ReactNode; children: ReactNode; className?: string; demo?: string }) {
  return (
    <section className={clsx('section', className)} data-demo={demo}>
      {(title || action) && (
        <div className="section__head">
          {title && <h2 className="t-h2">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

export function Card({ children, tone = 'white', className, onClick, padded = true }: { children: ReactNode; tone?: 'white' | 'soft' | 'share' | 'brand' | 'info' | 'warning'; className?: string; onClick?: () => void; padded?: boolean }) {
  const cls = clsx('card', `card--${tone}`, padded && 'card--padded', onClick && 'card--tap', className)
  return onClick ? <button className={cls} onClick={onClick}>{children}</button> : <div className={cls}>{children}</div>
}

/** List row ≥ 56 px. */
export function ListRow({ icon: I, leading, title, sub, trailing, onClick, chevron = !!onClick, tone }: {
  icon?: Icon; leading?: ReactNode; title: ReactNode; sub?: ReactNode; trailing?: ReactNode; onClick?: () => void; chevron?: boolean; tone?: 'share' | 'brand' | 'neutral'
}) {
  const content = (
    <>
      {I && <span className={clsx('row__icon', tone && `row__icon--${tone}`)}><I size={20} /></span>}
      {leading}
      <span className="row__text">
        <span className="t-body-strong row__title">{title}</span>
        {sub && <span className="t-caption t-muted row__sub">{sub}</span>}
      </span>
      {trailing && <span className="row__trailing">{trailing}</span>}
      {chevron && <CaretRightIcon size={18} className="row__chev" />}
    </>
  )
  return onClick ? <button className="row row--tap" onClick={onClick}>{content}</button> : <div className="row">{content}</div>
}

/** Rule row with an icon (item detail rules, protection rows). */
export function InfoRow({ icon: I, children, tone = 'neutral' }: { icon: Icon; children: ReactNode; tone?: 'neutral' | 'share' | 'brand' | 'info' }) {
  return (
    <div className="info-row">
      <span className={clsx('info-row__icon', `info-row__icon--${tone}`)}><I size={20} /></span>
      <span className="t-body">{children}</span>
    </div>
  )
}

export function Segmented<K extends string>({ options, value, onChange, id = 'seg' }: { options: { key: K; label: string; count?: number }[]; value: K; onChange: (k: K) => void; id?: string }) {
  return (
    <div className="segmented" role="tablist">
      {options.map((o) => {
        const on = o.key === value
        return (
          <button key={o.key} role="tab" aria-selected={on} className={clsx('segmented__opt', on && 'is-active')} onClick={() => onChange(o.key)}>
            {on && <motion.span layoutId={`${id}-thumb`} className="segmented__thumb" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
            <span className="segmented__label">{o.label}{o.count ? <span className="segmented__count">{o.count}</span> : null}</span>
          </button>
        )
      })}
    </div>
  )
}

export function Switch({ checked, onChange, label, sub }: { checked: boolean; onChange: (v: boolean) => void; label: string; sub?: string }) {
  return (
    <label className="switch-row">
      <span className="row__text">
        <span className="t-body-strong">{label}</span>
        {sub && <span className="t-caption t-muted">{sub}</span>}
      </span>
      <input type="checkbox" role="switch" className="sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className={clsx('switch', checked && 'is-on')} aria-hidden><span className="switch__knob" /></span>
    </label>
  )
}

export function Divider({ inset }: { inset?: boolean }) {
  return <hr className={clsx('divider', inset && 'divider--inset')} />
}
