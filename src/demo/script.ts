/** Guided demo script (builder/06 + 07 R12). P12 maps `action` keys to store actions. */
import type { DemoRole } from '../domain/types';

export interface DemoStep {
  id: string; // '3.2'
  title: string;
  narration: string;
  why?: { decision: string; text: string };
  role: DemoRole; // which phone is in focus
  route?: string; // hash route to open on that phone
  target?: string; // CSS selector to pulse
  action?: string; // key handled by the demo runner ("do it for me")
  clock?: string; // ISO time to jump to before the step
  guardCard?: boolean;
  /** The drill loan must be at least this far along before the step (deep links, skipped steps). */
  needs?: 'requested' | 'approved' | 'at_desk' | 'on_loan' | 'returned' | 'closed';
  lockScreen?: { to: DemoRole; title: string; body: string };
  /** Quiet setup run on entering (so Next alone always works). */
  prep?: 'pickupChecked' | 'extensionAsked' | 'extensionApproved' | 'returnChecked';
  /** Another phone to route at the same time (e.g. Riya's code while Ramesh enters it). */
  alsoRoute?: { role: DemoRole; route: string };
}
export interface DemoChapter { id: string; title: string; steps: DemoStep[] }

export const demoScript: DemoChapter[] = [
  { id: '0', title: 'Context', steps: [
    { id: '0.1', role: 'riya', route: '/', target: '[data-demo="library-tile"]', title: 'A new tile in an app they already use',
      narration: 'Riya opens NoBrokerHood every day to approve visitors. Hood Library sits right there.',
      why: { decision: 'D1', text: 'Built into NoBrokerHood: verified residents, a staffed desk and daily habit come built in.' } },
  ]},
  { id: '1', title: 'Discover', steps: [
    { id: '1.1', role: 'riya', route: '/library', target: '[data-demo="ready-today"]', title: 'Certainty first', narration: '"Ready at your desk today" and moment bundles lead, because what borrowers lack is certainty, not choice.',
      why: { decision: 'Insight 1', text: 'Borrowers quit because of uncertainty, not missing supply.' } },
    { id: '1.2', role: 'riya', route: '/library/search?q=stud%20finder', target: '[data-demo="ask-society"]', action: 'askStudFinder', title: 'Nothing listed? Ask the society',
      narration: 'No stud finder is listed. One tap asks only the 34 neighbours likely to own one. Replies arrive in seconds.',
      why: { decision: 'D3 · D4', text: 'Lending is reactive. Requests create supply, not a big catalogue.' } },
    { id: '1.3', role: 'riya', route: '/library/item/drill', target: '[data-demo="owner-card"]', title: 'Trust without a profile page',
      narration: 'Real photos, what\'s included, rules as simple chips. The owner shows as "A neighbour in Tower B" until they say yes.',
      why: { decision: 'D11 · R4', text: 'Behaviour, not stars. Declines stay anonymous, so a "no" never becomes a grudge.' } },
  ]},
  { id: '2', title: 'Book', steps: [
    { id: '2.1', role: 'riya', route: '/library/item/drill/book?from=2026-12-05&to=2026-12-07', target: '.book-modes', action: 'prefillBooking', title: 'Dates and the desk, prefilled',
      narration: 'Dates come prefilled (Sat 10:00 → Mon 20:00) and the Security desk is preselected, so nobody has to be home at the same time.',
      why: { decision: 'D5 · R5', text: 'The desk decouples the owner\'s time from the borrower\'s.' } },
    { id: '2.2', role: 'riya', route: '/library/item/drill/review?from=2026-12-05&to=2026-12-07&slot=10:00&mode=desk', target: '.deposit', action: 'requestDrill', title: 'Held, not paid',
      narration: '₹800 is blocked via UPI Reserve Pay and released automatically after the return.',
      why: { decision: 'D7 · R2', text: 'Lenders get safety without asking neighbours for money.' } },
    { id: '2.3', role: 'srinivasan', needs: 'requested', route: '/library/loan/LOAN', target: '[data-demo="owner-approve"]', action: 'approveDrill', title: 'One tap to say yes',
      narration: 'Srinivasan sees who\'s asking (new resident, 3/3 on-time returns) and approves. Now both see each other\'s name and flat.',
      lockScreen: { to: 'riya', title: 'Hood Library', body: 'Approved! Collect the drill from Tower B desk, Sat from 10:00.' },
      why: { decision: 'D10', text: 'The owner stays in control with presets, not negotiation.' } },
  ]},
  { id: '3', title: 'Collect', steps: [
    { id: '3.1', role: 'srinivasan', needs: 'approved', route: '/library/loan/LOAN', target: '.otp', title: 'Dropped at the desk like a parcel',
      narration: 'Srinivasan takes the drill down whenever suits him and shows this drop code at the Tower B desk.',
      why: { decision: 'Insight 3 · R6', text: 'A loan is a parcel that comes back. The guard flow already exists.' } },
    { id: '3.2', role: 'ramesh', needs: 'approved', route: '/guard', target: '.guard', action: 'dropDrill', guardCard: true, title: 'Ramesh logs it in 15 seconds',
      narration: 'Ramesh types the code, takes one photo and puts the drill on the Library shelf. He witnesses the time; he doesn\'t judge condition.',
      why: { decision: 'R7', text: 'The guard is a timestamp witness, not an inspector.' } },
    { id: '3.3', role: 'riya', needs: 'at_desk', clock: '2026-12-05T10:05:00+05:30', route: '/library/loan/LOAN/pickup', target: '.cam__view', action: 'checkDrill', title: 'Photos matched to the owner\'s',
      narration: 'Riya lines up each photo with a ghost of the owner\'s original, taps "All there" and notes a scuff that wasn\'t declared.',
      why: { decision: 'D6 · R8', text: 'Evidence over accusation. New marks are recorded before she leaves the desk.' } },
    { id: '3.4', role: 'ramesh', needs: 'at_desk', prep: 'pickupChecked', clock: '2026-12-05T10:05:00+05:30', route: '/guard', alsoRoute: { role: 'riya', route: '/library/loan/LOAN/pickup?step=code' }, target: '.guard', action: 'pickupDrill', guardCard: true, title: 'Pickup code → on loan',
      narration: 'Riya reads her pickup code. Ramesh enters it, hands the drill over, and both phones update.' },
  ]},
  { id: '4', title: 'Use and extend', steps: [
    { id: '4.1', role: 'riya', needs: 'on_loan', clock: '2026-12-06T19:00:00+05:30', route: '/library/loan/LOAN', target: '[data-demo="extend"]', action: 'askExtension', title: 'A nudge, not a fine',
      narration: 'Sunday evening, a friendly reminder. Riya asks Srinivasan for one more day: Extend → +1 day → Ask Srinivasan.',
      why: { decision: 'D8 · R4', text: 'Fines turn a promise into a price. Asking before the due time counts as on time.' } },
    { id: '4.2', role: 'srinivasan', needs: 'on_loan', prep: 'extensionAsked', route: '/library/loan/LOAN', target: '[data-demo="ext-approve"]', action: 'approveExtension', title: 'The lender decides, in one tap',
      narration: 'Srinivasan sees nobody has booked the drill next, so saying yes costs him nothing. Approve, or keep the date.',
      why: { decision: 'D10', text: 'The system never lends someone\'s things for them. Auto-approve is an opt-in preset.' } },
    { id: '4.3', role: 'riya', needs: 'on_loan', prep: 'extensionApproved', route: '/library/loan/LOAN', target: '.due-panel', title: 'Still on time',
      narration: 'Riya now has until Tuesday 8 pm, and the loan still counts as on time.' },
  ]},
  { id: '5', title: 'Return and close', steps: [
    { id: '5.1', role: 'riya', needs: 'on_loan', prep: 'extensionApproved', clock: '2026-12-08T18:30:00+05:30', route: '/library/loan/LOAN/return', target: '.cam__view', action: 'returnCheck', title: 'Before and after',
      narration: 'Same angles, with her own pickup photo as the faint guide. Next: a before/after slider, then Cleaned ✓ and Charged ✓.' },
    { id: '5.2', role: 'ramesh', needs: 'on_loan', prep: 'returnChecked', clock: '2026-12-08T18:30:00+05:30', route: '/guard', alsoRoute: { role: 'riya', route: '/library/loan/LOAN/return?step=code' }, target: '.guard', action: 'returnDrill', guardCard: true, title: 'Logged back with a photo',
      narration: 'Riya shows her return code. Ramesh logs the drill back on the shelf with a photo, and Srinivasan is told.' },
    { id: '5.3', role: 'srinivasan', needs: 'returned', route: '/library/loan/LOAN', target: '[data-demo="owner-release"]', action: 'collectAndRelease', title: 'Looks good',
      narration: 'Srinivasan collects with his code, compares the photos and releases the deposit. If he forgets, it releases itself 24 h after the return.' },
    { id: '5.4', role: 'riya', needs: 'closed', route: '/library/loan/LOAN', target: '.stickers', action: 'sendSticker', title: 'Closed, warmly',
      narration: 'Deposit released, on time, a thank-you sticker instead of stars, and one quiet "or get it done" offer from NoBroker.',
      why: { decision: 'R13', text: 'Business value without pushing: carpentry, cleaning and electrical services at the right moment.' } },
  ]},
  { id: '6', title: 'When things go wrong', steps: [
    { id: '6.1', role: 'riya', action: 'scenario:overdue1', target: '.hero', title: 'Overdue, day 1', narration: 'Calm amber, no blame: "No stress. Return it today, or extend." The owner isn\'t pulled in yet.' },
    { id: '6.2', role: 'srinivasan', action: 'scenario:overdue3', target: '.loan-bar', title: 'Overdue, day 3 (owner)', narration: 'Two buttons: the app sends a warm note for him, or brings in support. The deposit stays untouched.' },
    { id: '6.3', role: 'srinivasan', action: 'scenario:damage', target: '.iss-letgo', title: 'A damage claim, least money first', narration: '"Let it go" comes first. Below it: make it right, settle from the deposit, then a neutral review.',
      why: { decision: 'R9', text: 'In most loans no money moves at all.' } },
    { id: '6.4', role: 'riya', action: 'scenario:missingAccessory', target: '[data-demo="pk-missing"]', title: 'Missing accessory at pickup', narration: 'Tap "Something\'s missing?" to untick it. Then take it anyway (noted on the record) or cancel free.' },
    { id: '6.5', role: 'riya', action: 'scenario:declined', target: '.hero', title: 'Declined', narration: 'Anonymous and kind: she never learns who said no. Below: the owner\'s other dates, neighbours free on hers, and "Ask the society".' },
    { id: '6.6', role: 'riya', action: 'scenario:upiFallback', target: '[data-demo="book-request"]', title: 'Bank doesn\'t support Reserve Pay', narration: 'Tap Request to borrow: this bank can\'t hold money, so the sheet offers pay now, refunded automatically after the return.' },
  ]},
  { id: '7', title: 'Lender in 60 seconds', steps: [
    { id: '7.1', role: 'srinivasan', route: '/library/lend/start', target: '.st-grid', action: 'tickStarter', title: 'Tick, don\'t list', narration: 'Starter-30: tick what you own in 20 seconds, no photos.',
      why: { decision: 'D4', text: 'Nobody lists in advance for an uncertain favour.' } },
    { id: '7.2', role: 'srinivasan', route: '/library/ask', target: '.ask-card', action: 'answerAshaTent', title: 'Answer an Ask = list an item',
      narration: 'Asha needs a tent for Rajmachi. Srinivasan ticked one earlier, so it\'s at the top: add 2 photos, confirm presets, done.',
      why: { decision: 'R10', text: 'The inbox puts what you already have first.' } },
  ]},
];
