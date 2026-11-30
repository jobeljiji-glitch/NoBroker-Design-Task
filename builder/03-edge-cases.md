# 03 · Edge cases and designed responses

Every case has a response in the app. **Demo** = triggerable from the demo panel (build these). **Spec** = handled in logic and copy, with at least a visible state.
Tone rule: calm, neutral, never red alarms; use the warning/amber tokens and plain words.

## Discover
| # | Case | Designed response | Build |
|---|---|---|---|
| E1 | Search has no results | Empty state turns into **Ask the society** with the query prefilled; shows "34 neighbours own tools" | Demo |
| E2 | Item exists but is booked on her dates | Card shows "Free from Tue"; detail calendar greys out days; "Notify me when free" + 2 similar items | Demo |
| E3 | Owner paused lending (travelling) | Item hidden from Explore; via a direct link: "Srinivasan is away till 12 Dec" + alternatives | Spec |
| E4 | Item restricted to "My tower only" or "Good history only" and the borrower doesn't qualify | Book button replaced by a polite reason ("Lent to Tower B residents only") + alternatives. Never shows it as a personal judgement | Demo |
| E5 | New resident, no history | No instant book; request needs approval; owner sees "New resident · 3 weeks" (neutral, not a warning) | Demo |
| E6 | Prohibited item listed | Blocked at listing ("Medicines, helmets, child car seats and weapons can't be lent here for safety") | Spec |

## Ask
| # | Case | Designed response | Build |
|---|---|---|---|
| E7 | Nobody replies in 6 h | Suggest widening (all towers / flexible dates) and "Notify me if listed" | Spec |
| E8 | Several people reply "I have one" | Borrower sees replies as cards; picks one; others get a kind "Thanks, she found one" | Demo |

## Book
| # | Case | Designed response | Build |
|---|---|---|---|
| E9 | Owner declines | Kind copy + 2 alternatives + "Ask the society"; the decline reason is optional and never shown harshly | Demo |
| E10 | Owner doesn't reply in 3 h | Request auto-expires at 3 h (soft hold released); **backup owner suggested** with one tap to re-request | Demo |
| E11 | Two people request the same dates | First approved wins; the other request is auto-closed with alternatives and an apology from the app (not the owner) | Spec |
| E12 | UPI Reserve Pay unsupported by bank / block fails | Fallback sheet: "Pay ₹800 now, refunded automatically within 2 h of return" or "Choose another UPI app" | Demo |
| E13 | Item value > ₹10,000 (UPI block cap) | Deposit capped at ₹10,000; item auto-restricted to "Good history only" | Spec |
| E14 | Borrower cancels | Free until the item is dropped at the desk; after that "Let Srinivasan know?" with a one-line note. Block released instantly | Demo |
| E15 | Owner cancels after approval | Borrower notified with apology + alternatives; owner sees a soft note that cancellations affect "Reliable lender" | Spec |

## Collect
| # | Case | Designed response | Build |
|---|---|---|---|
| E16 | Item not yet at desk at pickup time | Status "Not at desk yet"; owner auto-nudged; borrower can switch to Doorstep with the owner's slot | Demo |
| E17 | Borrower no-show | 2 h grace → slot expires → item stays at desk for the owner to collect or reschedule; block released; private reliability note "Missed pickup" | Demo |
| E18 | Accessory missing at pickup | Unticked checklist item → "Take it anyway (noted)" or "Don't take it" (free cancel); owner notified; noted in evidence | Demo |
| E19 | Pre-existing scratch | "Report an existing mark" on a photo → pin + note → saved to evidence; owner sees it | Demo |
| E20 | Wrong or expired OTP | Shake + "That code didn't match. Show the latest code" + regenerate (codes rotate every 10 min) | Demo |
| E21 | Desk closed / guard busy / item too bulky | Doorstep switch with the owner's slots; bulky items default to Doorstep | Spec |
| E22 | Flatmate or family member collects | Any verified member of the borrower's flat can show the OTP (the flat is the identity unit) | Spec |
| E23 | Camera permission denied / no camera | Choose from gallery or use the guard's photo; check still completes | Demo |

## On loan
| # | Case | Designed response | Build |
|---|---|---|---|
| E24 | Extension requested, item free after | Auto-approved within the owner's max days; else sent to the owner | Demo |
| E25 | Extension requested, next booking exists | Polite "Asha in A-702 has it booked from Tue 10 am. Return by then, or ask her to swap?" | Demo |
| E26 | Item breaks during use | "Report a problem" → honest early report gets a calm flow (photos + note) → owner and support see it; the borrower is credited for reporting early | Demo |
| E27 | Owner needs it back early | Owner can request an early return; the borrower gets a polite ask with "Return by Sun 6 pm" or "Talk to support"; never forced | Spec |
| E28 | Borrower moving out | NoBrokerHood move-out flow flags open loans; must close before the move-out NOC | Spec |

## Return and after
| # | Case | Designed response | Build |
|---|---|---|---|
| E29 | Overdue by 1 day | Day 0: friendly nudge. Day 1: "Due yesterday. Return or extend?" (amber). Owner not involved yet | Demo |
| E30 | Overdue 3+ days | Owner sees "Contact borrower" (app sends a templated, warm message) / "Raise with support". Reliability visible to future lenders. Deposit untouched until support review | Demo |
| E31 | Never returned (14 days) | Support marks it lost → deposit transferred to owner → RWA escalation option; borrower can't borrow until resolved | Spec |
| E32 | Damage noticed by owner | Within 24 h: "Report an issue" → side-by-side photos with pins → claim amount (≤ deposit) → borrower responds (accept / dispute with note) → support decides from photos → deposit partly or fully released. Calm, neutral UI | Demo |
| E33 | Missing part on return | Same as E32, with "Part missing" preset and a quick "I'll bring it by tomorrow" option | Spec |
| E34 | Owner silent after return | Deposit auto-released after 2 h; issues can be raised until 24 h | Demo |
| E35 | Wear and tear vs damage | Condition presets (Like new / Good / Well used) set expectations; "normal wear" guidance shown at claim time | Spec |

## Lender and system
| # | Case | Designed response | Build |
|---|---|---|---|
| E36 | Owner wants to retire or pause an item | Pause with a date range, or Remove; active bookings protected | Spec |
| E37 | Lender gets many requests | Request inbox with approve/decline swipes; "Instant book for reliable borrowers" suggested | Spec |
| E38 | Hygiene items | "Cleaned before return" is mandatory for mattresses, bedding and baby gear | Demo (tick shown) |
| E39 | Offline / slow network | Skeletons; OTP screen works offline (code cached) | Spec |
| E40 | Accessibility | Large-text support, 44 px targets, screen-reader labels, no colour-only status (icon + text) | Build into everything |
