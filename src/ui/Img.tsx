import { useState, type CSSProperties } from 'react'
import { ImageIcon, BuildingsIcon } from '@phosphor-icons/react'
import clsx from 'clsx'
import { asset } from '../lib/asset'
import './controls.css'

/**
 * Photo with a soft placeholder while loading or if the file is missing.
 * `src` is relative to BASE_URL (e.g. "img/items/drill-1.webp").
 */
export function Img({ src, alt, ratio = '4 / 3', radius = 'var(--r-photo)', className, style, label }: {
  src?: string; alt: string; ratio?: string; radius?: string; className?: string; style?: CSSProperties; label?: string
}) {
  const [state, setState] = useState<'loading' | 'ok' | 'error'>(src ? 'loading' : 'error')
  return (
    <div className={clsx('img', `img--${state}`, className)} style={{ aspectRatio: ratio, borderRadius: radius, ...style }}>
      {src && state !== 'error' && (
        <img src={asset(src)} alt={alt} loading="lazy" decoding="async" onLoad={() => setState('ok')} onError={() => setState('error')} draggable={false} />
      )}
      {state !== 'ok' && (
        <div className="img__ph" aria-hidden={state === 'loading'}>
          <ImageIcon size={22} />
          {label && state === 'error' && <span>{label}</span>}
        </div>
      )}
    </div>
  )
}

const initials = (name: string) => name.replace(/^[A-Z]\.\s*/, '').split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase()
const hues = [350, 168, 28, 212, 262, 140, 8, 190]
const hueFor = (name: string) => hues[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % hues.length]

/**
 * Avatar. `hidden` = privacy mode before approval (R4): a tower glyph, no face.
 * Falls back to initials on a soft tint if the photo is missing.
 */
export function Avatar({ src, name, size = 40, hidden, ring, tower }: { src?: string; name: string; size?: number; hidden?: boolean; ring?: 'share' | 'brand'; tower?: string }) {
  const [err, setErr] = useState(false)
  const style = { width: size, height: size, fontSize: Math.round(size * 0.38) } as CSSProperties
  if (hidden) {
    return (
      <span className={clsx('avatar avatar--hidden', ring && `avatar--ring-${ring}`)} style={style} aria-label={`A neighbour${tower ? ` in Tower ${tower}` : ''}`}>
        <BuildingsIcon size={Math.round(size * 0.5)} />
        {tower && size >= 40 && <span className="avatar__tower">{tower}</span>}
      </span>
    )
  }
  const h = hueFor(name)
  return (
    <span className={clsx('avatar', ring && `avatar--ring-${ring}`)} style={{ ...style, background: `hsl(${h} 60% 94%)`, color: `hsl(${h} 45% 32%)` }}>
      {src && !err ? <img src={asset(src)} alt="" onError={() => setErr(true)} draggable={false} /> : <span aria-hidden>{initials(name)}</span>}
      <span className="sr-only">{name}</span>
    </span>
  )
}
