/**
 * Hood Library store: zustand + persist (localStorage `hood-library-v1`).
 * Every action delegates to a pure function in ./actions (which wraps the loan
 * machine and rules), commits the new data, and announces new notifications as
 * in-app banners. The clock is simulated: nothing here reads Date.now().
 */
import { create } from 'zustand'
import { createStore } from 'zustand/vanilla'
import { persist } from 'zustand/middleware'
import type { DemoRole, Issue, Notification, PhotoCheck, ResolutionKind } from '../domain/types'
import * as A from './actions'
import { emitBanner } from './banners'
import { initialData, type HoodData } from './world'
import { LAZY_PHOTOS } from '../data/seed'

export const STORAGE_KEY = 'hood-library-v1'
/** Simulated Ask replies arrive after these real-time delays (demo feel). */
export const ASK_REPLY_DELAYS_MS = [3000, 6000] as const
/** …and the first one finishes a quick listing (photos) after this. */
export const ASK_LISTING_DELAY_MS = 9000

export interface HoodActions {
  requestLoan: (i: A.RequestInput) => A.Result<{ loanId: string; instant: boolean }>
  approve: (loanId: string) => A.Result
  decline: (loanId: string, reason?: string) => A.Result
  cancel: (loanId: string, by: 'borrower' | 'owner', note?: string) => A.Result
  drop: (loanId: string, code: string, guardPhoto?: string) => A.Result<{ shelfSlot: string }>
  pickup: (loanId: string, code: string, check?: PhotoCheck) => A.Result
  savePickupCheck: (loanId: string, check: PhotoCheck) => A.Result
  saveReturnCheck: (loanId: string, check: PhotoCheck) => A.Result
  sendMessage: (loanId: string, fromId: string, text: string) => A.Result
  escalate: (loanId: string) => A.Result
  switchToDoorstep: (loanId: string) => A.Result
  requestExtension: (loanId: string, newTo: string) => A.Result<{ decision: A.ExtensionOutcome; message: string }>
  decideExtension: (loanId: string, approve: boolean, reason?: string) => A.Result
  reportProblem: (loanId: string, note: string) => A.Result
  returnItem: (loanId: string, code: string, check?: PhotoCheck, guardPhoto?: string) => A.Result
  collect: (loanId: string, code: string) => A.Result
  release: (loanId: string) => A.Result
  reportIssue: (loanId: string, issue: Omit<Issue, 'raisedAt'>) => A.Result
  respondToIssue: (loanId: string, response: 'accepted' | 'disputed' | 'offered_fix', note?: string) => A.Result
  resolveIssue: (loanId: string, kind: ResolutionKind, depositPercent: number, decidedBy: 'owner' | 'borrower' | 'support') => A.Result
  createAsk: (i: A.AskInput) => A.Result<{ askId: string; matches: { ownerId: string; itemId: string }[] }>
  replyToAsk: (askId: string, residentId: string, itemId?: string) => A.Result
  matchAskReply: (askId: string, itemId: string) => A.Result
  closeAsk: (askId: string) => A.Result
  publishItem: (input: A.PublishInput, fromAskId?: string) => A.Result<{ itemId: string }>
  tickStarter: (residentId: string, key: string) => A.Result<{ ticked: boolean }>
  pauseItem: (itemId: string, paused: boolean) => A.Result
  setAway: (itemId: string, range?: { from: string; to: string }) => A.Result
  removeItem: (itemId: string) => A.Result
  sendSticker: (loanId: string, sticker: A.Sticker) => A.Result
  markRead: (target: string | { to: string }) => A.Result
  advanceClock: (ms: number) => A.Result
  jumpTo: (iso: string) => A.Result
  /** Jump to the next scheduled moment (demo panel). Fails when nothing is scheduled. */
  skipToNextMoment: () => A.Result<{ at: string }>
  setClockRunning: (on: boolean) => void
  setRole: (role: DemoRole) => void
  addRecentSearch: (residentId: string, q: string) => void
  setUpiFallback: (on: boolean) => void
  setDemo: (p: { step?: string; mode?: 'guided' | 'free' }) => void
  reset: () => void
}
export type HoodState = HoodData & HoodActions

const DATA_KEYS: (keyof HoodData)[] = ['clock', 'society', 'residents', 'items', 'loans', 'asks', 'notifications', 'fired', 'seq', 'prefs']
export const pickData = (s: HoodData): HoodData =>
  Object.fromEntries(DATA_KEYS.map((k) => [k, s[k]])) as unknown as HoodData

/** Pending simulated Ask replies (cleared on reset). */
const timers = new Set<ReturnType<typeof setTimeout>>()

type SetFn = (partial: Partial<HoodState>) => void
type GetFn = () => HoodState

function hoodCreator(set: SetFn, get: GetFn): HoodState {
  /** Commit new data and announce notifications that weren't there before. */
  const commit = (next: HoodData) => {
    const before = new Set(get().notifications.map((n) => n.id))
    set(next)
    next.notifications.filter((n: Notification) => !before.has(n.id)).reverse().forEach(emitBanner)
  }
  /** Wrap a pure action: run it on the current data, commit if anything changed. */
  const wrap = <Args extends unknown[], R>(fn: (d: HoodData, ...args: Args) => [HoodData, R]) => (...args: Args): R => {
    const cur = pickData(get())
    const [next, result] = fn(cur, ...args)
    if (next !== cur) commit(next)
    return result
  }

  const createAsk = wrap(A.createAsk)

  return {
    ...initialData(),
    requestLoan: wrap(A.requestLoan),
    approve: wrap(A.approve),
    decline: wrap(A.decline),
    cancel: wrap(A.cancel),
    drop: wrap(A.drop),
    pickup: wrap(A.pickup),
    savePickupCheck: wrap(A.savePickupCheck),
    saveReturnCheck: wrap(A.saveReturnCheck),
    sendMessage: wrap(A.sendMessage),
    escalate: wrap(A.escalate),
    switchToDoorstep: wrap(A.switchToDoorstep),
    requestExtension: wrap(A.requestExtension),
    decideExtension: wrap(A.decideExtension),
    reportProblem: wrap(A.reportProblem),
    returnItem: wrap(A.returnItem),
    collect: wrap(A.collect),
    release: wrap(A.release),
    reportIssue: wrap(A.reportIssue),
    respondToIssue: wrap(A.respondToIssue),
    resolveIssue: wrap(A.resolveIssue),
    createAsk: (input) => {
      const r = createAsk(input)
      if (r.ok) {
        // Simulated neighbours: the best two matches reply after 3 s and 6 s (real time).
        r.matches.slice(0, ASK_REPLY_DELAYS_MS.length).forEach((m, i) => {
          const t = setTimeout(() => { timers.delete(t); get().replyToAsk(r.askId, m.ownerId, m.itemId) }, ASK_REPLY_DELAYS_MS[i])
          timers.add(t)
        })
        // The first neighbour "adds photos" (60-second listing) a few seconds later, if photos exist for the demo.
        const top = r.matches[0]
        const it = top && get().items.find((x) => x.id === top.itemId)
        const photos = it && LAZY_PHOTOS[it.id]
        if (it && it.status === 'lazy' && photos) {
          const t = setTimeout(() => {
            timers.delete(t)
            const cur = get().items.find((x) => x.id === it.id)
            if (cur?.status === 'lazy') get().publishItem({ id: cur.id, ownerId: cur.ownerId, title: cur.title, category: cur.category, estValue: cur.estValue, photos }, r.askId)
          }, ASK_LISTING_DELAY_MS)
          timers.add(t)
        }
      }
      return r
    },
    replyToAsk: wrap(A.replyToAsk),
    matchAskReply: wrap(A.matchAskReply),
    closeAsk: wrap(A.closeAsk),
    publishItem: wrap(A.publishItem),
    tickStarter: wrap(A.tickStarter),
    pauseItem: wrap(A.pauseItem),
    setAway: wrap(A.setAway),
    removeItem: wrap(A.removeItem),
    sendSticker: wrap(A.sendSticker),
    markRead: wrap(A.markRead),
    advanceClock: wrap(A.advanceClock),
    jumpTo: wrap(A.jumpTo),
    skipToNextMoment: () => {
      const at = A.nextMoment(pickData(get()))
      if (!at) return { ok: false, error: 'NOT_FOUND', message: 'Nothing scheduled right now' }
      const r = get().jumpTo(at)
      return r.ok ? { ok: true, at } : r
    },
    setClockRunning: (on) => set({ prefs: { ...get().prefs, clockRunning: on } }),
    setRole: (role) => set({ prefs: { ...get().prefs, currentRole: role } }),
    setUpiFallback: (on) => set({ prefs: { ...get().prefs, upiFallback: on } }),
    setDemo: (p) => set({ prefs: { ...get().prefs, ...(p.step !== undefined ? { demoStep: p.step } : {}), ...(p.mode ? { demoMode: p.mode } : {}) } }),
    addRecentSearch: (residentId, q) => {
      const p = get().prefs
      const mine = [q, ...(p.recent?.[residentId] ?? []).filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(0, 5)
      set({ prefs: { ...p, recent: { ...p.recent, [residentId]: mine } } })
    },
    reset: () => {
      timers.forEach(clearTimeout)
      timers.clear()
      set(initialData())
    },
  }
}

/** The app's store (persisted). */
export const useHood = create<HoodState>()(
  persist<HoodState, [], [], HoodData>((set, get) => hoodCreator(set, get), {
    name: STORAGE_KEY,
    version: 3,
    partialize: pickData,
    // Older saved shapes are simply replaced by the seed.
    migrate: () => initialData() as HoodState,
  }),
)

/** A fresh, non-persisted store (tests). */
export const createHoodStore = () => createStore<HoodState>()((set, get) => hoodCreator(set, get))
