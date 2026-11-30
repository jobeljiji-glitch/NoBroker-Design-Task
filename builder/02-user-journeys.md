# 02 · User journeys

Personas are assumptions (the brief requires no interviews).
- **Riya Sharma, 27, borrower.** Product analyst, tenant in **B-1104** for 3 weeks with a flatmate. Knows nobody yet. Needs a drill Saturday for shelves. Won't buy a ₹3,500 drill for two uses, won't post in a 600-member WhatsApp group, and fears being blamed for a scratch.
- **Mr. K. Srinivasan, 58, lender.** Retired engineer, owner in **B-1204** since 2014. Well-kept Bosch drill, ladder, his son's old trekking gear, books. Happy to help, scared of things coming back broken, too polite to chase, not great with complex apps. His daughter Meera also uses the flat's account.
- **Ramesh, guard.** Tower B security desk. Already uses the NoBrokerHood guard app for visitors and parcels. Needs a single-tap action, no new workflow.

---

## A. Borrower journey: Riya borrows a drill

| Stage | Riya does | Thinks / feels | Pain today (WhatsApp) | Hood Library response | Screen(s) |
|---|---|---|---|---|---|
| 0 Trigger | Shelves arrive Friday; she needs a drill Saturday | "I'm not buying a drill for 2 holes." | Buy online or ask 600 strangers | Library tile on the app she already opens daily for gate approvals | NBH Home → Library tile (NEW) |
| 1 Discover | Searches "drill" | "Does anyone even have one? Free Saturday?" | No inventory, no availability | Results show **availability for her date**, owner face + tower, "Ready at Tower B desk" | Explore, Search results |
| 1b If nothing | No result for "stud finder" | "Ugh, dead end." | Dead end | Empty state becomes **Ask the society**: sent to the 34 residents who own tools; live counter; replies arrive | Ask composer, Ask live |
| 2 Evaluate | Opens the item | "Is it in good shape? Who is this person? Will they say yes?" | Unknown owner, unknown condition | Owner photos, "What's included" list, owner card (B-tower, resident since 2014, "Lent 14 times · returned on time 100%", replies in ~20 min), rule chips | Item detail, Owner sheet |
| 3 Book | Picks Sat 10:00 → Mon 20:00, handover = Security desk | "I don't want to coordinate timings." | Back-and-forth chat | Desk pre-selected ("no need to meet"), slot chips, max days enforced, unavailable days greyed | Book sheet |
| 4 Commit | Reviews, sees deposit | "₹800 — will I lose it if it was already scratched?" | Cash deposit or none | **₹800 held, not paid** (UPI Reserve Pay), auto-released; "How you're protected" (photos both ends, deposit touched only after a photo comparison) | Review & request, UPI approve mock |
| 5 Wait | Request sent | "Will he say yes?" | Silence | Live status: "Usually replies in ~20 min"; timeline stepper; auto-suggest a backup owner if no reply in 3 h | Loan detail (Requested) |
| 6 Approved | Push: Approved | Relief | — | Pickup card: Sat 10:00, Tower B desk, map pin, add to calendar. Flat number now visible | Push, Loan detail (Approved) |
| 7 Ready | Drill dropped at the desk | — | Needs both people home | Push: "Ready at Tower B desk"; guard photo of the item on the shelf | Loan detail (At desk) |
| 8 Collect | At the desk, taps "I'm at the desk" | "Quick, and not my fault if anything's off." | Awkward inspection with the owner | **3-photo check with ghost overlay** + included checklist (13 bits ✓) + "Report an existing mark"; then OTP; Ramesh confirms; success animation | Pickup check, OTP, Success |
| 9 Use | Mounts shelves | — | — | Due ring "Due Mon 8 pm"; tips card from owner ("Use the 6 mm bit for walls") | Loan detail (On loan) |
| 10 Nudge | Sunday 7 pm push | "Oh, I need one more day." | Awkward to ask; owner awkward to chase | Friendly copy + **one-tap Extend**; auto-approved if no next booking | Push, Extend sheet |
| 11 Return | Returns Tuesday at the desk | "Hope he's happy with it." | Owner must be home | Return check: same 3 photos with **before/after slider**, "Cleaned ✓ Charged ✓", OTP at desk | Return check, OTP |
| 12 Close | Deposit released | Pride, relief | — | "Returned on time 4/4", deposit released, thank-you sticker to owner (no stars), "You saved ₹3,500", one-line handyman cross-sell | Closed |

**Emotional curve:** low at Trigger/Evaluate (uncertainty) → up at Approved → dip at Collect (fear of blame) → up after the photo check → small dip at Nudge → peak at Close.

---

## B. Lender journey: Mr. Srinivasan

| Stage | Does | Thinks / feels | Hood Library response | Screen(s) |
|---|---|---|---|---|
| 0 Onboard (lazy listing) | Sees "Help your neighbours" card on Library | "I don't have time to photograph everything." | **Starter-30 grid**: tick what you own (drill, ladder, tent…). No photos. 20 seconds. "You'll only be asked when a neighbour needs one." | Lender onboarding |
| 1 Asked | Push: "A neighbour in Tower B needs a drill this Sat. You said you have one." | "Sure, why not." | **Reply-to-list**: "I have one" opens a 60-second listing prefilled from the Ask (category, dates) | Ask inbox → Quick listing |
| 2 List | Takes 3 guided photos (front / accessories / model label), confirms title suggestion "Bosch GSB 500W impact drill", condition "Good", included checklist (quick chips) | "Will it come back intact?" | Deposit **suggested ₹800** (≈25% of an est. ₹3,200), editable; "Why a deposit?" tip | Photos, Details, Rules |
| 3 Rules | Picks presets | "I want control." | Who: My society / My tower / Good history only · Approval: I approve / Instant for reliable borrowers · Max 3 days · Free (pricing locked under ₹5,000 value) | Rules |
| 4 Handover | Desk ✓, Doorstep (weekend mornings) | "I don't want to wait at home." | Desk explainer: "Drop it at Tower B desk; Ramesh logs it with a photo" | Availability & handover |
| 5 Publish | Preview as borrowers see it | Confidence | "Live in Palm Grove Residency. Riya has been notified." | Preview, Published |
| 6 Approve | Gets Riya's request card | "Who is she?" | Card: face, B-tower, "New resident · 3 weeks", note "Mounting 2 shelves, used drills before", dates → Approve / Suggest other dates / Decline (with kind reasons) | Request card |
| 7 Drop off | Leaves the drill at the desk | — | Desk drop flow: shows the drop-off OTP to Ramesh | Drop-off |
| 8 While lent | — | "Will she return it?" | Status visible; reminders go out from the app, not from him | Lending tab |
| 9 Returned | Push: "Your drill is back at Tower B desk" | Relief | Before/after photos to compare; **Release deposit** (default, auto in 2 h) or **Report an issue** (within 24 h) | Return review |
| 10 Recognition | — | Goodwill | "Good Neighbour: lent 15 times · ₹48,200 saved for neighbours"; thank-you sticker from Riya | Profile |

---

## C. Guard micro-journey: Ramesh (shown as a tablet card in the demo panel)
1. Library items appear in the existing **Parcels** list with a "Library" tag. Drop-off: the lender shows a drop-off OTP → Ramesh taps **Received**, takes 1 photo → shelf slot B-3.
2. Pickup: the borrower shows an OTP → Ramesh enters it → **Handed over** (1 tap).
3. Return: the borrower shows the return OTP → **Received** + 1 photo → the owner is notified.
About 15 s per action. No new app, no new training. The guard app already supports 8 regional languages.

---

## D. Service blueprint (backstage, for the deck)
| Step | Frontstage (resident) | Guard | System backstage |
|---|---|---|---|
| Request | Request sent | — | Availability lock (soft hold 3 h), owner notified, backup-owner timer |
| Approve | Approval push | — | UPI Reserve Pay block created (₹800), pickup OTP generated |
| Drop-off | Owner drops at desk | Received + photo | Item state At desk, borrower notified |
| Pickup | Photo check + OTP | Handed over | Loan starts, due timer, reminder schedule |
| On loan | Nudges, extend | — | Extension check against next booking |
| Return | Photo check + OTP | Received + photo | Owner notified, 2 h release window, 24 h issue window |
| Close | Deposit released | — | Block released, reliability updated, cross-sell eligibility |
