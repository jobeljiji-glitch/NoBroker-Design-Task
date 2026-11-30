# P11 · Edge cases as playable scenarios

> **Revisions to apply:** Apply 07-revisions **R9** for E32 (ladder, presets, borrower response, support decision).
Read builder/03 fully.
## Build
1. `src/demo/scenarios.ts`: functions that load a precise store state and navigate, for: E2 booked, E4 restricted, E9 declined, E10 owner silent → backup, E12 UPI fallback, E16 not at desk, E17 no-show, E18 missing accessory, E20 wrong OTP, E25 extension blocked, E26 problem reported, E29 overdue day 1, E30 overdue day 3 (owner view with "Contact borrower" templated message + "Raise with support"), E32 damage claim (owner pins + amount ≤ deposit → borrower accept/dispute → support decision screen with side-by-side photos → partial release).
2. Each scenario screen must be designed (not a toast): calm amber or neutral states, clear next actions, no blame language.
3. Expose them in the demo panel under "When things go wrong" with one-line descriptions.
## Accept when
Every listed scenario loads in one click and returns cleanly with Reset. Commit "P11 edge cases" and push.
