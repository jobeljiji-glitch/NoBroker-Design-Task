import { useMemo } from 'react'
import { useNavigate } from 'react-router'
import { CameraIcon, CheckSquareOffsetIcon, CurrencyInrIcon, PlusIcon } from '@phosphor-icons/react'
import clsx from 'clsx'
import { starter30 } from '../../data/seed'
import { inr } from '../../lib/format'
import { useHood } from '../../store/useHood'
import { Button, Img, Section, Tag, iconByName } from '../../ui'
import './lend.css'

/** Lending tab extras (L1, R10): My shelf, Ticked but not listed, earnings (paid items only). */
export function ShelfSections({ meId }: { meId: string }) {
  const navigate = useNavigate()
  const items = useHood((s) => s.items)
  const loans = useHood((s) => s.loans)
  const mine = useMemo(() => items.filter((i) => i.ownerId === meId), [items, meId])
  const shelf = mine.filter((i) => i.status !== 'lazy')
  const lazy = mine.filter((i) => i.status === 'lazy')
  const earned = loans.filter((l) => l.ownerId === meId && l.price > 0 && l.state === 'closed' && l.closedReason === 'completed').reduce((n, l) => n + l.price, 0)
  const paidListed = shelf.some((i) => i.pricePerDay > 0)

  return (
    <>
      <Section title="On your shelf" className="explore-sec" action={<Button variant="tertiary" size="S" icon={PlusIcon} onClick={() => navigate('/library/lend/new')}>List</Button>}>
        {shelf.length ? (
          <div className="shelf">
            {shelf.map((i) => {
              const out = loans.find((l) => l.itemId === i.id && ['at_desk', 'on_loan', 'returned'].includes(l.state))
              return (
                <button key={i.id} className={clsx('shelf__item', i.status === 'paused' && 'is-paused')} onClick={() => navigate(`/library/item/${i.id}`)}>
                  <Img src={i.photos[0]} alt={i.title} ratio="4 / 3" />
                  <span className="t-caption shelf__title">{i.title}</span>
                  <span>{i.status === 'paused' ? <Tag kind="later">Paused</Tag> : out ? <Tag kind="share">Lent out</Tag> : <Tag kind="available">On the shelf</Tag>}</span>
                  <span className="t-caption t-muted">Lent {i.timesLent}× · {i.deposit ? `${inr(i.deposit)} deposit` : 'no deposit'}</span>
                </button>
              )
            })}
          </div>
        ) : <p className="t-caption t-muted">Nothing listed yet.</p>}
      </Section>

      <Section title="Ticked, not listed" className="explore-sec" action={<Button variant="tertiary" size="S" icon={CheckSquareOffsetIcon} onClick={() => navigate('/library/lend/start')}>Edit</Button>}>
        {lazy.length ? (
          <div className="stack-list">
            {lazy.map((i) => {
              const I = iconByName(starter30.find((s) => s.key === i.starterKey)?.icon ?? '')
              return (
                <div key={i.id} className="lazy-row">
                  <span className="lazy-row__icon"><I size={22} /></span>
                  <span className="lazy-row__text"><b className="t-body-strong">{i.title}</b><span className="t-caption t-muted">We'll ask you only when a neighbour needs one.</span></span>
                  <Button variant="secondary" size="S" icon={CameraIcon} onClick={() => navigate(`/library/lend/new?item=${i.id}`)}>List</Button>
                </div>
              )
            })}
          </div>
        ) : <p className="t-caption t-muted">Tick what you own in 20 seconds. No photos until someone asks.</p>}
      </Section>

      {(paidListed || earned > 0) && (
        <div className="earn explore-sec">
          <span className="t-body-strong"><CurrencyInrIcon size={16} /> Earned from paid items</span>
          <b className="tnum">{inr(earned)}</b>
        </div>
      )}
    </>
  )
}
