import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  COMMISSIONER_COMMISSION_PERCENT,
  COMMISSIONER_DISCOUNT_PERCENT,
  RESERVED_COUPON_CODES,
  calcMotoboyPrice,
  commissionerAttachmentLabel,
  computeCouponCommission,
  computeCouponDiscount,
  correiosOfficialTrackingUrl,
  correiosTrackingUrl,
  externalTrackingLinks,
  findActiveCoupon,
  haversineKm,
  isCorreiosImportOnlyServiceCode,
  isIntlDocumentShipment,
  isMotoboyOrder,
  isParticularDeliveryOrder,
  isSuperfreteMethod,
  isUberOrder,
  normalizeCouponCode,
  STORE_PROMO_COUPON,
  CHRISTMAS_COUPON,
  slugCouponId,
  normalizeSuperfreteCarrierTrackingCode,
  normalizeSuperfreteTrackingCode,
  superfreteTrackingUrl
} from './store-rules.js';

test('normalizeCouponCode strips junk and uppercases', () => {
  assert.equal(normalizeCouponCode(' meu-kit 10 '), 'MEUKIT10');
  assert.equal(normalizeCouponCode(''), '');
});

test('STORE_PROMO_COUPON is Sensor TattooFix 10 at 10%', () => {
  assert.equal(normalizeCouponCode(STORE_PROMO_COUPON.code), 'SENSORTATTOOFIX10');
  assert.equal(normalizeCouponCode('Sensor TattooFix 10'), 'SENSORTATTOOFIX10');
  assert.equal(STORE_PROMO_COUPON.percent, 10);
  assert.equal(STORE_PROMO_COUPON.active, true);
  assert.ok(findActiveCoupon({ coupons: [STORE_PROMO_COUPON] }, 'SENSORTATTOOFIX10'));
});

test('CHRISTMAS_COUPON is NATAL10 at 10% and stays distinct from the store promo', () => {
  assert.equal(normalizeCouponCode(CHRISTMAS_COUPON.code), 'NATAL10');
  assert.equal(CHRISTMAS_COUPON.percent, 10);
  assert.equal(CHRISTMAS_COUPON.active, true);
  assert.equal(CHRISTMAS_COUPON.commissionPercent, 0);
  assert.notEqual(CHRISTMAS_COUPON.code, STORE_PROMO_COUPON.code);
  assert.ok(findActiveCoupon({ coupons: [STORE_PROMO_COUPON, CHRISTMAS_COUPON] }, 'natal10'));
  assert.ok(findActiveCoupon({ coupons: [STORE_PROMO_COUPON, CHRISTMAS_COUPON] }, 'SENSORTATTOOFIX10'));
});

test('findActiveCoupon ignores BRASIL20 and inactive codes', () => {
  const config = {
    coupons: [
      { code: 'MEUKIT10', active: true, percent: 10 },
      { code: 'VELHO', active: false, percent: 20 }
    ]
  };
  assert.equal(findActiveCoupon(config, 'meukit10').percent, 10);
  assert.equal(findActiveCoupon(config, 'BRASIL20'), null);
  assert.equal(findActiveCoupon(config, 'VELHO'), null);
  assert.equal(findActiveCoupon(config, ''), null);
});

test('coupon discount and commission cap at 100% and at product value', () => {
  assert.deepEqual(computeCouponDiscount(100, 10), { percent: 10, discount: 10 });
  assert.equal(computeCouponDiscount(100, 200).percent, 100);
  assert.equal(computeCouponDiscount(50, 100).discount, 50);
  assert.equal(computeCouponCommission(80, 20).amount, 16);
  assert.equal(COMMISSIONER_DISCOUNT_PERCENT, 10);
  assert.equal(COMMISSIONER_COMMISSION_PERCENT, 20);
});

test('reserved coupon codes and slug', () => {
  assert.equal(RESERVED_COUPON_CODES.has('ADMIN'), true);
  assert.equal(slugCouponId('Meu Kit!'), 'coupon-meukit');
  assert.equal(slugCouponId(''), 'coupon-artist');
});

test('commissionerAttachmentLabel pluralizes', () => {
  assert.equal(commissionerAttachmentLabel(0), '');
  assert.match(commissionerAttachmentLabel(1), /Arte em anexo/);
  assert.match(commissionerAttachmentLabel(2), /^2 artes/);
});

test('shipping classifiers', () => {
  assert.equal(isUberOrder({ shippingProvider: 'uber' }), true);
  assert.equal(isMotoboyOrder({ shippingMethodId: 'br-motoboy' }), true);
  assert.equal(isSuperfreteMethod({ id: 'br-sf-jadlog' }), true);
  assert.equal(isParticularDeliveryOrder({ shippingProvider: 'uber' }), true);
  assert.equal(isParticularDeliveryOrder({ shippingMethodId: 'br-mini-envios' }), false);
  assert.equal(isCorreiosImportOnlyServiceCode('33162'), true);
  assert.equal(isCorreiosImportOnlyServiceCode('04227'), false);
  assert.equal(isIntlDocumentShipment({ shipmentType: 'documento' }), true);
  assert.equal(isIntlDocumentShipment({ shippingMethodId: 'int-documento' }), true);
});

test('Correios tracking URLs', () => {
  assert.equal(correiosTrackingUrl(''), '');
  assert.equal(
    correiosTrackingUrl('AA123BR', 'https://www.sensortattoofix.com.br/'),
    'https://www.sensortattoofix.com.br/rastreio.html?codigo=AA123BR'
  );
  assert.match(correiosOfficialTrackingUrl('AA123BR'), /objeto=AA123BR/);
});

test('SuperFrete accepts 14-digit codes and its tracking URL', () => {
  const code = '13191900873048';
  const url = `http://rastreamento.superfrete.com/#${code}`;
  assert.equal(normalizeSuperfreteTrackingCode(code), code);
  assert.equal(normalizeSuperfreteTrackingCode(url), code);
  assert.equal(normalizeSuperfreteTrackingCode('https://example.com/#' + code), '');
  assert.equal(normalizeSuperfreteTrackingCode('12345'), '');
  assert.equal(superfreteTrackingUrl(code), `https://rastreamento.superfrete.com/#${code}`);
  assert.equal(superfreteTrackingUrl(url), `https://rastreamento.superfrete.com/#${code}`);
});

test('SuperFrete carrier tracking codes use the official SuperFrete tracking link', () => {
  const carrierCode = 'SLGE1KTNI2SVF';
  const carrierUrl = `https://rastreamento.superfrete.com/#${carrierCode}`;
  assert.equal(normalizeSuperfreteCarrierTrackingCode(carrierCode), carrierCode);
  assert.equal(normalizeSuperfreteCarrierTrackingCode(carrierUrl), carrierCode);
  assert.equal(normalizeSuperfreteCarrierTrackingCode('12345'), '');
  assert.equal(normalizeSuperfreteCarrierTrackingCode('https://example.com/#' + carrierCode), '');
  assert.equal(
    superfreteTrackingUrl(carrierCode),
    carrierUrl
  );
  assert.equal(superfreteTrackingUrl(carrierUrl), carrierUrl);
  assert.equal(superfreteTrackingUrl(''), '');
  assert.equal(superfreteTrackingUrl('javascript:alert(1)'), '');
});

test('externalTrackingLinks: nacional = Correios; internacional = só ParcelsApp', () => {
  const nat = externalTrackingLinks('AP170797068BR');
  assert.equal(nat.length, 1);
  assert.equal(nat[0].id, 'correios');
  assert.match(nat[0].url, /objeto=AP170797068BR/);

  const intl = externalTrackingLinks('RN000899371BR');
  assert.equal(intl.length, 1);
  assert.equal(intl[0].id, 'parcelsapp');
  assert.match(intl[0].url, /tracking\/RN000899371BR/);
  assert.deepEqual(externalTrackingLinks(''), []);
});

test('haversineKm SP to nearby is a few km', () => {
  const km = haversineKm(-23.55, -46.63, -23.56, -46.64);
  assert.ok(km > 0 && km < 5);
});

test('calcMotoboyPrice uses ceil km and minPrice', () => {
  const cfg = { basePrice: 10, pricePerKm: 2, minPrice: 20 };
  const r = calcMotoboyPrice(cfg, 3.2);
  assert.equal(r.billableKm, 4);
  assert.equal(r.price, 20);
  const far = calcMotoboyPrice(cfg, 20);
  assert.equal(far.price, 50);
});
