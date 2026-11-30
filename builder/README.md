# Hood Library · Prototype builder package

Everything Claude Code needs to build the submission app, in order.
Live link: https://jobeljiji-glitch.github.io/NoBroker-Design-Task/ · Repo: https://github.com/jobeljiji-glitch/NoBroker-Design-Task

## Files
| File | What it is |
|---|---|
| `../CLAUDE.md` | Project rules Claude Code reads automatically (stack, layout, content, definition of done) |
| `01-solution.md` | Concept, insights → design moves, decisions D1–D15, challenges solved, business case |
| `02-user-journeys.md` | Borrower, lender and guard journeys stage by stage + service blueprint |
| `03-edge-cases.md` | 40 edge cases with designed responses (Demo = must be playable) |
| `04-product-spec.md` | IA, routes, loan state machine, data model, seed data, every screen, copy |
| `05-design-system.md` | Tokens (NoBroker red #FD3753 + share teal), type, components, wireframe theme |
| `06-demo-script.md` | Guided demo chapters for reviewers |
| `07-revisions.md` | **Overrides 01–06**: scope, deposits, taps, reputation, handover, codes, guard, evidence, claims, shelf, availability, two-phone stage, NoBroker services |
| `../src/README.md` | Map of the code; domain, seed data, copy and demo script are **already written and tested** |
| `prompts/P01…P14` | One prompt per build step, each with acceptance criteria |
| `PROGRESS.md` | Claude Code updates this after every step |

## How to run each step
In Antigravity's terminal:
```
cd C:\Users\jobel\Projects\NoBroker-Design-Task
claude
```
Then paste, one at a time:
```
Read CLAUDE.md and the builder docs it lists, then execute builder/prompts/P01-foundations.md completely. Meet every acceptance criterion, run build and tests, check it in the browser, update builder/PROGRESS.md, then commit and push.
```
(Swap the file name for each step.) Press **Shift+Tab** to auto-accept edits so it doesn't stop on every file. Between steps, glance at `npm run dev` locally or the live link (deploys ~30 s after each push). Start a fresh session (`/clear`) between steps if the context gets long.

## Order, time budget (now → 19:00) and cut lines
| Step | Budget | Priority |
|---|---|---|
| P01 Foundations + UI kit | 35 min | Must |
| P02 Domain, store, clock | 30 min | Must |
| P03 Assets | 15 min | Must (run in parallel in a second terminal if possible) |
| P04 Shell + navigation | 20 min | Must |
| P05 Discover | 30 min | Must |
| P07 Book | 35 min | Must |
| P08 Collect (ghost overlay, OTP, guard) | 35 min | Must, the signature moment |
| P09 On loan + return + close | 35 min | Must |
| P13 Lender wireframes | 20 min | Must (required deliverable) |
| P12 Guided demo | 30 min | Must |
| P06 Ask | 20 min | Should (core to the story; keep at least the composer + live replies) |
| P10 Lender hi-fi | 25 min | Should (P13 covers the brief if short on time) |
| P11 Edge-case scenarios | 25 min | Could: build E1, E9, E12, E18, E25, E29, E32 first |
| P14 Polish + QA | 30 min | Must, even if shortened |
Leave the last **60 minutes** for the deck (5–8 slides) and submission: deck PDF + live link in one Drive folder, "Anyone with the link can view", form before 19:00.

## If something breaks
- Build fails on Pages: check the Actions tab; most often a TypeScript error. Ask Claude Code: "The GitHub Actions build failed, fix it".
- Camera doesn't open on desktop: expected; sample photos are the desktop default.
- Data looks wrong after changes: use **Reset demo** in the demo panel (clears localStorage).
