# P16 · Visual refinement: calm, clean, scannable

Goal: every screen should feel like a shipped, premium services app (reference points: Apple Wallet / Settings, Airbnb, Swiggy Instamart, Urban Company, CRED's restraint, Google Material 3). Today most screens feel chaotic: type is too large, there is too much explanatory text, too many tinted cards, chips and icons compete, and grouping is unclear. The eye must land on the one thing that matters first, then scan down naturally.

Do NOT change flows, logic, copy meaning, routes or `data-demo` targets (the guided demo depends on them). This is a visual and content-density pass.

## 1 · New type scale (update `src/styles/tokens.css`, then apply everywhere)
Based on iOS HIG and Material 3 at mobile density. Inter, tabular numbers for amounts and times.
| Token | Size / line | Weight | Use |
|---|---|---|---|
| `title-large` | 26 / 32 | 700, −0.3 tracking | Tab-root large titles only (Explore, Ask, My Loans, Profile) |
| `title` | 20 / 26 | 700 | Hero of a pushed screen (item name, loan status) |
| `headline` | 17 / 22 | 600 | Section headers |
| `body-strong` | 15 / 20 | 600 | Card titles, list row titles, values |
| `body` | 15 / 21 | 400 | Running text (rare) |
| `subhead` | 14 / 19 | 400 | Secondary lines, row subtitles |
| `footnote` | 13 / 18 | 500 | Meta, timestamps, helper text |
| `caption` | 11 / 14 | 600, +0.3 tracking | Eyebrows, tags (uppercase only for eyebrows) |
| `amount` | 22 / 28 | 700 tabular | ₹ figures on summary cards |
| `otp` | 36 / 44 | 700, 0.24em, tabular | Handover codes |
Rules: max **3 type sizes per screen section**; no 18–28 px text inside cards except amounts; nav bar title 17/22 semibold centred; tab bar labels 11/13 medium.

## 2 · Space and layout
- 16 px page margins; **24 px between sections**, 12 px between a section header and its content, 12 px between cards in a list, 16 px card padding (12 px for compact rows).
- Section header pattern: `headline` on the left, optional text action (`subhead`, brand colour) on the right, **no helper paragraph under it**. If explanation is needed, put an ⓘ that opens a sheet.
- Lists use the **inset-grouped** pattern (one white rounded container, hairline dividers inset 56 px, rows 56–64 px), not a stack of separate cards.
- Cards: **either** a hairline border (`--line`) **or** a soft shadow, never both; no card inside a card; radius 16 for cards, 12 for images, 10 for chips/inputs, full pill only for chips and the tab-indicator.
- Screen background `--bg-soft` (#F6F7F9) behind grouped content; white surfaces on top. Hero/photo screens stay white.
- Sticky bottom bar: 72 px + safe area, white with a top hairline, summary on the left (`body-strong` + `footnote`), one primary button on the right (height 48, min width 140).
- Images: consistent aspect ratios (item cards 4:3, list thumbnails 56 px square, avatars 32/40/64).

## 3 · Colour discipline
- Neutral-first: ~90% of every screen is white, grey surface and ink. **Brand red only for: the primary button, the active tab, NEW badge, and the coach-mark ring.** Teal only for trust/status markers (verified, held deposit, on time). Amber only for due-soon/overdue.
- Remove decorative tinted backgrounds (pink hero cards, tinted section blocks, coloured icon tiles in every row). Use neutral grey icon wells (`--bg-soft`) with ink-700 icons; colour an icon only when it communicates status.
- Tags/chips: max **2 per card**, neutral grey by default; status chip uses its semantic colour. "Free" and "₹800 held" become plain `footnote` text with a middle dot, not chips, on item cards.

## 4 · Content diet (remove or compact)
- Subtitles under large titles: delete them on tab roots ("Everything you've borrowed and lent, one timeline each", "Can't find it? Neighbours who have one get a quiet ping", "What neighbours see about you is only ever positive", "25 things to borrow from neighbours"). Keep at most a 1-line count where it helps.
- Section explainer paragraphs (e.g. under "Ready at your desk today"): remove; the section title + card tags already say it.
- Item detail: compress "How it works" (5 big icon rows) into a **compact 2×2 facts grid** (Up to 3 days · ₹800 held · Free · Desk or doorstep) + one line "Owner approves · usually within the hour". "What's included" stays as a 2-column checklist in `subhead`. Owner note as one quoted line; known marks as one `footnote` line with ⓘ. The NoBroker offer becomes a slim one-line row at the bottom.
- Booking sheet: replace the full month calendar with a **compact date-range row** (two pill fields "Pick up Sat 5 Dec" → "Return Mon 7 Dec" that open a calendar sheet), handover as two compact radio rows, time as a horizontal chip row. The whole sheet should fit without scrolling at 874 px.
- Review screen: one summary card (item thumb, dates, handover), one deposit line with ⓘ, protection as 3 compact checklist lines, consent as `footnote` above the CTA.
- Loan detail: status hero (icon, `title`, one `subhead` line), the stepper, then grouped rows (Where · When · Code · Counterpart), then timeline collapsed by default ("Show history").
- Profile: compact header (avatar 64, name `title`, flat line `subhead`, verified tick), one stats row, badges as small chips, then inset-grouped lists.
- Home (NBH shell): smaller service tiles (icon 24 in a 44 well, label `footnote`), Library tile as a clean banner (no extra image stack), "How it works" strip compact or removed if it duplicates the banner.
- Empty states: illustration 96 px, `headline`, one `subhead` line, one button.
- Notifications, Ask, My Loans: list rows with 40 px avatar/thumb, title `body-strong`, one `subhead` line, `footnote` time on the right.

## 5 · Consistency checklist (apply on every screen)
- One primary button per screen; secondary actions are text buttons or outline.
- Same nav bar, same section header, same row, same card, same bottom bar components everywhere (refactor duplicates into `src/ui`).
- Icon size 20 in rows, 24 in tab/nav, one weight (regular), aligned to text baselines.
- Numbers: ₹ with en-IN grouping, tabular; dates "Sat 5 Dec", times "10:00".
- No text smaller than 11 px; no line longer than ~40 characters in cards; nothing truncated that carries meaning.
- Demo chrome (top bar "Riya's phone · Demo", bubbles) uses the same type scale and stays visually lighter than the app.

## 6 · Process
1. Screenshot every main screen at 402×874 **before** (save to a scratch folder).
2. Update tokens + shared components first, then go screen by screen in this order: NBH home · Explore · item card + item detail · booking sheet · review · loan detail (all states) · pickup · on loan · return · closed · Ask (composer, live, inbox) · My Loans · Profile · notifications · lender flow (starter-30, listing, rules, preview, request card, return review) · guard view · demo sheet and bubbles · desktop stage.
3. Screenshot **after**; compare side by side and remove anything that still competes. Aim to reduce visible elements per screen by ~25% without losing information (move detail into ⓘ sheets, collapsed sections, or the next step).
4. Re-run the demo-target audit (all 26 steps) at 402×874, 360×800 and 1440×900; fix any ring/bubble issues the new layout causes.
5. `npm run build`, `npm test`, zero console errors. Add a "P16 visual refinement" section to builder/PROGRESS.md listing what was removed or compacted per screen. Commit "P16 visual refinement: type scale, spacing, colour discipline, content diet", `git pull --rebase`, push.
