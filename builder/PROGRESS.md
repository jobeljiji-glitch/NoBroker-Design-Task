# Progress log

| Step | Status | Notes |
|---|---|---|
| Setup | Done | Vite + React + TS, iPhone 17 shell, Pages deploy live |
| Foundation (by Claude, chat) | Done | tokens.css, domain types/rules/loan machine (22 tests pass), seed data, copy, demo script, deps in package.json |
| P01 | Done | UI kit (`src/ui/`), device stage (`src/features/stage/`), `/#/kit` design-system page |
| P02 | Done | Store + scheduler + simulated clock (`src/store/`), in-phone banners, frame-fit fix, `/#/kit` State debug |

## P01 · Foundations (done)
**Built**
- Global CSS (`src/index.css`): Inter Variable + tokens, reset, brand focus-visible ring, `prefers-reduced-motion`.
- `src/ui/`: all 21 components from 05 §Components, typed, with states: StatusBar/HomeIndicator/DynamicIsland, TopBar (+ large), TabBar, Button (5 variants, L/M/S, loading, disabled) + IconButton + StickyCTA, FilterChip/StatusChip/Tag/BadgePill, Img (soft placeholder when a photo is missing) + Avatar (privacy "hidden" mode), ItemCard (large/compact), PersonRow/OwnerCard/TrustCard (R4 reveal rules), LoanStepper (full/compact, animated), StatusHero, DueRing, DepositCard, Sheet (grabber, 2 snap points, drag) / Dialog / Toast, RangeCalendar (14-day strip + month, booked days, max-days cap), HandoverOption, PhotoCapture (ghost overlay, real camera via getUserMedia, sample fallback), BeforeAfterSlider (pins, keyboard), ChecklistRow, OtpBlock (no rotation, R6), EmptyState (5 line illustrations) + Skeleton, AskCard, BundleCard, CategoryTile, NotificationRow, LockScreenPush, GuardTabletCard (code pad, wrong-code shake, photo step, bilingual). Extras: Screen, Section, Card, ListRow, InfoRow, Segmented, Switch, Divider.
- `Surface`: each phone is its own surface; sheets, dialogs and toasts portal into it (never over the page). `--safe-top/--safe-bottom` = 59/34 in the frame, `env()` full screen.
- Stage (R12): ≥ 1280 two scaled iPhone 17 frames (Riya `/`, Srinivasan `/library/loans?tab=lending`), each its own `MemoryRouter`, role labels, demo panel 360 px. 768–1279 one frame + role switcher (Riya/Srinivasan/Ramesh) with hand-off animation, routed by the URL hash. < 768 full screen + floating "Demo" pill → bottom-sheet panel. `/#/kit` and `/#/wireframes` are full-page (App picks by hash; routers are never nested).
- Demo panel (P12 fills it): concept label, role switcher, chapter list, lock-screen push, working guard tablet, links to kit/wireframes, **Reset demo** (clears `hood-library-v1`).
- `/#/kit`: sticky section nav, foundations (colours, type, radius, elevation, spacing) and every component in all states, interactive.
- `src/lib/dateKeys.ts` (IST day keys) + 8 new tests (calendar range logic). **30 tests pass.**
- Checked in Chrome at 1440×900, 1024×768, 440, 402 and 360 px wide: no horizontal scroll, no console errors; independent routers confirmed (tapping in Riya's phone leaves Srinivasan's and the URL alone).

**Temporary / left for later**
- Phone content is P01 preview screens (`src/features/stage/previews.tsx`): NBH home lookalike, Srinivasan's Lending tab, guard view. **P04 replaces them**, routes in `PhoneRoutes.tsx`.
- Status bar time is static (`CLOCK_START`, 18:40). P02 wires `useClock()`.
- No photos yet (P03): cards show a designed hatched placeholder; the kit's camera and slider use illustrated stand-ins (`features/kit/kitArt.ts`).
- `/#/wireframes` is a placeholder for P13. Demo chapters are display-only until P12.

**Known issues**
- Main JS chunk ~645 kB (Phosphor + motion); fine for the demo, revisit in P14 (manualChunks).
- 4 oxlint `only-export-components` warnings (hooks/helpers exported next to components). Harmless.

## P02 · Store, scheduler and simulated clock (done)
**Built**
- **Frame fit fix:** the stage now measures its own root element (`useElementSize`, ResizeObserver + visualViewport) instead of `window.innerHeight` read once at load, and the root is locked to `100dvh` with `overflow: hidden`. `fitScale()` fits frame + role label with 24 px on every side, floored to 3 decimals. Verified in Chrome: frame bottom = window height − 24 px at 1440×900, 1440×789, 1440×700, 1280×720, 1024×700/768 and 1920×1080 (two-phone and one-phone layouts); 402 and 360 px wide have no horizontal scroll.
- `src/store/world.ts`: `HoodData` (clock, society, residents, items, loans, asks, notifications, fired, seq, prefs), `initialData()` from the seed, `notify()`, `putLoan()` (applies outcome stats when a loan closes) and the **scheduler** `runScheduler()`: expire after 3 h + backup-owner suggestion (E10), desk/doorstep no-show (E17), auto-release 24 h after return (R14), owner drop reminder at 19:00 the evening before (R5), due-soon (12 h), overdue day 1 (borrower) and day 3 (borrower + owner). Each nudge fires once (`fired` keys); jumping straight past day 3 skips the day-1 nudge. Events are stamped with the time they were really due, not the time the jump landed.
- `src/store/actions.ts`: pure `(data, …args) → [data, result]` actions wrapping only `loanMachine.ts`/`rules.ts`: `requestLoan` (canBorrow + handoverAllowed + isRangeFree, instant book), `approve`, `decline` (anonymous to the borrower), `cancel`, `drop` (assigns `LIB-<tower><n>`), `pickup` (new marks → owner notified), `requestExtension` (auto approve / polite deny with the next booking / pending for the owner), `decideExtension`, `reportProblem`, `returnItem`, `collect`, `release`, `reportIssue`, `respondToIssue`, `resolveIssue`, `createAsk` (reach estimate, matches), `replyToAsk`, `publishItem` (new or lazy → listed, optionally answering an Ask), `tickStarter`, `pauseItem`, `sendSticker`, `markRead`, `advanceClock`, `jumpTo`, `nextMoment`. Code actions return `{ ok: false, error: 'CODE_MISMATCH' }` instead of throwing.
- `src/store/useHood.ts`: zustand + persist (`hood-library-v1`, version 2, old shapes reset to seed) + `reset()`. New notifications are emitted as banner events (`src/store/banners.ts`). Ask replies are simulated with real timers at 3 s and 6 s (best two matching owners); reset clears pending timers. `createHoodStore()` gives tests a fresh non-persisted store.
- `src/store/hooks.ts`: `useClock`, `useMe(role)`, `useResident`, `useItem`, `useLoan`, `useLoansFor(id, side)`, `useAvailability`, `useCanBorrow`, `useNotifications`, `useUnreadCount`, `useClockTicker` (simulated clock runs 1 min per real minute unless paused).
- New pure rules (in `rules.ts`): `shortName`, `autoExtension`, `findBackup`, `matchAsk`, `applyOutcome` (forgiving stats: on-time, clean returns, private late/no-show/issue counts), `nextShelfSlot`, `dropReminderAt`. All notification copy lives in `copy.notify`.
- Seed: `Item.short` (copy names), `Item.starterKey`, two lazy stud finders (Srinivasan, Deepak) so the "stud finder" search stays empty but asking gets replies (chapter 1.2), and a lived-in seed inbox.
- Stage: status bars show the simulated clock; each phone shows **in-app banners** for its own person (`PhoneBanner`; tap → opens the link, marks read). Reset demo clears the store too.
- `/#/kit` → **State debug**: clock (pause/run, +1 h, +1 day, next moment, preset jumps, custom IST jump), "Book drill as Riya", "Riya asks for a stud finder", loans table (status chip, dates, deposit, all 4 codes, last event, next-step button) and the latest notifications.
- Tests: **52 pass** (22 domain + 8 calendar + 22 store: booking, codes, shelf slots, new marks, drop reminder once, expiry + backup, real event timestamps, no-show, due-soon/overdue 1/overdue 3 once each, auto-release + stats, auto/denied/pending extensions, Ask replies with fake timers, reset cancels replies, publish from an Ask, starter ticks).

**Left for later / notes**
- Phone screens are still the P01 previews reading seed data; P04+ switches screens to the hooks. The demo panel's chapters, lock-screen card and guard tablet are still static (P12 wires them to the store and adds the panel clock).
- **Decide in P07/P12:** the drill is `instant_reliable` and Riya is reliable (3/3), so booking the drill is *instant*, while demo step 2.3 has Srinivasan approve it. Either set the drill to manual approval or rewrite 2.3 as "instant book, Srinivasan just gets told".
- The simulated clock ticks in real time by default (so the seeded projector request lapses at 20:20 if the demo is left open ~100 min). Pause it from `/#/kit` or via `setClockRunning(false)`.

**Known issues**
- Main JS chunk ~680 kB (unchanged; P14).
- Same 4 oxlint `only-export-components` warnings as P01.
