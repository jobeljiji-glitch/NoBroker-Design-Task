/** Calendar-day keys ("2026-12-05") in IST, for calendars. Pure, timezone-safe. */
const keyFmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' })

export type DayKey = string

export const dayKey = (iso: string): DayKey => keyFmt.format(new Date(iso))
const toUTC = (k: DayKey) => { const [y, m, d] = k.split('-').map(Number); return Date.UTC(y, m - 1, d) }
const fromUTC = (t: number): DayKey => new Date(t).toISOString().slice(0, 10)
export const addDays = (k: DayKey, n: number): DayKey => fromUTC(toUTC(k) + n * 86_400_000)
export const diffDays = (a: DayKey, b: DayKey): number => Math.round((toUTC(b) - toUTC(a)) / 86_400_000)
export const weekdayOf = (k: DayKey): number => new Date(toUTC(k)).getUTCDay()
export const dateOf = (k: DayKey): number => Number(k.slice(8, 10))
export const monthOf = (k: DayKey): number => Number(k.slice(5, 7)) - 1
export const yearOf = (k: DayKey): number => Number(k.slice(0, 4))
export const startOfMonth = (k: DayKey): DayKey => k.slice(0, 8) + '01'
export const addMonths = (k: DayKey, n: number): DayKey => {
  const y = yearOf(k), m = monthOf(k) + n
  return fromUTC(Date.UTC(y + Math.floor(m / 12), ((m % 12) + 12) % 12, 1))
}
export const daysInMonth = (k: DayKey): number => diffDays(startOfMonth(k), addMonths(k, 1))

export const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export const MONTHS_SHORT = MONTHS.map((m) => m.slice(0, 3))

/** "Sat 5 Dec" from a day key. */
export const keyLabel = (k: DayKey): string => `${WEEKDAYS_SHORT[weekdayOf(k)]} ${dateOf(k)} ${MONTHS_SHORT[monthOf(k)]}`
