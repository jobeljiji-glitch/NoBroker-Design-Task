# P01 · Foundations: dependencies, tokens, UI kit, device shell
Read CLAUDE.md and builder/05-design-system.md first.

## Build
1. Install: `react-router` `zustand` `motion` `@phosphor-icons/react` `@fontsource-variable/inter` `date-fns` `clsx`; dev: `vitest` `@testing-library/react` `jsdom`. Add `"test": "vitest run"`.
2. `src/styles/tokens.css` with every token from 05 (colours, type styles as utility classes or CSS variables, radii, shadows, motion). Import Inter. Global resets, focus-visible rings (brand), `prefers-reduced-motion`.
3. Rework `App.tsx` into: `DeviceStage` (desktop ≥ 768: iPhone 17 frame 402×874 with Dynamic Island, `StatusBar` showing simulated time, `HomeIndicator`; right side `DemoPanel` placeholder) and mobile full-screen (+ floating "Demo" pill opening the panel as a sheet). Keep the safe-area rules from CLAUDE.md.
4. HashRouter with placeholder routes from builder/04 (each renders a titled stub screen) and `/kit` + `/wireframes` as full-page routes outside the frame.
5. Build every component listed in 05 §Components in `src/ui/` with typed props and states (variants, disabled, loading). Camera and slider logic can be basic now; finish in P08/P09.
6. `/#/kit`: a polished component sheet showing every component and state on a grid. This is our visual QA page.

## Accept when
- `/#/kit` shows all components, matching tokens exactly, and looks like a shipped design system.
- The frame looks like a real iPhone 17 on desktop; the app is full-screen at 360/402/440 widths with no horizontal scroll.
- Build and tests pass. Commit "P01 foundations: tokens, UI kit, device shell" and push.
