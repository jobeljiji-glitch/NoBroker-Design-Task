# 04 · Product spec

## Information architecture
```
NoBrokerHood shell (static lookalike)
└─ Home: greeting, society card, tiles [Visitors, Parcels, Helpdesk, Payments, Amenities, Library (NEW)]
   └─ Hood Library (working module) — tab bar:
      ├─ Explore   — search, Ready today, moment bundles, categories, Neighbours are asking, Ask CTA
      ├─ Ask       — compose an Ask, my Asks, Asks from neighbours I can help with
      ├─ My Loans  — segmented: Borrowing | Lending  (each: Active · Upcoming · Past)
      └─ Profile   — trust card, Good Neighbour stats, my listings, settings (pause lending, notifications)
   Global: Notifications inbox (bell), Loan detail (single source of truth for any loan)
Demo-only: Guard tablet card (in demo panel) · /#/wireframes (lender wireframes) · /#/kit (component sheet)
```

## Routes (HashRouter)
`/` NBH home · `/library` Explore · `/library/search?q=` · `/library/category/:id` · `/library/bundle/:id` · `/library/item/:id` · `/library/item/:id/book` · `/library/item/:id/review` · `/library/ask` · `/library/ask/new` · `/library/ask/:id` · `/library/loans` · `/library/loan/:id` · `/library/loan/:id/pickup` · `/library/loan/:id/return` · `/library/loan/:id/issue` · `/library/lend/start` (starter-30) · `/library/lend/new?fromAsk=` · `/library/lend/request/:id` · `/library/profile` · `/library/notifications` · `/wireframes` · `/kit`
Routes render inside the phone frame, except `/wireframes` and `/kit`, which are full-page.

## Loan state machine (implement as pure functions + tests)
```
requested ──approve──▶ approved ──ownerDropsAtDesk──▶ at_desk ──pickupOTP──▶ on_loan
   │ decline/expire/cancel        │ cancel (either side)            │ noShow(2h)         │
   ▼                              ▼                                  ▼                    ├─ due_soon (≤ 12 h)
 closed(declined|expired|cancelled)   closed(cancelled)       closed(no_show)          ├─ overdue (> due)
                                                                                        ├─ extension_requested ─▶ on_loan (new due) | denied
                                                                                        ├─ problem_reported (flag)
on_loan|overdue ──returnOTP──▶ returned_pending_check ──release (owner or auto 2 h)──▶ closed(completed)
                                         └──reportIssue(≤ 24 h)──▶ issue_open ──supportDecision──▶ closed(resolved: full|partial|no release)
Doorstep variants: approved ──doorstepHandover(OTP)──▶ on_loan ; on_loan ──doorstepReturn(OTP)──▶ returned_pending_check
```
Every transition appends an event to `loan.timeline[]` with `at` (simulated time), `actor` (borrower/owner/guard/system), `type`, optional `photos[]` and `note`. The Loan detail stepper is derived from state: **Requested → Approved → At desk → On loan → Returned → Closed** (Doorstep skips "At desk").

## Data model (TypeScript)
```ts
type Tower = 'A'|'B'|'C'|'D'|'E'|'F';
interface Resident { id; name; firstName; flat: string /* 'B-1204' */; tower: Tower; residentSince: string; role: 'owner'|'tenant';
  avatar: string; stats: { lent: number; borrowed: number; onTimeReturns: number; totalReturns: number; replyMins: number; savedForNeighbours: number };
  badges: ('good_neighbour'|'reliable_borrower'|'quick_replier')[]; isNewResident?: boolean; }
interface Item { id; ownerId; title; brandModel?; category: CategoryId; photos: string[] /* front, accessories, label */; condition: 'like_new'|'good'|'well_used';
  included: string[]; ownerNote?; estValue: number; deposit: number /* 0 if estValue < 1500 */; pricePerDay: number /* 0 = free */;
  maxDays: 1|2|3|5|7; who: 'society'|'tower'|'good_history'; approval: 'manual'|'instant_reliable'; handover: ('desk'|'doorstep')[];
  bulky?: boolean; hygiene?: boolean; status: 'listed'|'paused'|'lazy' /* ticked in starter-30, no photos yet */; bookings: {from;to;loanId}[]; timesLent: number; }
interface Loan { id; itemId; borrowerId; ownerId; from; to; handover: 'desk'|'doorstep'; slot: string; note?; state: LoanState;
  deposit: { amount; mode: 'reserve_pay'|'pay_refund'|'none'; status: 'held'|'released'|'partly_released'|'claimed' };
  pickupOtp; returnOtp; dropOtp; checks: { pickup?: PhotoCheck; return?: PhotoCheck }; extension?: {...}; issue?: {...}; timeline: LoanEvent[]; }
interface PhotoCheck { photos: { slot: 'front'|'accessories'|'marks'; src; matchedGhost: boolean }[]; included: Record<string, boolean>; marks: { x; y; note }[]; ticks?: { cleaned?; charged? } }
interface Ask { id; byId; text; category; from; to; willingToPay: boolean; depositOk: boolean; sentTo: number; replies: { residentId; itemId?; at }[]; state: 'open'|'matched'|'closed' }
interface Notification { id; to; at; title; body; link; read; kind: 'loan'|'ask'|'system' }
```

## Seed data (realistic)
- Society: **Palm Grove Residency, Baner, Pune** · 624 flats · Towers A–F · desk per tower.
- Me (default role): **Riya Sharma, B-1104, tenant, joined 3 weeks ago**, onTime 3/3 (borrowed earlier from A-tower; makes instant book possible on some items).
- Lender: **K. Srinivasan, B-1204, owner since 2014**, lent 14, on-time 100%, replies ~20 min.
- Guard: **Ramesh Pawar, Tower B desk**.
- 12 more neighbours with varied stats (e.g. Asha Kulkarni A-702, Farhan Shaikh C-305, Priya Nair D-1102, Gurpreet Singh E-501, Ananya Rao F-904, Vikram Joshi B-807, Meenakshi Iyer C-1201 …).
- ~26 items across categories. Must include: Bosch GSB 500W impact drill (₹800 deposit, free, 3 days, desk+doorstep, B-1204) · 6-step aluminium ladder (bulky, doorstep) · Quechua 4-person tent · 2 sleeping bags · Epson projector (₹15,000 value → paid ₹199/day, deposit ₹3,000, good history only) · JBL party speaker · 2 folding mattresses (hygiene, bulky) · 6 folding chairs · Hawkins 10 L pressure cooker · Usha sewing machine · Philips steam iron · Philips air fryer · stroller (hygiene) · Catan · Codenames · Ticket to Ride · JEE prep book set · Black+Decker glue gun · stud finder (missing on purpose, for E1) · trolley suitcase · badminton set · yoga mats · extension cord 10 m · camping stove · tool kit 46-pc · Diwali light strings.
- Categories: Tools & DIY · Home & Kitchen · Hosting & Events · Travel & Outdoors · Kids & Baby · Books & Games · Electronics · Fitness & Sports.
- Bundles: **Relatives visiting** (mattresses, chairs, pressure cooker) · **Diwali prep** (ladder, lights, extension cord) · **Match night** (projector, speaker, chairs) · **Trek weekend** (tent, sleeping bags, stove).
- One open Ask from Asha ("Need a sewing machine this week for Navratri outfits") so the lender role has something to answer.

## Screens (borrower, hi-fi). Content is indicative; keep the meaning, polish the words
1. **NBH Home**: greeting "Good evening, Riya", society card, existing tiles (static, toast "Part of NoBrokerHood. Not in this prototype"), **Library** tile with NEW badge and a subtitle "Borrow from neighbours".
2. **Explore**: header "Hood Library", subtitle "Palm Grove Residency · 26 things to borrow", bell; search "Search drills, tents, Catan…"; "Ready at your desk today" carousel; **Moment bundles** row; category grid (8); "Neighbours are asking" strip (lender's way in); full-width **"Can't find it? Ask the society"** card. Item card: photo, title, owner avatar + "Srinivasan · Tower B", availability tag (Free today / From Tue), price tag (Free / ₹199/day), deposit tag (₹800 held).
3. **Search / category / bundle results**: filter chips (Available on [date], Free only, Desk handover, My tower); sort (Nearest, Most lent); empty state → Ask (E1).
4. **Item detail**: photo carousel with dots; title + condition chip; "What's included" list; owner card → Owner sheet; 14-day availability strip; rule rows with icons (Max 3 days · ₹800 deposit, held not paid · Free · Desk or doorstep · Instant book for reliable borrowers); owner note; sticky CTA "Choose dates". Variants: booked (E2), restricted (E4), paused (E3).
5. **Owner sheet**: big avatar, name, tower (flat hidden until approval), resident since, behaviour stats, badges, "Other things Srinivasan lends".
6. **Book sheet** (full-height sheet): range calendar (greys unavailable, caps at maxDays), handover cards (Security desk: "Recommended · no need to meet"; Doorstep: owner's slots; Desk disabled with reason if bulky), pickup slot chips (Sat 10:00, 12:00, 16:00), note to owner (placeholder "Mounting 2 shelves, I've used drills before").
7. **Review & request**: summary; **Deposit card** "₹800 held via UPI Reserve Pay · released automatically after return" + info sheet; "How you're protected" (3 rows); agreement checkbox "I'll return it on time and in the condition I got it"; CTA "Request to borrow" / "Book instantly"; UPI approve mock sheet (bank: "HDFC Bank ••4821", "Block ₹800", PIN dots), with the E12 fallback.
8. **Loan detail** (state-driven): stepper; big status card (title, subtitle, time); context actions; counterpart card; timeline log; help. States: Requested (with "Usually replies in ~20 min" and backup suggestion after 3 h), Approved, At desk, On loan (due ring), Due soon, Overdue (amber), Extension, Returned pending, Issue, Closed.
9. **Pickup check**: step 1 photos (3 slots; live camera with **ghost overlay** of the owner's photo at 30% opacity + alignment frame; shutter; "Use sample photo" fallback); step 2 included checklist; step 3 "Report an existing mark" (tap to pin); CTA "Show pickup code" → **OTP screen** (4 big digits, rotates, "Show this to Ramesh at Tower B desk") → guard confirms → success (confetti-light + "On loan · Return by Mon 8 pm").
10. **On loan**: due ring countdown; owner tip; actions: Extend (sheet: +1/+2 days, availability-checked), Report a problem, Return early, Message (templated messages only, e.g. "Thank you!", "Running 30 min late").
11. **Return check**: same 3 photos with **before/after slider** against pickup photos; ticks (Cleaned ✓, Charged ✓, all included ✓); return mode; return OTP → guard confirms.
12. **Closed**: "Returned on time 🎉", deposit released (animated ₹ counter), reliability "4/4 on time", **thank-you sticker** picker (Thank you / Lifesaver / Neighbour of the year), private "As described?" yes/no, impact "You saved ₹3,500", cross-sell row (one line, dismissible).
13. **Ask composer**: what (text + category suggestion), when (dates), toggles "Happy to pay" / "Deposit OK", preview "Sent to 34 neighbours who own tools"; **Ask live**: animated counter of notified neighbours, replies appearing ("Srinivasan has one · Tower B"), pick a reply → Book.
14. **Notifications**: inbox grouped Today/Earlier; lock-screen push previews rendered in the demo panel.
15. **Profile**: trust card, Good Neighbour stats, my listings, "Help your neighbours" (starter-30), pause lending.

## Screens (lender, hi-fi in app; also greyscale on /wireframes)
L1 Lending tab (active loans, requests, listings, lazy items) · L2 **Starter-30 grid** (tick what you own; counter "You could help 120 neighbours") · L3 Ask inbox card ("Riya needs a drill Sat · You said you have one" → I have one / Not now) · L4 Photos (3 guided slots) · L5 Details (title suggestion, auto category, condition chips, included chips, note) · L6 **Rules presets** (who, approval, max days, price locked under ₹5,000, deposit slider with suggestion + "Why a deposit?") · L7 Availability & handover (Always / Weekends / Custom; desk ✓, doorstep slots) · L8 Preview & publish (exactly as borrowers see it) · L9 Request card (approve / suggest dates / decline) · L10 Desk drop-off (drop OTP) · L11 Return review (before/after, Release deposit / Report an issue) · L12 Issue claim (pins, amount ≤ deposit, note).

## Copy samples (tone reference)
- Nudge: "Hope the shelves went up well! The drill is due tomorrow at 8 pm. Extend or plan your return?"
- Overdue day 1: "The drill was due yesterday. No stress. Return it today at Tower B desk, or extend if Srinivasan's free."
- Decline: "Srinivasan can't lend it those days. Here are two similar drills nearby."
- Protection: "Photos at pickup and return. Your deposit is only touched if both sets of photos show new damage."
- Desk: "Drop it at Tower B desk. Ramesh logs it with a photo, just like a parcel."
