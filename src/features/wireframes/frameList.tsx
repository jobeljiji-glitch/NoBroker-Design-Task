import type { ReactNode } from 'react'
import { BUFFER_HOURS, PRICING_MIN_VALUE } from '../../domain/rules'
import { AskInboxFrame, AvailabilityFrame, DetailsFrame, PhotosFrame, PreviewFrame, PublishedFrame, RulesFrame, StarterFrame } from './frames'
import { dep, inr, tent } from './story'

export interface FrameDef { id: string; code: string; title: string; seconds: number; render: () => ReactNode; notes: { d: string; text: string }[] }

export const FRAMES: FrameDef[] = [
  { id: 'starter', code: 'L2', title: 'Starter-30', seconds: 10, render: () => <StarterFrame />, notes: [
    { d: 'D4', text: 'Tick, don\'t list. 30 common items, no photos. Lending is reactive, so effort comes only when someone needs it.' },
    { d: 'Insight', text: 'Show the impact (“you could help 120 neighbours”), not a form to fill.' },
    { d: 'R10', text: 'Ticked items stay private and power Ask matching.' },
  ] },
  { id: 'inbox', code: 'L3', title: 'Ask inbox', seconds: 4, render: () => <AskInboxFrame />, notes: [
    { d: 'R10', text: 'Sorted for one-tap help: You have this · You might have this · Other asks.' },
    { d: 'D3', text: 'Asha\'s Ask matches the tent he ticked, so the card leads straight into a 60-second listing.' },
    { d: 'R4 · D15', text: 'The lender sees the asker\'s first name and tower to decide. The asker sees the lender only after he lends.' },
    { d: 'R4', text: '“Not now” is silent. Declines are never shown to anyone.' },
  ] },
  { id: 'photos', code: 'L4', title: 'Photos', seconds: 20, render: () => <PhotosFrame />, notes: [
    { d: 'R3', text: 'Photo count by category: outdoor gear gets 3 guided slots, books and games get 1.' },
    { d: 'D6 · R8', text: 'The same angles become the ghost overlay at pickup and return.' },
    { d: 'R8', text: 'Known marks declared up front protect the lender and the borrower.' },
  ] },
  { id: 'details', code: 'L5', title: 'Details', seconds: 8, render: () => <DetailsFrame />, notes: [
    { d: 'D4', text: 'Title and category prefilled from the starter tick. Nothing to type.' },
    { d: 'R1', text: 'Size sets the handover: S and M can go to the desk, L is doorstep only.' },
    { d: 'R3', text: 'Included chips become the borrower\'s one-tap “All there ✓” checklist.' },
    { d: 'R1', text: 'What can\'t be lent is explained kindly here, not as a rejection later.' },
  ] },
  { id: 'rules', code: 'L6', title: 'Rules', seconds: 7, render: () => <RulesFrame />, notes: [
    { d: 'D10', text: 'Presets instead of free-text terms. Defaults are the friendly choice.' },
    { d: 'D9', text: `Free by default. Pricing is locked for items under ${inr(PRICING_MIN_VALUE)}.` },
    { d: 'R2', text: `Deposit suggested at 25% of value (${inr(dep.suggested)} for a ${inr(tent.estValue)} tent), adjustable 0–50%, capped at ₹10,000.` },
    { d: 'R14 · D7', text: 'A UPI block, not a payment. Released on “Looks good” or 24 h after return.' },
  ] },
  { id: 'availability', code: 'L7', title: 'Availability & handover', seconds: 5, render: () => <AvailabilityFrame />, notes: [
    { d: 'R11', text: `Free dates = rule − Away mode − bookings − ${BUFFER_HOURS} h buffer. Borrowers only see bookable days.` },
    { d: 'R5 · D5', text: 'Desk by default: owner and borrower never need to be home at the same time.' },
    { d: 'R5', text: 'Doorstep covers urgent asks, closed desks and size L.' },
  ] },
  { id: 'preview', code: 'L8', title: 'Preview', seconds: 4, render: () => <PreviewFrame />, notes: [
    { d: 'R4', text: 'Exactly what borrowers see: “A neighbour · Tower B”, no name or face until approval.' },
    { d: 'R10', text: 'Publishing also sends Asha a pre-filled request. She confirms with one tap.' },
  ] },
  { id: 'published', code: '✓', title: 'Published', seconds: 2, render: () => <PublishedFrame />, notes: [
    { d: 'D3', text: 'The Ask loop closes in under a minute, with no chat and no coordinating.' },
    { d: 'R5', text: 'One reminder the evening before the drop. No other nagging.' },
    { d: 'D4', text: 'The next ticked item is suggested in context, when it\'s useful.' },
  ] },
]
