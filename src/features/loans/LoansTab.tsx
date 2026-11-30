import { useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { useHood } from '../../store/useHood'
import { Button, EmptyState, Screen, Section, Segmented, TopBar } from '../../ui'
import { copy } from '../../content/copy'
import { BellButton } from '../shell/LibraryTabs'
import { useBack } from '../shell/nav'
import { useMeHere } from '../shell/phoneRole'
import { LoanCard } from './LoanCard'
import type { Side } from './loanView'

/** My Loans tab: Borrowing | Lending, each split into what needs you, active and past. P09/P10 build the detail flows. */
export function LoansTab() {
  const navigate = useNavigate()
  const back = useBack('/')
  const me = useMeHere()
  const [params, setParams] = useSearchParams()
  const side: Side = params.get('tab') === 'lending' ? 'lending' : 'borrowing'
  const loans = useHood((s) => s.loans)

  const mine = useMemo(() => {
    const of = (sd: Side) => loans
      .filter((l) => (sd === 'borrowing' ? l.borrowerId : l.ownerId) === me.id)
      .sort((a, b) => b.requestedAt.localeCompare(a.requestedAt))
    return { borrowing: of('borrowing'), lending: of('lending') }
  }, [loans, me.id])

  const list = mine[side]
  const needsYou = side === 'lending' ? list.filter((l) => l.state === 'requested' || l.extension?.status === 'pending') : []
  const active = list.filter((l) => l.state !== 'closed' && !needsYou.includes(l))
  const past = list.filter((l) => l.state === 'closed')
  const activeCount = (sd: Side) => mine[sd].filter((l) => l.state !== 'closed').length

  return (
    <Screen top={<TopBar large onBack={back} title="My Loans" subtitle="Everything you've borrowed and lent, one timeline each." right={<BellButton />} />}>
      <Segmented
        id="loans-side"
        value={side}
        onChange={(k) => setParams(k === 'lending' ? { tab: 'lending' } : {}, { replace: true })}
        options={[
          { key: 'borrowing', label: 'Borrowing', count: activeCount('borrowing') },
          { key: 'lending', label: 'Lending', count: activeCount('lending') },
        ]}
      />

      {list.length === 0 && (side === 'borrowing'
        ? <EmptyState art="box" title={copy.empty.borrowing.title} body={copy.empty.borrowing.body} action={<Button size="M" onClick={() => navigate('/library')}>Explore</Button>} />
        : <EmptyState art="shelf" title={copy.empty.lending.title} body={copy.empty.lending.body} action={<Button variant="share" size="M" onClick={() => navigate('/library/lend/start')}>Tick what you own</Button>} />)}

      {needsYou.length > 0 && (
        <Section title="Needs you" className="explore-sec">
          <div className="stack-list">{needsYou.map((l) => <LoanCard key={l.id} loan={l} side={side} />)}</div>
        </Section>
      )}
      {active.length > 0 && (
        <Section title="Active" className="explore-sec">
          <div className="stack-list">{active.map((l) => <LoanCard key={l.id} loan={l} side={side} />)}</div>
        </Section>
      )}
      {past.length > 0 && (
        <Section title="Past" className="explore-sec">
          <div className="stack-list">{past.map((l) => <LoanCard key={l.id} loan={l} side={side} />)}</div>
        </Section>
      )}
    </Screen>
  )
}
