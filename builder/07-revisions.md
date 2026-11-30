# 07 · Revisions v2 (OVERRIDES 01–06 wherever they differ)

## R1 · What can be lent (scope)
| Size | Examples | Handover |
|---|---|---|
| **S** · fits the desk shelf | drill, books, board games, iron, glue gun | Desk or doorstep |
| **M** · one person can carry | ladder, suitcase, projector kit, tent, sewing machine | Desk if the society allows M items, else doorstep |
| **L** · two people / furniture | 2 mattresses, 6 folding chairs | **Doorstep only** |
**Not allowed in v1**, with a kind explanation at listing: **vehicles** (cars, scooters, bikes; renting a private vehicle for money is illegal under the Motor Vehicles Act, and free lending puts the insurance and liability on the owner), medicines, weapons, helmets and child car seats (safety-critical, unknown history), food, jewellery and cash-like valuables, items worth **over ₹50,000** (laptops, cameras: a deposit can't cover them; people are least willing to lend these anyway). Bicycles without a motor are allowed.

## R2 · Deposit rule (one simple, predictable formula)
- Item value < ₹1,500 → **no deposit**.
- ₹1,500–₹50,000 → suggested **25% of value, rounded to ₹100, capped at ₹10,000** (the UPI Reserve Pay block limit). The owner can lower it to ₹0 or raise it up to 50% of value (cap still ₹10,000).
- Items worth > ₹25,000 → "Good history only" by default.
- Examples: drill ₹3,200 → ₹800 · projector ₹30,000 → ₹7,500 · board game ₹1,200 → none.

## R3 · Fewer taps (targets the app must meet)
- **Borrow: tile → request in ≤ 7 taps + UPI PIN.** Defaults: dates prefilled from the search date filter (or next weekend), Security desk preselected, earliest slot preselected, no agreement checkbox (one line of consent text above the CTA). "Borrow again" for repeat items.
- **Pickup ≤ 6 taps.** Photo count by category: books/games/small items **1 photo**; tools/electronics/outdoor **3 photos**. Checklist has a single "All there ✓" tap with expand-to-edit.
- **Owner approve: 1 tap** from the push.

## R4 · Reputation without toxicity
- **Public = positive only.** Earned badges like compliments: *Always on time* · *Returns things clean* · *Quick replier* · *Good Neighbour (lent 10+)*. No scores, no stars, no negative labels, ever.
- **Factual record only where a decision needs it:** the lender sees "Returned on time 8/9" on the request card at decision time. It isn't shown on public profiles.
- **Forgiving by design:** only the last 12 months or 10 loans count; returns up to 2 h late count as on time; **asking for an extension before the due time counts as on time** (we reward communicating, not punishing).
- **Negative events stay private and only gate privileges:** they remove instant-book eligibility and "good history only" items; they're never broadcast.
- **Identity reveal:** before approval the **borrower sees the owner as "A neighbour in Tower B · Good Neighbour · lent 14 times"** (item photos, no name or face). The **lender sees the requester** (first name, tower, badges, record) so they can decide. **After approval both see full name, face and flat.** So **declines are anonymous** (the borrower never learns who said no), and approvals are personal. Ask replies likewise show "A neighbour in Tower B has one" until matched.
- **Quiet hide:** either side can hide the other (never notified) to stop repeated awkward requests.
- Disputes are never public and never go to the RWA unless an item is declared lost.

## R5 · Handover: desk by default, door-to-door anytime
- Modes: **Security desk** (default) and **Doorstep** (home to home, guard not involved). Doorstep is also the **"Need it now"** path (urgent within 1 h) and the automatic fallback when the desk is closed (society desk hours, e.g. 7 am–11 pm) or the item is size L.
- **Society setting** (RWA admin): desk handover on/off, sizes accepted, desk hours. Some societies won't allow storage at the desk.
- **Time decoupling:** with desk handover, owner and borrower never need the same time. The owner drops it any time before the pickup start (reminded the evening before); the borrower collects any time in desk hours within 24 h of the start. Return the same way; the owner collects at their convenience (reminder after 24 h).
- Any verified member of the flat can drop or collect (the flat is the identity unit).

## R6 · Codes (one-time handover codes, like parcels)
Each handover has a **single-use 4-digit code**, shown only in the app of the person handing over or collecting, and only during its window:
| Code | Who shows it | To whom | Effect |
|---|---|---|---|
| Drop | Owner | Guard | Item logged on the Library shelf (slot e.g. **LIB-B3**) + guard photo |
| Pickup | Borrower | Guard | Item released, loan starts |
| Return | Borrower | Guard | Item logged back + guard photo, owner notified |
| Collect | Owner | Guard | Item back with the owner, return review opens |
Doorstep: the receiver reads their code to the giver, who enters it (or taps "Handed over" and the receiver confirms). Wrong code: shake + "Check the latest code in the app". No rotation timer (guards type it once).

## R7 · Guard's job (≈ 15 s per action; no inspecting)
Enter code → take 1 photo → put on / take from the Library shelf. The guard is a **timestamp witness, not a judge of condition**. The guard app lists Library items under Parcels with a "Library" tag and the shelf slot.

## R8 · Condition evidence: who photographs what
1. **Listing (owner):** 1–3 baseline photos + **"Known marks"** pins (owner declares existing defects up front).
2. **Drop (guard):** 1 photo, timestamp.
3. **Pickup (borrower):** photos matched to the owner's baseline with the ghost overlay; any **new mark** not in the baseline is pinned → the owner is notified instantly ("Riya noted a scratch on the case lid") and it becomes part of the record. This protects the borrower.
4. **Return (borrower):** same angles, matched to the pickup photos (before/after slider) + guard photo.
5. **Owner review (≤ 24 h):** compares pickup vs return.
**Claim rule:** only damage that is visible in the return/guard photos and **not** in the pickup record can be raised. "Doesn't work any more" (functional fault) can be raised within 24 h with a short video. Normal wear (per the condition label) is never claimable.

## R9 · Resolving issues with as little money as possible (ladder)
1. **Let it go** (shown first, with warm copy: "Small marks happen. Most neighbours let these go.")
2. **Make it right, no money:** the borrower offers *Repair it* (book a NoBroker repair or fix it themselves), *Replace the part*, or *Replace the item*.
3. **Settle from the held deposit:** the owner picks a preset (Minor 10% · Part 25% · Major 50% · Lost 100% of the deposit, never more than the deposit); the borrower accepts or disputes.
4. **Neutral review** by Hood Library support from the photo record, decision within 48 h; the deposit is released accordingly.
No deposit (cheap items) → only options 1–2. In the common case no money moves at all: the deposit is a block, not a payment.

## R10 · Lender's shelf and the Ask inbox
- **My shelf**: every listed item with photos, details, rules and an availability calendar; plus **Ticked, not listed** (lazy items from starter-30).
- **Ask inbox, sorted for one-tap help:** ① **You have this** (Asks matching a listed item → "Lend it" creates a pre-filled request for the asker to confirm) ② **You might have this** (matches a ticked item → "Add photos & lend" → 60-second listing) ③ **Other asks** ("I have one" adds a new item to the shelf).

## R11 · Availability model
Item free dates = owner's rule (Always / Weekends only / Custom) − **Away mode** ranges − existing bookings − optional buffer (default 12 h between loans). Pending requests soft-hold dates for 3 h. Borrowers only ever see bookable ranges; desk items show "Collect any time 7 am–11 pm on day 1".

## R12 · Guided demo stage (show every user)
- **Desktop ≥ 1280 px: two phones side by side**: **Riya (borrower)** left, **Srinivasan (owner)** right (each 402×874, scaled to fit) + the **demo panel** with the **Guard tablet** card and lock-screen pushes. Actions on one phone show up live on the other (approve on the right → push on the left).
- 768–1279 px: one phone + role switcher (Riya · Srinivasan · Ramesh), auto-switched by the guided steps with a short "hand-off" animation.
- Mobile: single phone full screen, "Demo" sheet with the role switcher.

## R13 · NoBroker business integration (verified: NoBroker Home Services offers cleaning, painting, electrical, carpentry and plumbing)
Contextual, quiet, always "or", never blocking:
| Borrow context | Offer |
|---|---|
| Drill, wall plugs, stud finder | "Or have a NoBroker carpenter or electrician mount it" |
| Ladder (Diwali, fans) | "Or book NoBroker electrician / cleaning" |
| Mattresses / chairs (guests coming) | "Deep-clean before guests? NoBroker Cleaning" |
| Paint brushes / rollers | "Get a NoBroker painting quote" |
| Trolley suitcase, boxes | "Moving? NoBroker Packers & Movers" |
| Damage resolution (R9 step 2) | "Repair with NoBroker" as the no-cash fix |
Placement: a small "Or get it done" card on item detail and the Ask composer, and one line on the Closed screen. Plus: brand-sponsored society kits, intent signals used only in-app, retention against MyGate (no lending feature), and a later commission on paid rentals.

## R14 · Deposit release timing (fixes a conflict in 01/04)
The deposit is released **when the owner taps "Looks good"**, or **automatically 24 h after return** if no issue is raised. The 24 h issue window and the auto-release are the same window, so a deposit can never be released before an issue could be raised. (`REVIEW_WINDOW_HOURS` in `src/domain/rules.ts`.)

## R15 · Where the handover happens
The desk is the **owner's tower desk** (e.g. Tower B desk for Srinivasan). Shelf slots are `LIB-<tower><n>`.
