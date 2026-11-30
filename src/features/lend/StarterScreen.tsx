import { useMemo } from 'react'
import { m as motion } from 'motion/react'
import { CheckIcon, XIcon } from '@phosphor-icons/react'
import clsx from 'clsx'
import { categories, starter30 } from '../../data/seed'
import { copy } from '../../content/copy'
import { useHood } from '../../store/useHood'
import { Button, IconButton, Screen, StickyCTA, TopBar, iconByName, useToast } from '../../ui'
import { useBack } from '../shell/nav'
import { useMeHere } from '../shell/phoneRole'
import './lend.css'

/** How many neighbours a ticked item could help: the flats that don't own one, spread across likely lenders. */
const helpFor = (owners: number) => Math.round(600 / (owners + 4))

/**
 * Starter-30 (R10, D4 lazy listing): tick what you own, no photos. You're only asked when
 * a neighbour needs one, then a 60-second listing finishes it.
 */
export function StarterScreen() {
  const back = useBack('/library/profile')
  const toast = useToast()
  const me = useMeHere()
  const items = useHood((s) => s.items)
  const ticked = useMemo(() => {
    const m = new Map<string, string>()
    const mine = items.filter((i) => i.ownerId === me.id)
    for (const st of starter30) {
      const lbl = st.label.toLowerCase()
      const hit = mine.find((i) => i.starterKey === st.key) ?? mine.find((i) => i.status !== 'lazy' && (i.short === lbl || i.short === st.key || (i.tags ?? []).includes(st.key)))
      if (hit) m.set(st.key, hit.status)
    }
    return m
  }, [items, me.id])
  const could = starter30.filter((s) => ticked.has(s.key)).reduce((n, s) => n + helpFor(s.ownersInSociety), 0)
  const groups = categories.map((c) => ({ c, list: starter30.filter((s) => s.category === c.id) })).filter((g) => g.list.length)

  return (
    <Screen
      top={<TopBar title="What could you lend?" right={<IconButton icon={XIcon} label="Close" onClick={back} />} />}
      bottom={
        <StickyCTA aside={<span className="cta-aside"><b className="tnum">{ticked.size} ticked</b><span className="t-caption t-muted">no photos yet</span></span>}>
          <Button variant="share" full onClick={() => { toast({ text: `Saved. We'll only ask when a neighbour needs one.`, tone: 'success' }); back() }} data-demo="starter-save">Save</Button>
        </StickyCTA>
      }
    >
      <p className="t-body t-muted st-lead">{copy.lender.starterBody}</p>
      <motion.div key={could} className="st-count" initial={{ scale: 0.96, opacity: 0.6 }} animate={{ scale: 1, opacity: 1 }}>
        <b className="tnum">{could}</b> <span>neighbours you could help, without lifting a finger until one asks</span>
      </motion.div>
      {groups.map(({ c, list }) => (
        <section key={c.id} className="st-group">
          <h2 className="t-micro t-muted">{c.label}</h2>
          <div className="st-grid">
            {list.map((s) => {
              const I = iconByName(s.icon)
              const state = ticked.get(s.key)
              const on = !!state
              const listed = state === 'listed' || state === 'paused'
              return (
                <button key={s.key} className={clsx('st-tile', on && 'is-on', listed && 'is-listed')} aria-pressed={on} disabled={listed}
                  onClick={() => useHood.getState().tickStarter(me.id, s.key)} data-demo={`starter-${s.key}`}>
                  {on && <span className="st-tile__tick"><CheckIcon size={12} weight="bold" /></span>}
                  <I size={26} weight={on ? 'fill' : 'regular'} />
                  <span className="st-tile__label">{s.label}</span>
                  <span className="st-tile__sub">{listed ? 'Listed' : `${s.ownersInSociety} own one`}</span>
                </button>
              )
            })}
          </div>
        </section>
      ))}
    </Screen>
  )
}
