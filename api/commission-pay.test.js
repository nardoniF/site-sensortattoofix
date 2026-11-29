import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isCommissionOrder,
  isCommissionPaid,
  commissionPayDay,
  normalizeCommissionPaidPatch,
  matchesCommissionMonth,
  aggregateCommissionsByMonth
} from './commission-pay.js';
import { brDateParts } from '../js/sales-money.mjs';

test('isCommissionOrder exige valor e e-mail', () => {
  assert.equal(isCommissionOrder({ couponCommissionAmount: 10, couponCommissionerEmail: 'a@b.com' }), true);
  assert.equal(isCommissionOrder({ couponCommissionAmount: 0, couponCommissionerEmail: 'a@b.com' }), false);
  assert.equal(isCommissionOrder({ couponCommissionAmount: 10, couponCommissionerEmail: '' }), false);
});

test('isCommissionPaid lê flag', () => {
  assert.equal(isCommissionPaid({ commissionPaid: true }), true);
  assert.equal(isCommissionPaid({ _commissionPaid: true }), true);
  assert.equal(isCommissionPaid({ commissionPaid: false }), false);
  assert.equal(isCommissionPaid({}), false);
});

test('commissionPayDay usa 30 ou último dia do mês', () => {
  assert.equal(commissionPayDay(2026, 11), 30);
  assert.equal(commissionPayDay(2026, 2), 28);
  assert.equal(commissionPayDay(2024, 2), 29);
});

test('normalizeCommissionPaidPatch liga e limpa', () => {
  const ok = normalizeCommissionPaidPatch({ paid: true, note: 'pix ok' });
  assert.equal(ok.ok, true);
  assert.equal(ok.patch.commissionPaid, true);
  assert.equal(ok.patch.commissionPaidNote, 'pix ok');
  assert.ok(ok.patch.commissionPaidAt);

  const clear = normalizeCommissionPaidPatch({ paid: false });
  assert.equal(clear.ok, true);
  assert.equal(clear.patch.commissionPaid, false);
  assert.equal(clear.patch.commissionPaidAt, null);

  const bad = normalizeCommissionPaidPatch({});
  assert.equal(bad.ok, false);
});

test('matchesCommissionMonth usa calendário BR (paidAt)', () => {
  const order = {
    paidAt: '2026-11-14T22:30:00.000Z',
    couponCommissionAmount: 20,
    couponCommissionerEmail: 'x@y.com'
  };
  assert.equal(matchesCommissionMonth(order, 2026, 11, brDateParts), true);
  assert.equal(matchesCommissionMonth(order, 2026, 10, brDateParts), false);
});

test('aggregateCommissionsByMonth soma unpaid e agrupa por e-mail', () => {
  const orders = [
    {
      orderId: 'A',
      paidAt: '2026-11-05T15:00:00.000Z',
      couponCommissionAmount: 10,
      couponCommissionerEmail: 'ana@ex.com',
      couponCommissionerName: 'Ana',
      couponCommissionerPix: 'ana@pix'
    },
    {
      orderId: 'B',
      paidAt: '2026-11-20T15:00:00.000Z',
      couponCommissionAmount: 15,
      couponCommissionerEmail: 'ana@ex.com',
      couponCommissionerName: 'Ana',
      couponCommissionerPix: 'ana@pix',
      commissionPaid: true
    },
    {
      orderId: 'C',
      paidAt: '2026-10-10T15:00:00.000Z',
      couponCommissionAmount: 8,
      couponCommissionerEmail: 'bob@ex.com',
      couponCommissionerName: 'Bob',
      couponCommissionerPix: '11999999999'
    }
  ];
  const months = aggregateCommissionsByMonth(orders, brDateParts);
  assert.equal(months.length, 2);
  const nov = months.find((m) => m.key === '2026-11');
  assert.ok(nov);
  assert.equal(nov.payDay, 30);
  assert.equal(nov.count, 2);
  assert.equal(nov.owed, 25);
  assert.equal(nov.unpaid, 10);
  assert.equal(nov.people.length, 1);
  assert.equal(nov.people[0].unpaid, 10);
  assert.equal(nov.people[0].partialPaid, true);
  assert.equal(nov.people[0].pix, 'ana@pix');

  const out = months.find((m) => m.key === '2026-10');
  assert.equal(out.unpaid, 8);
  assert.equal(out.people[0].allPaid, false);
});
