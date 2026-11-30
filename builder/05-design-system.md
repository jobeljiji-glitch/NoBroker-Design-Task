# 05 · Design system: "Hood Library" on NoBroker's brand

Feel: **warm, neighbourly, calm, trustworthy**. Not cartoony, not fintech-cold. It should look like a shipped NoBroker feature: generous white space, rounded cards, one brand red used with restraint, real photos.

## Colour tokens (`src/styles/tokens.css`)
| Token | Value | Use |
|---|---|---|
| `--brand` | `#FD3753` | NoBroker red (sampled from the official logo). Primary CTAs, active tab, NEW badge, key highlights. Never for errors |
| `--brand-600` | `#E42A46` | Pressed CTA |
| `--brand-50` | `#FFF0F2` | Brand tint backgrounds (selected chips, NEW tile) |
| `--share` | `#0E7C6B` | "Library / sharing" accent: trust badges, desk handover, Good Neighbour |
| `--share-50` | `#E7F5F2` | Trust card backgrounds, held-deposit card |
| `--ink-900` | `#1C1F24` | Primary text |
| `--ink-700` | `#3D434C` | Secondary headings |
| `--ink-500` | `#6B7280` | Secondary text (≥ 4.5:1 on white) |
| `--ink-300` | `#C9CDD3` | Disabled, dividers on tint |
| `--line` | `#ECEEF1` | Dividers, card borders |
| `--bg` | `#FFFFFF` | Screen |
| `--bg-soft` | `#F6F7F9` | Grouped backgrounds, inputs |
| `--success` / `--success-50` | `#1F9D63` / `#E8F6EF` | Approved, returned, released |
| `--warning` / `--warning-50` | `#B26A00` / `#FFF5E5` | Due soon, overdue (muted, not alarming) |
| `--danger` / `--danger-50` | `#C2413A` / `#FDEEEC` | Destructive actions and true errors only |
| `--info` / `--info-50` | `#2F6FDE` / `#EDF3FF` | Tips, "How it works" |
Status = icon + text + colour, never colour alone.

## Type (Inter Variable)
| Style | Size / line | Weight | Use |
|---|---|---|---|
| Display | 28 / 34 | 700, −0.4 tracking | Screen hero titles, success screens |
| H1 | 22 / 28 | 700 | Screen titles |
| H2 | 18 / 24 | 600 | Section titles |
| Body | 15 / 22 | 400 | Default |
| Body strong | 15 / 22 | 600 | Card titles, values |
| Caption | 13 / 18 | 500 | Meta, helper |
| Micro | 11 / 14 | 600, +0.4 tracking, uppercase | Tags, eyebrow labels |
| OTP | 40 / 48 | 700, tabular numbers, 0.3em spacing | Handover codes |

## Layout and shape
- 4/8 grid. Page margin **16**. Section gap **24**. Card padding **16**. List row height ≥ **56**.
- Radius: chips/pills `999` · buttons `14` · cards `16` · sheets `24` (top) · photos `12` · device screen `55`.
- Elevation: `--shadow-1: 0 1px 2px rgba(16,24,40,.06), 0 1px 3px rgba(16,24,40,.08)` (cards) · `--shadow-2: 0 8px 24px rgba(16,24,40,.12)` (sheets, sticky CTA bar).
- Icons: Phosphor, 20 px in rows, 24 px in tab bar, regular weight; fill for active/selected.
- Motion: 200–280 ms, ease `cubic-bezier(.2,.8,.2,1)`; sheets slide up with spring; stepper progress animates; success uses a light confetti (≤ 1.2 s). Respect `prefers-reduced-motion`.

## Components (build all in `src/ui/`, show all on `/#/kit`)
1. **StatusBar** (iOS style, simulated time) and **HomeIndicator**
2. **TopBar**: back, title, optional right actions; large-title variant on Explore
3. **TabBar**: 4 tabs, active = brand red filled icon + label
4. **Button**: primary (brand), secondary (ink outline), tertiary (text), destructive; sizes L (52) / M (44); loading state; full-width sticky CTA bar with safe-area padding
5. **Chip**: filter (toggle), status chip (Requested / Approved / At desk / On loan / Due soon / Overdue / Returned / Closed / Issue), tag (Free, ₹199/day, ₹800 held, NEW, Bulky)
6. **ItemCard**: large (carousel), compact (list row), with availability, price and deposit tags
7. **PersonRow / OwnerCard / TrustCard**: avatar, name, tower/flat (privacy rule), resident since, behaviour stats, badges
8. **LoanStepper**: 6 steps, animated, compact and full variants. Used everywhere a loan appears; the heart of consistency
9. **StatusHero**: big state card on Loan detail (icon, title, subtitle, time, primary action)
10. **DueRing**: circular countdown (on loan/due soon/overdue colours)
11. **DepositCard**: "₹800 held · released after return" + ledger rows
12. **Sheet**: bottom sheet with grabber, snap points; **Dialog**; **Toast**
13. **RangeCalendar**: 14-day strip and month view; unavailable states; max-days cap
14. **HandoverOption**: radio cards (Desk: recommended badge; Doorstep: slots; disabled with reason)
15. **PhotoCapture**: camera view with **ghost overlay**, frame guides, shutter, retake, sample fallback
16. **BeforeAfterSlider**: drag to compare two photos; pins overlay
17. **ChecklistRow**: tickable included items
18. **OtpBlock**: 4 digits, rotating timer, copy-to-clipboard hidden (it's for showing)
19. **EmptyState** (illustration + title + body + action) and **Skeleton** loaders
20. **AskCard**, **BundleCard**, **CategoryTile**, **NotificationRow**, **LockScreenPush** (for the demo panel)
21. **GuardTabletCard**: guard-side mini UI (Received / Handed over, photo, OTP pad)

## Imagery
Real product photos (Unsplash/Pexels, downloaded locally, credited) on clean light backgrounds; consistent 4:3 crops; soft corners. Neighbour avatars: stock portraits of non-famous people or illustrated avatars, consistent style across all neighbours. Empty-state illustrations: simple line + one brand-tint fill.

## Wireframe theme (for `/#/wireframes`)
Same components with `data-theme="wireframe"`: all colours → greys (`#111`, `#666`, `#BDBDBD`, `#F2F2F2`), photos → hatched placeholder boxes with labels, brand red → `#111`. Annotation callouts in a single accent (`#2F6FDE`) with numbered pins.
