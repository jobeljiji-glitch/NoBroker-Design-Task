import { Fragment, useRef, useState } from 'react'
import { ArrowLeftIcon, ArrowRightIcon, DownloadSimpleIcon, TimerIcon, CircleNotchIcon } from '@phosphor-icons/react'
import { DynamicIsland, HomeIndicator, StatusBar, Surface } from '../../ui'
import { FRAMES, type FrameDef } from './frameList'
import { downloadPng } from './exportPng'
import './wireframes.css'

const W = 402
const H = 874
const SCALE = 0.62
const TOTAL = FRAMES.reduce((s, f) => s + f.seconds, 0)
const STARTS = FRAMES.map((_, i) => FRAMES.slice(0, i).reduce((s, f) => s + f.seconds, 0))
const clock = (s: number) => `0:${String(s).padStart(2, '0')}`

/** P13 · Lender journey wireframes: Srinivasan answers Asha's tent Ask and lists it in about a minute. */
export default function WireframesPage() {
  return (
    <div className="wf-page">
      <header className="wf-head">
        <a href="#/" className="wf-back"><ArrowLeftIcon size={16} /> Back to the prototype</a>
        <div className="wf-head__row">
          <div>
            <p className="wf-eyebrow">Hood Library · Deliverable 2</p>
            <h1 className="wf-title">Lender journey: listing an item (wireframes)</h1>
            <p className="wf-sub">Mid-fidelity · greyscale · annotated</p>
          </div>
          <div className="wf-meta">
            <span className="wf-timer"><TimerIcon size={18} weight="bold" /> {TOTAL} s from Ask to listed</span>
            <span className="wf-meta__chip">{FRAMES.length} frames</span>
          </div>
        </div>
        <p className="wf-story">
          <b>Scenario.</b> K. Srinivasan (B-1204) once ticked “Tent” in the starter grid but never listed it. On Friday evening Asha (Tower A)
          asks for a 2-person tent for a Rajmachi trek. He turns that Ask into a listing and an offer without typing a single form field.
        </p>
        <ol className="wf-legend">
          <li><span className="wf-pin wf-pin--static">1</span> Numbered pins on a screen match the notes under it.</li>
          <li><span className="wf-code">D4</span> Product decision</li>
          <li><span className="wf-code">R10</span> Revision v2</li>
        </ol>
      </header>

      <div className="wf-board" role="list">
        {FRAMES.map((f, i) => {
          return (
            <Fragment key={f.id}>
              {i > 0 && <div className="wf-arrow" aria-hidden><ArrowRightIcon size={22} weight="bold" /></div>}
              <FrameColumn frame={f} index={i} from={STARTS[i]} to={STARTS[i] + f.seconds} />
            </Fragment>
          )
        })}
      </div>
      <p className="wf-foot">Concept prototype · not an official NoBroker product. Frames render the real Hood Library components in the wireframe theme.</p>
    </div>
  )
}

function FrameColumn({ frame, index, from, to }: { frame: FrameDef; index: number; from: number; to: number }) {
  const phone = useRef<HTMLDivElement>(null)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const save = async () => {
    if (!phone.current) return
    setBusy(true)
    setFailed(false)
    try {
      await downloadPng(phone.current, `hood-library-${String(index + 1).padStart(2, '0')}-${frame.id}.png`, W, H)
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="wf-col" role="listitem" aria-label={`${frame.code} ${frame.title}`}>
      <div className="wf-col__head">
        <span className="wf-col__code">{frame.code}</span>
        <span className="wf-col__title">{frame.title}</span>
        <span className="wf-col__time tnum">{clock(from)}–{clock(to)}</span>
      </div>
      <div className="wf-phone-box" style={{ width: W * SCALE, height: H * SCALE }}>
        <div className="wf-phone" ref={phone} data-theme="wireframe" style={{ width: W, height: H, transform: `scale(${SCALE})` }}>
          <Surface framed>
            <StatusBar time="18:40" />
            <DynamicIsland />
            {frame.render()}
            <HomeIndicator />
          </Surface>
        </div>
      </div>
      <ol className="wf-notes">
        {frame.notes.map((n, i) => (
          <li key={i}>
            <span className="wf-pin wf-pin--static">{i + 1}</span>
            <span><span className="wf-code">{n.d}</span> {n.text}</span>
          </li>
        ))}
      </ol>
      <button className="wf-dl" onClick={save} disabled={busy}>
        {busy ? <CircleNotchIcon size={16} className="wf-spin" /> : <DownloadSimpleIcon size={16} />}
        {failed ? 'Try again' : 'Download PNG'}
      </button>
    </section>
  )
}
