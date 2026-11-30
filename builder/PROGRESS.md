# Progress log

| Step | Status | Notes |
|---|---|---|
| Setup | Done | Vite + React + TS, iPhone 17 shell, Pages deploy live |
| Foundation (by Claude, chat) | Done | tokens.css, domain types/rules/loan machine (22 tests pass), seed data, copy, demo script, deps in package.json |
| P01 | Done | UI kit (`src/ui/`), device stage (`src/features/stage/`), `/#/kit` design-system page |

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
