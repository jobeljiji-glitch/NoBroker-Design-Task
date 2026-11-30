import { useRef, useState } from 'react'
import clsx from 'clsx'
import type { KnownMark } from '../../domain/types'
import { Img } from '../../ui'

/** Swipeable photo carousel (scroll-snap, no pinch) with dots and an "n / N" counter. Known marks are pinned. */
export function PhotoCarousel({ photos, alt, marks = [] }: { photos: string[]; alt: string; marks?: KnownMark[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const list = photos.length ? photos : ['']
  const onScroll = () => {
    const el = ref.current
    if (el) setIndex(Math.round(el.scrollLeft / el.clientWidth))
  }
  const go = (i: number) => ref.current?.scrollTo({ left: i * ref.current.clientWidth, behavior: 'smooth' })
  return (
    <div className="carousel">
      <div ref={ref} className="carousel__track" onScroll={onScroll} aria-roledescription="carousel">
        {list.map((src, i) => (
          <div key={i} className="carousel__slide" aria-label={`Photo ${i + 1} of ${list.length}`}>
            <Img src={src || undefined} alt={`${alt}, photo ${i + 1}`} ratio="4 / 3" radius="0" label={src ? undefined : 'Photo coming'} />
            {marks.filter((m) => m.photo === i).map((m, n) => (
              <span key={n} className="carousel__pin" style={{ left: `${m.x * 100}%`, top: `${m.y * 100}%` }} title={m.note} aria-label={`Known mark: ${m.note}`} />
            ))}
          </div>
        ))}
      </div>
      {list.length > 1 && (
        <>
          <span className="carousel__count tnum">{index + 1} / {list.length}</span>
          <div className="carousel__dots">
            {list.map((_, i) => <button key={i} className={clsx('carousel__dot', i === index && 'is-on')} onClick={() => go(i)} aria-label={`Show photo ${i + 1}`} />)}
          </div>
        </>
      )}
    </div>
  )
}
