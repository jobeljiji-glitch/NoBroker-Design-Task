import type { ReactNode } from 'react'
import type { Icon } from '@phosphor-icons/react'
import { CheckIcon, InfoIcon, ShieldCheckIcon, CheckCircleIcon, StorefrontIcon, DoorOpenIcon, LockSimpleIcon } from '@phosphor-icons/react'
import { m as motion } from 'motion/react'
import clsx from 'clsx'
import './loan.css'

const ease = [0.2, 0.8, 0.2, 1] as const

/* ---------------- LoanStepper ---------------- */
/**
 * The one loan timeline, used everywhere a loan appears.
 * `index` = current step; steps before it are done. `tone` colours the current step.
 */
export function LoanStepper({ steps, index, variant = 'full', tone = 'brand', times }: {
  steps: string[]; index: number; variant?: 'full' | 'compact'; tone?: 'brand' | 'warning' | 'success'; times?: (string | undefined)[]
}) {
  // index === steps.length means "all done" (closed loans)
  const pct = steps.length > 1 ? (Math.min(index, steps.length - 1) / (steps.length - 1)) * 100 : 0
  if (variant === 'compact') {
    return (
      <div className={clsx('stepper-c', `stepper--${tone}`)} aria-label={`Step ${index + 1} of ${steps.length}: ${steps[index]}`}>
        <div className="stepper-c__bars">
          {steps.map((s, i) => (
            <span key={s} className="stepper-c__bar">
              <motion.span className="stepper-c__fill" initial={false} animate={{ scaleX: i <= index ? 1 : 0 }} transition={{ duration: 0.32, delay: i * 0.04, ease }} />
            </span>
          ))}
        </div>
        <span className="t-caption stepper-c__label"><b>{steps[index]}</b><span className="t-muted"> · step {index + 1} of {steps.length}</span></span>
      </div>
    )
  }
  return (
    <ol className={clsx('stepper', `stepper--${tone}`)} style={{ ['--n' as string]: steps.length }}>
      <span className="stepper__track" aria-hidden>
        <motion.span className="stepper__progress" initial={false} animate={{ width: `${pct}%` }} transition={{ duration: 0.45, ease }} />
      </span>
      {steps.map((s, i) => {
        const state = i < index ? 'done' : i === index ? 'current' : 'todo'
        return (
          <li key={s} className={clsx('stepper__step', `is-${state}`)} aria-current={state === 'current' ? 'step' : undefined}>
            <motion.span className="stepper__dot" initial={false} animate={{ scale: state === 'current' ? 1.08 : 1 }} transition={{ type: 'spring', stiffness: 500, damping: 28 }}>
              {state === 'done' ? <CheckIcon size={12} weight="bold" /> : state === 'current' ? <span className="stepper__pulse" /> : null}
            </motion.span>
            <span className="stepper__label">{s}</span>
            {times?.[i] && <span className="stepper__time tnum">{times[i]}</span>}
          </li>
        )
      })}
    </ol>
  )
}

/* ---------------- StatusHero ---------------- */
export type HeroTone = 'brand' | 'share' | 'success' | 'warning' | 'info' | 'neutral' | 'danger'
export function StatusHero({ icon: I, tone = 'share', eyebrow, title, subtitle, time, children, action }: {
  icon: Icon; tone?: HeroTone; eyebrow?: string; title: string; subtitle?: ReactNode; time?: string; children?: ReactNode; action?: ReactNode
}) {
  return (
    <motion.div className={clsx('hero', `hero--${tone}`)} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28, ease }}>
      <div className="hero__top">
        <span className="hero__icon"><I size={26} weight="fill" /></span>
        {time && <span className="hero__time t-caption tnum">{time}</span>}
      </div>
      {eyebrow && <span className="t-micro hero__eyebrow">{eyebrow}</span>}
      <h2 className="t-h1 hero__title">{title}</h2>
      {subtitle && <p className="t-body hero__sub">{subtitle}</p>}
      {children}
      {action && <div className="hero__action">{action}</div>}
    </motion.div>
  )
}

/* ---------------- DueRing ---------------- */
/** Circular countdown. `progress` = share of loan time used (0–1). */
export function DueRing({ progress, value, unit, caption, tone = 'on_loan', size = 132 }: {
  progress: number; value: string; unit?: string; caption?: string; tone?: 'on_loan' | 'due_soon' | 'overdue'; size?: number
}) {
  const stroke = 10, r = (size - stroke) / 2, c = 2 * Math.PI * r
  const p = Math.min(1, Math.max(0, progress))
  return (
    <div className={clsx('due-ring', `due-ring--${tone}`)} style={{ width: size, height: size }} role="img" aria-label={`${value} ${unit ?? ''} ${caption ?? ''}`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} className="due-ring__track" strokeWidth={stroke} fill="none" />
        <motion.circle
          cx={size / 2} cy={size / 2} r={r} className="due-ring__arc" strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * p }}
          transition={{ duration: 0.9, ease }} transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <span className="due-ring__center">
        <span className="due-ring__value tnum">{value}</span>
        {unit && <span className="due-ring__unit">{unit}</span>}
        {caption && <span className="due-ring__caption">{caption}</span>}
      </span>
    </div>
  )
}

/* ---------------- DepositCard ---------------- */
export interface LedgerRow { label: string; amount: string; at?: string; tone?: 'held' | 'released' | 'claimed' }
export function DepositCard({ amount, status, ledger = [], onInfo, bank = 'HDFC Bank ••4821', subOverride }: {
  amount: string; status: 'held' | 'released' | 'partly_released' | 'none'; ledger?: LedgerRow[]; onInfo?: () => void; bank?: string; subOverride?: string
}) {
  const title = status === 'none' ? 'No deposit for this one' : status === 'released' ? `${amount} released` : status === 'partly_released' ? `${amount} partly released` : `${amount} held via UPI Reserve Pay`
  const sub = status === 'none' ? 'Items worth under ₹1,500 never need one.' : status === 'released' ? `Back in your account · ${bank}` : 'Not paid. Released when the owner confirms the return, or automatically 24 h after.'
  const I = status === 'released' ? CheckCircleIcon : ShieldCheckIcon
  const subText = subOverride ?? sub
  return (
    <div className={clsx('deposit', `deposit--${status}`)}>
      <div className="deposit__head">
        <span className="deposit__icon"><I size={22} weight="fill" /></span>
        <span className="deposit__text">
          <span className="t-body-strong">{title}</span>
          <span className="t-caption deposit__sub">{subText}</span>
        </span>
        {onInfo && <button className="icon-btn deposit__info" onClick={onInfo} aria-label="How deposits work"><InfoIcon size={20} /></button>}
      </div>
      {ledger.length > 0 && (
        <ul className="deposit__ledger">
          {ledger.map((r) => (
            <li key={r.label + r.at} className="deposit__row">
              <span className={clsx('deposit__dot', `is-${r.tone ?? 'held'}`)} />
              <span className="t-caption deposit__label">{r.label}{r.at && <span className="t-muted"> · {r.at}</span>}</span>
              <span className="t-caption tnum deposit__amt">{r.amount}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/* ---------------- OtpBlock ---------------- */
/** A single-use handover code, shown (not copied). No rotation timer (R6). */
export function OtpBlock({ code, label, sub, validity, tone = 'brand' }: { code: string; label: string; sub?: string; validity?: string; tone?: 'brand' | 'share' }) {
  return (
    <div className={clsx('otp', `otp--${tone}`)}>
      <span className="t-micro otp__label">{label}</span>
      <div className="otp__digits" aria-label={`Code ${code.split('').join(' ')}`}>
        {code.split('').map((d, i) => (
          <motion.span key={i + d} className="otp__digit t-otp" initial={{ opacity: 0, y: 10, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: i * 0.06, type: 'spring', stiffness: 500, damping: 30 }}>{d}</motion.span>
        ))}
      </div>
      {sub && <p className="t-body otp__sub">{sub}</p>}
      {validity && <p className="t-caption otp__validity"><LockSimpleIcon size={13} /> {validity}</p>}
    </div>
  )
}

/* ---------------- ChecklistRow ---------------- */
export function ChecklistRow({ label, checked, onToggle, sub, disabled }: { label: string; checked: boolean; onToggle: () => void; sub?: string; disabled?: boolean }) {
  return (
    <button className={clsx('check-row', checked && 'is-checked')} onClick={onToggle} role="checkbox" aria-checked={checked} disabled={disabled}>
      <span className="check-row__box">
        <motion.span initial={false} animate={{ scale: checked ? 1 : 0, opacity: checked ? 1 : 0 }} transition={{ type: 'spring', stiffness: 600, damping: 30 }}>
          <CheckIcon size={14} weight="bold" />
        </motion.span>
      </span>
      <span className="row__text">
        <span className="t-body">{label}</span>
        {sub && <span className="t-caption t-muted">{sub}</span>}
      </span>
    </button>
  )
}

/* ---------------- HandoverOption ---------------- */
export function HandoverOption({ mode, title, body, badge, selected, disabled, reason, onSelect, children }: {
  mode: 'desk' | 'doorstep'; title: string; body: string; badge?: string; selected?: boolean; disabled?: boolean; reason?: string; onSelect?: () => void; children?: ReactNode
}) {
  const I = mode === 'desk' ? StorefrontIcon : DoorOpenIcon
  return (
    <div className={clsx('handover', selected && 'is-selected', disabled && 'is-disabled')}>
      <button className="handover__main" role="radio" aria-checked={!!selected} disabled={disabled} onClick={onSelect}>
        <span className="handover__icon"><I size={22} weight={selected ? 'fill' : 'regular'} /></span>
        <span className="handover__text">
          <span className="handover__title">
            <span className="t-body-strong">{title}</span>
            {badge && !disabled && <span className="handover__badge">{badge}</span>}
          </span>
          <span className="t-caption t-muted">{disabled && reason ? reason : body}</span>
        </span>
        <span className="handover__radio" aria-hidden />
      </button>
      {selected && children && <div className="handover__extra">{children}</div>}
    </div>
  )
}
