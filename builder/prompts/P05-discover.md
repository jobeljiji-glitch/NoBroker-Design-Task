# P05 · Discover: Explore, search, bundles, item detail, owner

> **Revisions to apply:** Apply 07-revisions **R1** (size tags; vehicles never appear), **R4** (identity reveal; use `ownerDisplay()`), **R3** (search date filter pre-fills booking), **R13** ('Or get it done' card on item detail via `serviceOffers` matched by tags).
Read builder/04 §Screens 2–5 and builder/03 E1–E5.
## Build
1. **Explore** exactly as specced: large title, search, "Ready at your desk today" carousel (items available now with desk handover), **Moment bundles** row (4 cards with photo collage), category grid, "Neighbours are asking" strip (Ask cards), "Can't find it? Ask the society" card. Pull-to-refresh with a skeleton shimmer once.
2. **Search**: instant results as you type (title, brand, category, synonyms: "drill" ↔ "drilling machine"); filter chips (Available on [date] with a date picker, Free only, Desk handover, My tower); sort (Nearest, Most lent). Recent searches.
3. **Empty search (E1)**: illustration + "Nobody's listed a stud finder yet" + primary "Ask the society" (query prefilled) + "34 neighbours own tools".
4. **Category and bundle pages**: bundle page explains the moment ("Relatives visiting this weekend?") and lets you add several items to one request flow (multi-item booking with the same dates; each owner approves separately).
5. **Item detail** with all variants: available, booked on chosen dates (E2: "Free from Tue" + notify me + similar), restricted (E4: polite reason + alternatives), paused (E3), paid item (₹199/day, total shown), bulky (desk disabled with reason), hygiene note. Photo carousel with pinch-free swipe and dots; availability strip; rule rows; owner card.
6. **Owner sheet** with the privacy rule (tower only before approval).
## Accept when
Every variant can be reached from seed data; content is realistic; nothing overflows at 360 px. Commit "P05 discover" and push.
