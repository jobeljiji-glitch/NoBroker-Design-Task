import { useState } from 'react'
import { m as motion } from 'motion/react'
import { BackspaceIcon, BankIcon, CheckCircleIcon, InfoIcon, LockSimpleIcon, WarningCircleIcon } from '@phosphor-icons/react'
import clsx from 'clsx'
import { copy } from '../../content/copy'
import { inr } from '../../lib/format'
import { useHood } from '../../store/useHood'
import { Button, Sheet } from '../../ui'

export type DepositMode = 'reserve_pay' | 'pay_refund'

const ACCOUNTS = [
  { id: 'hdfc', bank: 'HDFC Bank', last4: '4821', reserve: true },
  { id: 'sbi', bank: 'State Bank of India', last4: '0932', reserve: false },
]

type Step = 'account' | 'fallback' | 'pin' | 'done'

/**
 * UPI approve mock (spec 7). Reserve Pay blocks the deposit (not paid). Any 6 digits work.
 * E12: a bank without Reserve Pay (SBI here, or the demo toggle) gets the pay-and-refund fallback.
 * Paid items add the rent, which is actually paid.
 */
export function UpiSheet({ open, onClose, deposit, rent, onDone }: { open: boolean; onClose: () => void; deposit: number; rent: number; onDone: (mode: DepositMode) => void }) {
  const forceFallback = useHood((s) => !!s.prefs.upiFallback)
  const [step, setStep] = useState<Step>('account')
  const [account, setAccount] = useState(ACCOUNTS[0])
  const [mode, setMode] = useState<DepositMode>('reserve_pay')
  const [pin, setPin] = useState('')
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) { setStep('account'); setPin(''); setMode('reserve_pay') }
  }

  const choose = (a: typeof ACCOUNTS[number]) => {
    setAccount(a)
    if (deposit > 0 && (!a.reserve || forceFallback)) setStep('fallback')
    else { setMode('reserve_pay'); setStep('pin') }
  }
  const press = (d: string) => {
    if (pin.length >= 6) return
    const next = pin + d
    setPin(next)
    if (next.length === 6) {
      window.setTimeout(() => setStep('done'), 500)
      window.setTimeout(() => onDone(mode), 1400)
    }
  }
  const total = mode === 'pay_refund' ? deposit + rent : rent
  const title = step === 'fallback' ? copy.deposit.fallback.title : step === 'done' ? undefined : 'Approve with UPI'

  return (
    <Sheet open={open} onClose={step === 'done' ? () => undefined : onClose} title={title} expandable={false}>
      {step === 'account' && (
        <div className="upi">
          <div className="upi__summary">
            {deposit > 0 && <div className="upi__line"><span>Deposit · <b>held, not paid</b></span><b className="tnum">{inr(deposit)}</b></div>}
            {rent > 0 && <div className="upi__line"><span>Rent · paid to the owner after approval</span><b className="tnum">{inr(rent)}</b></div>}
            <p className="t-caption t-muted"><LockSimpleIcon size={14} /> {deposit > 0 ? 'UPI Reserve Pay blocks the amount in your account. It\'s released automatically after the return.' : 'Paid only if the owner says yes.'}</p>
          </div>
          <h3 className="t-micro t-muted">Pay from</h3>
          {ACCOUNTS.map((a) => (
            <button key={a.id} className="upi__acct" onClick={() => choose(a)} data-demo={`upi-${a.id}`}>
              <span className="upi__bank"><BankIcon size={20} /></span>
              <span className="upi__acct-text"><b>{a.bank} ••{a.last4}</b><span className="t-caption t-muted">{a.reserve && !forceFallback ? 'Supports Reserve Pay' : 'riya.sharma@upi'}</span></span>
              <span className="t-caption upi__go">Continue</span>
            </button>
          ))}
        </div>
      )}

      {step === 'fallback' && (
        <div className="upi">
          <p className="upi__warn"><WarningCircleIcon size={20} /> {account.bank} can't hold money with Reserve Pay yet. Two easy options:</p>
          <button className="upi__opt" onClick={() => { setMode('pay_refund'); setStep('pin') }} data-demo="upi-pay-refund">
            <b>{copy.deposit.fallback.pay(inr(deposit))}</b>
            <span className="t-caption t-muted">Same protection. The refund needs no action from you or the owner.</span>
          </button>
          <button className="upi__opt" onClick={() => setStep('account')}>
            <b>{copy.deposit.fallback.other}</b>
            <span className="t-caption t-muted">HDFC, ICICI, Axis and most big banks support it.</span>
          </button>
        </div>
      )}

      {step === 'pin' && (
        <div className="upi upi--pin">
          <p className="t-caption t-muted upi__to">{mode === 'reserve_pay' ? `Block ${inr(deposit)}` : `Pay ${inr(total)}`}{mode === 'reserve_pay' && rent ? ` + pay ${inr(rent)}` : ''} · {account.bank} ••{account.last4}</p>
          <h3 className="t-h2">Enter UPI PIN</h3>
          <div className="upi__dots" aria-label={`${pin.length} of 6 digits`}>
            {Array.from({ length: 6 }, (_, i) => <span key={i} className={clsx('upi__dot', i < pin.length && 'is-on')} />)}
          </div>
          <p className="t-caption t-muted upi__hint"><InfoIcon size={14} /> Prototype: any 6 digits work.</p>
          <div className="upi__keys">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0'].map((k, i) => k
              ? <button key={i} className="upi__key" onClick={() => press(k)}>{k}</button>
              : <span key={i} />)}
            <button className="upi__key upi__key--fn" onClick={() => setPin((p) => p.slice(0, -1))} aria-label="Delete"><BackspaceIcon size={22} /></button>
          </div>
        </div>
      )}

      {step === 'done' && (
        <motion.div className="upi upi--done" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 28 }}>
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.1, type: 'spring', stiffness: 500, damping: 20 }}>
            <CheckCircleIcon size={64} weight="fill" className="upi__tick" />
          </motion.span>
          <h3 className="t-h2">{mode === 'reserve_pay' ? (deposit ? `${inr(deposit)} block authorised` : 'Payment authorised') : `${inr(total)} paid`}</h3>
          <p className="t-caption t-muted">{mode === 'reserve_pay' ? 'Nothing leaves your account unless a damage claim is agreed.' : 'Refunded automatically within 24 h of the return.'}</p>
        </motion.div>
      )}
      {step === 'account' && <Button variant="tertiary" size="M" full onClick={onClose}>Not now</Button>}
    </Sheet>
  )
}
