import { describe, it, expect } from 'vitest';
import { items, residents, loans as seedLoans, society } from '../../data/seed';
import * as M from '../loanMachine';
import { addHours } from '../../lib/format';
import { badges, canBorrow, depositFor, handoverAllowed, isRangeFree, nextBookingAfter, stepper, wasOnTime } from '../rules';

const drill = items.find((i) => i.id === 'drill')!;
const riya = residents.find((r) => r.id === 'riya')!;
const srini = residents.find((r) => r.id === 'srinivasan')!;
const T0 = '2026-12-04T18:45:00+05:30';
const FROM = '2026-12-05T10:00:00+05:30';
const TO = '2026-12-07T20:00:00+05:30';
const mk = (instant = false, handover: 'desk' | 'doorstep' = 'desk') =>
  M.createLoan({ id: 'L1', item: drill, borrowerId: 'riya', from: FROM, to: TO, handover, slotLabel: 'Sat 5 Dec, from 10:00', instant, now: T0 });

describe('deposit rule (R2)', () => {
  it('no deposit under ₹1,500', () => expect(depositFor(1499)).toBe(0));
  it('25% rounded to ₹100', () => expect(depositFor(3200)).toBe(800));
  it('capped at ₹10,000', () => expect(depositFor(80000)).toBe(10000));
});

describe('happy path, desk', () => {
  it('runs requested → closed(completed) with 4 codes', () => {
    let l = mk();
    expect(l.state).toBe('requested');
    expect(l.deposit).toMatchObject({ amount: 800, status: 'held' });
    l = M.approve(l, addHours(T0, 0.3));
    l = M.dropAtDesk(l, l.codes.drop, addHours(T0, 12), 'LIB-B3');
    expect(l.state).toBe('at_desk');
    l = M.pickup(l, l.codes.pickup, FROM);
    expect(l.state).toBe('on_loan');
    l = M.returnItem(l, l.codes.return, addHours(TO, -1));
    expect(l.state).toBe('returned');
    l = M.collect(l, l.codes.collect, TO);
    expect(l.state).toBe('in_review');
    l = M.release(l, addHours(TO, 1));
    expect(l).toMatchObject({ state: 'closed', closedReason: 'completed' });
    expect(l.deposit.status).toBe('released');
    expect(wasOnTime(l)).toBe(true);
    expect(stepper(l).index).toBe(5);
  });
  it('rejects a wrong code', () => {
    const l = M.approve(mk(), T0);
    expect(() => M.dropAtDesk(l, '0000', T0, 'LIB-B3')).toThrow('CODE_MISMATCH');
  });
  it('instant book skips approval', () => expect(mk(true).state).toBe('approved'));
});

describe('doorstep', () => {
  it('skips desk states and goes straight to review on return', () => {
    let l = M.approve(mk(false, 'doorstep'), T0);
    expect(() => M.dropAtDesk(l, l.codes.drop, T0, 'x')).toThrow();
    l = M.pickup(l, l.codes.pickup, FROM);
    l = M.returnItem(l, l.codes.return, TO);
    expect(l.state).toBe('in_review');
    expect(stepper(l).steps).not.toContain('At desk');
  });
});

describe('edge transitions', () => {
  it('E10 expires after 3 h and releases the hold', () => {
    const l = mk();
    expect(M.shouldExpire(l, addHours(T0, 2.9))).toBe(false);
    expect(M.shouldExpire(l, addHours(T0, 3))).toBe(true);
    expect(M.expire(l, addHours(T0, 3)).deposit.status).toBe('released');
  });
  it('E9 decline closes the loan', () => expect(M.decline(mk(), T0).closedReason).toBe('declined'));
  it('E14 borrower cancel before pickup', () => expect(M.cancel(M.approve(mk(), T0), 'borrower', T0).closedReason).toBe('cancelled_by_borrower'));
  it('E17 desk no-show after 24 h', () => {
    let l = M.approve(mk(), T0);
    l = M.dropAtDesk(l, l.codes.drop, T0, 'LIB-B3');
    expect(M.shouldNoShow(l, addHours(FROM, 23))).toBe(false);
    expect(M.shouldNoShow(l, addHours(FROM, 25))).toBe(true);
    expect(M.noShow(l, addHours(FROM, 25)).closedReason).toBe('no_show');
  });
  it('E24/E25 extension approve and deny', () => {
    let l = M.pickup(M.dropAtDesk(M.approve(mk(), T0), mk().codes.drop, T0, 'LIB-B3'), mk().codes.pickup, FROM);
    l = M.requestExtension(l, addHours(TO, 24), addHours(TO, -20));
    const ok = M.decideExtension(l, true, addHours(TO, -20), 'system');
    expect(ok.to).toBe(addHours(TO, 24));
    const no = M.decideExtension(l, false, addHours(TO, -20), 'system', 'Booked next');
    expect(no.extension?.status).toBe('denied');
  });
  it('R4 asking before due counts as on time even if late', () => {
    let l = M.pickup(M.dropAtDesk(M.approve(mk(), T0), mk().codes.drop, T0, 'S'), mk().codes.pickup, FROM);
    l = M.requestExtension(l, addHours(TO, 24), addHours(TO, -2));
    l = M.decideExtension(l, false, addHours(TO, -1), 'owner');
    l = M.returnItem(l, l.codes.return, addHours(TO, 10));
    expect(wasOnTime(l)).toBe(true);
  });
  it('auto-release at 24 h; issue only within 24 h', () => {
    let l = M.pickup(M.dropAtDesk(M.approve(mk(), T0), mk().codes.drop, T0, 'S'), mk().codes.pickup, FROM);
    l = M.returnItem(l, l.codes.return, TO);
    l = M.collect(l, l.codes.collect, addHours(TO, 1));
    expect(M.shouldAutoRelease(l, addHours(TO, 23))).toBe(false);
    expect(M.autoRelease(l, addHours(TO, 24)).closedReason).toBe('completed');
    expect(() => M.reportIssue(l, { kind: 'damage', note: 'x', pins: [] }, addHours(TO, 25))).toThrow();
  });
  it('R9 resolve from deposit releases the rest', () => {
    let l = M.pickup(M.dropAtDesk(M.approve(mk(), T0), mk().codes.drop, T0, 'S'), mk().codes.pickup, FROM);
    l = M.returnItem(l, l.codes.return, TO);
    l = M.reportIssue(l, { kind: 'damage', note: 'Cracked case lid', pins: [{ photo: 0, x: 0.4, y: 0.6, note: 'crack' }] }, addHours(TO, 2));
    l = M.respondToIssue(l, 'accepted', addHours(TO, 3));
    const r = M.resolveIssue(l, 'deposit', 25, 'borrower', addHours(TO, 3));
    expect(r.deposit).toMatchObject({ status: 'partly_released', releasedAmount: 600 });
    const letGo = M.resolveIssue(l, 'let_go', 0, 'owner', addHours(TO, 3));
    expect(letGo.deposit.status).toBe('released');
  });
});

describe('rules', () => {
  it('Riya can borrow the drill; Srinivasan approves it himself (manual, demo 2.3)', () => {
    expect(canBorrow(riya, drill, srini)).toEqual({ ok: true, instant: false });
  });
  it("Riya can instant-book Deepak's tool kit (3/3 on time)", () => {
    const toolkit = items.find((i) => i.id === 'toolkit')!;
    const deepak = residents.find((r) => r.id === 'deepak')!;
    expect(canBorrow(riya, toolkit, deepak)).toEqual({ ok: true, instant: true });
  });
  it('good-history items are closed to new residents', () => {
    const projector = items.find((i) => i.id === 'projector')!;
    const kavyaNew = { ...riya, stats: { ...riya.stats, totalReturns: 0, onTimeReturns: 0 } };
    expect(canBorrow(kavyaNew, projector, srini).ok).toBe(false);
  });
  it('L items cannot use the desk', () => {
    const mattress = items.find((i) => i.id === 'mattress')!;
    expect(handoverAllowed({ ...mattress, handover: ['desk', 'doorstep'] }, 'desk', society).ok).toBe(false);
  });
  it('seeded ladder loan blocks overlapping dates (with buffer)', () => {
    const ladder = items.find((i) => i.id === 'ladder')!;
    expect(isRangeFree(ladder, seedLoans, '2026-12-05T10:00:00+05:30', '2026-12-06T10:00:00+05:30').ok).toBe(false);
    expect(isRangeFree(ladder, seedLoans, '2026-12-07T10:00:00+05:30', '2026-12-08T10:00:00+05:30').ok).toBe(true);
  });
  it('max days enforced', () => expect(isRangeFree(drill, [], FROM, addHours(FROM, 24 * 4)).ok).toBe(false));
  it('next booking after', () => {
    const a = mk();
    const b = { ...M.createLoan({ id: 'L2', item: drill, borrowerId: 'asha', from: addHours(TO, 20), to: addHours(TO, 44), handover: 'desk', slotLabel: '', instant: false, now: T0 }) };
    expect(nextBookingAfter(a, [a, b])?.id).toBe('L2');
  });
  it('badges are positive only', () => {
    expect(badges(srini)).toContain('good_neighbour');
    const farhan = residents.find((r) => r.id === 'farhan')!;
    expect(badges(farhan)).not.toContain('always_on_time');
  });
});
