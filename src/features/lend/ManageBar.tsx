import { useState } from 'react'
import { useNavigate } from 'react-router'
import { PauseIcon, PlayIcon, TrashIcon } from '@phosphor-icons/react'
import type { Item } from '../../domain/types'
import { keyLabel } from '../../lib/dateKeys'
import { useClock } from '../../store/hooks'
import { useHood } from '../../store/useHood'
import { Button, Dialog, IconButton, RangeCalendar, Sheet, StickyCTA, useToast, type DayRange } from '../../ui'

/** Owner's controls on their own item (E36): pause with Away dates, resume, remove (not while booked). */
export function ManageBar({ item }: { item: Item }) {
  const toast = useToast()
  const navigate = useNavigate()
  const now = useClock()
  const [pause, setPause] = useState(false)
  const [remove, setRemove] = useState(false)
  const [range, setRange] = useState<DayRange>({})
  const st = () => useHood.getState()
  const paused = item.status === 'paused'
  return (
    <>
      <StickyCTA note={paused ? 'Paused. Neighbours can\'t see it in Explore.' : item.away ? `Away ${keyLabel(item.away.from.slice(0, 10))} – ${keyLabel(item.away.to.slice(0, 10))}` : 'This is on your shelf. Neighbours see it exactly like this.'}
        aside={<IconButton icon={TrashIcon} label="Remove listing" tone="soft" onClick={() => setRemove(true)} />}>
        {paused
          ? <Button variant="share" full icon={PlayIcon} onClick={() => { st().pauseItem(item.id, false); st().setAway(item.id, undefined); toast({ text: 'Back on the shelf.', tone: 'success' }) }}>Resume lending</Button>
          : <Button variant="secondary" full icon={PauseIcon} onClick={() => setPause(true)}>Pause or set away dates</Button>}
      </StickyCTA>
      <Sheet open={pause} onClose={() => setPause(false)} title="Away for a while?"
        footer={<div className="sheet-actions">
          <Button variant="secondary" size="M" onClick={() => { st().pauseItem(item.id, true); setPause(false); toast({ text: 'Paused. Existing bookings are kept.' }) }}>Pause until I resume</Button>
          <Button size="M" disabled={!range.from} onClick={() => {
            if (!range.from) return
            st().setAway(item.id, { from: `${range.from}T00:00:00+05:30`, to: `${range.to ?? range.from}T23:59:00+05:30` })
            setPause(false); toast({ text: 'Away dates saved. Bookings before and after still work.', tone: 'success' })
          }}>Set away dates</Button>
        </div>}>
        <p className="t-caption t-muted sheet-lead">Pick the days you're away. Anything already booked stays booked.</p>
        <RangeCalendar now={now} value={range} onChange={setRange} maxDays={30} variant="month" />
      </Sheet>
      <Dialog open={remove} onClose={() => setRemove(false)} title="Remove this listing?" body="It disappears from the Library. Your lending history and badges stay."
        actions={<>
          <Button variant="secondary" size="M" onClick={() => setRemove(false)}>Keep it</Button>
          <Button variant="destructive" size="M" onClick={() => {
            const r = st().removeItem(item.id)
            setRemove(false)
            if (r.ok) { toast({ text: 'Removed.' }); navigate('/library/loans?tab=lending', { replace: true, state: { dir: 'back' } }) } else toast({ text: r.message, tone: 'warning' })
          }}>Remove</Button>
        </>} />
    </>
  )
}
