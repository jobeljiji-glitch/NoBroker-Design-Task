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
  lockScreen?: { to: DemoRole; title: string; body: string };
}
export interface DemoChapter { id: string; title: string; steps: DemoStep[] }

export const demoScript: DemoChapter[] = [
  { id: '0', title: 'Context', steps: [
    { id: '0.1', role: 'riya', route: '/', target: '[data-demo="library-tile"]', title: 'A new tile in an app they already use',
      narration: 'Riya opens NoBrokerHood every day to approve visitors. Hood Library sits right there.',
      why: { decision: 'D1', text: 'Built into NoBrokerHood: verified residents, a staffed desk and daily habit come built in.' } },
  ]},
  { id: '1', title: 'Discover', steps: [
    { id: '1.1', role: 'riya', route: '/library', title: 'Certainty first', narration: '"Ready at your desk today" and moment bundles lead, because what borrowers lack is certainty, not choice.',
      why: { decision: 'Insight 1', text: 'Borrowers quit because of uncertainty, not missing supply.' } },
    { id: '1.2', role: 'riya', route: '/library/search?q=stud%20finder', action: 'askStudFinder', title: 'Nothing listed? Ask the society',
      narration: 'No stud finder is listed. One tap asks only the 34 neighbours likely to own one. Replies arrive in seconds.',
      why: { decision: 'D3 · D4', text: 'Lending is reactive. Requests create supply, not a big catalogue.' } },
    { id: '1.3', role: 'riya', route: '/library/item/drill', target: '[data-demo="owner-card"]', title: 'Trust without a profile page',
      narration: 'Real photos, what\'s included, rules as simple chips. The owner shows as "A neighbour in Tower B" until they say yes.',
      why: { decision: 'D11 · R4', text: 'Behaviour, not stars. Declines stay anonymous, so a "no" never becomes a grudge.' } },
  ]},
  { id: '2', title: 'Book', steps: [
    { id: '2.1', role: 'riya', route: '/library/item/drill/book', action: 'prefillBooking', title: 'Dates and the desk, prefilled',
      narration: 'Saturday 10:00 to Monday 20:00, Security desk preselected. Nobody has to be home at the same time.',
      why: { decision: 'D5 · R5', text: 'The desk decouples the owner\'s time from the borrower\'s.' } },
    { id: '2.2', role: 'riya', action: 'requestDrill', title: 'Held, not paid',
      narration: '₹800 is blocked via UPI Reserve Pay and released automatically after the return.',
      why: { decision: 'D7 · R2', text: 'Lenders get safety without asking neighbours for money.' } },
    { id: '2.3', role: 'srinivasan', action: 'approveDrill', title: 'One tap to say yes',
      narration: 'Srinivasan sees who\'s asking (new resident, 3/3 on-time returns) and approves. Now both see each other\'s name and flat.',
      lockScreen: { to: 'riya', title: 'Hood Library', body: 'Approved! Collect the drill from Tower B desk, Sat from 10:00.' },
      why: { decision: 'D10', text: 'The owner stays in control with presets, not negotiation.' } },
  ]},
  { id: '3', title: 'Collect', steps: [
    { id: '3.1', role: 'srinivasan', action: 'dropDrill', guardCard: true, title: 'Dropped at the desk like a parcel',
      narration: 'Srinivasan shows his drop code; Ramesh types it, takes one photo and puts it on shelf LIB-B3.',
      why: { decision: 'Insight 3 · R6', text: 'A loan is a parcel that comes back. The guard flow already exists.' } },
    { id: '3.2', role: 'riya', clock: '2026-12-05T10:05:00+05:30', route: '/library/loan/LOAN/pickup', title: 'Photos matched to the owner\'s',
      narration: 'Riya lines up each photo with a ghost of the owner\'s original, taps "All there" and notes a scuff that wasn\'t declared.',
      why: { decision: 'D6 · R8', text: 'Evidence over accusation. New marks are recorded before she leaves the desk.' } },
    { id: '3.3', role: 'riya', action: 'pickupDrill', guardCard: true, title: 'Pickup code → on loan',
      narration: 'Ramesh enters her pickup code. The loan starts and both phones update.' },
  ]},
  { id: '4', title: 'Use and extend', steps: [
    { id: '4.1', role: 'riya', clock: '2026-12-06T19:00:00+05:30', action: 'extendDrill', title: 'A nudge, not a fine',
      narration: 'Sunday evening: a friendly reminder. One tap extends by a day, auto-approved because nobody else has booked it.',
      lockScreen: { to: 'riya', title: 'Hood Library', body: 'Hope the shelves went up well! The drill is due tomorrow at 8 pm. Extend or plan your return?' },
      why: { decision: 'D8 · Insight 4', text: 'Fines turn a promise into a price. Asking for more time counts as on time.' } },
  ]},
  { id: '5', title: 'Return and close', steps: [
    { id: '5.1', role: 'riya', clock: '2026-12-08T18:30:00+05:30', route: '/library/loan/LOAN/return', action: 'returnDrill', guardCard: true, title: 'Before and after',
      narration: 'Same angles, shown side by side with a slider. Cleaned ✓. Ramesh logs it back with a photo.' },
    { id: '5.2', role: 'srinivasan', action: 'collectAndRelease', title: 'Looks good',
      narration: 'Srinivasan collects with his code, compares the photos and releases the deposit. Or it auto-releases in 24 h.' },
    { id: '5.3', role: 'riya', route: '/library/loan/LOAN', title: 'Closed, warmly',
      narration: 'Deposit released, 4/4 on time, a thank-you sticker instead of stars, and one quiet "or get it done" offer from NoBroker.',
      why: { decision: 'R13', text: 'Business value without pushing: carpentry, cleaning and electrical services at the right moment.' } },
  ]},
  { id: '6', title: 'When things go wrong', steps: [
    { id: '6.1', role: 'riya', action: 'scenario:overdue1', title: 'Overdue, day 1', narration: 'Calm amber, no blame, two clear options.' },
    { id: '6.2', role: 'srinivasan', action: 'scenario:overdue3', title: 'Overdue, day 3 (owner)', narration: 'The app sends a warm note for him, or brings in support. The deposit stays untouched.' },
    { id: '6.3', role: 'srinivasan', action: 'scenario:damage', title: 'A damage claim, least money first', narration: 'Let it go → make it right → settle from the deposit → neutral review.',
      why: { decision: 'R9', text: 'In most loans no money moves at all.' } },
    { id: '6.4', role: 'riya', action: 'scenario:missingAccessory', title: 'Missing accessory at pickup', narration: 'Take it anyway (noted) or cancel free.' },
    { id: '6.5', role: 'riya', action: 'scenario:declined', title: 'Declined', narration: 'Anonymous, kind, with two alternatives and "Ask the society".' },
    { id: '6.6', role: 'riya', action: 'scenario:upiFallback', title: 'Bank doesn\'t support Reserve Pay', narration: 'Pay now, refunded automatically after return.' },
  ]},
  { id: '7', title: 'Lender in 60 seconds', steps: [
    { id: '7.1', role: 'srinivasan', route: '/library/lend/start', title: 'Tick, don\'t list', narration: 'Starter-30: tick what you own in 20 seconds, no photos.',
      why: { decision: 'D4', text: 'Nobody lists in advance for an uncertain favour.' } },
    { id: '7.2', role: 'srinivasan', route: '/library/ask', action: 'answerAshaTent', title: 'Answer an Ask = list an item',
      narration: 'Asha needs a tent for Rajmachi. Srinivasan ticked one earlier, so it\'s at the top: add 2 photos, confirm presets, done.',
      why: { decision: 'R10', text: 'The inbox puts what you already have first.' } },
  ]},
];
