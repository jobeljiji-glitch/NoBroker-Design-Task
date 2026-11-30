import { asks, items, residents, society } from '../../data/seed'
import { depositBounds } from '../../domain/rules'

/** Story for the board: Srinivasan (B-1204) answers Asha's Ask for a 2-person tent he ticked in starter-30 but never listed. */
export const inr = (n: number): string => '₹' + n.toLocaleString('en-IN')

const byId = <T extends { id: string }>(list: T[], id: string): T => {
  const x = list.find((i) => i.id === id)
  if (!x) throw new Error(`Seed is missing ${id}`)
  return x
}

export const owner = byId(residents, 'srinivasan')
export const asha = byId(residents, 'asha')
export const farhan = byId(residents, 'farhan')
export const tent = byId(items, 'trek-tent')
export const poles = byId(items, 'trek-poles')
export const askTent = byId(asks, 'ask-asha-tent')
export const askStud = byId(asks, 'ask-farhan-studfinder')
export const dep = depositBounds(tent.estValue)

const hour = (hhmm: string) => Number(hhmm.slice(0, 2))
const ampm = (h: number) => (h === 0 ? '12 am' : h < 12 ? `${h} am` : h === 12 ? '12 pm' : `${h - 12} pm`)
/** "7 am–11 pm" */
export const deskHours = `${ampm(hour(society.desk.hours.open))}–${ampm(hour(society.desk.hours.close))}`

/** What Srinivasan ticked in the starter grid. */
export const TICKED = new Set(['drill', 'ladder', 'tent', 'trek-poles', 'extension', 'suitcase'])
