# Hood Library · a NoBrokerHood concept

**Borrow from neighbours, not stores.** Hood Library is a proposed module inside NoBrokerHood that lets verified residents of one gated society lend and borrow things they rarely use: a drill, a ladder, a tent, two extra mattresses for the weekend. The handover happens at the **security desk with a one-time code and a quick photo check**, the same way NoBrokerHood already handles parcels. A loan is a parcel that comes back.

**Live prototype:** https://jobeljiji-glitch.github.io/NoBroker-Design-Task/

![Hood Library: Riya reviews a drill request with the deposit held, not paid; Srinivasan approves it; the guided demo explains why](public/og.png)

> Concept prototype for a design assignment (NoBroker, Product Designer 1, IIT Bombay 2026). Not an official NoBroker product. All people, flats and data are fictional and simulated in the browser.

## Using the demo

| Screen width | What you get |
|---|---|
| Laptop, 1280 px and wider | Two phones side by side: **Riya** (new tenant, borrower) on the left and **K. Srinivasan** (owner, lender) on the right, plus the demo panel with the guard's desk tablet. An action on one phone shows up on the other. |
| 768–1279 px | One phone with a role switcher (Riya · Srinivasan · Ramesh the guard). |
| Phone | The app runs full screen. Tap the small **Demo** pill for the panel. |

The **demo panel** runs a **guided demo**: 22 steps in 7 chapters (Context → Discover → Book → Collect → Use and extend → Return and close → When things go wrong → Lender in 60 seconds). Each step says what's happening and **why** (the decision behind it), highlights where to tap, and has **Do it for me**, which performs that step on the right phone (including the other person's part and the guard's). Press **Next** (or →) to follow along without touching the phones, or do everything by hand. Any step can be opened directly, e.g. [`#/?step=3.2`](https://jobeljiji-glitch.github.io/NoBroker-Design-Task/#/?step=3.2) for the photo check at pickup.

The panel also has:
- a **simulated clock**: pause it, jump +1 h or +1 day, or skip to the next moment (pickup time, due time) to see reminders and state changes without waiting;
- **When things go wrong**: 14 one-click scenarios (booked dates, restricted item, anonymous decline, silent owner, bank without UPI Reserve Pay, item not at the desk, missed pickup, missing accessory, wrong code, extension blocked, problem reported, overdue day 1 and day 3, damage claim with a neutral review);
- the guard's **desk tablet** (enter real codes, take the one photo), a **Research in 60 seconds** summary, and **Reset demo**.

Everything is stored locally in your browser, so nothing you do reaches a server.

Other pages:
- [`/#/wireframes`](https://jobeljiji-glitch.github.io/NoBroker-Design-Task/#/wireframes): annotated greyscale wireframes of the lender journey (listing an item in about 60 seconds), with a PNG download for each frame.
- [`/#/kit`](https://jobeljiji-glitch.github.io/NoBroker-Design-Task/#/kit): the design system: tokens, components and states.

## The problem

Neighbours already trust each other enough to lend. Lending fails because a loan has no structure: availability, timing, condition and return live in people's heads and in WhatsApp threads. The borrower carries the uncertainty, the lender carries the risk, and both carry the awkwardness. A ₹500–5,000 item loses to a 10-minute delivery app because the hassle costs more than the item.

## What the research says, and what we did about it

| Insight | Evidence | Design move |
|---|---|---|
| What's scarce is certainty, not items | Borrowers on Peerby quit after one loan because of the mental effort of not knowing | Every screen answers *will I get it, when, where*. Bookable slots instead of "chat to arrange" |
| Lending is reactive | Peerby's founder: nobody goes looking for someone to borrow their stuff | **Ask the society** is a first-class entry point. **Lazy listing**: tick what you own from 30 common items, and add photos only when someone asks |
| A loan is a parcel that comes back | NoBrokerHood already runs OTP-verified, guard-logged parcel handovers | **Security-desk handover** by default, so owner and borrower never need to meet. Doorstep handover for urgent asks |
| Money changes the relationship | Fines increased lateness (Gneezy & Rustichini, 2000); low pay can be worse than none (Heyman & Ariely, 2004) | Free by default, pricing only for items worth ₹5,000+. **No late fines**. The deposit is a UPI block, not a payment, released automatically |
| Neighbours don't lack trust, they lack a referee | Host photos affected Airbnb bookings, review scores didn't (Ert et al., 2016) | Faces, flats and tenure, positive badges only, no stars. Matched photos at pickup and return settle disputes by comparison, not argument |

Other decisions you'll see in the prototype:
- **Privacy:** before approval the borrower sees "A neighbour in Tower B", so declines are anonymous. After approval, both sides see names, faces and flats.
- **One deposit rule:** nothing under ₹1,500; otherwise 25% of the value rounded to ₹100, capped at ₹10,000.
- **The guard is a timestamp witness, not a judge:** enter the code, take one photo, shelve the item. About 15 seconds.
- **Things that can't be lent** (vehicles, helmets, medicines, items over ₹50,000) are explained kindly when listing, not rejected later.
- **NoBroker services fit in naturally:** "Or have a NoBroker carpenter mount it" appears next to a drill, and a repair booking is offered as a cash-free way to settle damage.

## Tech

- Vite, React 19 and TypeScript (strict)
- `react-router` with a HashRouter, because GitHub Pages has no SPA fallback
- `zustand` with `persist` for local state, plus a simulated clock the whole app reads from
- `motion` (lazy-loaded features) for animation, Phosphor icons, Inter Variable, `date-fns`; screens load on demand
- Lighthouse (mobile, DevTools throttling): performance 93, accessibility 100
- `vitest` (88 tests) for the loan state machine, the store and scheduler, search and availability, booking defaults, deposits and edge cases

```
src/
  domain/      loan state machine, rules (deposit, availability, reputation), types
  data/        seed data: Palm Grove Residency, Baner, Pune (624 flats, Towers A–F)
  store/       zustand store, scheduler and simulated clock
  ui/          shared components
  features/    one folder per feature (explore, ask, loans, guard, wireframes…)
  styles/      design tokens
builder/       product docs: solution, journeys, edge cases, spec, design system, demo script
```

### Run locally

```
npm install
npm run dev     # http://localhost:5173/NoBroker-Design-Task/
npm test        # state machine and rules
npm run build
```

Every push to `main` deploys to GitHub Pages through `.github/workflows/deploy.yml`.

## Credits

- Item photos come from Wikimedia Commons under CC0, public domain, CC BY or CC BY-SA licences. Every file, author and licence is listed in [`public/img/CREDITS.md`](public/img/CREDITS.md).
- Neighbour avatars, stickers, empty-state illustrations and the favicon were made for this project. They don't depict real people.
- [Inter](https://rsms.me/inter/) by Rasmus Andersson (SIL Open Font License) and [Phosphor Icons](https://phosphoricons.com/) (MIT).
- NoBroker and NoBrokerHood are trademarks of their owner and are used only to describe where this concept would live. Product brand names visible in photos belong to their owners.
