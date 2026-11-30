# P02 · Data, state machine, simulated clock
Read builder/04-product-spec.md (data model, state machine, seed data) and 03-edge-cases.md.

## Build
1. `src/domain/types.ts`: all types from 04.
2. `src/domain/loanMachine.ts`: pure transition functions for every transition in the state machine (approve, decline, expire, cancel, dropAtDesk, pickup(otp), noShow, requestExtension, decideExtension, reportProblem, returnItem(otp), release, autoRelease, reportIssue, resolveIssue, doorstep variants). Each validates the current state and appends a timeline event. Plus helpers: `stepperIndex(loan)`, `isDueSoon`, `isOverdue`, `canExtend(item, loan, bookings)`, `depositFor(estValue)` (0 if < 1500, ~25% rounded to ₹100, capped at 10,000), `canBorrow(resident, item)` with reason strings (E4, E5), `otp()` rotating every 10 min from the simulated clock.
3. `src/domain/__tests__/loanMachine.test.ts`: tests for the happy path, every edge transition, and invalid transitions throwing.
4. `src/data/seed.ts`: society, 15 residents, ~26 items, 4 bundles, 8 categories, 1 open Ask from Asha, 2 past completed loans for Riya (to earn instant book) and a realistic lending history for Srinivasan. Exact content from 04.
5. `src/store/`: zustand store with persist (`hood-library-v1`): residents, items, loans, asks, notifications, `currentRole`, `clock` (simulated ISO time, starts **Fri 28 Nov 2026, 18:40 IST**), actions wrapping the machine, `advanceClock(ms)`, `jumpTo(iso)`, `reset()`. A scheduler runs on clock change: auto-expire requests (3 h), no-show (2 h after slot), due-soon/overdue states, auto-release (2 h after return), and pushes notifications with the copy from 04.
6. Hooks: `useClock`, `useMe`, `useItem(id)`, `useLoan(id)`, `useAvailability(itemId, range)`.

## Accept when
Tests cover all transitions and pass. In `/#/kit`, add a small "State debug" section listing loans and a clock control to verify the scheduler. Commit "P02 domain, store, simulated clock" and push.
