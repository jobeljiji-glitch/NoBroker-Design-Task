import { useState } from 'react'
import { m as motion } from 'motion/react'
import { BackspaceIcon } from '@phosphor-icons/react'
import clsx from 'clsx'
import { Sheet } from '../../ui'
import '../book/book.css'
import '../pickup/pickup.css'

/**
 * Doorstep handover (R6): the receiver reads their code, the giver enters it here.
 * `onSubmit` returns false for a wrong code (shake + calm message, E20).
 */
export function CodeEntrySheet({ open, onClose, title, hint, onSubmit }: { open: boolean; onClose: () => void; title: string; hint: string; onSubmit: (code: string) => boolean }) {
  const [code, setCode] = useState('')
  const [wrong, setWrong] = useState(false)
  const [shake, setShake] = useState(0)
  const press = (d: string) => {
    if (code.length >= 4) return
    const next = code + d
    setCode(next)
    setWrong(false)
    if (next.length === 4) {
      window.setTimeout(() => {
        if (onSubmit(next)) { setCode(''); onClose() } else { setWrong(true); setShake((s) => s + 1); setCode('') }
      }, 160)
    }
  }
  return (
    <Sheet open={open} onClose={() => { setCode(''); setWrong(false); onClose() }} title={title} expandable={false}>
      <div className="code-entry">
        <motion.div key={shake} className="code-entry__digits" animate={shake ? { x: [0, -10, 10, -8, 8, -4, 0] } : {}} transition={{ duration: 0.4 }}>
          {[0, 1, 2, 3].map((i) => <span key={i} className={clsx('code-entry__digit tnum', code[i] && 'is-filled', wrong && 'is-wrong')}>{code[i] ?? ''}</span>)}
        </motion.div>
        <p className={clsx('t-caption code-entry__msg', wrong && 'is-wrong')}>{wrong ? 'That code didn\'t match. Ask them to check the latest code in the app.' : hint}</p>
        <div className="upi__keys">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0'].map((k, i) => k ? <button key={i} className="upi__key" onClick={() => press(k)}>{k}</button> : <span key={i} />)}
          <button className="upi__key upi__key--fn" onClick={() => setCode((c) => c.slice(0, -1))} aria-label="Delete"><BackspaceIcon size={22} /></button>
        </div>
      </div>
    </Sheet>
  )
}
