import { create } from 'zustand'
import type { DemoRole } from '../../domain/types'

/** Session flag: the welcome card was answered in this tab (P15 A1: "remember the choice for the session"). */
export const WELCOME_KEY = 'hood-welcome-seen'

const seen = () => { try { return sessionStorage.getItem(WELCOME_KEY) === '1' } catch { return false } }
const deepLinked = () => /[?&]step=/.test(window.location.hash)

interface CoachUi {
  welcome: boolean
  minimised: boolean
  sheetOpen: boolean
  /** Full-screen "Meanwhile, on Srinivasan's phone…" card (single-phone layouts). */
  handoff: DemoRole | null
  set: (p: Partial<Omit<CoachUi, 'set'>>) => void
}

/** Transient UI state of the guided demo (not persisted). */
export const useCoachUi = create<CoachUi>((set) => ({
  welcome: !seen() && !deepLinked(),
  minimised: false,
  sheetOpen: false,
  handoff: null,
  set: (p) => set(p),
}))

export function markWelcomeSeen(): void {
  try { sessionStorage.setItem(WELCOME_KEY, '1') } catch { /* private mode: show again next time */ }
  useCoachUi.getState().set({ welcome: false })
}
