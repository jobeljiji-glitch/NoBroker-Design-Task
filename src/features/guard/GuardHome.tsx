import { InfoIcon } from '@phosphor-icons/react'
import { Screen, TopBar } from '../../ui'
import { GuardDesk } from './GuardDesk'

/** The guard's phone: the existing NoBrokerHood guard app with Library handovers in Parcels (R7). P08 adds the full flow. */
export function GuardHome() {
  return (
    <Screen tone="soft" top={<TopBar title="Guard app" subtitle="Tower B desk · Ramesh Pawar" />}>
      <GuardDesk />
      <p className="t-caption t-muted guard-home__note"><InfoIcon size={14} /> Residents read their code from the app. Enter it, take one photo, done.</p>
    </Screen>
  )
}
