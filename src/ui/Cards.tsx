import type { Icon } from '@phosphor-icons/react'
import { ArrowRightIcon, BellSimpleIcon, ChatTeardropTextIcon, UsersThreeIcon } from '@phosphor-icons/react'
import { m as motion } from 'motion/react'
import clsx from 'clsx'
import { Avatar, Img } from './Img'
import { Button } from './Button'
import './cards.css'

export function CategoryTile({ icon: I, label, count, onClick }: { icon: Icon; label: string; count?: number; onClick?: () => void }) {
  return (
    <button className="cat-tile" onClick={onClick}>
      <span className="cat-tile__icon"><I size={24} /></span>
      <span className="cat-tile__text">
        <span className="cat-tile__label">{label}</span>
        {count !== undefined && <span className="cat-tile__count">{count === 1 ? '1 thing' : `${count} things`}</span>}
      </span>
    </button>
  )
}

export function BundleCard({ title, subtitle, cover, count, onClick }: { title: string; subtitle: string; cover?: string; count: number; onClick?: () => void }) {
  return (
    <button className="bundle-card" onClick={onClick}>
      <Img src={cover} alt="" ratio="3 / 4" radius="var(--r-card)" className="bundle-card__img" />
      <span className="bundle-card__shade" />
      <span className="bundle-card__text">
        <span className="t-micro bundle-card__count">{count} things</span>
        <span className="t-body-strong">{title}</span>
        <span className="t-caption bundle-card__sub">{subtitle}</span>
      </span>
    </button>
  )
}

export function AskCard({ who, avatar, tower, text, when, replies = 0, sentTo, hint, primary, secondary, onPrimary, onSecondary }: {
  who: string; avatar?: string; tower: string; text: string; when: string; replies?: number; sentTo?: number;
  hint?: string; primary?: string; secondary?: string; onPrimary?: () => void; onSecondary?: () => void
}) {
  return (
    <div className="ask-card">
      <div className="ask-card__head">
        <Avatar src={avatar} name={who} size={36} />
        <span className="person-row__text">
          <span className="t-body-strong">{who} <span className="t-muted" style={{ fontWeight: 500 }}>· Tower {tower}</span></span>
          <span className="t-caption t-muted">{when}</span>
        </span>
        <ChatTeardropTextIcon size={20} className="ask-card__glyph" />
      </div>
      <p className="t-body ask-card__text">“{text}”</p>
      {hint && <p className="ask-card__hint t-caption">{hint}</p>}
      <div className="ask-card__foot">
        <span className="t-caption t-muted ask-card__meta">
          <UsersThreeIcon size={14} />
          {sentTo ? `Sent to ${sentTo}` : ''}{sentTo && replies ? ' · ' : ''}{replies ? `${replies} ${replies === 1 ? 'reply' : 'replies'}` : ''}
        </span>
        <span className="ask-card__actions">
          {secondary && <Button variant="tertiary" size="S" onClick={onSecondary}>{secondary}</Button>}
          {primary && <Button variant="secondary" size="S" onClick={onPrimary}>{primary}</Button>}
        </span>
      </div>
    </div>
  )
}

export function NotificationRow({ icon: I = BellSimpleIcon, title, body, time, unread, onClick, tone = 'brand' }: {
  icon?: Icon; title: string; body: string; time: string; unread?: boolean; onClick?: () => void; tone?: 'brand' | 'share' | 'info' | 'warning'
}) {
  return (
    <button className={clsx('notif-row', unread && 'is-unread')} onClick={onClick}>
      <span className={clsx('notif-row__icon', `tone-${tone}`)}><I size={20} /></span>
      <span className="notif-row__text">
        <span className="notif-row__top">
          <span className="t-body-strong">{title}</span>
          <span className="t-caption t-muted tnum">{time}</span>
        </span>
        <span className="t-caption notif-row__body">{body}</span>
      </span>
      {unread && <span className="notif-row__dot" aria-label="Unread" />}
    </button>
  )
}

/** iOS lock-screen style push, rendered in the demo panel. */
export function LockScreenPush({ app = 'NoBrokerHood', title, body, time = 'now', onClick }: { app?: string; title: string; body: string; time?: string; onClick?: () => void }) {
  return (
    <motion.button
      className="push"
      onClick={onClick}
      initial={{ opacity: 0, y: -12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
    >
      <span className="push__app"><span className="push__logo" aria-hidden>N</span>{app}<span className="push__time">{time}</span></span>
      <span className="t-body-strong push__title">{title}</span>
      <span className="push__body">{body}</span>
      {onClick && <span className="push__open">Open <ArrowRightIcon size={12} /></span>}
    </motion.button>
  )
}
