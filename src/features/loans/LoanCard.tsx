import { useNavigate } from 'react-router'
import type { Loan } from '../../domain/types'
import { stepper } from '../../domain/rules'
import { useClock, useItem, useResident } from '../../store/hooks'
import { Img, StatusChip } from '../../ui'
import { loanLine, statusKey, type Side } from './loanView'

/** Compact loan card for My Loans: photo, status, one line, compact stepper. Opens Loan detail. */
export function LoanCard({ loan, side }: { loan: Loan; side: Side }) {
  const navigate = useNavigate()
  const now = useClock()
  const item = useItem(loan.itemId)
  const other = useResident(side === 'lending' ? loan.borrowerId : loan.ownerId)
  if (!item || !other) return null
  const s = stepper(loan)
  const closed = loan.state === 'closed'
  return (
    <button className="loan-card" onClick={() => navigate(`/library/loan/${loan.id}`)}>
      <span className="loan-card__top">
        <Img src={item.photos[0]} alt={item.title} ratio="1 / 1" className="loan-card__img" />
        <span className="loan-card__text">
          <span className="t-body-strong loan-card__title">{item.title}</span>
          <span className="t-subhead t-muted">{loanLine(loan, side, other, now)}</span>
          <span className="loan-card__meta">
            <StatusChip status={statusKey(loan, now)} />
            {!closed && <span className="t-caption t-muted">Step {Math.min(s.index + 1, s.steps.length)} of {s.steps.length}</span>}
          </span>
        </span>
      </span>
    </button>
  )
}
