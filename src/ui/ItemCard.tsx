import { PackageIcon } from '@phosphor-icons/react'
import clsx from 'clsx'
import { Avatar, Img } from './Img'
import { Tag } from './Chip'
import './cards.css'

export interface ItemCardProps {
  photo?: string
  title: string
  brandModel?: string
  owner: { name: string; avatar?: string; hidden?: boolean; tower: string }
  availability: { label: string; ready?: boolean }
  /** 0 = free */
  pricePerDay: number
  deposit: number
  bulky?: boolean
  atDesk?: boolean
  onClick?: () => void
  variant?: 'large' | 'compact'
}

const inr = (n: number) => '₹' + n.toLocaleString('en-IN')

export function ItemCard({ photo, title, brandModel, owner, availability, pricePerDay, deposit, bulky, atDesk, onClick, variant = 'large' }: ItemCardProps) {
  // P16: price and deposit as one plain line (not chips); at most one status chip per card.
  const terms = (
    <span className="t-caption item-card__terms tnum">
      <b>{pricePerDay > 0 ? `${inr(pricePerDay)}/day` : 'Free'}</b>
      {' · '}{deposit > 0 ? <span className="item-card__held">{inr(deposit)} held</span> : 'No deposit'}
      {bulky && ' · Bulky'}
    </span>
  )
  const ownerLine = (
    <span className="item-card__owner">
      <Avatar size={20} name={owner.name} src={owner.avatar} hidden={owner.hidden} />
      <span className="t-caption t-muted">{owner.hidden ? `A neighbour · Tower ${owner.tower}` : `${owner.name} · Tower ${owner.tower}`}</span>
    </span>
  )
  if (variant === 'compact') {
    return (
      <button className="item-row" onClick={onClick}>
        <Img src={photo} alt={title} ratio="1 / 1" className="item-row__img" />
        <span className="item-row__body">
          <span className="t-body-strong item-row__title">{title}</span>
          {ownerLine}
          <span className="item-card__tags">
            <Tag kind={availability.ready ? 'available' : 'later'}>{availability.label}</Tag>
          </span>
          {terms}
        </span>
      </button>
    )
  }
  return (
    <button className={clsx('item-card')} onClick={onClick}>
      <span className="item-card__media">
        <Img src={photo} alt={title} ratio="4 / 3" radius="var(--r-photo)" />
        <span className={clsx('item-card__avail', availability.ready && 'is-ready')}>
          {atDesk && <PackageIcon size={14} weight="fill" />}
          {availability.label}
        </span>
      </span>
      <span className="item-card__body">
        <span className="t-body-strong item-card__title">{title}</span>
        {brandModel && <span className="t-caption t-muted item-card__brand">{brandModel}</span>}
        {ownerLine}
        {terms}
      </span>
    </button>
  )
}
