import { useState } from 'react'
import { BackspaceIcon, CameraIcon, CheckCircleIcon, PackageIcon, ShieldCheckIcon, ArrowLeftIcon } from '@phosphor-icons/react'
import { AnimatePresence, m as motion } from 'motion/react'
import clsx from 'clsx'
import { copy } from '../content/copy'
import './misc.css'

export type DeskTaskKind = 'drop' | 'pickup' | 'return' | 'collect'
export interface DeskTask { id: string; kind: DeskTaskKind; item: string; person: string; flat: string; shelf?: string; when?: string }

const KIND: Record<DeskTaskKind, { label: string; verb: string; receive: boolean }> = {
  drop: { label: 'Drop-off', verb: 'Received', receive: true },
  pickup: { label: 'Pickup', verb: 'Handed over', receive: false },
  return: { label: 'Return', verb: 'Received', receive: true },
  collect: { label: 'Owner collect', verb: 'Handed over', receive: false },
}

/**
 * The guard's view (R7): enter code → 1 photo → shelf. ~15 s. Guard is a timestamp
 * witness, not a judge of condition. `onVerify` returns false for a wrong code.
 */
export function GuardTabletCard({ guardName = 'Ramesh Pawar', desk = 'Tower B desk', tasks, onVerify, onDone }: {
  guardName?: string; desk?: string; tasks: DeskTask[]; onVerify: (taskId: string, code: string) => boolean; onDone?: (taskId: string) => void
}) {
  // Snapshot of the task being handled, so the confirmation survives the task leaving the list.
  const [task, setTask] = useState<DeskTask | null>(null)
  const [code, setCode] = useState('')
  const [step, setStep] = useState<'code' | 'photo' | 'done'>('code')
  const [shake, setShake] = useState(0)
  const [wrong, setWrong] = useState(false)

  const reset = () => { setTask(null); setCode(''); setStep('code'); setWrong(false) }
  const press = (d: string) => {
    if (!task || code.length >= 4) return
    const next = code + d
    setCode(next)
    setWrong(false)
    if (next.length === 4) {
      window.setTimeout(() => {
        if (onVerify(task.id, next)) setStep('photo')
        else { setShake((s) => s + 1); setWrong(true); setCode('') }
      }, 160)
    }
  }

  return (
    <div className="guard">
      <div className="guard__bar">
        <span className="guard__logo"><ShieldCheckIcon size={16} weight="fill" /></span>
        <span className="guard__who"><b>{guardName}</b> · {desk}</span>
        <span className="guard__tab">Parcels</span>
      </div>

      {!task && (
        <div className="guard__list">
          <span className="t-micro t-muted">Library · {tasks.length} waiting</span>
          {tasks.length === 0 && <p className="t-caption t-muted guard__empty">Nothing waiting at the desk.</p>}
          {tasks.map((t) => (
            <button key={t.id} className="guard__task" onClick={() => setTask(t)}>
              <span className="guard__task-icon"><PackageIcon size={18} /></span>
              <span className="guard__task-text">
                <span className="guard__task-top"><span className="guard__lib">Library</span><b>{KIND[t.kind].label}</b>{t.shelf && <span className="guard__shelf">{t.shelf}</span>}</span>
                <span className="t-caption t-muted">{t.item} · {t.person}, {t.flat}</span>
              </span>
            </button>
          ))}
        </div>
      )}

      {task && step === 'code' && (
        <div className="guard__pad">
          <div className="guard__padhead">
            <button className="guard__back" onClick={reset} aria-label="Back to list"><ArrowLeftIcon size={18} /></button>
            <span className="t-caption"><b>{KIND[task.kind].label}</b> · {task.item}</span>
          </div>
          <span className="t-caption t-muted">{copy.guard.enterCode} · कोड डालें</span>
          <motion.div key={shake} className="guard__code" animate={shake ? { x: [0, -10, 10, -8, 8, -4, 0] } : {}} transition={{ duration: 0.4 }}>
            {[0, 1, 2, 3].map((i) => <span key={i} className={clsx('guard__digit', code[i] && 'is-filled', wrong && 'is-wrong')}>{code[i] ?? ''}</span>)}
          </motion.div>
          <p className={clsx('t-caption guard__msg', wrong && 'is-wrong')}>{wrong ? 'That code doesn\'t match. Ask them to check the latest code in the app.' : `Ask ${task.person} for their code`}</p>
          <div className="guard__keys">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0'].map((k, i) => k ? <button key={i} className="guard__key" onClick={() => press(k)}>{k}</button> : <span key={i} />)}
            <button className="guard__key guard__key--fn" onClick={() => setCode((c) => c.slice(0, -1))} aria-label="Delete"><BackspaceIcon size={20} /></button>
          </div>
        </div>
      )}

      {task && step === 'photo' && (
        <div className="guard__photo">
          <div className="guard__snap"><CameraIcon size={28} /><span className="t-caption">{copy.guard.photo} · 1 फोटो लें</span></div>
          <button className="btn btn--share btn--M btn--full" onClick={() => { setStep('done'); onDone?.(task.id) }}>
            <span className="btn__content"><CameraIcon size={20} weight="fill" /> Take photo & {KIND[task.kind].receive ? 'log on shelf' : 'release'}</span>
          </button>
        </div>
      )}

      <AnimatePresence>
        {task && step === 'done' && (
          <motion.div className="guard__done" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
            <CheckCircleIcon size={40} weight="fill" />
            <b>{KIND[task.kind].receive ? copy.guard.received : copy.guard.handedOver}</b>
            <span className="t-caption">{task.item}{task.shelf ? ` · shelf ${task.shelf}` : ''}</span>
            <button className="btn btn--secondary btn--S" onClick={reset}><span className="btn__content">Next</span></button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
