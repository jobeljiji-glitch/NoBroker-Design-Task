import type { ReactNode } from 'react'
import { DynamicIsland, HomeIndicator, StatusBar, Surface } from '../../ui'
import { FRAME_H, FRAME_W } from './roles'

/**
 * iPhone 17 frame (402×874 screen, 55 px screen radius) scaled to `scale`.
 * The outer box takes the scaled size so layout stays honest.
 */
export function DeviceFrame({ children, scale = 1, time = '18:40', label, focused }: { children: ReactNode; scale?: number; time?: string; label?: ReactNode; focused?: boolean }) {
  return (
    <div className="device-slot">
      {label && <div className="device-label">{label}</div>}
      <div className="device-box" style={{ width: FRAME_W * scale, height: FRAME_H * scale }}>
        <div className={`device${focused ? ' is-focused' : ''}`} style={{ transform: `scale(${scale})` }}>
          <span className="device__btn device__btn--action" aria-hidden />
          <span className="device__btn device__btn--vol1" aria-hidden />
          <span className="device__btn device__btn--vol2" aria-hidden />
          <span className="device__btn device__btn--power" aria-hidden />
          <div className="device__screen">
            <Surface framed>
              <StatusBar time={time} />
              <DynamicIsland />
              {children}
              <HomeIndicator />
            </Surface>
          </div>
        </div>
      </div>
    </div>
  )
}
