import { useLocation, useNavigate } from 'react-router'
import { Button, EmptyState, Screen, TopBar } from '../../ui'
import { useBack } from './nav'

/** Screens that later steps build. Keeps every link in the prototype landing somewhere honest. */
export function RoutePending() {
  const loc = useLocation()
  const back = useBack()
  const navigate = useNavigate()
  return (
    <Screen top={<TopBar title="Hood Library" onBack={back} />}>
      <EmptyState
        art="shelf"
        title="This screen is on its way"
        body={`${loc.pathname} is built in a later step. Everything here is a working prototype, one module at a time.`}
        action={<Button variant="secondary" size="M" onClick={() => navigate('/library')}>Go to Explore</Button>}
      />
    </Screen>
  )
}
