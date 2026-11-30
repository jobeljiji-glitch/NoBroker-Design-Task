import { useMemo, useRef } from 'react'
import type { Loan, Resident } from '../../domain/types'
import { shortName } from '../../domain/rules'
import { day, friendlyTime } from '../../lib/format'
import { useHood } from '../../store/useHood'
import { GuardTabletCard, type DeskTask, type DeskTaskKind } from '../../ui'

const DESK_TOWER = 'B'

const kindFor = (l: Loan): DeskTaskKind | undefined =>
  l.handover !== 'desk' ? undefined
    : l.state === 'approved' ? 'drop'
      : l.state === 'at_desk' ? 'pickup'
        : l.state === 'on_loan' ? 'return'
          : l.state === 'returned' ? 'collect'
            : undefined

/**
 * Ramesh's Tower B desk, live from the store (R6/R7): every desk handover waiting on him,
 * with the right single-use code per step. Used by the guard phone and the demo panel.
 */
export function GuardDesk() {
  const loans = useHood((s) => s.loans)
  const items = useHood((s) => s.items)
  const residents = useHood((s) => s.residents)
  const verified = useRef(new Map<string, string>())

  const tasks = useMemo(() => {
    const who = (id: string) => residents.find((r) => r.id === id) as Resident
    return loans.flatMap((l): (DeskTask & { loan: Loan })[] => {
      const kind = kindFor(l)
      const owner = who(l.ownerId)
      if (!kind || owner.tower !== DESK_TOWER) return []
      const item = items.find((i) => i.id === l.itemId)
      const person = kind === 'drop' || kind === 'collect' ? owner : who(l.borrowerId)
      const when = kind === 'drop' ? `Before ${day(l.from)}, ${friendlyTime(l.from)}` : kind === 'return' ? `Due ${day(l.to)}, ${friendlyTime(l.to)}` : undefined
      const label = item ? shortName(item) : 'item'
      return [{ id: `${l.id}:${kind}`, kind, item: label.charAt(0).toUpperCase() + label.slice(1), person: person.firstName, flat: person.flat, shelf: l.shelfSlot, when, loan: l }]
    })
  }, [loans, items, residents])

  const verify = (taskId: string, code: string) => {
    const t = tasks.find((x) => x.id === taskId)
    if (!t || t.loan.codes[t.kind === 'collect' ? 'collect' : t.kind] !== code) return false
    verified.current.set(taskId, code)
    return true
  }

  const done = (taskId: string) => {
    const t = tasks.find((x) => x.id === taskId)
    const code = verified.current.get(taskId)
    if (!t || !code) return
    const s = useHood.getState()
    const photo = t.loan.handover === 'desk' ? `img/items/${t.loan.itemId}-1.webp` : undefined
    if (t.kind === 'drop') s.drop(t.loan.id, code, photo)
    if (t.kind === 'pickup') s.pickup(t.loan.id, code)
    if (t.kind === 'return') s.returnItem(t.loan.id, code, undefined, photo)
    if (t.kind === 'collect') s.collect(t.loan.id, code)
    verified.current.delete(taskId)
  }

  return <GuardTabletCard tasks={tasks} onVerify={verify} onDone={done} />
}
