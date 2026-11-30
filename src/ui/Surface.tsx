import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, m as motion } from 'motion/react'
import { CheckCircleIcon, InfoIcon, WarningCircleIcon } from '@phosphor-icons/react'
import clsx from 'clsx'
import './surface.css'

/**
 * A Surface is one phone screen (or a kit specimen). Sheets, dialogs and toasts
 * portal into it, so they stay inside the device frame instead of the page.
 */
interface SurfaceCtx { host: HTMLElement | null; toast: (t: ToastInput) => void; framed: boolean }
const Ctx = createContext<SurfaceCtx>({ host: null, toast: () => {}, framed: false })

export type ToastTone = 'neutral' | 'success' | 'warning' | 'info'
export interface ToastInput { text: string; tone?: ToastTone; action?: { label: string; onClick: () => void } }
interface ToastItem extends ToastInput { id: number }

export function Surface({ children, framed = false, className }: { children: ReactNode; framed?: boolean; className?: string }) {
  const [host, setHost] = useState<HTMLElement | null>(null)
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const seq = useRef(0)
  const toast = useCallback((t: ToastInput) => {
    const id = ++seq.current
    setToasts((all) => [...all.slice(-1), { ...t, id }])
    window.setTimeout(() => setToasts((all) => all.filter((x) => x.id !== id)), 3200)
  }, [])
  const value = useMemo(() => ({ host, toast, framed }), [host, toast, framed])
  return (
    <Ctx.Provider value={value}>
      <div className={clsx('surface', framed ? 'surface--framed' : 'surface--full', className)}>
        {children}
        <div className="surface__layer" ref={setHost} />
        <div className="toast-stack" aria-live="polite">
          <AnimatePresence>
            {toasts.map((t) => <Toast key={t.id} {...t} />)}
          </AnimatePresence>
        </div>
      </div>
    </Ctx.Provider>
  )
}

export const useSurface = () => useContext(Ctx)
export const useToast = () => useContext(Ctx).toast

/** Render into the current surface's overlay layer. */
export function SurfacePortal({ children }: { children: ReactNode }) {
  const { host } = useSurface()
  if (!host) return null
  return createPortal(children, host)
}

const toastIcon = { neutral: InfoIcon, info: InfoIcon, success: CheckCircleIcon, warning: WarningCircleIcon }

export function Toast({ text, tone = 'neutral', action }: ToastInput) {
  const Icon = toastIcon[tone]
  return (
    <motion.div
      className={clsx('toast', `toast--${tone}`)}
      role="status"
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.98 }}
      transition={{ duration: 0.24, ease: [0.2, 0.8, 0.2, 1] }}
    >
      <Icon size={20} weight="fill" className="toast__icon" />
      <span className="toast__text">{text}</span>
      {action && <button className="toast__action" onClick={action.onClick}>{action.label}</button>}
    </motion.div>
  )
}
