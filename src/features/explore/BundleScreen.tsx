import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { CheckIcon } from '@phosphor-icons/react'
import clsx from 'clsx'
import { bundles } from '../../data/seed'
import { availabilityOf } from '../../domain/discover'
import { ownerDisplay } from '../../domain/rules'
import type { Item } from '../../domain/types'
import { inr } from '../../lib/format'
import { Button, EmptyState, Img, Screen, StickyCTA, Tag, TopBar } from '../../ui'
import { useBack } from '../shell/nav'
import { useDiscoverCtx, useRangeParam } from './discoverKit'

/**
 * Moment bundle: explains the moment and lets you borrow several things for the same dates
 * in one flow. Each owner still approves their own item.
 */
export function BundleScreen() {
  const { id } = useParams()
  const navigate = useNavigate()
  const back = useBack()
  const { items, loans, residents, now, me } = useDiscoverCtx()
  const range = useRangeParam()
  const bundle = bundles.find((b) => b.id === id)
  const list = useMemo(() => (bundle?.itemIds ?? []).map((x) => items.find((i) => i.id === x)).filter((i): i is Item => i !== undefined && i.status === 'listed' && i.ownerId !== me.id), [bundle, items, me.id])
  const [picked, setPicked] = useState<string[]>(() => list.filter((i) => availabilityOf(i, loans, now, range.iso).free).map((i) => i.id))

  if (!bundle) return <Screen top={<TopBar title="Bundle" onBack={back} />}><EmptyState art="search" title="This bundle has moved" /></Screen>

  const toggle = (x: string) => setPicked((p) => (p.includes(x) ? p.filter((y) => y !== x) : [...p, x]))
  const chosen = list.filter((i) => picked.includes(i.id))
  const deposit = chosen.reduce((n, i) => n + i.deposit, 0)
  const owners = new Set(chosen.map((i) => i.ownerId)).size
  const go = () => {
    if (!chosen.length) return
    const q = new URLSearchParams({ items: chosen.map((i) => i.id).join(',') })
    if (range.keys.from) q.set('from', range.keys.from)
    if (range.keys.to) q.set('to', range.keys.to)
    navigate(`/library/item/${chosen[0].id}/book?${q.toString()}`)
  }

  return (
    <Screen
      top={<TopBar title={bundle.title} onBack={back} />}
      bottom={
        <StickyCTA note={chosen.length > 1 ? `Same dates for all. ${owners === 1 ? 'One owner approves' : `${owners} owners each approve their own`}.` : undefined}
          aside={<span className="cta-aside"><b>{chosen.length} of {list.length}</b><span className="t-caption t-muted">{deposit ? `${inr(deposit)} held` : 'No deposit'}</span></span>}>
          <Button full disabled={!chosen.length} onClick={go}>Choose dates</Button>
        </StickyCTA>
      }
    >
      <div className="bundle-hero">
        <div className="bundle-hero__collage">
          {list.slice(0, 3).map((i, n) => <Img key={i.id} src={i.photos[0]} alt={i.title} ratio={n === 0 ? '3 / 4' : '4 / 3'} radius="12px" className={`bundle-hero__img bundle-hero__img--${n}`} />)}
        </div>
        <p className="t-micro bundle-hero__eyebrow">For the moment</p>
        <h1 className="t-h1">{bundle.title}{bundle.id === 'relatives' ? ' this weekend?' : ''}</h1>
        <p className="t-body t-muted">{bundle.moment}</p>
      </div>

      <h2 className="t-h2 bundle-list-title">Pick what you need</h2>
      <div className="stack-list">
        {list.map((i) => {
          const owner = residents.find((r) => r.id === i.ownerId)
          if (!owner) return null
          const a = availabilityOf(i, loans, now, range.iso)
          const on = picked.includes(i.id)
          return (
            <button key={i.id} className={clsx('bundle-row', on && 'is-on')} onClick={() => toggle(i.id)} aria-pressed={on}>
              <span className="bundle-row__check">{on && <CheckIcon size={16} weight="bold" />}</span>
              <Img src={i.photos[0]} alt={i.title} ratio="1 / 1" className="bundle-row__img" />
              <span className="bundle-row__text">
                <span className="t-body-strong">{i.title}</span>
                <span className="t-caption t-muted">{ownerDisplay(owner, false).name}</span>
                <span className="bundle-row__tags">
                  <Tag kind={a.free ? 'available' : 'later'}>{a.label}</Tag>
                  {i.deposit ? <Tag kind="deposit">{inr(i.deposit)} held</Tag> : <Tag kind="free">No deposit</Tag>}
                </span>
              </span>
            </button>
          )
        })}
      </div>
    </Screen>
  )
}
