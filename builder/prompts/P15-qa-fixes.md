# P15 · Quality pass: onboarding demo, logic fixes, UI polish (from a hands-on review at 402×874)

Read CLAUDE.md, builder/07-revisions.md, then this whole file before changing anything. Reference for the demo pattern: https://jobeljiji-glitch.github.io/Navi-Design-Task/ (open it at 402×874 and copy the interaction model, not the styling).
Design bar: a modern services app (think Swiggy / Urban Company / Apple Wallet). Follow Apple HIG and Material 3: clear hierarchy, one primary action per screen, tab roots never have a back button, sheets for short tasks, 44 px targets, 16 px margins, no card-inside-card, no element covering content.

## A · Guided demo becomes onboarding (highest priority)
Today on a phone the demo hides in a floating "Demo" pill that covers content (Amenities tile, "See all", list rows, the "I have one" text). Starting the guide closes the sheet and leaves only a pulse, with no instructions visible. Replace it with:
1. **Welcome card on first load (all screen sizes)**: a centred modal over the dimmed NoBrokerHood home, like the Navi reference: eyebrow "HOOD LIBRARY · CONCEPT PROTOTYPE", title "Riya needs a drill on Saturday. She shouldn't have to buy one.", one line ("A 3-minute walk through one borrow, on Riya's and her neighbour's phones. No real payments."), primary **Start guided demo**, secondary **Explore freely**. Remember the choice for the session; a "Restart demo" lives in the demo menu.
2. **Coach-mark bubbles**, not a panel: each step is a small speech bubble anchored to its target (arrow pointing at it, target highlighted with a brand ring and the rest dimmed 40%). The bubble holds "Step 3 of 22", the title in bold, 1–2 lines of narration, an optional "Why" line (decision ID, muted, collapsible), **Next** (primary), **Back** (text), "Do it for me" (text) when the step needs the other person, and "–" minimise / "Skip tour ×". Place the bubble above or below the target automatically; never off-screen; keep it above the tab bar and home indicator.
3. When a step belongs to another person (Srinivasan or Ramesh), show a short full-screen hand-off card ("Meanwhile, on Srinivasan's phone…", with his avatar) and switch the single-phone view. On the desktop two-phone stage, the bubble sits on the right phone, and the side panel keeps the chapter list, clock and scenarios.
4. Replace the floating pill with a small **"Demo" button in the top-right of the status-bar area** (like the Navi reference) that opens a sheet: Guided / Free explore, chapter list, Whose phone, Clock, When things go wrong, Reset, concept label. Nothing floats over content.
5. Free explore: no bubbles; Demo button still available.

## B · Logic fixes
1. **Extensions are requests to the lender.** Remove the system auto-approve (including the "one day past max days" exception). Flow: borrower taps Extend → picks +1/+2 days → "Ask Srinivasan" → owner gets a push and a card with one-tap Approve / Decline (and sees whether the item is booked next). Borrower sees "Waiting for Srinivasan · asking before the due time counts as on time". Add an owner preset in the lender rules: "Auto-approve extensions when nobody has booked it" (default **off**); if on, the system approves and the owner is notified. Update the store, tests and demo step 4.1 (Riya asks → switch to Srinivasan → Approve → back to Riya).
2. **One place to pick dates.** Item detail currently has a tappable "Availability" day strip AND the Choose dates sheet with a calendar. Make the item-detail strip **read-only** (non-interactive, shows free / booked with a legend; no selected state), and do all date picking in the booking sheet only. If a search date filter is set, the sheet opens pre-filled.
3. **Desk pickup copy vs slot chips:** for desk handover the chips mean "earliest collection time"; label the section "Ready for you from" and add the return time row ("Return by Mon 7 Dec, 8 pm" with an edit chip that adjusts within max days). For doorstep, the chips are real meeting slots ("10:00–10:30").
4. **"I have one" on Asks:** only show it when the viewer has a matching listed or ticked item; otherwise show "Can you help?" which opens a 2-step "Add it to your shelf" flow. Riya (no shelf) must not see "I have one".
5. "Need it now?" on the booking sheet is a dead note. Make it a toggle that switches to Doorstep and shows the owner's next slot within the hour, or remove it.
6. Check every other place where the system decides for a person, and make sure the owner or borrower stays in control (approvals, extensions, early return, issue resolution). Log what you changed.

## C · Layout and visual fixes
1. **Tab roots (Ask, My Loans, Profile)** have a back chevron; remove it. Explore is the module root: use a "Close" (×) or "NoBrokerHood" back label on the left to return to the NBH home.
2. **Profile**: rebuild as a standard profile screen: large header (avatar 72 px, name, "B-1104 · Tenant · Moved in Nov 2026", verified badge), a single stats row (Lent · Borrowed · On time) without a nested card, earned badges as chips, then grouped lists (iOS inset-grouped style): Lending (My shelf, Help your neighbours) · Activity (Notifications) · Privacy & help. No card-in-card, no grey band behind the header, consistent 16 px insets, rows ≥ 56 px, chevrons aligned.
3. **NBH home**: remove the duplicate "Borrow from neighbours, not stores" card (the Library tile already says it), or turn it into a real "How it works" 3-step strip.
4. **Category tiles**: replace the tiny count badge in the corner with a caption ("6 things").
5. **CTA colour rule**: primary actions are always brand red (`--brand`); teal (`--share`) is only for trust/status (badges, deposit held, desk). Fix "Ask the society" (currently teal) and any other teal buttons.
6. Notifications: same white background and grouped style as the other screens; empty and "all caught up" states.
7. Consistent large-title headers on tab roots (title 28/34 bold, subtitle 15 muted), standard 44 px nav bar on pushed screens, with the title centred and truncated.
8. Sticky bottom CTA bars: same height, padding and shadow on every screen; price/deposit summary on the left, one primary button on the right.
9. Remove any text truncation that hides meaning (e.g. "Tick what you own in 2… seconds"): wrap to 2 lines instead.

## D · Review every screen at 402×874 and 360×800 (fix what you find)
Explore · search results + empty · bundle · item detail (all variants) · booking sheet · review + UPI sheet · loan detail in every state · pickup check (photos, checklist, marks, code) · on loan · extend · return check + before/after · closed · issue claim ladder · Ask composer + live · Ask inbox · lender starter-30, quick listing, rules, availability, preview · request card · return review · guard view · profile · notifications · wireframes page · desktop two-phone stage.
For each: alignment on the 4/8 grid, one primary action, nothing overlapping, nothing cut off, plurals and ₹ format, empty/loading states, tap targets, dark text contrast, consistent status chips and loan stepper.

## E · Verify
- Fresh load on a phone: the welcome card appears; Start → bubbles walk through all chapters with Next only; Do it for me works; Skip tour leaves a clean Free explore; Restart works.
- Desktop 1440×900: welcome card → two-phone stage with bubbles on the right phone; no regressions.
- npm run build, npm test (update tests for the extension change), zero console errors.
- Update builder/PROGRESS.md with a "P15 QA" section (what changed, decisions), commit "P15 QA: onboarding demo, lender-approved extensions, UI polish", git pull --rebase, push.
