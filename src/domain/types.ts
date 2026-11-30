/** Hood Library domain types. Times are ISO strings; the app uses the simulated clock. */

export type Tower = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
export type CategoryId =
  | 'tools' | 'kitchen' | 'hosting' | 'outdoors' | 'kids' | 'books_games' | 'electronics' | 'fitness';
export type Size = 'S' | 'M' | 'L';
export type Condition = 'like_new' | 'good' | 'well_used';
export type WhoCanBorrow = 'society' | 'tower' | 'good_history';
export type ApprovalMode = 'manual' | 'instant_reliable';
export type Handover = 'desk' | 'doorstep';
export type AvailabilityRule = 'always' | 'weekends' | 'custom';
export type BadgeId = 'always_on_time' | 'returns_clean' | 'quick_replier' | 'good_neighbour';
export type ActorRole = 'borrower' | 'owner' | 'guard' | 'system';
export type DemoRole = 'riya' | 'srinivasan' | 'ramesh';

export interface Society {
  id: string;
  name: string;
  locality: string;
  city: string;
  flats: number;
  towers: Tower[];
  desk: { enabled: boolean; hours: { open: string; close: string }; sizes: Size[] };
}

export interface ResidentStats {
  lent: number;
  borrowed: number;
  onTimeReturns: number;
  totalReturns: number;
  replyMins: number;
  savedForNeighbours: number; // ₹ value neighbours saved by borrowing from this person
  cleanReturns: number;
}

export interface Resident {
  id: string;
  name: string;
  firstName: string;
  flat: string; // 'B-1204'
  tower: Tower;
  residentSince: string; // ISO date
  occupancy: 'owner' | 'tenant';
  avatar: string; // path under public/
  stats: ResidentStats;
  /** Private: last-12-month events that gate privileges (never shown publicly). */
  privateRecord: { lateReturns: number; noShows: number; issuesAgainst: number };
  isNewResident?: boolean;
  bio?: string;
}

export interface KnownMark { photo: number; x: number; y: number; note: string }

export interface Item {
  id: string;
  ownerId: string;
  title: string;
  /** Short name for copy: "the drill", "the ladder". */
  short?: string;
  brandModel?: string;
  category: CategoryId;
  size: Size;
  photos: string[]; // 1–3 baseline photos: front, accessories, label
  knownMarks: KnownMark[];
  condition: Condition;
  included: string[];
  ownerNote?: string;
  estValue: number; // ₹
  deposit: number; // ₹, from depositFor() unless the owner adjusted it
  pricePerDay: number; // 0 = free (only allowed when estValue >= 5000)
  maxDays: 1 | 2 | 3 | 5 | 7;
  who: WhoCanBorrow;
  approval: ApprovalMode;
  /** Lender preset (P15 B1): approve extensions automatically when nobody has booked it next. Default off. */
  autoExtend?: boolean;
  handover: Handover[];
  availability: AvailabilityRule;
  away?: { from: string; to: string };
  hygiene?: boolean; // mattress, bedding, baby gear → "Cleaned" tick mandatory
  battery?: boolean; // → "Charged" tick on return
  status: 'listed' | 'paused' | 'lazy'; // lazy = ticked in starter-30, no photos yet
  /** Which starter-30 tile this item ticks (R10 lazy listing). */
  starterKey?: string;
  timesLent: number;
  tags?: string[]; // search synonyms
}

export type LoanState =
  | 'requested'
  | 'approved'
  | 'at_desk' // owner dropped it at the desk (desk handover only)
  | 'on_loan'
  | 'returned' // back at the desk, waiting for the owner to collect (desk only)
  | 'in_review' // owner has it back; 24 h review window
  | 'issue_open'
  | 'closed';

export type ClosedReason =
  | 'completed' | 'declined' | 'expired' | 'cancelled_by_borrower' | 'cancelled_by_owner' | 'no_show' | 'resolved';

export interface HandoverCodes { drop: string; pickup: string; return: string; collect: string }

export interface PhotoShot { slot: 'front' | 'accessories' | 'label' | 'marks'; src: string; matchedGhost: boolean }
export interface PhotoCheck {
  at: string;
  photos: PhotoShot[];
  included: Record<string, boolean>;
  newMarks: KnownMark[];
  ticks?: { cleaned?: boolean; charged?: boolean };
}

export type IssueKind = 'damage' | 'part_missing' | 'not_working';
export type ResolutionKind = 'let_go' | 'repair' | 'replace_part' | 'replace_item' | 'deposit';
export interface Issue {
  raisedAt: string;
  kind: IssueKind;
  note: string;
  pins: KnownMark[];
  proposed?: { kind: ResolutionKind; depositPercent?: 10 | 25 | 50 | 100 };
  borrowerResponse?: 'accepted' | 'disputed' | 'offered_fix';
  resolution?: { kind: ResolutionKind; depositPercent: number; decidedBy: 'owner' | 'borrower' | 'support'; at: string };
}

export interface LoanEvent {
  at: string;
  actor: ActorRole;
  type:
    | 'requested' | 'approved' | 'declined' | 'expired' | 'cancelled' | 'dropped' | 'picked_up' | 'no_show'
    | 'extension_requested' | 'extension_approved' | 'extension_denied' | 'problem_reported'
    | 'returned' | 'collected' | 'released' | 'auto_released' | 'issue_raised' | 'issue_resolved' | 'note';
  note?: string;
  photo?: string;
}

export interface Loan {
  id: string;
  itemId: string;
  borrowerId: string;
  ownerId: string;
  from: string;
  to: string; // due
  handover: Handover;
  slotLabel: string; // e.g. 'Sat 5 Dec, from 10:00' (desk) or 'Sat 10:00–10:30' (doorstep)
  note?: string;
  instant: boolean;
  state: LoanState;
  closedReason?: ClosedReason;
  deposit: { amount: number; mode: 'reserve_pay' | 'pay_refund' | 'none'; status: 'held' | 'released' | 'partly_released' | 'claimed' | 'none'; releasedAmount?: number };
  price: number; // total ₹ for paid items, else 0
  codes: HandoverCodes;
  shelfSlot?: string; // e.g. 'LIB-B3'
  requestedAt: string;
  approvedAt?: string;
  pickedUpAt?: string;
  returnedAt?: string;
  extension?: { requestedAt: string; newTo: string; status: 'pending' | 'approved' | 'denied'; reason?: string };
  problem?: { at: string; note: string };
  checks: { pickup?: PhotoCheck; return?: PhotoCheck };
  issue?: Issue;
  stickerSent?: 'thank_you' | 'lifesaver' | 'neighbour_of_the_year';
  timeline: LoanEvent[];
}

export interface AskReply { residentId: string; itemId?: string; at: string; kind: 'has_listed' | 'has_unlisted' }
export interface Ask {
  id: string;
  byId: string;
  text: string;
  category: CategoryId;
  from: string;
  to: string;
  willingToPay: boolean;
  depositOk: boolean;
  sentTo: number;
  createdAt: string;
  replies: AskReply[];
  state: 'open' | 'matched' | 'closed';
  matchedItemId?: string;
}

export interface Notification {
  id: string;
  to: string; // resident id
  at: string;
  title: string;
  body: string;
  link: string; // hash route
  read: boolean;
  kind: 'loan' | 'ask' | 'system' | 'offer';
}

export interface Category { id: CategoryId; label: string; icon: string /* Phosphor icon name */ }
export interface Bundle { id: string; title: string; subtitle: string; moment: string; itemIds: string[]; cover: string }

export interface StarterItem { key: string; label: string; category: CategoryId; icon: string; ownersInSociety: number }

export interface ServiceOffer { id: string; title: string; body: string; cta: string; service: 'carpentry' | 'electrical' | 'cleaning' | 'painting' | 'plumbing' | 'packers_movers'; whenCategories?: CategoryId[]; whenTags?: string[] }
