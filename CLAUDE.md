# CLAUDE.md — Hood Library (NoBroker design assignment)

You are building a **finished, polished, fully working concept app**, not a wireframe. It is a design-assignment submission for NoBroker (Product Designer 1, IIT Bombay 2026). Reviewers open one GitHub Pages link, mostly on a laptop, sometimes on a phone. Grading: visual design & consistency 45%, problem understanding & product decisions 35%, creativity & interaction quality 20%.

## What it is
**Hood Library**: a proposed new module inside **NoBrokerHood** (NoBroker's housing-society app) that lets verified residents of one gated society lend and borrow rarely-used items, with handover at the **security desk** using an **OTP + photo check**, exactly like NoBrokerHood's existing parcel flow. A loan is "a parcel that comes back".

We do not have access to the real NoBrokerHood app, so the prototype ships a **lightweight NoBrokerHood-style shell** (home screen with a few static existing tiles) and Hood Library as a new, fully working module inside it. Show a small persistent label in the demo panel: "Concept prototype · not an official NoBroker product".

## Read before any task
0. **`builder/07-revisions.md` OVERRIDES everything else where they differ. Read it first.**
1. `builder/01-solution.md`: concept, principles, decisions (the WHY)
2. `builder/02-user-journeys.md`: journeys, stage by stage
3. `builder/03-edge-cases.md`: every edge case and the designed response
4. `builder/04-product-spec.md`: IA, screens, state machine, data model, copy
5. `builder/05-design-system.md`: tokens and components (follow exactly)
6. `builder/06-demo-script.md`: the guided demo
Then do the task in the prompt file you were given (`builder/prompts/Pxx-*.md`).

## Tech rules
- Vite + React 19 + TypeScript (strict). Already scaffolded; `vite.config.ts` has `base: '/NoBroker-Design-Task/'`. Never remove it.
- Routing: `react-router` with **HashRouter** (GitHub Pages has no SPA fallback).
- State: `zustand` with `persist` (localStorage key `hood-library-v1`) + a **Reset demo** action. All app data is local and simulated. No backend, no network calls at runtime except loading local assets.
- Motion: `motion` (Framer Motion). Icons: `@phosphor-icons/react` (regular weight; fill weight only for active tab/selected states). Font: `@fontsource-variable/inter`. Dates: `date-fns`.
- Tests: `vitest` for the loan state machine and pure logic.
- Simulated clock: the app never reads `Date.now()` directly; use `useClock()` from the store so the demo can jump time.
- Assets: local files in `public/img/` only (download once with credits in `public/img/CREDITS.md`). Use `import.meta.env.BASE_URL` for paths.
- No `any`. Small components, one folder per feature: `src/features/<feature>/`. Shared UI in `src/ui/`. Tokens in `src/styles/tokens.css`.

## Layout rules
- Design size **iPhone 17: 402×874 pt**. Must work from **360 px** (Android) to **440 px** wide.
- Respect safe areas: `viewport-fit=cover`, `env(safe-area-inset-*)`, use `dvh`. Tap targets ≥ 44 px. Text contrast ≥ 4.5:1.
- ≥ 768 px wide: phone renders inside the iPhone 17 frame (already in `src/index.css`/`App.tsx`; keep and improve) with the **demo panel** on the right. < 768 px: app is full screen, demo panel opens from a small floating "Demo" pill as a bottom sheet.
- Inside the frame simulate iOS status bar (time from simulated clock, signal, battery) and the home indicator.

## Content rules
- Real, specific Indian content: names, flat numbers (e.g. B-1204), ₹ amounts with Indian grouping (₹1,20,000), IST times, real product names (Bosch GSB 500W). **No lorem ipsum, ever.**
- Society: **Palm Grove Residency, Baner, Pune** (fictional), Towers A–F, 624 flats.
- Tone: warm, calm, neighbourly. Never threatening. Singular/plural correct ("1 day", "2 days").
- No photos of public figures. Neighbour avatars: local stock portraits or illustrated avatars.

## Definition of done for every prompt
- `npm run build` passes with zero TypeScript errors; `npm test` passes.
- Check the result in the browser at 402×874 and 360×800 and on desktop width; fix overflow, clipping, misalignment.
- Update `builder/PROGRESS.md` (what was built, what's left, known issues).
- Commit with a clear message and `git push` (GitHub Actions deploys to Pages automatically).
