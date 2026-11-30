# P07 · Book: dates, handover, review, deposit, request, approval

> **Revisions to apply:** Apply 07-revisions **R2** (deposit rule via `depositFor`), **R3** (≤ 7 taps: prefilled dates, desk + earliest slot preselected, consent line instead of checkbox), **R4** (lender sees requester record; borrower sees anonymous owner until approval; declines anonymous), **R5** (doorstep, 'Need it now', desk hours, L-size doorstep only), **R11** (availability via `isRangeFree`). Deposit release copy: on owner confirmation or automatically 24 h after return.
Read builder/04 §Screens 6–8, 01 D5/D7/D14/D15, 03 E9–E15.
## Build
1. **Book sheet**: RangeCalendar (blocks booked days, caps at maxDays, shows "3 days max"), handover cards (desk recommended; doorstep with owner's slots; desk disabled with reason if bulky), pickup slot chips, note.
2. **Review & request**: summary, DepositCard (held via UPI Reserve Pay; none for items < ₹1,500; paid items show price × days), "How you're protected" rows, agreement checkbox, CTA "Request to borrow" or **"Book instantly"** when eligible (badge "You can instant-book · returned on time 3/3").
3. **UPI approve mock sheet**: app chooser (generic UPI apps, no real brand logos), "Block ₹800 · HDFC Bank ••4821 · released automatically", 6-dot PIN pad (any 6 digits work), success tick. Fallback (E12): "Your bank doesn't support Reserve Pay yet" → "Pay ₹800 now, refunded automatically within 2 h of return" / "Choose another app". Triggerable from the demo panel.
4. **Loan detail** (state-driven, single source of truth): LoanStepper, StatusHero per state, counterpart card (flat number revealed after approval, D15), timeline log, contextual actions. Requested state: "Usually replies in ~20 min"; after 3 h simulated → expired + backup owner card (E10).
5. **Owner side (role Srinivasan)**: request card in My Loans › Lending with borrower trust card ("New resident · 3 weeks · returned on time 3/3"), note, dates → Approve / Suggest other dates / Decline (kind reasons). Decline → Riya sees the decline screen with 2 alternatives + Ask (E9).
6. Borrower cancel (E14) and owner cancel (E15) flows.
## Accept when
As Riya request → switch to Srinivasan approve → back to Riya: approved push + Loan detail updated. Decline, expire and UPI fallback paths all work. Commit "P07 booking" and push.
