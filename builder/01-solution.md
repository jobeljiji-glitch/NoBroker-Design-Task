# 01 · Solution: Hood Library inside NoBrokerHood

## One line
Borrow from neighbours, not stores. Book a slot, collect at your tower's security desk with an OTP and a 30-second photo check, and let the app handle reminders, the deposit and the evidence.

## The problem we solve (from research)
Neighbours already trust each other enough to lend. Lending fails because a loan has **no structure**: availability, timing, condition and return live in people's heads and WhatsApp. The **borrower carries the uncertainty**, the **lender carries the risk**, and **both carry the awkwardness**. A ₹500–5,000 item loses to a 10-minute delivery app because the *hassle* costs more than the item.

## Five insights → five design moves
| # | Insight | Evidence | Design move |
|---|---|---|---|
| 1 | What's scarce is certainty, not items | A study with Peerby found borrowers quit after one borrow because of the mental effort of uncertainty | Every screen answers *will I get it, when, where*. Slots instead of "chat to arrange". Backup owner suggested automatically |
| 2 | Lending is reactive | Peerby's founder: nobody goes looking for someone to borrow their stuff. Peerby filled most requests fast | **Ask the society** is a first-class entry point. **Lazy listing**: lenders tick what they own (no photos) and complete a listing only when someone asks |
| 3 | A loan is a parcel that comes back | NoBrokerHood already runs OTP-verified, guard-logged parcel handovers | **Security-desk handover** is the default: no meeting needed, the guard is the witness |
| 4 | Money changes the relationship | Fines raised lateness (Gneezy & Rustichini 2000); low pay can be worse than no pay (Heyman & Ariely 2004) | Free by default; pricing only for items ≥ ₹5,000; **no late fines**; deposit **held, not paid**, auto-released |
| 5 | Neighbours don't lack trust; they lack a referee | Airbnb: host photos affected bookings, review scores didn't (Ert et al. 2016) | Faces, flat numbers, tenure and behaviour counts ("Returned on time 9/9"), **no stars**. The app holds photo evidence and sends every reminder |

## Design principles (shown in the app's "Why" notes and in the deck)
1. **Neighbours, not strangers.** Face, name, tower, tenure, history. Trust comes from being known, not from paperwork.
2. **Certainty at every step.** Status, time and place are always visible. One loan timeline from request to return.
3. **The app does the awkward parts.** It sends the reminders, asks for extensions and handles deposits. No one chases anyone.
4. **Evidence over accusation.** Matched photos at pickup and return; disputes are settled by comparison, not argument.
5. **Faster than ordering online.** Desk handover, preset rules, instant-book for reliable borrowers. Every tap must earn its place.

## Positioning and integration
- **Where it lives:** a new **"Library"** tile (badge NEW) on the NoBrokerHood home and a module with its own 4-tab bar: Explore · Ask · My Loans · Profile.
- **Scope:** own society only in v1 (desk handover works only inside your own gate). Nearby societies are a "later" idea.
- **Why NoBroker can build it cheaply:** it reuses the verified resident directory (flat-level identity), the guard app's parcel/OTP flow, the marketplace listing pattern, UPI payments, and the notification system.
- **Prototype honesty:** we don't have access to the real NoBrokerHood app, so the prototype ships a lightweight lookalike *shell* and labels itself a concept.

## The core loop (happy path)
1. Riya (new tenant, B-1104) needs a drill this Saturday. She opens Library, searches "drill", sees Mr. Srinivasan's Bosch drill "Ready at Tower B desk Sat".
2. She picks Sat 10:00–Mon 20:00 and the **Security desk** handover, then sees ₹800 **held** via UPI and how she's protected. She requests it.
3. Mr. Srinivasan approves in one tap and drops the drill at the Tower B desk. Ramesh the guard logs it with a photo (parcel flow).
4. Saturday: Riya goes to the desk, matches 3 photos to the owner's originals (ghost overlay), ticks the "What's included" checklist, and shows her OTP. Ramesh confirms. The loan starts.
5. Sunday evening: a friendly nudge. She extends by a day with one tap; the extension is auto-approved because nobody else booked it.
6. Return: same photo check with a before/after slider, "Cleaned ✓ Charged ✓", OTP at the desk. Mr. Srinivasan gets a ping and the item is back at the desk. The deposit is released automatically 2 hours later unless he reports an issue.
7. Closure: "Returned on time 4/4", a thank-you sticker to the lender, "₹3,500 saved", and a gentle one-line handyman cross-sell.

## Key product decisions (decision → problem solved → alternative rejected)
| ID | Decision | Solves | Rejected and why |
|---|---|---|---|
| D1 | Module inside NoBrokerHood, own society only | Trust, distribution, cold start | Standalone city-wide app: needs KYC and insurance, competes for an install |
| D2 | Verified-flat identity on every person ("B-1204 · Resident since 2014") | Trust | Aadhaar/ID upload: heavy, and redundant inside a verified society |
| D3 | Two ways in: **Explore + Ask** | Cold start, awkwardness of asking 600 flats | Browse-only fails when the catalogue is thin |
| D4 | **Lazy listing** (starter-30 tick grid; photos only when asked) | Lender effort, cold start | Full listing up front: nobody does it for an uncertain favour |
| D5 | Handover: **Security desk (default)** or **Doorstep** | Scheduling friction | Chat-and-coordinate is WhatsApp again; a third "lender delivers" mode is a toggle under Doorstep |
| D6 | **3-photo condition check with ghost overlay**, both ends | Disputes, fear of blame | Free-text condition notes: vague and unverifiable |
| D7 | Deposit **held via UPI Reserve Pay**, auto-released 2 h after return unless an issue is raised; none for items < ₹1,500; max ₹10,000 | Lender risk without hostility | No deposit (lenders won't list valuable items); full insurance (cost) |
| D8 | **No late fines.** Nudge → one-tap extend → visible reliability → deposit only after support review | Late returns, relationships | ₹/day late fee: turns the obligation into a price |
| D9 | **Free by default**; pricing only for items worth ≥ ₹5,000, with a suggested price | Lender motivation without commercialising neighbourliness | Token prices (₹10/day) switch people to market norms |
| D10 | Rules as **presets** (who can borrow, approval, max days, handover, deposit) | Lender control without friction | Free-text terms: intimidating and inconsistent |
| D11 | Reputation as **behaviour**, not stars | Honest trust signals | 5-star ratings inflate between neighbours |
| D12 | **OTP at handover** (+ guard photo) | Clean state changes, proof | QR adds a scanning step; one-sided "mark returned" invites disputes |
| D13 | **Moment bundles** ("Relatives visiting", "Diwali", "Match night", "Trek weekend") | Discovery, Indian context, multi-item borrowing | Plain category grid only |
| D14 | **Instant book** earned by reliable borrowers for owners who allow it | Speed | Approval for everyone (slow) or for no one (unsafe) |
| D15 | Flat number shown only **after approval**; before that, tower + first name | Privacy | Full flat number to all 624 flats |

## Challenges we explicitly solve (reviewers will ask)
- **Guard workload:** same OTP + 1 photo as parcels, about 15 s. The guard sees a "Library" filter in the parcel list.
- **Bulky items** (mattress, tent): size tag; bulky items default to Doorstep, and the desk option shows "Too big for the desk".
- **Cheap items:** no deposit under ₹1,500 item value.
- **Elderly lenders:** large type, presets, starter-30 grid, voice-friendly labels; family members on the same flat can manage listings.
- **No-shows, disputes, late returns, damage, loss, move-outs:** see `03-edge-cases.md`. Every case has a designed screen or state.
- **Hygiene categories** (mattress, bedding, baby gear): a "Cleaned before return" tick is mandatory, plus an owner note.
- **Restricted items:** medicines, weapons, helmets, child car seats past expiry and food are not allowed, with a gentle explanation in the listing flow.

## Business case (for the deck)
Not a revenue line on day 1. It's an **engagement and retention layer** (weekly opens, resident-to-resident ties that make a society unlikely to switch to MyGate, which has no lending), a **cross-sell moment** for NoBroker home services (drill → handyman, mattress → deep cleaning), later **brand-sponsored society kits** (NoBrokerHood already sells brand activations), and a **commission on paid rentals** of high-value items.

**Metrics:** % of Asks filled within 24 h · % of loans returned on time · listings per 100 flats · repeat borrowers in 30 days · disputes per 100 loans.
