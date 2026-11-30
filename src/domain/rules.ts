/** Pure business rules. Source of truth: builder/07-revisions.md */
import type { BadgeId, Item, Loan, Resident, Size, Society, Handover } from './types';
import { DAY, HOUR, ms, istWeekday } from '../lib/format';

export const DEPOSIT_FREE_BELOW = 1500;
export const DEPOSIT_CAP = 10_000; // UPI Reserve Pay single-block limit
export const MAX_ITEM_VALUE = 50_000;
export const PRICING_MIN_VALUE = 5000;
export const REQUEST_HOLD_HOURS = 3;
export const DESK_PICKUP_WINDOW_HOURS = 24;
export const DOORSTEP_GRACE_HOURS = 2;
export const LATE_GRACE_HOURS = 2;
export const REVIEW_WINDOW_HOURS = 24;
export const BUFFER_HOURS = 12;

/** R2: no deposit under ₹1,500; else 25% rounded to ₹100, capped at ₹10,000. */
export function depositFor(estValue: number): number {
  if (estValue < DEPOSIT_FREE_BELOW) return 0;
  return Math.min(DEPOSIT_CAP, Math.round((estValue * 0.25) / 100) * 100);
}
/** Owner may adjust between 0 and 50% of value (cap ₹10,000). */
export function depositBounds(estValue: number): { min: number; max: number; suggested: number } {
  return { min: 0, max: Math.min(DEPOSIT_CAP, Math.round((estValue * 0.5) / 100) * 100), suggested: depositFor(estValue) };
}
export const canCharge = (estValue: number): boolean => estValue >= PRICING_MIN_VALUE;
export function suggestedPricePerDay(estValue: number): [number, number] {
  // ~0.5–1% of value per day, rounded to ₹10
  const r = (x: number) => Math.max(50, Math.round(x / 10) * 10);
  return [r(estValue * 0.005), r(estValue * 0.01)];
}

export const PROHIBITED = [
  { key: 'vehicles', label: 'Cars, scooters and motorbikes', why: 'Renting a private vehicle for money is illegal under the Motor Vehicles Act, and lending one puts the insurance and liability on you.' },
  { key: 'medicines', label: 'Medicines and medical devices with consumables', why: 'Health and safety.' },
  { key: 'safety', label: 'Helmets and child car seats', why: 'Safety-critical gear with an unknown history can fail when it matters.' },
  { key: 'weapons', label: 'Weapons', why: 'Not allowed in a residential society.' },
  { key: 'food', label: 'Food', why: 'Hygiene.' },
  { key: 'valuables', label: 'Jewellery and items worth over ₹50,000', why: 'A deposit can\'t cover them.' },
] as const;

const PROHIBITED_WORDS: [string, (typeof PROHIBITED)[number]['key']][] = [
  ['car', 'vehicles'], ['scooter', 'vehicles'], ['motorbike', 'vehicles'], ['bike', 'vehicles'], ['activa', 'vehicles'],
  ['medicine', 'medicines'], ['tablet strip', 'medicines'], ['oxygen', 'medicines'], ['nebuliser', 'medicines'],
  ['helmet', 'safety'], ['car seat', 'safety'], ['knife', 'weapons'], ['air gun', 'weapons'], ['sword', 'weapons'],
  ['food', 'food'], ['sweets', 'food'], ['jewellery', 'valuables'], ['gold', 'valuables'], ['laptop', 'valuables'], ['camera', 'valuables'],
]
/** E6 / R1: is this title something that can't be lent in v1? Bicycles without a motor are fine. */
export function prohibitedFor(title: string): (typeof PROHIBITED)[number] | undefined {
  const t = ` ${title.toLowerCase().replace(/[^a-z ]+/g, ' ')} `
  if (/ (bicycle|cycle) /.test(t) && !/ (electric|e-bike|motor) /.test(t)) return undefined
  const hit = PROHIBITED_WORDS.find(([w]) => t.includes(` ${w} `) || t.includes(` ${w}s `))
  return hit ? PROHIBITED.find((p) => p.key === hit[1]) : undefined
}

/** Is a handover mode possible for this item in this society? */
export function handoverAllowed(item: Item, mode: Handover, society: Society, atIso?: string): { ok: boolean; reason?: string } {
  if (!item.handover.includes(mode)) return { ok: false, reason: 'The owner doesn\'t offer this' };
  if (mode === 'desk') {
    if (!society.desk.enabled) return { ok: false, reason: 'Your society hasn\'t enabled desk handover' };
    if (!society.desk.sizes.includes(item.size)) return { ok: false, reason: sizeReason(item.size) };
    if (atIso) {
      const h = Number(new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', hour12: false }).format(new Date(atIso)));
      const open = Number(society.desk.hours.open.slice(0, 2));
      const close = Number(society.desk.hours.close.slice(0, 2));
      if (h < open || h >= close) return { ok: false, reason: `Desk is open ${society.desk.hours.open}–${society.desk.hours.close}` };
    }
  }
  return { ok: true };
}
const sizeReason = (s: Size) => (s === 'L' ? 'Too big for the desk shelf' : 'Your society\'s desk takes small items only');

export interface Reliability { onTime: number; total: number; reliable: boolean; isNew: boolean }
export function reliability(r: Resident): Reliability {
  const isNew = r.stats.totalReturns === 0;
  const reliable = r.stats.totalReturns >= 2 && r.privateRecord.lateReturns === 0 && r.privateRecord.noShows === 0 && r.privateRecord.issuesAgainst === 0;
  return { onTime: r.stats.onTimeReturns, total: r.stats.totalReturns, reliable, isNew };
}

/** R4: public badges are positive only. */
export function badges(r: Resident): BadgeId[] {
  const b: BadgeId[] = [];
  if (r.stats.totalReturns >= 3 && r.stats.onTimeReturns === r.stats.totalReturns) b.push('always_on_time');
  if (r.stats.cleanReturns >= 3) b.push('returns_clean');
  if (r.stats.lent >= 3 && r.stats.replyMins <= 30) b.push('quick_replier');
  if (r.stats.lent >= 10) b.push('good_neighbour');
  return b;
}
export const BADGE_LABEL: Record<BadgeId, string> = {
  always_on_time: 'Always on time',
  returns_clean: 'Returns things clean',
  quick_replier: 'Quick replier',
  good_neighbour: 'Good Neighbour',
};

/** Can this resident borrow this item? Reasons are polite and never personal (E4, E5). */
export function canBorrow(borrower: Resident, item: Item, owner: Resident): { ok: boolean; instant: boolean; reason?: string } {
  if (borrower.id === item.ownerId) return { ok: false, instant: false, reason: 'This is your own item' };
  if (item.status !== 'listed') return { ok: false, instant: false, reason: item.status === 'paused' ? `${owner.firstName} has paused lending for now` : 'Not listed yet' };
  if (item.who === 'tower' && borrower.tower !== owner.tower) return { ok: false, instant: false, reason: `Lent to Tower ${owner.tower} residents only` };
  const rel = reliability(borrower);
  if (item.who === 'good_history' && !rel.reliable) return { ok: false, instant: false, reason: 'Lent to neighbours with a few on-time returns. Borrow a couple of things first and this opens up.' };
  const instant = item.approval === 'instant_reliable' && rel.reliable;
  return { ok: true, instant };
}

/** R11: is [from, to] bookable? */
export function isRangeFree(item: Item, loans: Loan[], from: string, to: string): { ok: boolean; reason?: string; freeFrom?: string } {
  const a = ms(from), b = ms(to);
  if (b <= a) return { ok: false, reason: 'Pick a return time after pickup' };
  if ((b - a) / DAY > item.maxDays + 0.01) return { ok: false, reason: `${item.maxDays} days max` };
  if (item.away && a < ms(item.away.to) && b > ms(item.away.from)) return { ok: false, reason: 'Owner is away', freeFrom: item.away.to };
  if (item.availability === 'weekends') {
    for (let t = a; t <= b; t += 6 * HOUR) {
      const wd = istWeekday(new Date(t).toISOString());
      if (wd !== 0 && wd !== 6 && wd !== 5) return { ok: false, reason: 'Lent on weekends only (Fri–Sun)' };
    }
  }
  const buffer = BUFFER_HOURS * HOUR;
  const blocking = loans.filter((l) => l.itemId === item.id && ['requested', 'approved', 'at_desk', 'on_loan', 'returned'].includes(l.state));
  for (const l of blocking) {
    const lf = ms(l.from) - buffer, lt = ms(l.extension?.status === 'approved' ? l.extension.newTo : l.to) + buffer;
    if (a < lt && b > lf) return { ok: false, reason: 'Booked on these dates', freeFrom: new Date(lt).toISOString() };
  }
  return { ok: true };
}

/** Next booking start after this loan (for E25). */
export function nextBookingAfter(loan: Loan, loans: Loan[]): Loan | undefined {
  return loans
    .filter((l) => l.itemId === loan.itemId && l.id !== loan.id && ['requested', 'approved', 'at_desk'].includes(l.state) && ms(l.from) >= ms(loan.to))
    .sort((x, y) => ms(x.from) - ms(y.from))[0];
}

export const isDueSoon = (loan: Loan, now: string) => loan.state === 'on_loan' && ms(loan.to) - ms(now) <= 12 * HOUR && ms(now) <= ms(loan.to);
export const isOverdue = (loan: Loan, now: string) => loan.state === 'on_loan' && ms(now) > ms(loan.to);
export const overdueDays = (loan: Loan, now: string) => Math.max(0, Math.floor((ms(now) - ms(loan.to)) / DAY) + (ms(now) > ms(loan.to) ? 1 : 0));

/** R4: on time if returned within 2 h of due, or an extension was asked before the due time. */
export function wasOnTime(loan: Loan): boolean {
  if (!loan.returnedAt) return false;
  const due = loan.extension?.status === 'approved' ? loan.extension.newTo : loan.to;
  if (ms(loan.returnedAt) <= ms(due) + LATE_GRACE_HOURS * HOUR) return true;
  return !!loan.extension && ms(loan.extension.requestedAt) < ms(loan.to);
}

/** Stepper: desk = 6 steps, doorstep = 5 (no "At desk"). */
export function stepper(loan: Loan): { steps: string[]; index: number } {
  const steps = loan.handover === 'desk'
    ? ['Requested', 'Approved', 'At desk', 'On loan', 'Returned', 'Closed']
    : ['Requested', 'Approved', 'On loan', 'Returned', 'Closed'];
  const map: Record<string, string> = {
    requested: 'Requested', approved: 'Approved', at_desk: 'At desk', on_loan: 'On loan',
    returned: 'Returned', in_review: 'Returned', issue_open: 'Returned', closed: 'Closed',
  };
  let label = map[loan.state];
  if (loan.state === 'closed' && loan.closedReason !== 'completed' && loan.closedReason !== 'resolved') label = 'Requested';
  return { steps, index: Math.max(0, steps.indexOf(label)) };
}

/** Deterministic 4-digit codes per loan (single use, R6). */
export function codesFor(loanId: string): { drop: string; pickup: string; return: string; collect: string } {
  let h = 2166136261;
  for (const c of loanId) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const next = () => { h = Math.imul(h ^ (h >>> 13), 0x5bd1e995) >>> 0; return String(1000 + (h % 9000)); };
  return { drop: next(), pickup: next(), return: next(), collect: next() };
}

/** Privacy R4: what the borrower sees of the owner before approval. */
export function ownerDisplay(owner: Resident, revealed: boolean): { name: string; sub: string; showFace: boolean } {
  return revealed
    ? { name: owner.name, sub: `${owner.flat} · Resident since ${new Date(owner.residentSince).getFullYear()}`, showFace: true }
    : { name: `A neighbour in Tower ${owner.tower}`, sub: `Lent ${owner.stats.lent} times`, showFace: false };
}

/** Short name for copy: "drill", "ladder". */
export const shortName = (item: Item): string => item.short ?? item.title.toLowerCase();

/**
 * E24/E25: extension asked by the borrower.
 * Blocked by the next booking → deny (with that booking, for the polite copy).
 * Free and within the owner's rules, allowing one grace day beyond max days (EXTENSION_GRACE_DAYS:
 * "one more day" is the common ask and shouldn't need the owner) → system approves.
 * Otherwise (longer, owner away…) → it goes to the owner.
 */
export const EXTENSION_GRACE_DAYS = 1;
export type ExtensionDecision = { kind: 'approve' } | { kind: 'deny'; next: Loan } | { kind: 'owner'; reason: string };
export function autoExtension(loan: Loan, item: Item, loans: Loan[], newTo: string): ExtensionDecision {
  const next = nextBookingAfter(loan, loans);
  if (next && ms(newTo) + BUFFER_HOURS * HOUR > ms(next.from)) return { kind: 'deny', next };
  const free = isRangeFree({ ...item, maxDays: (item.maxDays + EXTENSION_GRACE_DAYS) as Item['maxDays'] }, loans.filter((l) => l.id !== loan.id), loan.from, newTo);
  return free.ok ? { kind: 'approve' } : { kind: 'owner', reason: free.reason ?? 'Needs the owner\'s OK' };
}

/** E10: another neighbour's listed item that could stand in for an expired request. */
export function findBackup(loan: Loan, items: Item[], loans: Loan[], residents: Resident[]): Item | undefined {
  const original = items.find((i) => i.id === loan.itemId);
  const borrower = residents.find((r) => r.id === loan.borrowerId);
  if (!original || !borrower) return undefined;
  const tags = new Set([shortName(original), ...(original.tags ?? [])]);
  return items
    .filter((i) => i.id !== original.id && i.ownerId !== original.ownerId && i.category === original.category)
    .filter((i) => [shortName(i), ...(i.tags ?? [])].some((t) => tags.has(t)))
    .filter((i) => {
      const owner = residents.find((r) => r.id === i.ownerId);
      return !!owner && canBorrow(borrower, i, owner).ok && isRangeFree(i, loans, loan.from, loan.to).ok;
    })
    .sort((a, b) => b.timesLent - a.timesLent)[0];
}

/** Asks: which listed or ticked (lazy) items answer this text? Best match first, one item per owner. */
export function matchAsk(text: string, items: Item[], byId: string): Item[] {
  const q = ` ${text.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ')} `;
  const score = (i: Item) => [shortName(i), ...(i.tags ?? [])].filter((t) => q.includes(` ${t.toLowerCase()} `) || q.includes(` ${t.toLowerCase()}s `)).length;
  const seen = new Set<string>();
  return items
    .filter((i) => i.ownerId !== byId && (i.status === 'listed' || i.status === 'lazy'))
    .map((i) => ({ i, s: score(i) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || (a.i.status === 'listed' ? -1 : 1))
    .map((x) => x.i)
    .filter((i) => (seen.has(i.ownerId) ? false : (seen.add(i.ownerId), true)));
}

/**
 * Updates people and item stats when a loan ends (R4 forgiving record).
 * Completed/resolved → lent/borrowed/returns counts; late or issue → private record only; no-show → private note.
 */
export function applyOutcome(residents: Resident[], items: Item[], loan: Loan): { residents: Resident[]; items: Item[] } {
  if (loan.state !== 'closed') return { residents, items };
  const item = items.find((i) => i.id === loan.itemId);
  if (loan.closedReason === 'no_show') {
    return { items, residents: residents.map((r) => r.id === loan.borrowerId ? { ...r, privateRecord: { ...r.privateRecord, noShows: r.privateRecord.noShows + 1 } } : r) };
  }
  if (loan.closedReason !== 'completed' && loan.closedReason !== 'resolved') return { residents, items };
  const onTime = wasOnTime(loan);
  const claimed = loan.issue?.resolution && loan.issue.resolution.depositPercent > 0;
  return {
    items: items.map((i) => (i.id === loan.itemId ? { ...i, timesLent: i.timesLent + 1 } : i)),
    residents: residents.map((r) => {
      if (r.id === loan.ownerId) return { ...r, stats: { ...r.stats, lent: r.stats.lent + 1, savedForNeighbours: r.stats.savedForNeighbours + (item?.estValue ?? 0) } };
      if (r.id !== loan.borrowerId) return r;
      return {
        ...r,
        stats: { ...r.stats, borrowed: r.stats.borrowed + 1, totalReturns: r.stats.totalReturns + 1, onTimeReturns: r.stats.onTimeReturns + (onTime ? 1 : 0), cleanReturns: r.stats.cleanReturns + (loan.issue ? 0 : 1) },
        privateRecord: { ...r.privateRecord, lateReturns: r.privateRecord.lateReturns + (onTime ? 0 : 1), issuesAgainst: r.privateRecord.issuesAgainst + (claimed ? 1 : 0) },
      };
    }),
  };
}

/** Shelf slot for a desk drop: LIB-<tower><n>, first number not in use at that desk (R15). */
export function nextShelfSlot(tower: string, loans: Loan[]): string {
  const used = new Set(loans.filter((l) => l.shelfSlot && (l.state === 'at_desk' || l.state === 'returned')).map((l) => l.shelfSlot));
  for (let n = 1; ; n++) if (!used.has(`LIB-${tower}${n}`)) return `LIB-${tower}${n}`;
}

/** Evening-before reminder time for a desk drop: 19:00 IST the day before pickup starts (R5). */
export function dropReminderAt(loan: Loan): string {
  const d = new Date(ms(loan.from) - DAY);
  const k = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(d);
  return `${k}T19:00:00+05:30`;
}
