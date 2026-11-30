import clsx from 'clsx'
import './statusbar.css'

/** iOS-style status bar, shown only inside the device frame. Time comes from the simulated clock. */
export function StatusBar({ time = '18:40', tone = 'dark', battery = 0.82 }: { time?: string; tone?: 'dark' | 'light'; battery?: number }) {
  return (
    <div className={clsx('statusbar', tone === 'light' && 'statusbar--light')} aria-hidden>
      <span className="statusbar__time tnum">{time}</span>
      <span className="statusbar__right">
        <Signal />
        <Wifi />
        <Battery level={battery} />
      </span>
    </div>
  )
}

function Signal() {
  return (
    <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor">
      <rect x="0" y="8" width="3" height="4" rx="1" />
      <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
      <rect x="10" y="3" width="3" height="9" rx="1" />
      <rect x="15" y="0" width="3" height="12" rx="1" />
    </svg>
  )
}
function Wifi() {
  return (
    <svg width="17" height="12" viewBox="0 0 17 12" fill="currentColor">
      <path d="M8.5 2.4c2.3 0 4.4.9 6 2.4l1.2-1.2A10.2 10.2 0 0 0 8.5.7 10.2 10.2 0 0 0 1.3 3.6l1.2 1.2a8.5 8.5 0 0 1 6-2.4Z" />
      <path d="M8.5 5.8c1.4 0 2.6.5 3.6 1.4l1.2-1.2a6.8 6.8 0 0 0-9.6 0l1.2 1.2a5.1 5.1 0 0 1 3.6-1.4Z" />
      <path d="M8.5 9.1c.5 0 .9.2 1.2.5L8.5 10.9 7.3 9.6c.3-.3.7-.5 1.2-.5Z" />
    </svg>
  )
}
function Battery({ level }: { level: number }) {
  return (
    <svg width="27" height="13" viewBox="0 0 27 13" fill="none">
      <rect x="0.5" y="0.5" width="23" height="12" rx="3.8" stroke="currentColor" opacity=".35" />
      <rect x="2" y="2" width={Math.max(2, 20 * level)} height="9" rx="2.5" fill="currentColor" />
      <path d="M25 4.5v4a2.2 2.2 0 0 0 0-4Z" fill="currentColor" opacity=".4" />
    </svg>
  )
}

export function HomeIndicator({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  return <div className={clsx('home-indicator', tone === 'light' && 'home-indicator--light')} aria-hidden />
}

export function DynamicIsland() {
  return <div className="dynamic-island" aria-hidden><span className="dynamic-island__cam" /></div>
}
