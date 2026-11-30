import { useMemo } from 'react'
import { useNavigate } from 'react-router'
import {
  BooksIcon, CaretDownIcon, CaretRightIcon, ChatsCircleIcon, ConfettiIcon, HeadsetIcon, HouseIcon, MegaphoneIcon,
  PackageIcon, StorefrontIcon, SwimmingPoolIcon, UserCircleCheckIcon, UserCircleIcon, UsersThreeIcon, WalletIcon, BroomIcon,
} from '@phosphor-icons/react'
import { copy } from '../../content/copy'
import { istHour } from '../../lib/format'
import { useAsksICanHelp, useClock } from '../../store/hooks'
import { useHood } from '../../store/useHood'
import { Card, Img, Screen, TabBar, Tag, useToast } from '../../ui'
import { BellButton } from '../shell/LibraryTabs'
import { greetingFor, useMeHere } from '../shell/phoneRole'
import './home.css'

const STATIC_TILES = [
  { key: 'visitors', label: 'Visitors', icon: UserCircleCheckIcon },
  { key: 'parcels', label: 'Parcels', icon: PackageIcon },
  { key: 'daily-help', label: 'Daily help', icon: BroomIcon },
  { key: 'helpdesk', label: 'Helpdesk', icon: HeadsetIcon },
  { key: 'payments', label: 'Payments', icon: WalletIcon },
  { key: 'amenities', label: 'Amenities', icon: SwimmingPoolIcon },
] as const

const dateLine = (iso: string) =>
  new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(iso))

/**
 * A lightweight NoBrokerHood-style home (we don't have the real app). Existing modules are
 * static; the Library tile opens the working Hood Library module.
 */
export function NbhHome() {
  const toast = useToast()
  const navigate = useNavigate()
  const me = useMeHere()
  const now = useClock()
  const society = useHood((s) => s.society)
  const items = useHood((s) => s.items)
  const listed = useMemo(() => items.filter((i) => i.status === 'listed'), [items])
  const canHelp = useAsksICanHelp(me.id)
  const notInPrototype = () => toast({ text: 'Part of NoBrokerHood. Not in this prototype.' })
  const covers = ['drill', 'tent', 'projector'].map((id) => listed.find((i) => i.id === id)).filter((i) => i !== undefined)

  return (
    <div className="nbh">
      <Screen tone="soft">
        <header className="nbh-head">
          <div className="nbh-head__row">
            <button className="nbh-soc" onClick={notInPrototype}>
              <span className="nbh-soc__logo" aria-hidden>N</span>
              <span className="nbh-soc__text">
                <span className="t-body-strong">{society.name} <CaretDownIcon size={12} weight="bold" /></span>
                <span className="t-caption t-muted">{me.flat} · {society.locality}, {society.city}</span>
              </span>
            </button>
            <BellButton tone="glass" />
          </div>
          <p className="t-caption t-muted nbh-head__date">{dateLine(now)}</p>
          <h1 className="t-h1">{greetingFor(istHour(now))}, {me.firstName}</h1>
        </header>

        <button className="nbh-lib" data-demo="library-tile" onClick={() => navigate('/library')}>
          <span className="nbh-lib__icon"><BooksIcon size={28} weight="fill" /></span>
          <span className="nbh-lib__text">
            <span className="nbh-lib__title">{copy.brand.tile} <Tag kind="new">NEW</Tag></span>
            <span className="t-caption nbh-lib__sub">{copy.brand.tileSub} · {listed.length} things to borrow</span>
          </span>
          <span className="nbh-lib__covers" aria-hidden>
            {covers.map((i) => <Img key={i.id} src={i.photos[0]} alt="" ratio="1 / 1" radius="10px" className="nbh-lib__cover" />)}
          </span>
          <CaretRightIcon size={18} className="nbh-lib__chev" />
        </button>

        <div className="nbh-tiles">
          {STATIC_TILES.map((t) => (
            <button key={t.key} className="nbh-tile" onClick={notInPrototype}>
              <span className="nbh-tile__icon"><t.icon size={26} /></span>
              <span className="nbh-tile__label">{t.label}</span>
            </button>
          ))}
        </div>

        {canHelp.length > 0 ? (
          <Card tone="share" className="nbh-card" onClick={() => navigate('/library/ask')}>
            <span className="nbh-card__icon nbh-card__icon--share"><ChatsCircleIcon size={22} weight="fill" /></span>
            <span className="nbh-card__text">
              <span className="t-body-strong">{canHelp.length === 1 ? 'A neighbour is asking for something you have' : `${canHelp.length} neighbours are asking for things you have`}</span>
              <span className="t-caption t-muted">Lending takes a minute. Hand it over at the desk.</span>
            </span>
            <CaretRightIcon size={18} className="nbh-card__chev" />
          </Card>
        ) : (
          <section className="nbh-how" aria-label="How Hood Library works">
            <h2 className="t-micro t-muted nbh-sec">How Hood Library works</h2>
            <ol className="nbh-how__steps">
              <li><span className="nbh-how__n">1</span><b>Find it nearby</b><span>Or ask the society</span></li>
              <li><span className="nbh-how__n">2</span><b>Collect at the desk</b><span>With a code, like a parcel</span></li>
              <li><span className="nbh-how__n">3</span><b>Return it</b><span>Deposit released</span></li>
            </ol>
          </section>
        )}

        <h2 className="t-micro t-muted nbh-sec">Notices</h2>
        <Card tone="white" className="nbh-card" onClick={notInPrototype}>
          <span className="nbh-card__icon nbh-card__icon--info"><MegaphoneIcon size={22} /></span>
          <span className="nbh-card__text">
            <span className="t-body-strong">Water tank cleaning, Tower B</span>
            <span className="t-caption t-muted">Sun 6 Dec, 10 am–1 pm · No water supply in this window</span>
          </span>
        </Card>
        <Card tone="white" className="nbh-card" onClick={notInPrototype}>
          <span className="nbh-card__icon nbh-card__icon--warm"><ConfettiIcon size={22} /></span>
          <span className="nbh-card__text">
            <span className="t-body-strong">Christmas carols at the clubhouse</span>
            <span className="t-caption t-muted">Sat 19 Dec, 7 pm · Cultural committee</span>
          </span>
        </Card>
      </Screen>
      <TabBar
        layoutId="nbh-tab"
        active="home"
        onChange={(k) => { if (k !== 'home') notInPrototype() }}
        items={[
          { key: 'home', label: 'Home', icon: HouseIcon },
          { key: 'community', label: 'Community', icon: UsersThreeIcon },
          { key: 'services', label: 'Services', icon: StorefrontIcon },
          { key: 'account', label: 'Account', icon: UserCircleIcon },
        ]}
      />
    </div>
  )
}
