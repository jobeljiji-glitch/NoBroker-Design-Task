# P10 · Lender flow (hi-fi in app)

> **Revisions to apply:** Apply 07-revisions **R1** (prohibited list `PROHIBITED`, size picker S/M/L, value cap ₹50,000), **R2** (`depositBounds`), **R10** (My shelf + Ticked, not listed), **R11** (availability rule, Away mode, 12 h buffer).
Read builder/02 §B, 04 §Screens L1–L12, 01 D4/D9/D10.
## Build (role Srinivasan)
1. **Lending tab** (My Loans › Lending): requests (badge), active loans with stepper, listings, "Ticked but not listed" (lazy) items, earnings row only for paid items.
2. **Starter-30 grid** (`/library/lend/start`): 30 common items as tiles with icons in 6 groups; tick to add; counter "You could help 120 neighbours"; "No photos needed now. We'll ask only when a neighbour needs one." Save → items become `lazy`.
3. **Ask inbox → I have one** → **quick listing** prefilled from the Ask: 3 guided photo slots (front / accessories / model label; sample photos available), title suggestion chips, auto category, condition chips, included-items chips + add, owner note, safety block for prohibited categories (E6).
4. **Rules presets**: who can borrow (segmented), approval (I approve / Instant for reliable borrowers), max days chips, price (Free; "Charge per day" enabled only if estimated value ≥ ₹5,000, with a suggested range), deposit slider with suggestion (≈25% of est. value, 0 under ₹1,500, cap ₹10,000) and "Why a deposit?" sheet.
5. **Availability & handover**: Always / Weekends only / Custom; desk toggle with explainer; doorstep slots (weekday evenings, weekend mornings); "I can drop it off" toggle under doorstep.
6. **Preview & publish**: the exact borrower item card and detail; publish → success "Live in Palm Grove Residency. Asha has been notified."
7. Pause lending (date range) and remove listing (E36).
## Accept when
As Srinivasan: starter-30 → answer Asha's sewing-machine Ask → publish in under 60 s of clicks → Asha (seed) gets notified. Commit "P10 lender flow" and push.
