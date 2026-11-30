import { useMemo } from 'react'
import { useNavigate } from 'react-router'
import type { Icon } from '@phosphor-icons/react'
import { ChatsCircleIcon, ClockIcon, HandshakeIcon, MegaphoneIcon, PackageIcon, SealCheckIcon, WrenchIcon } from '@phosphor-icons/react'
import type { Notification } from '../../domain/types'
import { dayKey } from '../../lib/dateKeys'
import { day, time } from '../../lib/format'
import { useClock, useNotifications } from '../../store/hooks'
import { useHood } from '../../store/useHood'
import { Button, EmptyState, NotificationRow, Screen, TopBar } from '../../ui'
import { useBack } from '../shell/nav'
import { useMeHere } from '../shell/phoneRole'

type Tone = 'brand' | 'share' | 'info' | 'warning'

/** Icon + tone from what the notification is about (status = icon + text + colour). */
function look(n: Notification): { icon: Icon; tone: Tone } {
  const t = n.title.toLowerCase()
  if (n.kind === 'ask') return { icon: ChatsCircleIcon, tone: 'share' }
  if (n.kind === 'offer') return { icon: WrenchIcon, tone: 'info' }
  if (n.kind === 'system') return { icon: MegaphoneIcon, tone: 'info' }
  if (/\bdue\b|late|overdue|would like/.test(t)) return { icon: ClockIcon, tone: 'warning' }
  if (/desk|drop|collect/.test(t)) return { icon: PackageIcon, tone: 'share' }
  if (/released|approved|booked|yours/.test(t)) return { icon: SealCheckIcon, tone: 'share' }
  return { icon: HandshakeIcon, tone: 'brand' }
}

const DAY_MS = 86_400_000

/** Notifications inbox, grouped Today / Yesterday / Earlier by the simulated IST day. */
export function NotificationsScreen() {
  const navigate = useNavigate()
  const back = useBack()
  const me = useMeHere()
  const now = useClock()
  const all = useNotifications(me.id)
  const unread = all.filter((n) => !n.read).length

  const groups = useMemo(() => {
    const today = dayKey(now)
    const yesterday = dayKey(new Date(Date.parse(now) - DAY_MS).toISOString())
    const out: { label: string; items: Notification[] }[] = [
      { label: 'Today', items: [] }, { label: 'Yesterday', items: [] }, { label: 'Earlier', items: [] },
    ]
    for (const n of [...all].sort((a, b) => Date.parse(b.at) - Date.parse(a.at))) {
      const k = dayKey(n.at)
      out[k === today ? 0 : k === yesterday ? 1 : 2].items.push(n)
    }
    return out.filter((g) => g.items.length > 0)
  }, [all, now])

  const open = (n: Notification) => {
    useHood.getState().markRead(n.id)
    navigate(n.link)
  }

  return (
    <Screen
      top={
        <TopBar
          title="Notifications"
          onBack={back}
          right={unread ? <Button variant="tertiary" size="S" onClick={() => useHood.getState().markRead({ to: me.id })}>Read all</Button> : undefined}
        />
      }
    >
      {groups.length === 0 && <EmptyState art="bell" title="No notifications yet" body="Requests, reminders and replies to your Asks show up here." />}
      {groups.length > 0 && unread === 0 && <p className="notif-caught"><SealCheckIcon size={16} weight="fill" /> You're all caught up</p>}
      {groups.map((g) => (
        <section key={g.label} className="notif-group">
          <h2 className="t-micro t-muted notif-group__label">{g.label}</h2>
          <div className="notif-group__card">
            {g.items.map((n) => {
              const l = look(n)
              return (
                <NotificationRow
                  key={n.id}
                  icon={l.icon}
                  tone={l.tone}
                  title={n.title}
                  body={n.body}
                  time={g.label === 'Earlier' ? day(n.at) : time(n.at)}
                  unread={!n.read}
                  onClick={() => open(n)}
                />
              )
            })}
          </div>
        </section>
      ))}
    </Screen>
  )
}
