# P12 · Guided demo panel

> **Revisions to apply:** The script already exists as data in `src/demo/script.ts`; implement the runner (map each `action` key to store actions; replace `LOAN` in routes with the active drill loan id). Apply **R12**: on the two-phone stage, focus the step's `role` phone (dim the other slightly) and show lock-screen pushes on the right phone.
Read builder/06-demo-script.md fully.
## Build
1. `src/demo/script.ts`: chapters → steps with `{ id, title, narration, why, decisionId, target (CSS selector to pulse), route, role, doForMe(): void, autoClock?: iso }`.
2. Demo panel: chapter list with progress, current step card (title, narration, a highlighted "Why" with decision ID), Back / Next / "Do it for me", deep links `#/?step=3.2`, keyboard ← → shortcuts. A pulsing ring highlights the target on the phone. "Do it for me" performs the action, including the other role's action, and shows the guard card or lock-screen push when relevant.
3. Lock-screen push previews and the GuardTabletCard render inside the panel at the right steps.
4. Free explore mode hides the script but keeps role, clock and Reset.
5. Mobile: "Demo" pill → bottom sheet with the same content, compact.
6. Panel footer: concept label, links to "/#/wireframes", a "Research in 60 seconds" modal (problem, 5 insights, key decisions from builder/01), GitHub repo.
## Accept when
A first-time reviewer can click Next through all chapters without touching the phone and understands the product and its decisions, and can also do everything by hand. Commit "P12 guided demo" and push.
