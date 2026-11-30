import { useEffect, useRef, useState } from 'react'
import { ArrowCounterClockwiseIcon, CameraIcon, CheckIcon, ImageIcon, ImagesIcon } from '@phosphor-icons/react'
import { AnimatePresence, m as motion } from 'motion/react'
import clsx from 'clsx'
import { asset } from '../lib/asset'
import './picker.css'

export interface Capture { src: string; matchedGhost: boolean; sample: boolean }

/**
 * Camera view with the owner's photo as a ghost overlay (30%), alignment frame,
 * shutter and retake. On desktop (or if the camera is refused) "Use sample photo"
 * returns the sample. P08 finishes the full pickup flow.
 */
export function PhotoCapture({ ghost, sample, slotLabel, onCapture, value }: {
  ghost?: string; sample?: string; slotLabel: string; onCapture: (c: Capture | undefined) => void; value?: Capture
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [camError, setCamError] = useState<string | null>(null)
  const [flash, setFlash] = useState(false)

  useEffect(() => () => stream?.getTracks().forEach((t) => t.stop()), [stream])
  useEffect(() => { if (videoRef.current && stream) videoRef.current.srcObject = stream }, [stream])

  const openCamera = async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('none')
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: 1280, height: 960 }, audio: false })
      setStream(s)
      setCamError(null)
    } catch {
      setCamError('No camera here (or it was blocked). Use the sample photo or pick one from your gallery.')
    }
  }

  const shoot = () => {
    setFlash(true)
    window.setTimeout(() => setFlash(false), 180)
    const v = videoRef.current
    if (stream && v && v.videoWidth) {
      const c = document.createElement('canvas')
      c.width = 800; c.height = 600
      const ctx = c.getContext('2d')
      if (ctx) {
        const r = Math.max(800 / v.videoWidth, 600 / v.videoHeight)
        const w = v.videoWidth * r, h = v.videoHeight * r
        ctx.drawImage(v, (800 - w) / 2, (600 - h) / 2, w, h)
        onCapture({ src: c.toDataURL('image/jpeg', 0.82), matchedGhost: true, sample: false })
      }
      stream.getTracks().forEach((t) => t.stop())
      setStream(null)
      return
    }
    takeSample()
  }
  const takeSample = () => sample && onCapture({ src: sample, matchedGhost: true, sample: true })

  return (
    <div className="cam">
      <div className="cam__view">
        {value ? (
          <img className="cam__shot" src={asset(value.src)} alt={`${slotLabel} photo`} />
        ) : (
          <>
            {stream ? <video ref={videoRef} className="cam__video" autoPlay playsInline muted /> : <div className="cam__idle" />}
            {ghost && <img className="cam__ghost" src={asset(ghost)} alt="" aria-hidden />}
            <div className="cam__frame" aria-hidden><i /><i /><i /><i /></div>
            <span className="cam__hint">Line it up with the owner's photo</span>
          </>
        )}
        <span className="cam__slot t-micro">{slotLabel}</span>
        <AnimatePresence>
          {value && (
            <motion.span className="cam__match" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
              <CheckIcon size={14} weight="bold" /> Matched
            </motion.span>
          )}
        </AnimatePresence>
        {flash && <span className="cam__flash" />}
      </div>
      <div className="cam__controls">
        {value ? (
          <button className="cam__btn" onClick={() => onCapture(undefined)}><ArrowCounterClockwiseIcon size={20} /> Retake</button>
        ) : (
          <>
            <button className="cam__btn" onClick={takeSample} disabled={!sample}><ImageIcon size={20} /> Use sample photo</button>
            <button className={clsx('cam__shutter', stream && 'is-live')} onClick={stream ? shoot : openCamera} aria-label={stream ? 'Take photo' : 'Open camera'}>
              {stream ? <span /> : <CameraIcon size={26} weight="fill" />}
            </button>
            <label className="cam__btn">
              <ImagesIcon size={20} /> Gallery
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => {
                const file = e.target.files?.[0]
                if (!file) return
                const r = new FileReader()
                r.onload = () => typeof r.result === 'string' && onCapture({ src: r.result, matchedGhost: false, sample: false })
                r.readAsDataURL(file)
              }} />
            </label>
          </>
        )}
      </div>
      {camError && <p className="cam__error t-caption">{camError}</p>}
    </div>
  )
}
