# P02 · Store, scheduler and simulated clock (on top of the provided domain)
Read builder/07-revisions.md, builder/04 (state machine), `src/domain/*`, `src/data/seed.ts`.

## Build
1. `src/store/useHood.ts`: zustand + persist (`hood-library-v1`). State: society, residents, items, loans, asks, notifications, `clock` (starts at `CLOCK_START`), UI prefs. Actions wrap **only** the pure functions in `src/domain/loanMachine.ts` and `rules.ts` (extend them with tests if something is missing; never duplicate their logic in components):
   `requestLoan`, `approve`, `decline`, `cancel`, `drop(code)`, `pickup(code, check)`, `requestExtension` (auto-decides via `isRangeFree`/`nextBookingAfter` within maxDays → system approve/deny, else pending for the owner), `decideExtension`, `reportProblem`, `returnItem(code, check)`, `collect(code)`, `release`, `reportIssue`, `respondToIssue`, `resolveIssue`, `createAsk`, `replyToAsk`, `publishItem`, `tickStarter`, `pauseItem`, `sendSticker`, `markRead`, `advanceClock(ms)`, `jumpTo(iso)`, `reset()`.
   Code actions return `{ ok: false, error: 'CODE_MISMATCH' }` instead of throwing, so the UI can shake.
2. **Scheduler** that runs whenever the clock changes: `shouldExpire` → expire + backup-owner notification; `shouldNoShow` → no-show; due-soon (12 h) and overdue day 1 / day 3 notifications (copy in `src/content/copy.ts`, once each); `shouldAutoRelease` → auto-release; owner reminders ("Drop the drill at Tower B desk before Sat 10:00", the evening before). Simulated Ask replies: when Riya creates an Ask matching a lazy or listed item, add replies after 3 and 6 simulated seconds (use real timers for the demo feel).
3. Notifications: `notify(to, …)` adds to the inbox and emits an in-app banner event for that phone.
4. Hooks: `useClock`, `useMe(role)`, `useItem`, `useLoan`, `useLoansFor(residentId, side)`, `useAvailability(itemId, from, to)`, `useCanBorrow(itemId)`.
5. Tests for the store: scheduler transitions with `jumpTo`, auto extension, Ask replies.
6. Show a "State debug" section on `/#/kit` (loans table + clock controls).

## Accept when
Store tests pass; jumping the clock produces the right states and notifications. Update builder/PROGRESS.md. Commit "P02 store, scheduler, clock" and push.
