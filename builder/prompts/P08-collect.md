# P08 · Collect: desk drop-off, guard, photo check with ghost overlay, OTP

> **Revisions to apply:** Apply 07-revisions **R3** (photo count by category: books/games/small items 1 photo, else 3; single 'All there ✓' tap), **R6** (4 single-use codes: drop/pickup/return/collect, no rotation; use `loan.codes`), **R7** (guard: code → 1 photo → shelf slot), **R8** (owner's known marks shown as pins; new marks notify the owner instantly).
Read builder/02 §A 7–8 and §C, 04 §Screens 9, 03 E16–E23.
## Build
1. **Owner desk drop-off** (role Srinivasan): "Drop at Tower B desk" card → drop OTP → guard receives.
2. **Guard view** (role Ramesh, and as a compact GuardTabletCard in the demo panel): parcels-style list with a "Library" tag; actions: Received (1 photo, shelf slot) for drop-offs and returns; enter pickup OTP → Handed over. Large targets, minimal text, Hindi labels under English (e.g. "Received · प्राप्त").
3. **Pickup check** (Riya, route `/library/loan/:id/pickup`), 3 steps with a progress header:
   - Photos: 3 slots (Front, Accessories laid out, Any existing marks). Camera via `getUserMedia` (rear camera on phones) with the **owner's original photo as a 30% ghost overlay** + corner guides + "Line it up" hint; shutter; retake. If the camera is unavailable or denied: "Use sample photo" (preloaded close-match images) and "Choose from gallery" (E23). Desktop default = sample photos.
   - Included checklist (13 bits, 2 batteries, charger, case); unticking one opens E18 (take it anyway, noted / don't take, free cancel).
   - Marks: tap on a photo to drop a pin + note (E19).
4. **OTP screen**: OtpBlock (rotates every 10 simulated minutes), "Show this to Ramesh at Tower B desk"; wrong OTP on the guard side shakes (E20). On "Handed over" → success animation (light confetti, stepper advances, "On loan · Return by Mon 8 pm").
5. **Not at desk yet** (E16) and **no-show** (E17) states, triggerable from the demo.
## Accept when
Full pickup works on desktop (sample photos) and on a real phone over HTTPS (live camera with ghost overlay). Commit "P08 collect" and push.
