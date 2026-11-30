import type { DemoRole } from '../../domain/types'

export interface RoleInfo { id: DemoRole; name: string; role: string; flat: string; initialRoute: string; avatar: string }

/** The three people in the guided demo (R12). */
export const ROLES: Record<DemoRole, RoleInfo> = {
  riya: { id: 'riya', name: 'Riya', role: 'borrower', flat: 'B-1104', initialRoute: '/', avatar: 'img/people/riya.webp' },
  srinivasan: { id: 'srinivasan', name: 'Srinivasan', role: 'owner', flat: 'B-1204', initialRoute: '/library/loans?tab=lending', avatar: 'img/people/srinivasan.webp' },
  ramesh: { id: 'ramesh', name: 'Ramesh', role: 'guard', flat: 'Tower B desk', initialRoute: '/guard', avatar: 'img/people/ramesh.webp' },
}
export const ROLE_ORDER: DemoRole[] = ['riya', 'srinivasan', 'ramesh']

/** Stage layout by viewport width (R12). */
export type StageLayout = 'dual' | 'single' | 'mobile'
export const layoutFor = (w: number): StageLayout => (w >= 1280 ? 'dual' : w >= 768 ? 'single' : 'mobile')

/** Device outer size (screen 402×874 + 12 px bezel). */
export const FRAME_W = 426
export const FRAME_H = 898
