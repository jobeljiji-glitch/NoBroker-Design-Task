/**
 * Temporary phone content for P01 so the stage looks real. P04 replaces these
 * with the NoBrokerHood shell and the Library tabs; P08 with the guard view.
 */
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import {
  BellSimpleIcon, UserCircleCheckIcon, PackageIcon, HeadsetIcon, WalletIcon, SwimmingPoolIcon, BooksIcon,
  CompassIcon, ChatsCircleIcon, HandshakeIcon, UserIcon, CaretDownIcon, MegaphoneIcon,
} from '@phosphor-icons/react'
import { items, loans, residents, society, CLOCK_START } from '../../data/seed'
import { stepper, codesFor } from '../../domain/rules'
import { day, friendlyTime, inr, relative } from '../../lib/format'
import {
  Avatar, Button, Card, EmptyState, GuardTabletCard, IconButton, Img, LoanStepper, Screen, Section, Segmented, StatusChip,
  TabBar, Tag, TopBar, useToast,
} from '../../ui'
import type { DemoRole } from '../../domain/types'
import './previews.css'

const person = (id: string) => residents.find((r) => r.id === id)!
const item = (id: string) => items.find((i) => i.id === id)!

const TILES = [
  { key: 'visitors', label: 'Visitors', icon: UserCircleCheckIcon },
  { key: 'parcels', label: 'Parcels', icon: PackageIcon },
  { key: 'helpdesk', label: 'Helpdesk', icon: HeadsetIcon },
  { key: 'payments', label: 'Payments', icon: WalletIcon },
  { key: 'amenities', label: 'Amenities', icon: SwimmingPoolIcon },
] as const

export function RiyaPreview({ role }: { role: DemoRole }) {
  const toast = useToast()
  const nav = useNavigate()
  const me = person(role === 'srinivasan' ? 'srinivasan' : 'riya')
  return (
    <Screen tone="soft">
      <div className="nbh-head">
        <div className="nbh-head__row">
          <button className="nbh-soc" onClick={() => toast({ text: 'Part of NoBrokerHood. Not in this prototype.' })}>
            <span className="nbh-soc__logo">N</span>
            <span className="nbh-soc__text">
              <span className="t-body-strong">{society.name} <CaretDownIcon size={12} /></span>
              <span className="t-caption t-muted">{me.flat} · {society.locality}, {society.city}</span>
            </span>
          </button>
          <IconButton icon={BellSimpleIcon} label="Notifications" badge tone="glass" />
        </div>
        <h1 className="t-h1 nbh-head__hello">Good evening, {me.firstName}</h1>
      </div>
      <div className="nbh-tiles">
        {TILES.map((t) => (
          <button key={t.key} className="nbh-tile" onClick={() => toast({ text: 'Part of NoBrokerHood. Not in this prototype.' })}>
            <span className="nbh-tile__icon"><t.icon size={26} /></span>
            <span className="nbh-tile__label">{t.label}</span>
          </button>
        ))}
        <button className="nbh-tile nbh-tile--new" data-demo="library-tile" onClick={() => nav('/library')}>
          <Tag kind="new">NEW</Tag>
          <span className="nbh-tile__icon"><BooksIcon size={26} weight="fill" /></span>
          <span className="nbh-tile__label">Library</span>
        </button>
      </div>
      <Card tone="white" className="nbh-promo" onClick={() => nav('/library')}>
        <span className="t-micro nbh-promo__eyebrow">New in your society</span>
        <span className="t-h2">Borrow from neighbours, not stores.</span>
        <span className="t-caption t-muted">26 things on {society.name}'s shelf. Collect at your tower desk with a code, like a parcel.</span>
        <span className="nbh-promo__imgs">
          {['drill', 'projector', 'tent'].map((id) => <Img key={id} src={item(id).photos[0]} alt={item(id).title} ratio="1 / 1" />)}
        </span>
      </Card>
      <Card tone="white" className="nbh-notice">
        <span className="nbh-notice__icon"><MegaphoneIcon size={20} /></span>
        <span>
          <span className="t-body-strong">Water tank cleaning, Tower B</span>
          <span className="t-caption t-muted" style={{ display: 'block' }}>Sun 6 Dec, 10 am–1 pm · Committee</span>
        </span>
      </Card>
    </Screen>
  )
}

export function SrinivasanPreview() {
  const nav = useNavigate()
  const [tab, setTab] = useState<'borrowing' | 'lending'>('lending')
  const loan = loans[0]
  const it = item(loan.itemId)
  const borrower = person(loan.borrowerId)
  const s = stepper(loan)
  const listed = items.filter((i) => i.ownerId === 'srinivasan' && i.status === 'listed')
  return (
    <>
      <Screen top={<TopBar title="My Loans" right={<IconButton icon={BellSimpleIcon} label="Notifications" />} />}>
        <Segmented id="loans" value={tab} onChange={setTab} options={[{ key: 'borrowing', label: 'Borrowing' }, { key: 'lending', label: 'Lending', count: 1 }]} />
        {tab === 'borrowing' ? (
          <EmptyState art="box" title="Nothing borrowed yet" body="Your first borrow is a search away." />
        ) : (
          <>
            <Section title="Active" className="pv-sec">
              <Card tone="white">
                <div className="pv-loan">
                  <Img src={it.photos[0]} alt={it.title} ratio="1 / 1" className="pv-loan__img" />
                  <div className="pv-loan__text">
                    <StatusChip status="on_loan" />
                    <span className="t-body-strong">{it.title}</span>
                    <span className="t-caption t-muted">With {borrower.firstName} · {borrower.flat} · due {day(loan.to)}, {friendlyTime(loan.to)}</span>
                  </div>
                </div>
                <div className="pv-loan__step"><LoanStepper steps={s.steps} index={s.index} variant="compact" tone="brand" /></div>
              </Card>
            </Section>
            <Section title="On your shelf" className="pv-sec" action={<Button variant="tertiary" size="S">Add</Button>}>
              <div className="pv-shelf">
                {listed.map((i) => (
                  <div key={i.id} className="pv-shelf__item">
                    <Img src={i.photos[0]} alt={i.title} ratio="1 / 1" />
                    <span className="t-caption pv-shelf__t">{i.brandModel ?? i.title}</span>
                    <span className="t-caption t-muted">Lent {i.timesLent}× · {i.deposit ? `${inr(i.deposit)} held` : 'No deposit'}</span>
                  </div>
                ))}
              </div>
            </Section>
            <Section title="Neighbours are asking" className="pv-sec">
              <Card tone="share">
                <div className="pv-ask">
                  <Avatar name="Farhan Shaikh" src={person('farhan').avatar} size={36} />
                  <span>
                    <span className="t-body-strong">Farhan · Tower C</span>
                    <span className="t-caption" style={{ display: 'block', color: 'var(--ink-700)' }}>“Anyone have a stud finder? Mounting a TV on Sunday”</span>
                    <span className="t-caption t-muted">{relative('2026-12-04T16:10:00+05:30', CLOCK_START)}</span>
                  </span>
                </div>
              </Card>
            </Section>
          </>
        )}
      </Screen>
      <TabBar
        layoutId="tab-srini"
        active="loans"
        onChange={(k) => k !== 'loans' && nav('/library')}
        items={[
          { key: 'explore', label: 'Explore', icon: CompassIcon },
          { key: 'ask', label: 'Ask', icon: ChatsCircleIcon },
          { key: 'loans', label: 'My Loans', icon: HandshakeIcon, badge: 1 },
          { key: 'profile', label: 'Profile', icon: UserIcon },
        ]}
      />
    </>
  )
}

export function GuardPreview() {
  const c = codesFor(loans[0].id)
  return (
    <Screen tone="soft" top={<TopBar title="Guard app" subtitle="Tower B desk · Ramesh Pawar" />}>
      <GuardTabletCard
        tasks={[{ id: 'ladder-return', kind: 'return', item: '6-step ladder', person: 'Farhan', flat: 'C-305', shelf: 'LIB-B2' }]}
        onVerify={(_, code) => code === c.return}
      />
      <p className="t-caption t-muted pv-guard-note">Demo code for the ladder return: {c.return}</p>
    </Screen>
  )
}

export function RoutePending() {
  const loc = useLocation()
  const nav = useNavigate()
  return (
    <Screen top={<TopBar title="Hood Library" onBack={() => nav(-1)} />}>
      <EmptyState art="shelf" title="This screen is on its way" body={`${loc.pathname} is built in a later step. Everything here is a working prototype, one module at a time.`} action={<Button variant="secondary" size="M" onClick={() => nav('/')}>Back to home</Button>} />
    </Screen>
  )
}
