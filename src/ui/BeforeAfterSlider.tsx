import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react'
import type { KnownMark } from '../domain/types'
import { asset } from '../lib/asset'
import './picker.css'

/** Drag to compare two photos (pickup vs return). Pins mark known/new marks. */
export function BeforeAfterSlider({ before, after, beforeLabel = 'At pickup', afterLabel = 'Now', pins = [], initial = 0.5 }: {
  before: string; after: string; beforeLabel?: string; afterLabel?: string; pins?: (KnownMark & { kind?: 'known' | 'new' })[]; initial?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState(initial)
  const set = (clientX: number) => {
    const r = ref.current?.getBoundingClientRect()
    if (r) setPos(Math.min(1, Math.max(0, (clientX - r.left) / r.width)))
  }
  const onDown = (e: PointerEvent<HTMLDivElement>) => { e.currentTarget.setPointerCapture(e.pointerId); set(e.clientX) }
  const onMove = (e: PointerEvent<HTMLDivElement>) => { if (e.buttons) set(e.clientX) }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft') setPos((p) => Math.max(0, p - 0.05))
    if (e.key === 'ArrowRight') setPos((p) => Math.min(1, p + 0.05))
  }
  return (
    <div className="ba" ref={ref} onPointerDown={onDown} onPointerMove={onMove}>
      <img src={asset(after)} alt={afterLabel} className="ba__img" draggable={false} />
      <div className="ba__before" style={{ clipPath: `inset(0 ${100 - pos * 100}% 0 0)` }}>
        <img src={asset(before)} alt={beforeLabel} className="ba__img" draggable={false} />
      </div>
      {pins.map((p, i) => (
        <span key={i} className={`ba__pin ba__pin--${p.kind ?? 'known'}`} style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }} title={p.note}>{i + 1}</span>
      ))}
      <span className="ba__label ba__label--l">{beforeLabel}</span>
      <span className="ba__label ba__label--r">{afterLabel}</span>
      <div className="ba__handle" style={{ left: `${pos * 100}%` }}>
        <span className="ba__line" />
        <span className="ba__knob" role="slider" tabIndex={0} aria-label="Compare photos" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pos * 100)} onKeyDown={onKey}>
          <CaretLeftIcon size={12} weight="bold" /><CaretRightIcon size={12} weight="bold" />
        </span>
      </div>
    </div>
  )
}
