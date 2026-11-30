# Progress log

| Step | Status | Notes |
|---|---|---|
| Setup | Done | Vite + React + TS, iPhone 17 shell, Pages deploy live |
| Foundation (by Claude, chat) | Done | tokens.css, domain types/rules/loan machine (22 tests pass), seed data, copy, demo script, deps in package.json |
| P01 | Done | UI kit (`src/ui/`), device stage (`src/features/stage/`), `/#/kit` design-system page |
| P02 | Done | Store + scheduler + simulated clock (`src/store/`), in-phone banners, frame-fit fix, `/#/kit` State debug |
| P03 | Done | Item photos, avatars, stickers, empty-state art, `public/img/CREDITS.md` |
| P04 | Done | NBH home, Library tabs + stack transitions, notifications inbox, banners, role switcher in store, demo-panel clock, live guard desk |
| P05 | Done | Explore (bundles, asking strip, pull-to-refresh), search + filters + E1, category, bundle multi-pick, item detail (all variants), owner sheet |
| P07 | Done | Book (dates/handover/slots/need-it-now), review + deposit + UPI mock and E12 fallback, loan detail both sides, approve/decline/suggest, E10/E14/E15 |
| P08 | Done | Desk drop via guard, pickup check (ghost photos, All there, marks), pickup code, handover + success, doorstep code entry, E16/E18/E20/E23 |
| P09 | Done | Due ring, extend (E24/E25), problem (E26), templated messages, return check + before/after, guard return/collect, owner review + release, closed screen, stickers |
| P06 | Done | Ask composer + reach preview, Ask live (radar, anonymous replies, quick listing → book), R10 Ask tab sections, E8 thank-you, stud finder photos |
| P10 | Done | Starter-30, quick listing (photos/details/rules/when/preview) from an Ask or a tick, E6 block, shelf + ticked-not-listed + earnings, pause/away/remove |
| P11 | Done | 14 one-click edge-case scenarios in the panel, E32 damage ladder (let go → fix → deposit preset → neutral review), E26/E30 owner states, phone nav bus |
| P12 | Done | Guided demo runner + panel (22 steps, Do it for me, ←/→, #/?step=, focus/dim, lock-screen previews, guard emphasis), Free explore, Research in 60 s, GitHub |
| P14 | Done | Perf (lazy screens + LazyMotion + boot screen), reduced motion, 44 px targets, responsive sweep 360–440, copy fixes, new og.png, README; final guided runs clean |
| P15 | Done | Onboarding demo (welcome card, coach-mark bubbles, hand-off cards, Demo strip), lender-approved extensions, read-only availability, desk/doorstep slot copy, "Can you help?", tab roots, new Profile, brand-red CTAs |
| P03 | Done | P03 done: 64 images from Wikimedia Commons (credits in public/img/CREDITS.md), illustrated avatars; drill and sewing text matched to photos. |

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
- ~~Decide in P07/P12: drill instant vs manual~~ → decided in P04: drill is `manual` (demo 2.3), Deepak's tool kit is `instant_reliable` (instant-book badge still shows).
- The simulated clock ticks in real time by default (so the seeded projector request lapses at 20:20 if the demo is left open ~100 min). Pause it from `/#/kit` or via `setClockRunning(false)`.

**Known issues**
- Main JS chunk ~680 kB (unchanged; P14).
- Same 4 oxlint `only-export-components` warnings as P01.

## P04 · Shell, navigation, notifications (done)
**Built**
- **Decision applied:** drill approval → `manual` (demo step 2.3: Srinivasan approves); Deepak's 46-piece tool kit → `instant_reliable` so instant book still appears. Tests updated (store `bookDrill()` now requests + approves; new tests for the manual drill and instant tool kit). **53 tests pass.**
- `src/features/shell/`: `PhoneApp` (one phone: role context, `LayoutGroup` per phone, routes, banner), `ScreenStack` (iOS push/pop slide, modal slide-up for book/ask-new/lend flows, tab roots share one screen so tabs crossfade; per-phone history depth so Back works in MemoryRouter phones; scroll memory restored on back and on tab switch), `nav.ts` (presentation per route, `useBack(fallback)`), `LibraryTabs` (Explore · Ask · My Loans · Profile; My Loans badge = requests + extension asks waiting on me, Ask badge = open Asks I can answer, R10), `BellButton` (unread dot), `PhoneBanner` (slides down, swipe up to dismiss, tap opens + marks read), `RoutePending`.
- `features/home/NbhHome`: NoBrokerHood-style home: society switcher, IST date + greeting from the simulated clock, featured **Library NEW** tile (brand tint, "Borrow from neighbours · 26 things to borrow", item thumbnails), 6 static modules (toast "Part of NoBrokerHood. Not in this prototype."), contextual card (Riya: borrow strap; Srinivasan: "2 neighbours are asking for things you have"), notices, static NBH tab bar.
- First versions of the tab roots on live store data (later prompts deepen them): Explore (search entry, "Ready at your desk today" with owners anonymous per R4 via `ownerDisplay()`, category grid, Ask CTA), Ask (You can help / Your Asks / Other Asks), My Loans (Borrowing | Lending via `?tab=`, Needs you / Active / Past, `LoanCard` with status chip + compact stepper, R4 wording in `loanView.ts`), Profile (TrustCard, saved-for-neighbours, shelf, settings, concept label).
- Notifications inbox: Today / Yesterday / Earlier by IST day, icon + tone per type, unread dots, Read all, tap → link.
- Role: `prefs.currentRole` in the store (persist version 3). ≥ 1280: switcher focuses a phone (label ring; tapping a phone focuses it). 768–1279 and mobile: switcher swaps the phone and each role keeps its own route. Ramesh = guard app.
- Demo panel: concept label, role switcher, **simulated clock** (day + time, run/pause, +1 h, +1 day, Next moment with its time), chapters placeholder, off-screen person's lock-screen push (single/mobile), **live guard desk** (`features/guard/GuardDesk`: drop/pickup/return/collect tasks for Tower B from the store, real codes, actions on confirm), links, Reset.
- `GuardTabletCard` keeps a snapshot of the task it's handling, so the "Received" confirmation survives the task leaving the list.
- Tab bar active pill is a scale-in pill instead of a shared `layoutId` (shared layout drifted during screen slides).
- Dev only: `window.__hood` exposes the store for automated browser checks.
- Checked with headless Chromium at 1440×900 (two phones: Riya's request → banner + badge + "Needs you" on Srinivasan's phone live), 1024×768 (role switch Riya → Srinivasan → Ramesh), 402×874 and 360×800 (home, all tabs, bell → inbox): no horizontal scroll, no console errors.

**Known issues / left**
- Item, loan, search, category, Ask detail routes still land on `RoutePending` (P05–P10).
- Lock-screen push in the panel shows the latest unread for the off-screen person only (P12 does guided pushes).

## P05 · Discover (done)
**Built**
- `src/domain/discover.ts` (+14 tests, **67 pass**): search with word-prefix matching and synonym groups ("drilling machine" ↔ drill, gadda ↔ mattress…), availability labels (Available today / From Sun / Available on your dates / Available from Tue / Away till …), filters (dates, free only, desk handover, my tower), sort (nearest tower, most lent), category guess for the E1 reach line.
- Explore: search entry, "Ready at your desk today" (desk-handover items free for the next day, my tower first), moment bundles row, category grid with counts, "Neighbours are asking" Ask cards (I have one), Ask-the-society card, pull-to-refresh with a one-off skeleton shimmer.
- Search (`/library/search?q=&from=&to=`): instant results while typing, filter chips with a date sheet (month calendar), sort toggle, recent searches (store `prefs.recent`, per resident), popular chips, "nothing matches these filters" vs **E1** empty state ("Nobody's listed a stud finder yet" → Ask the society with the query and dates prefilled, "34 neighbours own tools").
- Category page with filters and an "Away for now" section (E3 paused items are hidden from Explore and search, reachable here).
- Bundle page: collage, the moment copy, multi-pick list (free items preselected), deposit total, "N owners each approve their own" → `/library/item/<first>/book?items=a,b,c&from=&to=` (P07 books them together).
- Item detail: swipe carousel with dots/counter and known-mark pins, condition/size/price/instant tags, availability strip calendar (booked/away days greyed) that writes `from/to` to the URL (**R3**: carried into booking), owner card → **owner sheet** (R4: "A neighbour in Tower B", tenure, times lent, usual reply, badges, also-lends grid; never name/face/flat before approval), rule rows, what's included, owner note + known marks, hygiene note, **R13 "Or get it done"** offer matched by tags, similar items. Variants: available, **E2** booked on your dates (notice + "Try from Sun" + notify-me bell), **E4** restricted (polite reason, no calendar or CTA, alternatives), **E3** paused ("The owner is away till Sat, 12 Dec"), paid (₹199/day, total for chosen days in the CTA), bulky (doorstep only, reason), hygiene, own item.
- Seed: badminton set is Tower D only (E4 for Riya); Ticket to Ride is paused till 12 Dec (E3).
- Mobile Demo pill moved to the right edge (it covered sticky CTAs).
- Checked at 360×800 (all variants, sheets), 402×874 and 1440×900: no overflow, no console errors.

**Decisions**
- Availability wording is "Available …" so it never reads as a price next to the "Free" tag.
- E3 copy says "The owner is away" (not the name) to keep R4 consistent.

**Known issues / left**
- Booking flow routes (`/book`) land on RoutePending until P07.

## P07 · Booking (done)
**Built**
- `src/domain/booking.ts` (+8 tests, **75 pass**): default plan (R3: dates from the search/item calendar, else next weekend; desk preselected unless the item is L; earliest open slot; first free window if those dates are taken), slots per mode with an hour's notice, "Need it now" (doorstep, an hour from now), desk hours and availability checks via `handoverAllowed` / `isRangeFree`.
- **Book** (`/library/item/:id/book`, slides up): month calendar (booked/away greyed, "3 days max"), handover cards (desk recommended with the owner's tower desk; doorstep; desk disabled with the reason for L items or urgent), "Need it now?" toggle, pickup slot chips, return-by line, note. Bundles (`?items=`) book several items for the same dates (smallest max-days applies).
- **Review** (`/review`): items with "Owner approves" / "Instant" tags, dates, place (flat hidden until a yes), rent × days for paid items, DepositCard + ledger, "How you're protected", one consent line (R3, no checkbox), CTA "Request to borrow" / "Book instantly" with the instant badge ("returned on time 3/3"). Bundle L items go doorstep automatically.
- **UPI mock**: account chooser (HDFC supports Reserve Pay; SBI doesn't), 6-dot PIN pad (any digits), success tick. **E12** fallback (SBI, or the demo panel's "Bank without Reserve Pay" switch): "Pay ₹800 now, refunded automatically within 24 h of return" / "Choose another UPI app". Loans record `depositMode: 'pay_refund'`.
- **Loan detail** (`/library/loan/:id`, also `/library/lend/request/:id` from the owner's push): status hero per state × side (`loanStory.ts`), drop code for the owner (R6), stepper with times, details, counterpart (D15/R4: borrower sees the owner only after a yes), deposit, timeline (declines anonymous), help.
- **Owner request card** (R4): "Riya · Tower B", "New resident · 4 weeks · Tenant · verified flat" (E5, neutral), private record "Returned on time 3/3", badges, note → **Approve** / **Decline** (optional private reason; "Riya won't see who declined or why") / **Suggest dates** (sent as "the owner suggested", anonymous, one tap to re-request).
- **E9** decline screen: kind copy, owner's suggested dates, 2 alternatives free on the same dates, Ask the society (query + dates prefilled). **E10** lapse after 3 h → backup owner card. **E14** borrower cancel (free before drop; after drop a one-line note). **E15** owner cancel after a yes (dialog with the soft badge note).
- Decline / owner-cancel notifications now open the loan screen (alternatives live there) instead of a search.
- Checked at 1440×900 (Riya requests → Srinivasan's banner + request → Approve → Riya's "Approved!" banner and updated loan, live), 402 and 360 (decline, lapse, fallback, instant book, owner request, decline sheet): no overflow, no console errors.

**Decisions**
- The UPI PIN authorises the block at request time; the block is placed only on approval ("Nothing is held unless they say yes").
- "Suggest other dates" is a decline with a suggestion (keeps R4 anonymity and the simple state machine).
- Stepper labels are 10 px, no wrap, so six steps fit at 360 px.

## P08 · Collect (done)
**Built**
- Store: `savePickupCheck` (the borrower's check is saved before the code is shown, so the guard's "Handed over" keeps it; **new marks and missing parts notify the owner instantly**, R8/E18) and `switchToDoorstep` (E16). Machine `pickup` keeps a saved check. +3 store tests (**78 pass**).
- **Owner drop-off**: drop code card on the owner's loan screen (R6, single use, only shown to them) → **guard desk** (panel card in the two-phone layout, Ramesh's phone otherwise) lists Library tasks with real codes: Drop-off → code → 1 photo → "Received · प्राप्त" + shelf slot (LIB-B1); Pickup → code → "Handed over · सौंप दिया". Wrong code shakes with a calm amber message (E20; was red).
- **Pickup check** (`/library/loan/:id/pickup`, from "I'm at the desk" / "I'm at the door"): 3-step progress header; **photos** per R3 (tools/electronics/outdoor 3, everything else 1) with the owner's photo as a 30 % ghost, corner guides, live camera (`getUserMedia`, rear camera), "Use sample photo" (drill uses the matched pickup photos) and **"Gallery"** file picker (E23), thumbnails auto-advance; **"All there ✓"** in one tap with "Something's missing?" to edit → **E18** dialog (take it, noted / don't take it = free cancel); **marks**: tap the photo to pin (Scratch/Dent/Stain/Crack/Loose part), owner's known marks shown as amber pins (E19); then the **pickup code** with "Waiting for the guard…" → when the loan goes on_loan, **success** with light confetti (≤1.2 s, off with reduced motion), "Return by Mon, 7 Dec at 8 pm" and the owner's tip.
- **Doorstep**: borrower shows/reads the code; the owner taps "Enter Riya's pickup code" (code pad sheet, wrong code shakes) → on loan.
- **E16**: at pickup time with the item not yet dropped: amber "On its way to the desk" + "Switch to doorstep" (owner notified); owner sees "Riya is ready to collect". **E17** no-show uses the P02 scheduler and the closed-state copy.
- Checked at 1440×900 (whole chain: approve → guard drop → Riya check with a new mark → wrong code → right code → "It's yours", owner pushes live) and 360×800 (1-photo item, E18, E16): no console errors.

**Decisions**
- R6 beats 04/P08: codes don't rotate (one single-use code per handover).
- Desktop uses sample photos by default (the shutter opens the camera when available). A real-phone HTTPS check of the live camera is still to do in P14.

## P09 · On loan, extend, return, close (done)
**Built**
- Store: `saveReturnCheck` (kept by the guard's / owner's code entry), `sendMessage` (templated only, lands in the other inbox + timeline). Rules: **EXTENSION_GRACE_DAYS = 1** (see decisions). +3 tests (**81 pass**), incl. the whole desk loop: return → wrong collect code → collect → release → lent 15 → sticker.
- **On loan** (both sides): DueRing from the simulated clock (days/hours/min left or late; amber when due soon/overdue), due line + place, owner's tip. Borrower bar: Extend · Problem · Message + **Return it**. Owner: message; doorstep "Enter Riya's return code"; extension asks get **Extend / Keep date**.
- **Extend sheet**: +1 / +2 days with new due times → auto-approved (E24), polite block by the next booking (E25), or sent to the owner.
- **Report a problem** (E26): reason chips + note → "Thanks for telling us early… Srinivasan has been told."
- **Return check** (`/library/loan/:id/return`): same R3 photo count, ghosted on the *pickup* photos → before/after sliders with known + pickup pins → Cleaned (required for hygiene items, E38) / Charged (battery or tools) / Everything's in the box → return code → guard "Received" (desk) or owner enters it (doorstep) → "Returned. Thank you!" with the auto-release time.
- **Owner**: desk return shows the **collect code** (R6) for the guard; review shows at-pickup vs returned sliders, ticks, the R8 claim rule and the auto-release time; **Looks good · release** / **Issue** (24 h, R14; issue flow lands in P10/P11).
- **Closed** (Riya): "Returned on time", animated deposit counter, private on-time record 4/4, 3 illustrated **stickers** (sent to the owner's inbox, shown on their Profile), private "As described?", impact "You saved about ₹3,200", one dismissible R13 offer.
- Owner deposit card now speaks from the owner's side; closed stepper no longer overshoots.
- Checked at 1440×900 (full loop with the clock: on loan → +1 day auto-extended → return check → guard return → guard collect → review → release → closed → sticker → Srinivasan lent 15) and 360×800: no overflow, no console errors.

**Decisions**
- Demo 4.1 needs "one more day" to auto-approve, but Sat 10:00 → Tue 20:00 is over the drill's 3-day max. Rule: extensions up to **1 day beyond max days** are auto-approved when nobody's booked it (the common ask, and the reason extensions exist); longer ones still go to the owner.
- Deposit auto-release stays at 24 h after return (R14), shown on both sides.

## P06 · Ask the society (done)
**Built**
- Store: `replyToAsk` upgrades an earlier "I have one" to *listed* when the owner adds photos (asker gets "The stud finder is ready to book"); `matchAskReply` (Ask → matched, **E8** other repliers get "Thanks, Riya found one"); `closeAsk`. The simulated first replier finishes a quick listing ~9 s after the Ask (`ASK_LISTING_DELAY_MS`, only when demo photos exist in `LAZY_PHOTOS`). +1 test (**82 pass**).
- **Composer** (`/library/ask/new`, slides up; prefilled from the E1 empty search, query and dates): big text field, suggested category chips (`guessCategory`), dates strip (search dates or next weekend), Happy to pay / Deposit OK switches, live preview "Will reach 34 neighbours who own tools… You won't see who they are", CTA "Ask 34 neighbours", consent-style privacy line.
- **Ask live** (`/library/ask/:id`): radar animation + count-up of neighbours asked, reply cards that spring in, anonymous until matched (**R4**: "A neighbour in Tower B has one", lent N times), "Adding photos…" → photo + "Available on your dates" + **See it and book** (dates carried, R3), Close this Ask, E7 hint after 6 h with no replies. Someone else's Ask shows the lender view: "Lend it" / "Add photos & lend" / "I have one" (→ P10 quick listing).
- **Ask tab** sections per **R10**: You have this · You might have this · Your Asks · Other asks.
- Assets: Bosch GMS 120 stud finder photos (Wikimedia Commons, CC BY-SA 4.0, credited) so the Ask → listing has a real photo; seed stud finder now "Stud, metal and wire detector · Bosch GMS 120".
- Checked at 402×874: search "stud finder" → Ask 34 neighbours → 2 replies → listing appears → book → requested; Deepak thanked. No console errors.

## P10 · Lender flow (done)
**Built**
- Store: `setAway` (Away mode dates, R11), `removeItem` (refused while booked, E36); rules `prohibitedFor` (E6/R1 words → the `PROHIBITED` reason; bicycles without a motor allowed). +3 tests (**85 pass**).
- **Starter-30** (`/library/lend/start`): 30 tiles in category groups with icons and "N own one", tick/untick (lazy items), already-listed things show as "Listed", live "neighbours you could help" counter, Save.
- **Quick listing** (`/library/lend/new?fromAsk=&item=`, slides up): 5-step progress (tap a done step to go back). **Photos**: front / accessories / model label with sample photos prefilled (retake clears), gallery and camera. **Details**: title + suggestions from the Ask, category chips, condition, size S/M/L with meaning, included parts (remove / add), rough value, tip; **E6** safety block and the ₹50,000 cap (R1). **Rules**: who can borrow, instant book, max days, "Charge per day" only from ₹5,000 with a suggested range, deposit slider within `depositBounds` (R2) with the suggestion and a "Why a deposit?" sheet. **When**: Always / Weekends / dates, desk (disabled for L with the reason), doorstep slots, "I can drop it off". **Preview**: the exact borrower card (anonymous) + summary. **Publish** → confetti, "Live in Palm Grove Residency. Asha has been notified." (the Ask reply is sent).
- **Lending tab**: Needs you / Active (existing) + **On your shelf** grid (On the shelf / Lent out / Paused), **Ticked, not listed** with "List", earnings row for paid items.
- **Own item page**: Pause (until resumed) or **Away dates** (calendar), Resume, Remove (dialog; refused while booked).
- Checked at 402×874 as Srinivasan: starter-30 ticks → Ask tab "You might have this" → Add photos & lend → 5 × Next → Publish in **7 taps (~6 s of clicks)**; Asha's inbox gets "A neighbour in Tower B has a tent"; shelf shows it. No console errors.

**Decisions**
- P10's acceptance mentions Asha's sewing-machine Ask, but the seed (and demo chapter 7) uses **Asha's 2-person tent Ask** answered with Srinivasan's ticked trekking tent. Kept the tent so chapter 7 and the seed agree.

## P11 · Edge cases as playable scenarios (done)
**Built**
- `src/demo/scenarios.ts`: 14 scenarios that reset the world, play the store actions quietly (`withMutedBanners`), focus the right person and open the right screen: **E2** booked (ladder) · **E4** restricted (Tower D badminton) · **E9** declined with suggested dates · **E10** silent owner → backup · **E12** UPI fallback · **E16** not at desk · **E17** no-show · **E18** missing accessory (opens the checklist) · **E20** wrong code (type 0000 on the guard tablet) · **E25** extension blocked by Asha's booking · **E26** problem reported (owner view) · **E29** overdue day 1 · **E30** overdue day 3 (owner: "Send a friendly note" / "Ask support to help") · **E32** damage claim.
- `features/shell/navBus.ts`: the panel can navigate any phone (MemoryRouter or HashRouter); requests wait until that phone mounts. P12's guided steps use it too.
- **E32 / R9 damage ladder**: owner `/library/loan/:id/issue`: **Let it go · release deposit** first (warm copy), then evidence (new damage / part missing / doesn't work; tap the return photo to pin; R8 rule; video for "doesn't work"), then remedy: **make it right** (repair / replace part / replace item, no money) or **settle from the deposit** (Minor 10 % · Part 25 % · Major 50 % · Lost 100 %, never more than the deposit). Borrower sees the claim with a before/after slider and pins → **Accept** / **Make it right instead** / **Ask for a neutral review**; owner can accept a fix; **neutral review** screen (`/support`) shows pickup vs return side by side, how support decides, and the decision (25 % → ₹200 to Srinivasan, ₹600 back to Riya). Resolved loans show a private settlement card.
- Store: `escalate` (E30, calm notice to the borrower); +3 tests (**88 pass**). Problem reports show on both sides of the loan. Issue push now opens the borrower's loan screen.
- Panel: "When things go wrong · one click each" list with codes, one-line descriptions and hints.
- Checked at 1440×900: all 14 scenarios load in one click, the full E32 ladder settles to ₹200 / ₹600, Reset restores the seed (2 loans). No console errors.

**Decisions**
- Overdue "Day N" counts calendar days after the due day so it matches the due ring.
- Support's decision is simulated in the prototype ("Apply decision"); copy says 48 h.

## P12 · Guided demo (done)
**Built**
- `src/demo/runner.ts`: `enterStep` (prerequisites → clock → focus phone → route via the nav bus with `LOAN` replaced → pulse target) and `doForMe` for every script action (ask, prefill booking, request, approve, drop, pickup check, pickup, extend, return, collect + release, sticker, starter ticks, answer Asha's Ask, chapter-6 scenarios). `ensure(stage)` moves the drill loan forward quietly, so **any step works from a deep link or after skipped steps**, and "Next" alone walks the whole story.
- Script data (`script.ts`): routes, pulse targets and `needs` per step.
- Panel: **Guided / Free explore**; intro card; step card with chapter, progress (n / 22), whose phone, title, narration, **Why** with decision IDs, lock-screen preview, guard hint; **Back · Do it for me · Next**, "Where do I tap?" re-pulse, chapter grid with done/current; **← →** keys; **`#/?step=3.2`** deep links (on load and on hash change). The guard tablet moves up and is outlined on guard steps.
- Stage (R12): the step's phone is in focus, the other dims (hover to peek). Mobile: same panel in the Demo sheet; Next/Do-it close the sheet so the phone is visible.
- Footer: **Research in 60 s** modal (problem, five insights → moves, decisions to look for), lender wireframes, design system, **GitHub**, Reset.
- Stage renders nothing until it's measured, so phones mount once in the right layout (route requests and deep links land).
- Checked at 1440×900: Start → Next ×21 with "Do it for me" (drill closed, sticker sent, Asha's tent listed) and Next only (drill still reaches closed), deep link `#/?step=4.1` on a fresh load (Sunday 19:00, Riya on the loan), 402×874 Demo sheet steps. No console errors.

**Decisions**
- "Do it for me" never skips ahead on its own: the reviewer presses Next, so narration and screen stay in sync.
- The URL hash is only read (single-phone layouts use it as the router).

## P14 · Polish, QA and release (done)
**Done**
- **Performance**: every screen except the home and tab roots is lazy-loaded; the demo panel loads after the phone; `motion` uses `LazyMotion` + `m` components with features loaded after first paint (`src/lib/motionFeatures.ts`); a static boot screen in `index.html` paints before the JS and fades out on mount. Main JS 309 → 213 kB gzipped. Images were already lazy and async-decoded.
- **Lighthouse, mobile** (production preview): **DevTools throttling: performance 93, accessibility 100**, FCP/LCP 1.5 s, CLS 0. The simulated (lantern) score on localhost reads 82–85 because the unthrottled local trace finishes the JS before the first paint; on a real network the boot screen paints first.
- **Motion**: `MotionConfig reducedMotion="user"` app-wide (plus the CSS rule); confetti is off with reduced motion.
- **Accessibility**: no unnamed controls on any main route; compact controls (S buttons, segmented tabs, search clear, listing progress) get 44 px hit areas without changing their look; status always icon + text + colour.
- **Responsive sweep** at 360×800, 390×844, 402×874, 440×956 across 23 routes: one overflow found and fixed (the item CTA "Request these dates" at 360 px); sticky bars sit above the home indicator everywhere; no horizontal scroll. Desktop 1440×900 and 1024×768 checked.
- **Copy**: pluralised the category count; earlier steps fixed tone (amber, not red, for wrong codes), R14 24 h wording, and R4 anonymity everywhere.
- **Open Graph**: `public/og.png` regenerated from the final two-phone stage (all images loaded): Riya's review with "₹800 held via UPI Reserve Pay", Srinivasan's request card with "Returned on time 3/3", and the guided step 2.3 with decision D10; alt text updated. Favicons were already in place.
- **README**: guided demo, deep links, 14 scenarios, perf and test numbers.
- **Final runs from a fresh Reset**: desktop 1440×900 through all 22 steps with "Do it for me" (drill closed, sticker sent, Asha's tent listed); phone 390×844 through all steps with Next only; `/#/kit` and `/#/wireframes` render. **Zero console errors.** Lint: no errors (a few React Compiler memo warnings).

## P15 QA · onboarding demo, lender-approved extensions, UI polish (done)
**A · Guided demo becomes onboarding**
- **Welcome card** (`stage/Welcome.tsx`) on first load at every size, over the dimmed stage: eyebrow, "Riya needs a drill on Saturday…", one line, **Start guided demo** / **Explore freely**. The answer is remembered for the session (`sessionStorage` `hood-welcome-seen`); a `#/?step=` deep link skips it.
- **Coach marks** (`stage/Coach.tsx`, `coach.css`) replace the panel narration. One bubble per step: "Step n of 26 · chapter", bold title, 1–2 lines, a collapsible "Why · D1" line, **Next**, Back, "Do it for me", "–" minimise, "Skip tour ×". The target gets a brand ring and the rest of that phone is dimmed 40% (clipped to the phone screen). The bubble goes below or above the target, whichever fits; it's clamped inside the phone, below the status bar and above the tab bar / home indicator, and it follows the target every frame. Only the screen's own scroller is scrolled to reveal a target (never the desktop stage). ← → keys and deep links moved here.
- **Hand-off card** ("Meanwhile, on Srinivasan's phone…" / "…at the Tower B desk", avatar, tap or 1.9 s) whenever the next step is on someone else's phone in single-phone layouts. On the two-phone stage, the bubble sits on the step's phone (Ramesh's steps point at the guard tablet in the side panel), and the panel keeps mode, progress, chapter list, Restart, clock, scenarios.
- **Floating pill removed.** On phones a slim **demo strip** takes layout space at the top ("Riya's phone · Hood Library concept" + **Demo** button, plus "Step n/26" to resume when minimised), so nothing floats over content. The Demo sheet has Guided / Free explore, chapters, Restart, whose phone, clock, lock screen, guard, scenarios, Reset, concept label.
- **Script now 26 steps** (`demo/script.ts`): guard handovers are their own Ramesh steps (3.2 drop, 3.4 pickup, 5.2 return); chapter 4 is Riya asks → Srinivasan approves → Riya still on time. New `prep` / `alsoRoute` fields keep **Next-only** walks consistent (pickup check saved, extension asked/approved, return check saved; Riya's code shown while Ramesh enters it). Scenario steps (6.x) load their scenario on entry. **Start** and **Restart** reset to the seed and send every phone home (`startTour`); **Skip tour** / Explore freely leaves the data alone, with no bubbles (`skipTour`).

**B · Logic**
1. **Extensions are requests to the lender.** Removed the system auto-approve and the one-grace-day rule (`EXTENSION_GRACE_DAYS` gone). Borrower: Extend → pick +1/+2 → **Ask Srinivasan** → "Asked Srinivasan", and the due panel says "Waiting for Srinivasan · asked till …". Owner: push + sticky card with **Approve** / **Decline** and "Nobody has booked it next" (or who has it booked from when). The new lender preset **"Auto-approve extensions when nobody has booked it"** (`Item.autoExtend`, default off) is in the listing rules and preview. When it's on, the system says yes and tells the owner. Tests updated (+2 new: lender declines; preset approves and notifies).
2. **One place to pick dates.** Item detail shows a read-only `AvailabilityStrip` (free / booked with a legend, no selection); all picking happens in the booking sheet, which opens pre-filled from a search date filter.
3. **Desk vs doorstep slots.** Desk: "Ready for you from" + "From 10:00" chips (earliest collection) + a **Return by Mon, 7 Dec, 20:00** row with a **Change** chip (return days within max days, stopping at a booked day). Doorstep chips are real windows ("10:00–10:30").
4. **"I have one" only when you have one** (a listed or ticked match). Otherwise **Can you help?** opens a 2-step sheet (Do you have one? → Add it to your shelf → quick listing). Riya (empty shelf) never sees "I have one". The Ask tab's "Other asks" link to the Ask with "Can you help?".
5. **Need it now?** is now a real toggle (switch on the right). It moves to Doorstep today and shows the owner's next slot within the hour ("19:45–20:15. They confirm it."); the return day is clamped to max days (it used to pick 4 days on a 3-day item and disable Review).
6. **Who decides, audited:** approvals (manual unless the owner opted into instant book), extensions (owner, or their opt-in preset; a hard clash with the next booking is declined automatically because nobody can lend one drill twice), early return (borrower's choice; owner confirms via the code), issues (owner picks let go / fix / deposit; support only when both disagree). Kept as rules with notice: request expiry after the owner's response window, no-show release, and the R14 24 h deposit auto-release (the owner can raise an issue inside the window).

**C · Layout and visual**
1. Tab roots (Ask, My Loans, Profile) have no back chevron. Explore, the module root, has an iOS back label **"‹ NoBrokerHood"**.
2. **Profile rebuilt**: 72 px avatar, name + verified seal, "B-1104 · Tenant · Moved in Nov 2026", one stats row with hairline dividers (no nested card), badges as chips, then inset-grouped lists (Lending · Activity · Privacy & help), rows ≥ 60 px, white screen. "How Hood Library works" opens a sheet (it used to go to a missing route).
3. NBH home: the duplicate "Borrow from neighbours, not stores" card is now a **How Hood Library works** 3-step strip.
4. Category tiles show a caption ("6 things") instead of a corner badge.
5. **CTA colour rule**: every primary action uses brand red; the teal `share` button variant is gone from feature screens (Ask the society, Approve, Publish, Save, Release deposit, Accept the fix, codes…). Teal stays for status (badges, deposit held, desk).
6. Notifications: white screen, grouped bordered lists, "No notifications yet" empty state and a "You're all caught up" line.
7. Large titles are 28/34 bold with a 15 px muted subtitle on every tab root; pushed screens keep the 44 px bar with a centred, truncated title.
8. Sticky bars: the loan action bar now matches `StickyCTA` (padding, blur, shadow); the price/deposit summary (`.cta-aside`) moved to shared CSS, since at 360 px on a direct booking link it rendered run-together.
9. List-row subtitles wrap to 2 lines instead of truncating ("Tick what you own in 20 seconds…").

**D/E · Verified**: guided walk of all 26 steps with **Next only** at 402×874 (bubble on every step, correct phone, hand-off cards, guard steps on Ramesh's phone), 360×800 and 1440×900 (bubbles on the right phone, guard steps on the panel tablet). Also checked: Back, Minimise → Resume, the Demo sheet hides the bubble, Skip tour → Free explore with no bubbles, Explore freely, Restart → step 1. Screens reviewed at 402 and 360: Explore, Ask, My Loans, Profile, Notifications, item detail, booking sheet (dates, handover, slots, return row, need-it-now), search empty, category, loan states via the walk, pickup, return, closed, starter-30, guard. No horizontal overflow, **zero console errors**. `npm run build` passes, **90 tests pass**, lint has no errors.

**Decisions**
- "Do it for me" shows on every step with an action, not only on steps that need the other person, because it is the quickest way through for a reviewer.
- On the two-phone stage, "the bubble sits on the right phone" is read as *the step's* phone (left for Riya, right for Srinivasan); Ramesh's steps anchor to the guard tablet in the side panel.
- Lock-screen previews are no longer shown in the step bubble (it would get too tall); the app's own banners and the panel's lock-screen section still show them.
- Desktop and tablet keep the side panel instead of a status-bar Demo button. The strip is phone-only, because a real phone's status bar can't host a button.

## Demo step targets (done)
An audit script walked all 26 steps at 402×874 with **Next only**. For each step it loads the real target from `allSteps` and checks three things: the ring is there, the bubble overlaps no part of the target, and the target sits fully between the top bar and any tab bar or sticky bar. It ended at **26/26**, with zero console errors. Mismatches found and fixed:
| Step | Was | Now |
|---|---|---|
| 1.1 Certainty first | ring on the search bar | ring on the **"Ready at your desk today"** section (`Section demo="ready-today"`) |
| 1.1, 1.3 | reveal scroll put the target under the screen's top bar | the visible band now excludes the screen's top bar, tab bar and sticky CTA / loan bar (unless the target is inside one), for both the scroll and the bubble placement |
| 1.1 | bubble overlapped the tall section | the reveal scroll now places the target so the target and the bubble both fit, instead of centring it |
| 2.1 Dates and desk | ring on Review | ring on the **handover options** (desk preselected); narration names the prefilled dates |
| 2.2 Held, not paid | ring on Request to borrow | ring on the **₹800 deposit card** |
| 3.3 Photos matched | ring on the shutter; bubble covered 3% of the viewfinder | ring on the **viewfinder with the ghost photo**. When the band has no room on either side, the bubble may sit over the sticky bar or top bar (hard band) instead of over the target |
| 5.1 Before and after | ring on the shutter; narration described the slider, which comes a step later | ring on the viewfinder; narration says the slider and Cleaned/Charged come next |
| 6.1–6.6 scenarios | no target (bubble at the bottom covering the CTAs) | 6.1 amber hero · 6.2 the owner's note / support buttons · 6.3 "Let it go" first rung · 6.4 "Something's missing?" (new `data-demo="pk-missing"`) · 6.5 the declined hero · 6.6 Request to borrow (narration says to tap it to see the pay-and-refund sheet) |
Also: the Ask card's primary button ("Lend it", "Add photos & lend") was still teal; it is brand red now (P15 C5).

## P16 visual refinement (done)
No flows, logic, routes or `data-demo` targets changed (the `.deposit`, `.book-modes`, `.cam__view`, `.due-panel`, `.hero`, `.loan-bar` demo targets were kept on the new markup). Before/after screenshots of 26 states at 402×874 were taken and compared side by side; 360×800 was checked after.

**Tokens and shared components**
- **Type scale** (`tokens.css`): title-large 26/32, title 20/26, headline 17/22, body 15/21, subhead 14/19 (new), footnote 13/18, caption 11/14 (+0.3), amount 22/28 tabular (new), otp 36/44 at 0.24em. The old class names map onto the new scale (`t-display` = title-large, `t-h1` = title, `t-h2` = headline, `t-caption` = footnote, `t-micro` = caption), so every screen moved at once; new aliases are `t-title-large`, `t-title`, `t-headline`, `t-subhead`, `t-footnote`, `t-amount`.
- **`src/ui/refine.css`** (loaded last from `ui/index.ts`):
  - Nav bar title 17/22 semibold; tab labels 11/13 medium.
  - Section header is headline + optional text action, 12 px to content, 24 px between sections.
  - Cards use a hairline *or* a shadow, never both; brand/info/share tints removed (amber kept for overdue).
  - Status hero is a white surface with a 40 px tinted icon well and a subhead line (amber surface only when overdue).
  - Buttons: L = 48 px, no shadow; secondary is a 1 px outline.
  - Sticky bar: 72 px + safe area, white, top hairline, button ≥ 140 px next to a summary.
  - Tags neutral by default; filter-chip selection in ink, not brand.
  - Row and info-row icons sit in neutral grey wells.
  - Empty states: 96 px art, headline, one subhead line.
  - Calendar selection and the loan stepper use ink (brand stays on primary buttons, active tab, NEW, coach ring).
  - Notification icons neutral except amber "due" ones.
  - Nothing under 11 px (stepper labels, badges, calendar notes, guard tag, photo pins).
- **Item cards**: "Free · ₹800 held" is one footnote line (deposit in teal) instead of 2–3 chips; at most one status chip per card.

**Per screen (removed / compacted)**
- **NBH home**: Library banner is white with a hairline, without the 3-photo stack, and has a shorter line ("25 things to borrow from neighbours"). The "How it works" strip is removed (it repeated the banner). Service tiles are smaller (24 px icon in a 44 px well, 13 px label, hairline). Notice icons are neutral.
- **Explore**: the subtitle under the large title and the "Ready at your desk today" explainer paragraph are removed. The tinted "Can't find it?" card is now a slim row. The asking strip's leftover "I have one" became "Can you help?" (P15 B4 consistency).
- **Ask / My Loans / Profile**: subtitles under the large titles are removed. Ask cards' action buttons are now secondary (one primary per screen: "New Ask"). The lead-card icons use neutral wells.
- **Item detail**: head chips cut from 4 to 2 (condition, size). "How it works" (5 icon rows) became a **2×2 facts grid** (Lend · Deposit · Price · Handover) plus one approval line. Known marks are one footnote line with ⓘ (the explanation moved to a toast). The NoBroker offer is a slim one-line row. Included-items list and owner note are at subhead/body size.
- **Booking sheet**: the month calendar became a **date row** (Pick up Sat 5 Dec → Return by 8 pm Mon 7 Dec) that opens a calendar sheet. Handover is two compact radio rows in one group. "Ready for you from" chips are one horizontal row, and its paragraph became a one-line meta. The note collapsed into "+ Add a note for the owner". **The sheet fits at 874 px without scrolling.** The P15 "Return by … Change" chips are gone (the date row covers the return day).
- **Review**: item tags became one footnote line. The tinted deposit card with its ledger became **one deposit line with ⓘ**, which opens a sheet with the ledger and the reason. Protection is 3 checklist lines. The consent line stays as a footnote above the CTA.
- **Loan detail (all states)**: the hero is white and calmer. Details and counterpart merged into **one grouped card** (item · when · where · person). The **timeline is collapsed** behind "Show history · n updates". The due-panel tip is neutral. The stepper is ink, with 11 px labels and a little more width so "Requested / Approved" don't touch at 360.
- **Pickup / return / closed / issue**: no structural changes. They pick up the new scale, the neutral cards and the 48 px buttons.
- **Profile**: avatar 64, name 20/26, meta 14/19, stats at 17 px, then the existing badges and inset-grouped lists.
- **Notifications**: neutral icon wells.
- **Lender flow**: the starter-30 reach stat is neutral (number at amount size). Listing, rules and preview take the shared styles.
- **Guard view**: shared styles only.
- **Demo chrome**: bubble title 15/20 semibold and text 14/19, so it stays lighter than the app. Welcome title 22/28 and hand-off title 20/26.

**Verified**: build passes, **90 tests pass**, lint has no errors, zero console errors. Demo audit **26/26 at 402×874, 360×800 and 1440×900** (ring on target, bubble off the target, target fully visible).

**Decisions**
- Kept the Library banner's red app-icon tile: it is the module's glyph (like an app icon), not a decorative tint. Everything else on the banner is neutral.
- Teal stays where it signals trust or status: the deposit amount, the "Recommended" desk badge, verified seal, on-time stats, selected handover icon and ticked starter tiles.
- The due ring card is kept as is (it is the on-loan screen's main status) and is still the 4.3 demo target.
- Wireframes (`src/features/wireframes/`) were not edited. They share the tokens, so they pick up the new type scale.
- My first "before" screenshots of guided-demo states caught hand-off cards; the screenshot script was fixed to drive the runner directly for the "after" set.

## P16b layout pass (done)
Same rules as P16: no flow, logic, route or `data-demo` changes (`.cam__view`, `.due-panel`, `.hero`, `.loan-bar`, `.iss-letgo`, `.stickers`, `.ask-card`, `.st-grid`, `.guard`, `[data-demo="pk-missing"]`, `.otp` are all still in place). Before/after screenshots cover 27 states at 402×874, including in-flow states: pickup list and code, return compare, owner review, closed, issue, request card, Ask live, every listing step and the guard. 360×800 was re-shot after.

**Per screen**
- **Item detail · availability**: the boxed day cells are gone. Plain weekday + date labels with a 6 px dot (green free, grey booked, booked dates struck through), and the legend uses the same dots.
- **Pickup check**: the lead is one subhead line, not two sentences. The sticky note "Line it up with the owner's photo" is removed (the viewfinder already says it). The included-items and marks leads are subhead.
- **Pickup / collect / drop code (`OtpBlock`)**: flat card with a hairline (no heavy shadow), label in ink instead of brand, 52×64 digit wells without the coloured underline, subhead helper text.
- **On loan (both sides)**: the due panel no longer repeats the hero. It shows the exact due time ("Mon, 7 Dec, 20:00") + relative phrase; the place line is dropped because the hero has it. The ring is 96 px (was 116). Extend / Problem / Message are light text buttons in one row, not three grey tiles.
- **Return check**: the lead is one line. The **compare step shows one angle at a time** with angle chips (was three stacked sliders, ~660 px).
- **Owner return review**: same one-angle-at-a-time comparison, with "Drag to compare" moved into the section header.
- **Closed**: the deposit and on-time tiles plus the pink "Your impact" card became **one summary card** (two stats with a divider, impact as one line under them). "Was it as described?" is one row with the Yes / Not quite chips on the right. The NoBroker offer row is neutral grey.
- **Issue claim**: the lead is one line. "Let it go" is an icon + title + one line row with a full-width button.
- **Ask composer**: sentence-case labels ("What do you need?", "Looks like"), and the input text is 17/23 medium (was 18 semibold).
- **Ask live**: smaller count (amount size), and the replies sit in **one inset-grouped list**.
- **Ask inbox**: every section is an inset-grouped list. The quote is subhead, indented under the name. The "You ticked a tent" hint is a plain teal line (no tinted pill). The meta never wraps, and actions wrap under it on 360 px.
- **My Loans (both tabs)**: Needs you / Active / Past are **inset-grouped rows**: 56 px thumb, title, one subhead line, then status chip + "Step 4 of 6". The compact segmented stepper in each row is gone. Shelf grid unchanged.
- **Lender flow**:
  - Listing progress is one row of 5 segments plus a single "Step 2 of 5 · Details" line (the labels used to wrap onto two rows).
  - Field labels are sentence case instead of uppercase eyebrows.
  - Starter-30, rules, availability and preview use the shared styles (neutral reach stat from P16).
- **Request card / guard / profile / notifications**: shared styles only. They were already in the target shape after P15/P16; checked at both widths.
- **Shared**:
  - New `.ui-group` inset-grouped list (one white container, hairlines inset past the leading image).
  - Narrow-phone stepper fit (labels no longer touch at 360).
  - The Ask-row action buttons wrap instead of clipping.

**Verified**: build passes, **90 tests pass**, lint has no errors, zero console errors. Demo audit **26/26 at 402×874, 360×800 and 1440×900**.

**Decisions**
- The due panel keeps the ring (the on-loan screen's main status, demo target 4.3) but carries the exact due time, so hero + panel no longer say the same sentence twice.
- One-angle-at-a-time comparison with chips, instead of a carousel: fewer gestures to discover, and the chips show how many angles there are.
- The Ask composer's day strip stays boxed: it's an interactive picker, unlike the read-only availability strip.
- The guard tablet stays dark: it represents the existing guard app.

## P16c lender layout pass (done)
Same P16 rules; no flow, logic or `data-demo` changes (`.st-grid`, `ls-next`/`ls-publish`, `owner-approve`/`owner-decline`, `.otp`, `.guard` intact). Before/after screenshots at 402×874 of starter-30 (top and bottom), listing photos / details / rules / when / preview / published, request card, desk drop-off code, guard list and guard code entry; 360×800 re-shot after.

- **Starter-30**:
  - Lead is one subhead line; reach stat is one compact line (17 px number, was 28).
  - Category headers are sentence case (13/18 semibold) instead of uppercase eyebrows.
  - Tiles are white with a hairline (84 px, were 96 px grey blocks). Ticked = teal outline + tick; already listed = quiet grey.
- **Quick listing · photos**: one-line lead ("Three angles. They protect you at pickup and return.").
- **Quick listing · details**:
  - Inputs are 44 px, white with a 1 px outline, 16 px text (were 48 px grey, 17–18 px bold).
  - Size cards select in ink (was a pink brand fill). Chip rows have an 8 px gap (the included-parts chips used to touch).
- **Rules**:
  - "Lend for up to" is one segmented control (1 day … 7 days) instead of a chip row that wrapped at 360.
  - Instant book and auto-approve extensions sit together in one **"Your presets" group**, with shorter subs. "Charge per day" is its own group.
  - The deposit slider and the "Why a deposit?" link are in ink instead of teal and blue.
- **Availability & handover**: one-line availability note. Desk / Doorstep / "I can drop it off" are one **"Handover" group** with one-line subs.
- **Preview & publish**: lead shortened. The summary is a hairline list with neutral bullets and dividers (was a grey box with teal dots).
- **Request card (approve/decline)**:
  - The "NEW REQUEST" hero is neutral, no longer brand red.
  - The teal record block became a **2-column stat strip** (On time 3/3 in teal · Borrowed · lent 3 · 0).
  - Note at 14/19. Approve and Decline unchanged.
- **Desk drop-off code**: flat code card from P16b (hairline, ink label, quiet digit wells); hero and stepper on the shared styles.
- **Guard tablet** (kept dark):
  - 13 px header bar; task rows on an 8 px rhythm with 15/20 titles and a neutral icon well.
  - Code wells 48×56. Keypad keys 48 px, medium weight, outlined instead of shadowed.
  - The teal LIBRARY tag stays as the single accent.

**Verified**: build passes, **90 tests pass**, lint has no errors, zero console errors. Demo audit **26/26 at 402×874, 360×800 and 1440×900**.

**Decisions**
- Max days became a segmented control (one choice from five) rather than chips: one row at every width, and the same component as "Who can borrow" right above it.
- Presets are grouped by meaning (who decides) rather than by control type. Pricing stays separate because it only applies to things worth ₹5,000+.
- Listed starter tiles are no longer faded (opacity .6 hurt contrast); they're grey with the tick, so they still read as done.

## Final punch list (what's left / known issues)
- **Live camera on a real phone over HTTPS** (ghost overlay with `getUserMedia`) is still untested on a device; desktop and headless runs use the sample photos and gallery picker.
- ~~Confirm Lighthouse on the live URL~~ → **live Pages URL, mobile, default throttling: performance 90, accessibility 100** (FCP 2.0 s, LCP 2.1 s, CLS 0). Live link verified logged out: both phones, guided demo, og.png 200, no console errors.
- The main bundle is still ~213 kB gzipped (React, react-router, Phosphor); a route-level split of react-router or swapping to inline SVGs would cut it further.
- P10's acceptance named Asha's sewing-machine Ask; the seed and demo use her **tent** Ask (chapter 7).
- Support's neutral review is simulated ("Apply decision"); real support tooling is out of scope.
- `src/features/wireframes/` is owned by another session and was not touched here.
