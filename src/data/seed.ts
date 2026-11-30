/** Seed data: Palm Grove Residency, Baner, Pune (fictional). Image paths are relative to BASE_URL. */
import type { Ask, Bundle, Category, Item, Loan, Notification, Resident, ServiceOffer, Society, StarterItem } from '../domain/types';
import { depositFor } from '../domain/rules';
import { approve, createLoan, dropAtDesk, pickup } from '../domain/loanMachine';

/** Demo clock starts Friday evening; Riya needs a drill for Saturday. */
export const CLOCK_START = '2026-12-04T18:40:00+05:30';

export const society: Society = {
  id: 'palm-grove',
  name: 'Palm Grove Residency',
  locality: 'Baner',
  city: 'Pune',
  flats: 624,
  towers: ['A', 'B', 'C', 'D', 'E', 'F'],
  desk: { enabled: true, hours: { open: '07:00', close: '23:00' }, sizes: ['S', 'M'] },
};

export const guard = { id: 'ramesh', name: 'Ramesh Pawar', firstName: 'Ramesh', desk: 'Tower B desk', avatar: 'img/people/ramesh.webp', languages: ['English', 'मराठी', 'हिंदी'] };

const person = (p: Omit<Resident, 'avatar' | 'privateRecord'> & Partial<Pick<Resident, 'privateRecord'>>): Resident => ({
  privateRecord: { lateReturns: 0, noShows: 0, issuesAgainst: 0 },
  avatar: `img/people/${p.id}.webp`,
  ...p,
});

export const residents: Resident[] = [
  person({ id: 'riya', name: 'Riya Sharma', firstName: 'Riya', flat: 'B-1104', tower: 'B', residentSince: '2026-11-10', occupancy: 'tenant', isNewResident: true,
    bio: 'Product analyst. Just moved in with my flatmate.', stats: { lent: 0, borrowed: 3, onTimeReturns: 3, totalReturns: 3, replyMins: 0, savedForNeighbours: 0, cleanReturns: 3 } }),
  person({ id: 'srinivasan', name: 'K. Srinivasan', firstName: 'Srinivasan', flat: 'B-1204', tower: 'B', residentSince: '2014-06-01', occupancy: 'owner',
    bio: 'Retired engineer. Happy to help neighbours with tools.', stats: { lent: 14, borrowed: 2, onTimeReturns: 2, totalReturns: 2, replyMins: 20, savedForNeighbours: 48200, cleanReturns: 2 } }),
  person({ id: 'asha', name: 'Asha Kulkarni', firstName: 'Asha', flat: 'A-702', tower: 'A', residentSince: '2017-03-15', occupancy: 'owner', stats: { lent: 6, borrowed: 5, onTimeReturns: 5, totalReturns: 5, replyMins: 35, savedForNeighbours: 12600, cleanReturns: 4 } }),
  person({ id: 'farhan', name: 'Farhan Shaikh', firstName: 'Farhan', flat: 'C-305', tower: 'C', residentSince: '2023-08-01', occupancy: 'tenant', stats: { lent: 3, borrowed: 4, onTimeReturns: 3, totalReturns: 4, replyMins: 50, savedForNeighbours: 5400, cleanReturns: 3 }, privateRecord: { lateReturns: 1, noShows: 0, issuesAgainst: 0 } }),
  person({ id: 'priya', name: 'Priya Nair', firstName: 'Priya', flat: 'D-1102', tower: 'D', residentSince: '2019-01-20', occupancy: 'owner', stats: { lent: 9, borrowed: 2, onTimeReturns: 2, totalReturns: 2, replyMins: 25, savedForNeighbours: 21800, cleanReturns: 2 } }),
  person({ id: 'gurpreet', name: 'Gurpreet Singh', firstName: 'Gurpreet', flat: 'E-501', tower: 'E', residentSince: '2016-05-11', occupancy: 'owner', stats: { lent: 11, borrowed: 3, onTimeReturns: 3, totalReturns: 3, replyMins: 15, savedForNeighbours: 64500, cleanReturns: 3 } }),
  person({ id: 'ananya', name: 'Ananya Rao', firstName: 'Ananya', flat: 'F-904', tower: 'F', residentSince: '2024-07-01', occupancy: 'tenant', stats: { lent: 2, borrowed: 6, onTimeReturns: 6, totalReturns: 6, replyMins: 40, savedForNeighbours: 1900, cleanReturns: 5 } }),
  person({ id: 'vikram', name: 'Vikram Joshi', firstName: 'Vikram', flat: 'B-807', tower: 'B', residentSince: '2015-02-09', occupancy: 'owner', stats: { lent: 5, borrowed: 1, onTimeReturns: 1, totalReturns: 1, replyMins: 60, savedForNeighbours: 7300, cleanReturns: 1 } }),
  person({ id: 'meenakshi', name: 'Meenakshi Iyer', firstName: 'Meenakshi', flat: 'C-1201', tower: 'C', residentSince: '2012-10-01', occupancy: 'owner', stats: { lent: 12, borrowed: 1, onTimeReturns: 1, totalReturns: 1, replyMins: 30, savedForNeighbours: 33100, cleanReturns: 1 } }),
  person({ id: 'rohan', name: 'Rohan Mehta', firstName: 'Rohan', flat: 'D-406', tower: 'D', residentSince: '2025-04-01', occupancy: 'tenant', stats: { lent: 1, borrowed: 1, onTimeReturns: 1, totalReturns: 1, replyMins: 45, savedForNeighbours: 2500, cleanReturns: 1 } }),
  person({ id: 'sneha', name: 'Sneha Deshpande', firstName: 'Sneha', flat: 'E-1003', tower: 'E', residentSince: '2018-09-01', occupancy: 'owner', stats: { lent: 7, borrowed: 3, onTimeReturns: 3, totalReturns: 3, replyMins: 20, savedForNeighbours: 18900, cleanReturns: 3 } }),
  person({ id: 'arjun', name: 'Arjun Menon', firstName: 'Arjun', flat: 'A-210', tower: 'A', residentSince: '2024-02-15', occupancy: 'tenant', stats: { lent: 2, borrowed: 2, onTimeReturns: 2, totalReturns: 2, replyMins: 30, savedForNeighbours: 4100, cleanReturns: 2 } }),
  person({ id: 'fatima', name: 'Fatima Khan', firstName: 'Fatima', flat: 'F-1505', tower: 'F', residentSince: '2020-12-01', occupancy: 'owner', stats: { lent: 4, borrowed: 2, onTimeReturns: 2, totalReturns: 2, replyMins: 25, savedForNeighbours: 9800, cleanReturns: 2 } }),
  person({ id: 'deepak', name: 'Deepak Patil', firstName: 'Deepak', flat: 'B-302', tower: 'B', residentSince: '2013-07-01', occupancy: 'owner', stats: { lent: 8, borrowed: 0, onTimeReturns: 0, totalReturns: 0, replyMins: 35, savedForNeighbours: 16200, cleanReturns: 0 } }),
  person({ id: 'kavya', name: 'Kavya Reddy', firstName: 'Kavya', flat: 'C-808', tower: 'C', residentSince: '2025-09-01', occupancy: 'tenant', stats: { lent: 0, borrowed: 2, onTimeReturns: 2, totalReturns: 2, replyMins: 0, savedForNeighbours: 0, cleanReturns: 2 } }),
];

type ItemIn = Omit<Item, 'deposit' | 'photos' | 'knownMarks' | 'status' | 'availability' | 'pricePerDay' | 'who' | 'approval'> &
  Partial<Pick<Item, 'deposit' | 'knownMarks' | 'status' | 'availability' | 'pricePerDay' | 'who' | 'approval'>> & { photoCount: number };
/** Short names used in copy ("The drill is due tomorrow"). */
const SHORT: Record<string, string> = {
  drill: 'drill', 'drill-basic': 'drill', ladder: 'ladder', toolkit: 'tool kit', 'glue-gun': 'glue gun', extension: 'extension cord', lights: 'light strings',
  projector: 'projector', speaker: 'speaker', mattress: 'mattresses', chairs: 'chairs', cooker: 'pressure cooker', sewing: 'sewing machine', iron: 'iron',
  'air-fryer': 'air fryer', tent: 'tent', 'sleeping-bags': 'sleeping bags', stove: 'stove', suitcase: 'suitcase', stroller: 'stroller', catan: 'Catan',
  codenames: 'Codenames', 'ticket-to-ride': 'Ticket to Ride', 'jee-books': 'JEE books', badminton: 'badminton set', 'yoga-mats': 'yoga mats',
  'trek-tent': 'tent', 'trek-poles': 'trekking poles', 'stud-finder': 'stud finder', 'wall-scanner': 'wall scanner',
};
const item = ({ photoCount, ...i }: ItemIn): Item => ({
  short: SHORT[i.id],
  deposit: depositFor(i.estValue),
  photos: Array.from({ length: photoCount }, (_, n) => `img/items/${i.id}-${n + 1}.webp`),
  knownMarks: [],
  status: 'listed',
  availability: 'always',
  pricePerDay: 0,
  who: i.estValue > 25000 ? 'good_history' : 'society',
  approval: 'manual',
  ...i,
});

export const items: Item[] = [
  item({ id: 'drill', ownerId: 'srinivasan', title: 'Impact drill with 13 bits', brandModel: 'Bosch cordless impact drill', category: 'tools', size: 'S', photoCount: 3, condition: 'good',
    included: ['Drill', 'Battery', 'Charger', '13 drill bits', 'Carry case'], ownerNote: 'Use the 6 mm bit for walls. Please avoid the bathroom tiles.', estValue: 3200,
    maxDays: 3, approval: 'manual', handover: ['desk', 'doorstep'], battery: true, timesLent: 9, tags: ['drill', 'drilling machine', 'wall', 'shelf', 'tv mount', 'screw'],
    knownMarks: [{ photo: 0, x: 0.7, y: 0.36, note: 'Small scuff on the grip' }] }),
  item({ id: 'drill-basic', ownerId: 'vikram', title: 'Basic drill machine', brandModel: 'Black+Decker KR554RE', category: 'tools', size: 'S', photoCount: 1, condition: 'well_used',
    included: ['Drill', '5 bits'], estValue: 1800, maxDays: 2, handover: ['desk', 'doorstep'], timesLent: 4, tags: ['drill', 'drilling machine'] }),
  item({ id: 'ladder', ownerId: 'srinivasan', title: '6-step aluminium ladder', brandModel: 'Bathla Advance 6', category: 'tools', size: 'M', photoCount: 2, condition: 'good',
    included: ['Ladder'], ownerNote: 'Lock the side braces before climbing.', estValue: 4500, maxDays: 2, handover: ['desk', 'doorstep'], timesLent: 5, tags: ['ladder', 'diwali', 'lights', 'fan cleaning', 'stool'] }),
  item({ id: 'toolkit', ownerId: 'deepak', title: '46-piece home tool kit', brandModel: 'Stanley STMT74101', category: 'tools', size: 'S', photoCount: 2, condition: 'like_new',
    included: ['Hammer', 'Screwdriver set', 'Pliers', 'Spanners', 'Measuring tape', 'Case'], estValue: 2600, maxDays: 3, approval: 'instant_reliable', handover: ['desk', 'doorstep'], timesLent: 6, tags: ['tools', 'screwdriver', 'hammer'] }),
  item({ id: 'glue-gun', ownerId: 'ananya', title: 'Hot glue gun with 20 sticks', brandModel: 'Black+Decker', category: 'tools', size: 'S', photoCount: 1, condition: 'good',
    included: ['Glue gun', '20 glue sticks'], estValue: 900, maxDays: 3, handover: ['desk', 'doorstep'], timesLent: 2, tags: ['craft', 'glue'] }),
  item({ id: 'extension', ownerId: 'vikram', title: '10 m extension cord, 4 sockets', category: 'tools', size: 'S', photoCount: 1, condition: 'good',
    included: ['Extension cord'], estValue: 700, maxDays: 5, handover: ['desk', 'doorstep'], timesLent: 7, tags: ['diwali', 'lights', 'power'] }),
  item({ id: 'lights', ownerId: 'fatima', title: 'Diwali LED light strings (set of 4)', category: 'hosting', size: 'S', photoCount: 1, condition: 'good',
    included: ['4 light strings, 10 m each'], estValue: 1200, maxDays: 7, handover: ['desk', 'doorstep'], timesLent: 3, tags: ['diwali', 'decoration', 'lights', 'fairy lights'] }),
  item({ id: 'projector', ownerId: 'gurpreet', title: 'Full HD projector with 100" screen', brandModel: 'Epson EpiqVision', category: 'electronics', size: 'M', photoCount: 3, condition: 'like_new',
    included: ['Projector', 'Remote', 'HDMI cable', '100" pull-down screen', 'Bag'], estValue: 30000, pricePerDay: 199, maxDays: 2, handover: ['desk', 'doorstep'], timesLent: 8, tags: ['projector', 'movie', 'match', 'cricket', 'screen'] }),
  item({ id: 'speaker', ownerId: 'rohan', title: 'Party speaker', brandModel: 'JBL PartyBox 110', category: 'electronics', size: 'M', photoCount: 2, condition: 'good',
    included: ['Speaker', 'Power cable'], estValue: 28000, pricePerDay: 149, maxDays: 2, handover: ['doorstep'], battery: true, timesLent: 1, tags: ['speaker', 'party', 'music', 'birthday'] }),
  item({ id: 'mattress', ownerId: 'meenakshi', title: '2 folding mattresses with covers', category: 'hosting', size: 'L', photoCount: 2, condition: 'good',
    included: ['2 mattresses (single)', '2 washable covers'], ownerNote: 'Covers are washed after every use.', estValue: 4000, maxDays: 5, handover: ['doorstep'], hygiene: true, timesLent: 10, tags: ['guests', 'relatives', 'bed', 'gadda'] }),
  item({ id: 'chairs', ownerId: 'priya', title: '6 folding chairs', category: 'hosting', size: 'L', photoCount: 1, condition: 'good',
    included: ['6 chairs'], estValue: 3600, maxDays: 3, handover: ['doorstep'], timesLent: 5, tags: ['party', 'puja', 'guests', 'seating'] }),
  item({ id: 'cooker', ownerId: 'meenakshi', title: '10 L pressure cooker', brandModel: 'Hawkins Classic', category: 'kitchen', size: 'M', photoCount: 1, condition: 'good',
    included: ['Cooker', 'Lid with whistle', 'Spare gasket'], ownerNote: 'Please return it clean and dry.', estValue: 3000, maxDays: 3, handover: ['desk', 'doorstep'], timesLent: 6, tags: ['cooking', 'guests', 'puja'] }),
  item({ id: 'sewing', ownerId: 'sneha', title: 'Sewing machine', brandModel: 'Brother sewing machine', category: 'kitchen', size: 'M', photoCount: 2, condition: 'good',
    included: ['Machine', 'Foot pedal', 'Bobbins', 'Manual'], estValue: 11000, maxDays: 5, handover: ['desk', 'doorstep'], timesLent: 4, tags: ['sewing', 'navratri', 'tailoring', 'stitch'] }),
  item({ id: 'iron', ownerId: 'ananya', title: 'Steam iron', brandModel: 'Philips GC1905', category: 'kitchen', size: 'S', photoCount: 1, condition: 'good',
    included: ['Iron'], estValue: 1400, maxDays: 3, handover: ['desk', 'doorstep'], timesLent: 3, tags: ['iron', 'clothes'] }),
  item({ id: 'air-fryer', ownerId: 'priya', title: 'Air fryer, 4.1 L', brandModel: 'Philips HD9200', category: 'kitchen', size: 'S', photoCount: 1, condition: 'like_new',
    included: ['Air fryer', 'Basket'], ownerNote: 'Try before you buy one!', estValue: 7000, maxDays: 3, handover: ['desk', 'doorstep'], timesLent: 4, tags: ['air fryer', 'cooking', 'try before buy'] }),
  item({ id: 'tent', ownerId: 'gurpreet', title: '4-person dome tent', brandModel: 'Quechua MH100', category: 'outdoors', size: 'M', photoCount: 2, condition: 'good',
    included: ['Tent', 'Poles', 'Pegs', 'Bag'], estValue: 5000, maxDays: 3, handover: ['desk', 'doorstep'], timesLent: 7, tags: ['trek', 'camping', 'lonavala', 'rajmachi'] }),
  item({ id: 'sleeping-bags', ownerId: 'arjun', title: '2 sleeping bags (10°C)', category: 'outdoors', size: 'M', photoCount: 1, condition: 'good',
    included: ['2 sleeping bags', 'Compression sacks'], estValue: 3000, maxDays: 3, handover: ['desk', 'doorstep'], hygiene: true, timesLent: 3, tags: ['trek', 'camping'] }),
  item({ id: 'stove', ownerId: 'gurpreet', title: 'Camping stove', category: 'outdoors', size: 'S', photoCount: 1, condition: 'good',
    included: ['Stove', 'Windshield'], ownerNote: 'Gas canister not included.', estValue: 1600, maxDays: 3, handover: ['desk', 'doorstep'], timesLent: 2, tags: ['trek', 'camping', 'cooking'] }),
  item({ id: 'suitcase', ownerId: 'asha', title: 'Large trolley suitcase, 75 cm', brandModel: 'American Tourister', category: 'outdoors', size: 'M', photoCount: 1, condition: 'good',
    included: ['Suitcase', 'TSA lock key'], estValue: 6000, maxDays: 7, handover: ['desk', 'doorstep'], timesLent: 5, tags: ['travel', 'trip', 'luggage', 'bag'] }),
  item({ id: 'stroller', ownerId: 'fatima', title: 'Baby stroller', brandModel: 'LuvLap Starshine', category: 'kids', size: 'M', photoCount: 1, condition: 'good',
    included: ['Stroller', 'Rain cover'], estValue: 5500, maxDays: 7, handover: ['desk', 'doorstep'], hygiene: true, timesLent: 3, tags: ['baby', 'grandchildren', 'pram'] }),
  item({ id: 'catan', ownerId: 'arjun', title: 'Catan (base game)', category: 'books_games', size: 'S', photoCount: 1, condition: 'good',
    included: ['Board', 'All cards and pieces'], estValue: 3500, maxDays: 3, handover: ['desk', 'doorstep'], timesLent: 4, tags: ['board game', 'game night'] }),
  item({ id: 'codenames', ownerId: 'kavya', title: 'Codenames', category: 'books_games', size: 'S', photoCount: 1, condition: 'like_new',
    included: ['Cards', 'Timer'], estValue: 1300, maxDays: 3, handover: ['desk', 'doorstep'], timesLent: 0, tags: ['board game', 'party game'] }),
  item({ id: 'ticket-to-ride', ownerId: 'priya', title: 'Ticket to Ride: India', category: 'books_games', size: 'S', photoCount: 1, condition: 'good',
    included: ['Board', 'Trains', 'Cards'], estValue: 2800, maxDays: 3, handover: ['desk', 'doorstep'], timesLent: 2, status: 'paused', away: { from: '2026-12-02T00:00:00+05:30', to: '2026-12-12T00:00:00+05:30' }, tags: ['board game'] }),
  item({ id: 'jee-books', ownerId: 'deepak', title: 'JEE Main prep books (set of 6)', category: 'books_games', size: 'S', photoCount: 1, condition: 'well_used',
    included: ['6 books'], estValue: 2400, maxDays: 7, handover: ['desk', 'doorstep'], timesLent: 2, tags: ['books', 'exam', 'jee', 'study'] }),
  item({ id: 'badminton', ownerId: 'rohan', title: 'Badminton set, 4 rackets', brandModel: 'Yonex', category: 'fitness', size: 'S', photoCount: 1, condition: 'good',
    included: ['4 rackets', '6 shuttles', 'Net'], estValue: 2500, maxDays: 3, who: 'tower', handover: ['desk', 'doorstep'], timesLent: 1, tags: ['sports', 'badminton', 'racket'] }), // E4: Tower D only
  item({ id: 'yoga-mats', ownerId: 'sneha', title: '2 yoga mats', category: 'fitness', size: 'S', photoCount: 1, condition: 'good',
    included: ['2 mats'], estValue: 1200, maxDays: 7, handover: ['desk', 'doorstep'], hygiene: true, timesLent: 3, tags: ['yoga', 'fitness'] }),
  // Lazy (ticked in starter-30, no photos yet): used by chapter 7 (Srinivasan answers Asha's Ask)
  item({ id: 'trek-tent', ownerId: 'srinivasan', title: '2-person trekking tent', category: 'outdoors', size: 'M', photoCount: 0, condition: 'good',
    included: ['Tent', 'Poles', 'Pegs'], estValue: 3000, maxDays: 3, handover: ['desk', 'doorstep'], timesLent: 0, status: 'lazy', starterKey: 'tent', tags: ['trek', 'camping', 'tent'] }),
  item({ id: 'trek-poles', ownerId: 'srinivasan', title: 'Trekking poles (pair)', category: 'outdoors', size: 'S', photoCount: 0, condition: 'good',
    included: ['2 poles'], estValue: 1500, maxDays: 3, handover: ['desk', 'doorstep'], timesLent: 0, status: 'lazy', starterKey: 'trek-poles', tags: ['trek'] }),
  // Lazy stud finders: nobody has *listed* one (E1 empty search), but asking finds them (chapter 1.2)
  item({ id: 'stud-finder', ownerId: 'srinivasan', title: 'Stud, metal and wire detector', brandModel: 'Bosch GMS 120', category: 'tools', size: 'S', photoCount: 0, condition: 'good',
    included: ['Detector', '9 V battery', 'Wrist strap'], estValue: 5400, maxDays: 3, handover: ['desk', 'doorstep'], timesLent: 0, status: 'lazy', starterKey: 'stud-finder', tags: ['stud finder', 'wall scanner', 'detector', 'tv mount'] }),
  item({ id: 'wall-scanner', ownerId: 'deepak', title: 'Wall scanner', brandModel: 'Stanley', category: 'tools', size: 'S', photoCount: 0, condition: 'well_used',
    included: ['Scanner'], estValue: 1600, maxDays: 2, handover: ['desk', 'doorstep'], timesLent: 0, status: 'lazy', starterKey: 'stud-finder', tags: ['stud finder', 'wall scanner', 'detector'] }),
];

export const categories: Category[] = [
  { id: 'tools', label: 'Tools & DIY', icon: 'Wrench' },
  { id: 'kitchen', label: 'Home & Kitchen', icon: 'CookingPot' },
  { id: 'hosting', label: 'Hosting & Events', icon: 'Confetti' },
  { id: 'outdoors', label: 'Travel & Outdoors', icon: 'Tent' },
  { id: 'kids', label: 'Kids & Baby', icon: 'Baby' },
  { id: 'books_games', label: 'Books & Games', icon: 'PuzzlePiece' },
  { id: 'electronics', label: 'Electronics', icon: 'ProjectorScreen' },
  { id: 'fitness', label: 'Fitness & Sports', icon: 'Barbell' },
];

export const bundles: Bundle[] = [
  { id: 'relatives', title: 'Relatives visiting', subtitle: 'Mattresses, chairs and a big cooker', moment: 'Guests this weekend? Borrow the extras instead of buying them.', itemIds: ['mattress', 'chairs', 'cooker'], cover: 'img/items/mattress-1.webp' },
  { id: 'diwali', title: 'Diwali prep', subtitle: 'Ladder, lights, extension cord', moment: 'Lights up, fans cleaned. No new ladder needed.', itemIds: ['ladder', 'lights', 'extension'], cover: 'img/items/lights-1.webp' },
  { id: 'match-night', title: 'Match night', subtitle: 'Projector, speaker, chairs', moment: 'India vs Australia on a 100" screen in the clubhouse.', itemIds: ['projector', 'speaker', 'chairs'], cover: 'img/items/projector-1.webp' },
  { id: 'trek', title: 'Trek weekend', subtitle: 'Tent, sleeping bags, stove', moment: 'Rajmachi or Lonavala? Everything but the boots.', itemIds: ['tent', 'sleeping-bags', 'stove'], cover: 'img/items/tent-1.webp' },
];

export const asks: Ask[] = [
  { id: 'ask-asha-tent', byId: 'asha', text: 'Need a 2-person tent for a Rajmachi trek this weekend', category: 'outdoors', from: '2026-12-05T06:00:00+05:30', to: '2026-12-06T20:00:00+05:30',
    willingToPay: false, depositOk: true, sentTo: 28, createdAt: '2026-12-04T17:55:00+05:30', replies: [], state: 'open' },
  { id: 'ask-farhan-studfinder', byId: 'farhan', text: 'Anyone have a stud finder? Mounting a TV on Sunday', category: 'tools', from: '2026-12-06T10:00:00+05:30', to: '2026-12-06T20:00:00+05:30',
    willingToPay: false, depositOk: true, sentTo: 34, createdAt: '2026-12-04T16:10:00+05:30', replies: [], state: 'open' },
];

/** Starter-30 grid for lazy listing (R10). ownersInSociety = how many residents ticked it. */
export const starter30: StarterItem[] = [
  ['drill', 'Drill', 'tools', 'Wrench', 41], ['ladder', 'Ladder', 'tools', 'Ladder', 36], ['toolkit', 'Tool kit', 'tools', 'Toolbox', 58], ['stud-finder', 'Stud finder', 'tools', 'Crosshair', 6],
  ['glue-gun', 'Glue gun', 'tools', 'Drop', 19], ['extension', 'Extension cord', 'tools', 'Plug', 77], ['measuring-tape', 'Measuring tape', 'tools', 'Ruler', 92],
  ['mattress', 'Extra mattress', 'hosting', 'Bed', 44], ['chairs', 'Folding chairs', 'hosting', 'Chair', 31], ['lights', 'Light strings', 'hosting', 'Lightbulb', 52], ['big-vessels', 'Large vessels', 'kitchen', 'CookingPot', 29],
  ['cooker', 'Big pressure cooker', 'kitchen', 'CookingPot', 38], ['sewing', 'Sewing machine', 'kitchen', 'Needle', 22], ['iron', 'Steam iron', 'kitchen', 'TShirt', 64], ['air-fryer', 'Air fryer', 'kitchen', 'Fan', 27], ['mixer', 'Hand blender', 'kitchen', 'Blender', 33],
  ['tent', 'Tent', 'outdoors', 'Tent', 17], ['sleeping-bag', 'Sleeping bag', 'outdoors', 'Moon', 21], ['trek-poles', 'Trekking poles', 'outdoors', 'Mountains', 12], ['suitcase', 'Big suitcase', 'outdoors', 'Suitcase', 81], ['cool-box', 'Cool box', 'outdoors', 'Snowflake', 9],
  ['stroller', 'Stroller', 'kids', 'Baby', 14], ['high-chair', 'High chair', 'kids', 'Armchair', 8], ['kids-books', 'Kids\' books', 'kids', 'BookOpen', 47],
  ['board-games', 'Board games', 'books_games', 'PuzzlePiece', 39], ['exam-books', 'Exam prep books', 'books_games', 'Books', 26],
  ['projector', 'Projector', 'electronics', 'ProjectorScreen', 7], ['speaker', 'Party speaker', 'electronics', 'SpeakerHifi', 18],
  ['badminton', 'Badminton set', 'fitness', 'Racquet', 35], ['yoga-mat', 'Yoga mat', 'fitness', 'PersonSimpleTaiChi', 70],
].map(([key, label, category, icon, ownersInSociety]) => ({ key, label, category, icon, ownersInSociety } as StarterItem));

/** R13: NoBroker Home Services offers (cleaning, painting, electrical, carpentry, plumbing, packers & movers). */
export const serviceOffers: ServiceOffer[] = [
  { id: 'mount', service: 'carpentry', title: 'Or get it mounted', body: 'A verified NoBroker carpenter can put up shelves or a TV today.', cta: 'See NoBroker carpentry', whenTags: ['drill', 'shelf', 'tv mount', 'wall', 'stud finder'] },
  { id: 'electrical', service: 'electrical', title: 'Or call an electrician', body: 'Fans, lights and fittings, done by a NoBroker electrician.', cta: 'See NoBroker electrical', whenTags: ['ladder', 'lights', 'fan cleaning'] },
  { id: 'deep-clean', service: 'cleaning', title: 'Guests coming?', body: 'Book a NoBroker deep clean before they arrive.', cta: 'See NoBroker cleaning', whenTags: ['guests', 'relatives', 'puja'] },
  { id: 'paint', service: 'painting', title: 'Repainting a room?', body: 'Free inspection and a quote from NoBroker Painting.', cta: 'Get a painting quote', whenTags: ['paint', 'roller'] },
  { id: 'move', service: 'packers_movers', title: 'Moving house?', body: 'NoBroker Packers & Movers, with transit protection.', cta: 'See packers & movers', whenTags: ['luggage', 'moving'] },
  { id: 'repair', service: 'carpentry', title: 'Repair it with NoBroker', body: 'Settle a damage without cash: book a verified repair.', cta: 'Book a repair' },
];

/** Two loans already in flight, so Lending/Borrowing tabs aren't empty on first open. */
function seedLoans(): Loan[] {
  const ladder = items.find((i) => i.id === 'ladder')!;
  let l1 = createLoan({ id: 'loan-ladder-farhan', item: ladder, borrowerId: 'farhan', from: '2026-12-03T09:00:00+05:30', to: '2026-12-05T20:00:00+05:30', handover: 'desk',
    slotLabel: 'Thu 3 Dec, from 9:00', instant: false, now: '2026-12-02T20:15:00+05:30', note: 'Cleaning ceiling fans before guests arrive.' });
  l1 = approve(l1, '2026-12-02T20:40:00+05:30');
  l1 = dropAtDesk(l1, l1.codes.drop, '2026-12-03T08:10:00+05:30', 'LIB-B2');
  l1 = pickup(l1, l1.codes.pickup, '2026-12-03T09:20:00+05:30');
  const projector = items.find((i) => i.id === 'projector')!;
  const l2 = createLoan({ id: 'loan-projector-kavya', item: projector, borrowerId: 'kavya', from: '2026-12-06T17:00:00+05:30', to: '2026-12-07T12:00:00+05:30', handover: 'doorstep',
    slotLabel: 'Sun 6 Dec, 17:00–17:30', instant: false, now: '2026-12-04T17:20:00+05:30', note: 'Birthday movie night, will be careful!' });
  return [l1, l2];
}
export const loans: Loan[] = seedLoans();

/** A lived-in inbox on first open. */
export const notifications: Notification[] = [
  { id: 'n-seed-1', to: 'srinivasan', at: '2026-12-03T09:20:00+05:30', title: 'Farhan collected the ladder', body: 'Picked up at Tower B desk. Due back Sat 5 Dec, 8 pm.', link: '/library/loan/loan-ladder-farhan', read: true, kind: 'loan' },
  { id: 'n-seed-2', to: 'srinivasan', at: '2026-12-04T17:55:00+05:30', title: 'Asha is asking for a tent', body: 'A 2-person tent for a Rajmachi trek this weekend. You ticked one.', link: '/library/ask/ask-asha-tent', read: false, kind: 'ask' },
  { id: 'n-seed-3', to: 'riya', at: '2026-12-04T09:00:00+05:30', title: 'New in Palm Grove: Hood Library', body: 'Borrow from neighbours, not stores. Collect at your tower desk with a code, like a parcel.', link: '/library', read: false, kind: 'system' },
  { id: 'n-seed-4', to: 'gurpreet', at: '2026-12-04T17:20:00+05:30', title: 'Kavya wants to borrow the projector', body: 'Sun 6 Dec, 17:00 → Mon 7 Dec, 12:00 · Doorstep.', link: '/library/lend/request/loan-projector-kavya', read: false, kind: 'loan' },
];

export const demoPeople = { borrower: 'riya', owner: 'srinivasan', guard: 'ramesh' } as const;

/** Photos a lazy item gets when its owner answers an Ask with a quick listing (demo). */
export const LAZY_PHOTOS: Record<string, string[]> = {
  'stud-finder': ['img/items/stud-finder-1.webp', 'img/items/stud-finder-2.webp'],
  'trek-tent': ['img/items/tent-2.webp'],
}
