/**
 * Regression: Admin/customer e-mail money labels must never stamp R$ on foreign chargeAmount.
 * Mirrors formatOrderCharge / formatBRL in api/worker.js (presentation only — not charge path).
 */
import test from 'node:test';
import assert from 'node:assert/strict';

function formatBRL(n) {
  return 'R$ ' + Number(n || 0).toFixed(2).replace('.', ',');
}

function formatOrderCharge(order, value) {
  const cur = String(order?.chargeCurrency || '').toUpperCase();
  const amt = order.chargeAmount != null
    ? Number(order.chargeAmount)
    : Number(value ?? order?.total);
  if (!cur || cur === 'BRL') return formatBRL(amt);
  if (cur === 'USD') return `US$ ${Number(amt || 0).toFixed(2)}`;
  try {
    const localeByCur = {
      EUR: 'it-IT',
      GBP: 'en-GB',
      PLN: 'pl-PL',
      SEK: 'sv-SE',
      NOK: 'nb-NO'
    };
    const locale = localeByCur[cur] || 'en-US';
    return new Intl.NumberFormat(locale, { style: 'currency', currency: cur }).format(Number(amt || 0));
  } catch (_) {
    return `${cur} ${Number(amt || 0).toFixed(2)}`;
  }
}

test('GBP chargeAmount is never labeled R$ (Novo pedido / Cobrado do cliente)', () => {
  const order = {
    chargeCurrency: 'GBP',
    chargeAmount: 32.55,
    total: 110.45
  };
  const shown = formatOrderCharge(order);
  assert.doesNotMatch(shown, /^R\$/);
  assert.match(shown, /32/);
  assert.notEqual(shown, formatBRL(110.45));
});

test('PAGO value uses chargeAmount in GBP, not ledger BRL', () => {
  const order = {
    chargeCurrency: 'GBP',
    chargeAmount: 32.55,
    total: 110.45
  };
  // amount_received/100 from Stripe webhook
  const shown = formatOrderCharge(order, 32.55);
  assert.doesNotMatch(shown, /^R\$/);
  assert.notEqual(shown, 'R$ 32,55');
});

test('EUR and USD still format without R$', () => {
  assert.equal(
    formatOrderCharge({ chargeCurrency: 'USD', chargeAmount: 19.9, total: 100 }),
    'US$ 19.90'
  );
  const eur = formatOrderCharge({ chargeCurrency: 'EUR', chargeAmount: 28.11, total: 100.45 });
  assert.doesNotMatch(eur, /^R\$/);
  assert.match(eur, /28/);
});

test('BRL / missing chargeCurrency stays R$', () => {
  assert.equal(formatOrderCharge({ total: 110.45 }), 'R$ 110,45');
  assert.equal(
    formatOrderCharge({ chargeCurrency: 'BRL', chargeAmount: 110.45, total: 110.45 }),
    'R$ 110,45'
  );
});

test('worker.js formatOrderCharge must not fall back to formatBRL for non-BRL', async () => {
  const { readFile } = await import('node:fs/promises');
  const src = await readFile(new URL('./worker.js', import.meta.url), 'utf8');
  const start = src.indexOf('function formatOrderCharge(order, value)');
  assert.ok(start >= 0, 'formatOrderCharge missing');
  const end = src.indexOf('\nfunction orderHasForeignCharge', start);
  const body = src.slice(start, end > start ? end : start + 800);
  assert.doesNotMatch(
    body,
    /if \(cur === 'EUR'\)[\s\S]*return formatBRL\(value/,
    'legacy USD/EUR-only + formatBRL fallback must stay gone'
  );
  assert.match(body, /Intl\.NumberFormat/);
});
