# src map

| Folder | What lives here | Status |
|---|---|---|
| `styles/tokens.css` | Design tokens, type classes, wireframe theme | Provided |
| `lib/format.ts` | ₹ (en-IN), IST dates, plurals, time math | Provided |
| `domain/types.ts` | All domain types | Provided |
| `domain/rules.ts` | Deposit, eligibility, availability, reputation, stepper, codes, privacy | Provided + tested |
| `domain/loanMachine.ts` | Loan state machine (pure) | Provided + 22 tests |
| `data/seed.ts` | Palm Grove Residency: residents, items, bundles, asks, starter-30, offers, 2 live loans | Provided |
| `content/copy.ts` | Decision-carrying copy | Provided |
| `demo/script.ts` | Guided demo chapters as data | Provided |
| `store/` | zustand store + scheduler | P02 |
| `ui/` | Shared components (05 §Components) | P01 |
| `features/stage` | Device frames, two-phone stage, demo panel | P01, P12 |
| `features/shell` | NoBrokerHood lookalike home, Library tab bar | P04 |
| `features/explore` `item` `book` | Discover and booking | P05, P07 |
| `features/ask` | Ask the society + lender inbox | P06 |
| `features/loan` `pickup` `return` | Loan detail, collect, return, issues | P07–P09, P11 |
| `features/lender` `profile` `notifications` `guard` | Lender flow, profile, inbox, guard view | P04, P08, P10 |
