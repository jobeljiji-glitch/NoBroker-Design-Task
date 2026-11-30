import type { Icon } from '@phosphor-icons/react'
import { m as motion } from 'motion/react'
import clsx from 'clsx'
import './controls.css'

export interface TabItem<K extends string> { key: K; label: string; icon: Icon; badge?: number }

/** 4-tab bar. Active tab = brand red filled icon + label. */
export function TabBar<K extends string>({ items, active, onChange, layoutId = 'tab-active' }: { items: TabItem<K>[]; active: K; onChange: (k: K) => void; layoutId?: string }) {
  return (
    <nav className="tabbar" aria-label="Library sections">
      {items.map(({ key, label, icon: I, badge }) => {
        const on = key === active
        return (
          <button key={key} className={clsx('tabbar__tab', on && 'is-active')} onClick={() => onChange(key)} aria-current={on ? 'page' : undefined}>
            <span className="tabbar__icon">
              {on && <motion.span key={layoutId} className="tabbar__pill" initial={{ scaleX: 0.5, opacity: 0 }} animate={{ scaleX: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
              <I size={24} weight={on ? 'fill' : 'regular'} />
              {badge ? <span className="tabbar__badge">{badge}</span> : null}
            </span>
            <span className="tabbar__label">{label}</span>
          </button>
        )
      })}
    </nav>
  )
}
