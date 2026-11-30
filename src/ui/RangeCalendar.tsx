import { useState } from 'react'
import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react'
import clsx from 'clsx'
import {
  addDays, addMonths, dateOf, dayKey, daysInMonth, diffDays, keyLabel, monthOf, MONTHS, startOfMonth,
  weekdayOf, WEEKDAYS_SHORT, yearOf, type DayKey,
} from '../lib/dateKeys'
import './picker.css'

export interface DayRange { from?: DayKey; to?: DayKey }

export interface RangeCalendarProps {
  /** Simulated "now" (ISO). Days before it are disabled. */
  now: string
  value: DayRange
  onChange: (v: DayRange) => void
  /** Return a short reason if the day can't be booked ("Booked", "Owner away"). */
  unavailable?: (k: DayKey) => string | undefined
  maxDays: number
  variant?: 'strip' | 'month'
  days?: number
}

/** Pure selection logic, exported for tests. */
export function nextRange(v: DayRange, k: DayKey, maxDays: number, unavailable?: (k: DayKey) => string | undefined): DayRange {
  if (!v.from || v.to) return { from: k }
  if (k < v.from) return { from: k }
  const span = diffDays(v.from, k) + 1
  if (span > maxDays) return { from: v.from, to: addDays(v.from, maxDays - 1) }
  for (let d = v.from; d <= k; d = addDays(d, 1)) if (unavailable?.(d)) return { from: k }
  return { from: v.from, to: k }
}

export function RangeCalendar({ now, value, onChange, unavailable, maxDays, variant = 'strip', days = 14 }: RangeCalendarProps) {
  const today = dayKey(now)
  const [month, setMonth] = useState(startOfMonth(value.from ?? today))
  const pick = (k: DayKey) => onChange(nextRange(value, k, maxDays, unavailable))
  const capFrom = value.from && !value.to ? addDays(value.from, maxDays) : undefined

  const cell = (k: DayKey, inMonth = true) => {
    const reason = k < today ? 'Past' : unavailable?.(k)
    const capped = !!capFrom && k >= capFrom
    const isFrom = k === value.from, isTo = k === (value.to ?? value.from)
    const inRange = !!value.from && k >= value.from && k <= (value.to ?? value.from)
    const disabled = !!reason
    return { k, reason, capped, isFrom, isTo, inRange, disabled, inMonth }
  }

  const summary = value.from
    ? value.to && value.to !== value.from
      ? `${keyLabel(value.from)} → ${keyLabel(value.to)} · ${diffDays(value.from, value.to) + 1} days`
      : `${keyLabel(value.from)} · pick a return day`
    : `Pick up to ${maxDays} ${maxDays === 1 ? 'day' : 'days'}`

  if (variant === 'strip') {
    const list = Array.from({ length: days }, (_, i) => cell(addDays(today, i)))
    return (
      <div className="cal">
        <div className="cal-strip" role="grid" aria-label="Choose dates">
          {list.map((c) => (
            <button
              key={c.k}
              role="gridcell"
              aria-selected={c.inRange}
              aria-label={`${keyLabel(c.k)}${c.reason ? `, ${c.reason}` : ''}`}
              disabled={c.disabled}
              onClick={() => pick(c.k)}
              className={clsx('cal-strip__day', c.inRange && 'in-range', c.isFrom && 'is-from', c.isTo && 'is-to', c.disabled && 'is-off', c.capped && 'is-capped')}
            >
              <span className="cal-strip__wd">{c.k === today ? 'Today' : WEEKDAYS_SHORT[weekdayOf(c.k)]}</span>
              <span className="cal-strip__d tnum">{dateOf(c.k)}</span>
              <span className="cal-strip__note">{c.disabled && c.reason !== 'Past' ? c.reason : weekdayOf(c.k) === 0 || weekdayOf(c.k) === 6 ? '·' : ''}</span>
            </button>
          ))}
        </div>
        <p className="cal__summary t-caption">{summary}</p>
      </div>
    )
  }

  const first = startOfMonth(month)
  const lead = weekdayOf(first)
  const n = daysInMonth(month)
  const grid = [
    ...Array.from({ length: lead }, (_, i) => cell(addDays(first, i - lead), false)),
    ...Array.from({ length: n }, (_, i) => cell(addDays(first, i))),
  ]
  const canPrev = month > startOfMonth(today)
  return (
    <div className="cal">
      <div className="cal-month__head">
        <button className="icon-btn" onClick={() => setMonth(addMonths(month, -1))} disabled={!canPrev} aria-label="Previous month"><CaretLeftIcon size={18} /></button>
        <span className="t-body-strong">{MONTHS[monthOf(month)]} {yearOf(month)}</span>
        <button className="icon-btn" onClick={() => setMonth(addMonths(month, 1))} aria-label="Next month"><CaretRightIcon size={18} /></button>
      </div>
      <div className="cal-month" role="grid">
        {WEEKDAYS_SHORT.map((w) => <span key={w} className="cal-month__wd">{w[0]}</span>)}
        {grid.map((c) => c.inMonth ? (
          <button
            key={c.k}
            role="gridcell"
            aria-selected={c.inRange}
            aria-label={`${keyLabel(c.k)}${c.reason ? `, ${c.reason}` : ''}`}
            disabled={c.disabled}
            onClick={() => pick(c.k)}
            className={clsx('cal-month__day', c.inRange && 'in-range', c.isFrom && 'is-from', c.isTo && 'is-to', c.disabled && 'is-off', c.reason && c.reason !== 'Past' && 'is-booked', c.capped && 'is-capped', c.k === today && 'is-today')}
          >
            <span className="tnum">{dateOf(c.k)}</span>
          </button>
        ) : <span key={c.k} />)}
      </div>
      <div className="cal__legend t-caption">
        <span><i className="lg lg--sel" />Your dates</span>
        <span><i className="lg lg--booked" />Booked</span>
        <span><i className="lg lg--cap" />Over {maxDays}-day limit</span>
      </div>
      <p className="cal__summary t-caption">{summary}</p>
    </div>
  )
}

/**
 * Read-only availability (P15 B2): the next two weeks, free or booked, with a legend.
 * Nothing here is tappable; dates are picked in the booking sheet only.
 */
export function AvailabilityStrip({ now, unavailable, days = 14 }: { now: string; unavailable?: (k: DayKey) => string | undefined; days?: number }) {
  const today = dayKey(now)
  const list = Array.from({ length: days }, (_, i) => {
    const k = addDays(today, i)
    return { k, reason: unavailable?.(k) }
  })
  return (
    <div className="cal">
      <ul className="cal-strip cal-strip--read" aria-label="Availability, next two weeks">
        {list.map((c) => (
          <li key={c.k} className={clsx('cal-strip__day', c.reason ? 'is-off' : 'is-free')} aria-label={`${keyLabel(c.k)}, ${c.reason ?? 'free'}`}>
            <span className="cal-strip__wd">{c.k === today ? 'Today' : WEEKDAYS_SHORT[weekdayOf(c.k)]}</span>
            <span className="cal-strip__d tnum">{dateOf(c.k)}</span>
            <span className="cal-strip__note">{c.reason ?? 'Free'}</span>
          </li>
        ))}
      </ul>
      <p className="cal-legend t-caption" aria-hidden><span className="cal-legend__free" /> Free <span className="cal-legend__off" /> Booked or away</p>
    </div>
  )
}
