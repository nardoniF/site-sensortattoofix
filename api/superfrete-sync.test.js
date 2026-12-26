import test from 'node:test';
import assert from 'node:assert/strict';
import {
  superfreteCartStatusLabel,
  superfreteOrderNeedsTrackingSync
} from './superfrete-sync.js';

test('pending cart without tracking still needs a Super Frete lookup', () => {
  assert.equal(superfreteOrderNeedsTrackingSync({
    status: 'paid',
    superfreteCartId: 'cart-1',
    superfreteCartStatus: 'pending'
  }), true);
});

test('released, posted and delivered carts without tracking still need a lookup', () => {
  for (const superfreteCartStatus of ['released', 'posted', 'delivered']) {
    assert.equal(superfreteOrderNeedsTrackingSync({
      status: 'paid',
      superfreteCartId: 'cart-1',
      superfreteCartStatus
    }), true);
  }
});

test('orders that already have tracking, are unpaid, or were canceled are skipped', () => {
  assert.equal(superfreteOrderNeedsTrackingSync({
    status: 'paid',
    superfreteCartId: 'cart-1',
    superfreteCartStatus: 'posted',
    superfreteTrackingCode: 'AB123456789BR'
  }), false);
  assert.equal(superfreteOrderNeedsTrackingSync({
    status: 'pending_payment',
    superfreteCartId: 'cart-1',
    superfreteCartStatus: 'pending'
  }), false);
  assert.equal(superfreteOrderNeedsTrackingSync({
    status: 'paid',
    superfreteCartId: 'cart-1',
    superfreteCartStatus: 'canceled'
  }), false);
});

test('status label stops saying pay on Super Frete after the label is paid', () => {
  assert.equal(superfreteCartStatusLabel('pending'), 'No carrinho SF — pague lá');
  assert.equal(superfreteCartStatusLabel('released'), 'Liberada — buscando rastreio');
  assert.equal(superfreteCartStatusLabel('posted'), 'Postada — buscando rastreio');
});
