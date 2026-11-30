# P09 · On loan, extend, return, close

> **Revisions to apply:** Apply 07-revisions **R6** (return + collect codes), **R8** (claim rule), **R9** (issue ladder: Let it go → Make it right → Settle from deposit presets 10/25/50/100% → neutral review), **R13** (one quiet offer on the Closed screen). Deposit auto-release is **24 h** after return (not 2 h), or earlier when the owner taps 'Looks good'.
Read builder/04 §Screens 10–12, 01 D7/D8/D11, 03 E24–E26, E29, E34.
## Build
1. **On loan**: DueRing countdown from the simulated clock; owner tip card; actions Extend / Report a problem / Return early / Message (templated messages only).
2. **Reminders**: due-soon nudge (12 h before) as a push + banner with the warm copy from 04; lock-screen preview pushed to the demo panel.
3. **Extend sheet**: +1/+2 days; auto-approved if free and within max days (E24); blocked by the next booking with the polite copy (E25); otherwise sent to the owner.
4. **Report a problem** (E26): photos + note → calm confirmation "Thanks for telling us early. Srinivasan has been informed."
5. **Return check**: 3 photos (ghost overlay of the *pickup* photos) → **BeforeAfterSlider** per photo with pins; ticks: Cleaned, Charged (for battery items), All included; hygiene items require "Cleaned". Return mode (desk/doorstep) → return OTP → guard Received + photo.
6. **Owner return review** (Srinivasan): before/after per photo; primary "Looks good · release deposit"; secondary "Report an issue" (24 h window). If nothing is done, auto-release at 2 h (E34) with a notification.
7. **Closed screen** (Riya): "Returned on time" hero, deposit released with an animated counter, reliability "4/4 on time", thank-you sticker picker (3 illustrated stickers, sent to the owner's inbox), private "As described? Yes / No", impact "You saved ₹3,500 vs buying", one dismissible cross-sell row "Mounting more? Book a NoBroker handyman" (static).
8. Srinivasan's Profile updates: lent 15, Good Neighbour stats, sticker received.
## Accept when
The full loop discover → close works for both roles with the clock. Commit "P09 on loan and return" and push.
