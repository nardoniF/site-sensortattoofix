/**
 * Regression: Admin/customer e-mail money labels must never stamp R$ on foreign chargeAmount.
 * Mirrors formatOrderCharge / formatBRL / formatOrderLivroBrl in api/worker.js
 * (presentation only — not charge path).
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

function orderHasForeignCharge(order) {
  const cur = String(order?.chargeCurrency || '').toUpperCase();
  return !!(cur && cur !== 'BRL' && order.chargeAmount != null);
}

function orderEnteredBrlFromCharge(order) {
  if (!orderHasForeignCharge(order)) return null;
  const amt = Number(order.chargeAmount);
  const rate = Number(order.chargeFxRate);
  if (!(amt > 0) || !(rate > 0)) return null;
  return Math.round((amt / rate) * 100) / 100;
}

function formatOrderLivroBrl(order) {
  const entered = orderEnteredBrlFromCharge(order);
  return formatBRL(entered != null ? entered : order?.total);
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

test('PAGO Livro BRL uses charge÷FX (PLN), not catalog total without markup', () => {
  // STF-20261208-C6F9AF8645 — Admin Total R$ 207,26 (PLN 148,57); catalog livro was R$ 110,45.
  const order = {
    chargeCurrency: 'PLN',
    chargeAmount: 148.57,
    chargeFxRate: 148.57 / 207.26,
    total: 110.45
  };
  const livro = formatOrderLivroBrl(order);
  assert.equal(livro, 'R$ 207,26');
  assert.notEqual(livro, formatBRL(110.45));
  const charged = formatOrderCharge(order);
  assert.doesNotMatch(charged, /^R\$/);
  assert.match(charged, /148/);
});

test('Livro BRL falls back to catalog total when FX missing', () => {
  assert.equal(
    formatOrderLivroBrl({ chargeCurrency: 'PLN', chargeAmount: 148.57, total: 110.45 }),
    'R$ 110,45'
  );
});

test('worker.js PAGO Livro BRL must use formatOrderLivroBrl, not formatBRL(order.total)', async () => {
  const { readFile } = await import('node:fs/promises');
  const src = await readFile(new URL('./worker.js', import.meta.url), 'utf8');
  assert.match(src, /function formatOrderLivroBrl\(order\)/);
  assert.match(src, /'Livro BRL': formatOrderLivroBrl\(order\)/);
  assert.doesNotMatch(
    src,
    /'Livro BRL': formatBRL\(order\.total\)/,
    'Livro BRL must not reuse catalog order.total'
  );
});
