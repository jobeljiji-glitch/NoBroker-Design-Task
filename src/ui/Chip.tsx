import type { ReactNode } from 'react'
import type { Icon } from '@phosphor-icons/react'
import {
  CheckIcon, ClockIcon, CheckCircleIcon, HourglassMediumIcon, PackageIcon, HandshakeIcon, WarningIcon,
  ArrowUUpLeftIcon, LockSimpleIcon, SealCheckIcon, ArchiveIcon, CalendarPlusIcon, SparkleIcon,
  ClockCountdownIcon, BroomIcon, LightningIcon, UsersThreeIcon,
} from '@phosphor-icons/react'
import clsx from 'clsx'
import type { BadgeId } from '../domain/types'
import { BADGE_LABEL } from '../domain/rules'
import './controls.css'

/** Filter chip (toggle). */
export function FilterChip({ label, selected, onToggle, icon: I, count }: { label: string; selected?: boolean; onToggle?: () => void; icon?: Icon; count?: number }) {
  return (
    <button className={clsx('chip chip--filter', selected && 'is-selected')} aria-pressed={!!selected} onClick={onToggle}>
      {selected ? <CheckIcon size={14} weight="bold" /> : I ? <I size={16} /> : null}
      <span>{label}</span>
      {count !== undefined && <span className="chip__count">{count}</span>}
    </button>
  )
}

export type StatusKey =
  | 'requested' | 'approved' | 'at_desk' | 'on_loan' | 'due_soon' | 'overdue' | 'extension'
  | 'returned' | 'in_review' | 'closed' | 'issue' | 'declined'

const STATUS: Record<StatusKey, { label: string; tone: 'neutral' | 'brand' | 'share' | 'success' | 'warning' | 'danger' | 'info'; icon: Icon }> = {
  requested: { label: 'Requested', tone: 'info', icon: HourglassMediumIcon },
  approved: { label: 'Approved', tone: 'success', icon: CheckCircleIcon },
  at_desk: { label: 'At desk', tone: 'share', icon: PackageIcon },
  on_loan: { label: 'On loan', tone: 'share', icon: HandshakeIcon },
  due_soon: { label: 'Due soon', tone: 'warning', icon: ClockIcon },
  overdue: { label: 'Overdue', tone: 'warning', icon: ClockCountdownIcon },
  extension: { label: 'Extension asked', tone: 'info', icon: CalendarPlusIcon },
  returned: { label: 'Returned', tone: 'success', icon: ArrowUUpLeftIcon },
  in_review: { label: 'In review', tone: 'info', icon: SealCheckIcon },
  closed: { label: 'Closed', tone: 'neutral', icon: ArchiveIcon },
  issue: { label: 'Issue', tone: 'danger', icon: WarningIcon },
  declined: { label: 'Not available', tone: 'neutral', icon: LockSimpleIcon },
}
export const STATUS_KEYS = Object.keys(STATUS) as StatusKey[]

/** Status = icon + text + colour, never colour alone. */
export function StatusChip({ status, label }: { status: StatusKey; label?: string }) {
  const s = STATUS[status]
  return (
    <span className={clsx('chip chip--status', `tone-${s.tone}`)}>
      <s.icon size={14} weight="bold" />
      <span>{label ?? s.label}</span>
    </span>
  )
}

export type TagKind = 'free' | 'price' | 'deposit' | 'new' | 'bulky' | 'neutral' | 'share' | 'available' | 'later'
export function Tag({ kind = 'neutral', children, icon: I }: { kind?: TagKind; children: ReactNode; icon?: Icon }) {
  return (
    <span className={clsx('tag', `tag--${kind}`)}>
      {I && <I size={12} weight="bold" />}
      {children}
    </span>
  )
}

const BADGE_ICON: Record<BadgeId, Icon> = {
  always_on_time: ClockIcon, returns_clean: BroomIcon, quick_replier: LightningIcon, good_neighbour: UsersThreeIcon,
}
/** Earned, positive-only badge (R4). */
export function BadgePill({ id, size = 'M' }: { id: BadgeId; size?: 'S' | 'M' }) {
  const I = BADGE_ICON[id] ?? SparkleIcon
  return (
    <span className={clsx('badge-pill', size === 'S' && 'badge-pill--s', id === 'good_neighbour' && 'badge-pill--gn')}>
      <I size={size === 'S' ? 12 : 14} weight="fill" />
      {BADGE_LABEL[id]}
    </span>
  )
}
