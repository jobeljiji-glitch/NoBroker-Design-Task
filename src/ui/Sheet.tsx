import { useEffect, useState, type ReactNode } from 'react'
import { AnimatePresence, m as motion, useDragControls, type PanInfo } from 'motion/react'
import { XIcon } from '@phosphor-icons/react'
import clsx from 'clsx'
import { SurfacePortal } from './Surface'
import './overlay.css'

/**
 * Bottom sheet with grabber and two snap points: `auto` (content height, max 88%)
 * and `full`. Drag the grabber down to dismiss, up to expand.
 */
export function Sheet({ open, onClose, title, children, footer, snap = 'auto', expandable = true }: {
  open: boolean; onClose: () => void; title?: string; children: ReactNode; footer?: ReactNode; snap?: 'auto' | 'full'; expandable?: boolean
}) {
  const [mode, setMode] = useState(snap)
  const [wasOpen, setWasOpen] = useState(open)
  const drag = useDragControls()
  // Reset the snap point each time the sheet opens (state adjusted during render).
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setMode(snap)
  }
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const onDragEnd = (_: PointerEvent, info: PanInfo) => {
    if (info.offset.y > 120 || info.velocity.y > 600) {
      if (mode === 'full' && snap === 'auto' && info.offset.y < 320) setMode('auto')
      else onClose()
    } else if (expandable && (info.offset.y < -60 || info.velocity.y < -500)) setMode('full')
  }

  return (
    <SurfacePortal>
      <AnimatePresence>
        {open && (
          <div className="overlay">
            <motion.div className="overlay__scrim" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} />
            <motion.div
              role="dialog" aria-modal aria-label={title}
              className={clsx('sheet', mode === 'full' && 'sheet--full')}
              initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 38, mass: 0.9 }}
              drag="y" dragControls={drag} dragListener={false} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0.08, bottom: 0.7 }}
              onDragEnd={onDragEnd}
              layout
            >
              <div className="sheet__grab" onPointerDown={(e) => drag.start(e)}><span /></div>
              {title && (
                <div className="sheet__head" onPointerDown={(e) => drag.start(e)}>
                  <h2 className="t-h2">{title}</h2>
                  <button className="icon-btn icon-btn--soft sheet__close" onClick={onClose} aria-label="Close"><XIcon size={18} /></button>
                </div>
              )}
              <div className="sheet__body">{children}</div>
              {footer && <div className="sheet__footer">{footer}</div>}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </SurfacePortal>
  )
}

export function Dialog({ open, onClose, title, body, icon, actions }: { open: boolean; onClose: () => void; title: string; body?: ReactNode; icon?: ReactNode; actions: ReactNode }) {
  return (
    <SurfacePortal>
      <AnimatePresence>
        {open && (
          <div className="overlay overlay--center">
            <motion.div className="overlay__scrim" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            <motion.div role="alertdialog" aria-modal aria-label={title} className="dialog"
              initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}>
              {icon && <div className="dialog__icon">{icon}</div>}
              <h2 className="t-h2">{title}</h2>
              {body && <div className="t-body t-muted dialog__body">{body}</div>}
              <div className="dialog__actions">{actions}</div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </SurfacePortal>
  )
}
