# P01 · Foundations: UI kit and device stage
Read CLAUDE.md, builder/07-revisions.md (R12), builder/05-design-system.md.

## Already provided (don't rewrite; build on them)
- `src/styles/tokens.css`: all tokens + type utility classes + wireframe theme.
- `src/domain/*` (types, rules, loan state machine, 22 passing tests), `src/data/seed.ts`, `src/content/copy.ts`, `src/demo/script.ts`, `src/lib/format.ts`.
- `package.json` already lists react-router, zustand, motion, @phosphor-icons/react, @fontsource-variable/inter, date-fns, clsx, vitest, jsdom. Run `npm install` first.

## Build
1. Global CSS: import Inter + tokens; resets; focus-visible ring in brand; `prefers-reduced-motion`.
2. **Device stage (R12):** `src/features/stage/`:
   - ≥ 1280 px: **two iPhone 17 frames side by side** (Riya left, Srinivasan right), each 402×874 scaled to fit the viewport height, with a role label above each ("Riya · borrower · B-1104", "Srinivasan · owner · B-1204"), plus the **demo panel** (≈ 360 px) on the right.
   - 768–1279 px: one frame + role switcher (Riya / Srinivasan / Ramesh) + panel.
   - < 768 px: full-screen app, floating "Demo" pill → bottom-sheet panel.
   - Each frame renders an **independent router instance** (`MemoryRouter` per phone, initial route `/` for Riya and `/library/loans?tab=lending` for Srinivasan). The URL hash drives only the single-phone layout. `/#/kit` and `/#/wireframes` are full-page routes.
   - Inside each frame: Dynamic Island, `StatusBar` (simulated time placeholder 18:40, signal, Wi-Fi, battery), `HomeIndicator`, safe-area padding (59 top / 34 bottom).
3. Build every component in 05 §Components in `src/ui/` with typed props and all states. Camera, slider and calendar can be functional basics now; P08/P09 finish them.
4. `/#/kit`: a polished component sheet (grid, section titles, every state). This is our visual QA page and should look like a shipped design system.

## Accept when
`/#/kit` looks like a professional design system; the two-phone stage looks real at 1440×900; the app is full-screen with no horizontal scroll at 360, 402 and 440 px. Build and tests pass. Update builder/PROGRESS.md. Commit "P01 foundations: UI kit and device stage" and push.
