# P04 · NoBrokerHood shell, Library navigation, notifications

> **Revisions to apply:** Apply 07-revisions **R4** (owner shows as 'A neighbour in Tower B' until approval, via `ownerDisplay()`), **R12** (each phone is its own MemoryRouter; banners appear on the right phone).
## Build
1. **NBH Home** (route `/`): a lookalike NoBrokerHood home: greeting with the simulated time of day, society card (Palm Grove Residency · B-1104), tiles grid (Visitors, Parcels, Helpdesk, Payments, Amenities, **Library NEW** with brand-tint background and subtitle "Borrow from neighbours"), a notice card. Static tiles show a toast "Part of NoBrokerHood. Not in this prototype".
2. **Library layout**: TabBar (Explore, Ask, My Loans, Profile) with badges (requests count), bell with unread dot → Notifications inbox; screen transitions (push/pop slide, sheet slide-up) with `motion`; scroll restoration; sticky CTA bars above the home indicator.
3. **Notifications inbox** and in-app banner (slides down from the top when a new notification arrives; tap opens its link).
4. **Role switcher** (store `currentRole`): Riya / Srinivasan / Ramesh. Switching role changes "me", the greeting and the data perspective. Ramesh shows a guard view (see P08) instead of the resident app.
5. **Demo panel skeleton**: header with concept label, role switcher, clock with +1 h / +1 day / next moment, Reset; placeholder for chapters (filled in P12).

## Accept when
You can move between all tabs smoothly with no layout jumps at 360 and 402 widths, the bell works, and role switching works. Commit "P04 shell and navigation" and push.
