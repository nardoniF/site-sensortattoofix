/** Pure store/checkout rules extracted for unit tests (coupons, frete, motoboy). */

export const COMMISSIONER_DISCOUNT_PERCENT = 10;
export const COMMISSIONER_COMMISSION_PERCENT = 20;
export const RESERVED_COUPON_CODES = new Set(['BRASIL20', 'TESTE', 'TEST', 'ADMIN', 'SENSOR', 'STF']);

/** Cupom da loja: promo cadastro sem compra — 10% no valor dos produtos (lentes/kits). */
export const STORE_PROMO_COUPON = {
  id: 'coupon-sensortattoofix10',
  code: 'SENSORTATTOOFIX10',
  name: 'Sensor TattooFix 10',
  percent: 10,
  active: true,
  email: '',
  commissionPercent: 0
};

/** Cupom público de Natal — 10% no valor dos produtos. Código próprio, separado da promo de e-mail. */
export const CHRISTMAS_COUPON = {
  id: 'coupon-natal10',
  code: 'NATAL10',
  name: 'Natal 10',
  percent: 10,
  active: true,
  email: '',
  commissionPercent: 0
};

export function normalizeCouponCode(code) {
  return String(code || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function getCoupons(config) {
  return Array.isArray(config?.coupons) ? config.coupons : [];
}

export function findActiveCoupon(config, code) {
  const norm = normalizeCouponCode(code);
  if (!norm) return null;
  if (norm === 'BRASIL20') return null;
  const coupon = getCoupons(config).find(
    (c) => c.active !== false && normalizeCouponCode(c.code) === norm
  ) || null;
  return coupon;
}

export function computeCouponDiscount(valorProduto, percent) {
  const pct = Math.min(100, Math.max(0, Number(percent) || 0));
  const base = Math.max(0, Number(valorProduto) || 0);
  const discount = Math.round(base * pct / 100 * 100) / 100;
  return { percent: pct, discount: Math.min(discount, base) };
}

export function computeCouponCommission(valorProduto, commissionPercent) {
  const pct = Math.min(100, Math.max(0, Number(commissionPercent) || 0));
  const base = Math.max(0, Number(valorProduto) || 0);
  const amount = Math.round(base * pct / 100 * 100) / 100;
  return { percent: pct, amount: Math.min(amount, base) };
}

export function slugCouponId(code) {
  const norm = normalizeCouponCode(code).toLowerCase();
  return `coupon-${norm.slice(0, 28) || 'artist'}`;
}

export function commissionerAttachmentLabel(attachmentCount) {
  if (!attachmentCount) return '';
  return attachmentCount === 1
    ? 'Arte em anexo pronta para divulgação nas redes sociais'
    : `${attachmentCount} artes em anexo prontas para divulgação nas redes sociais`;
}

export function isUberMethod(method) {
  if (!method) return false;
  if (method.provider === 'uber') return true;
  return String(method.id || '').toLowerCase().includes('uber');
}

export function isUberOrder(order) {
  if (!order) return false;
  if (order.shippingProvider === 'uber') return true;
  return String(order.shippingMethodId || '').toLowerCase().includes('uber');
}

export function isMotoboyMethod(method) {
  if (!method) return false;
  if (method.provider === 'motoboy') return true;
  return String(method.id || '').toLowerCase().includes('motoboy');
}

export function isMotoboyOrder(order) {
  if (!order) return false;
  if (order.shippingProvider === 'motoboy') return true;
  return String(order.shippingMethodId || '').toLowerCase().includes('motoboy');
}

export function isSuperfreteMethod(method) {
  if (!method) return false;
  if (method.provider === 'superfrete') return true;
  const id = String(method.id || '').toLowerCase();
  return id.includes('superfrete') || id.startsWith('br-sf-');
}

export function isSuperfreteOrder(order) {
  if (!order) return false;
  if (order.shippingProvider === 'superfrete') return true;
  const id = String(order.shippingMethodId || '').toLowerCase();
  return id.includes('superfrete') || id.startsWith('br-sf-');
}

export function isParticularDeliveryOrder(order) {
  return isUberOrder(order) || isMotoboyOrder(order);
}

export function isCorreiosImportOnlyServiceCode(code) {
  const c = String(code || '').trim();
  return /^331\d{2}$/.test(c) || /^399\d{2}$/.test(c);
}

export function isIntlDocumentShipment(order) {
  if (!order) return false;
  if (order.shipmentType === 'documento' || order.internationalLensOnly) return true;
  return String(order.shippingMethodId || '').toLowerCase().includes('documento');
}

export function correiosTrackingUrl(trackingCode, storeBase) {
  const code = String(trackingCode || '').trim();
  if (!code) return '';
  const base = String(storeBase || 'https://www.sensortattoofix.com.br').replace(/\/$/, '');
  return `${base}/rastreio.html?codigo=${encodeURIComponent(code)}`;
}

export function normalizeSuperfreteTrackingCode(value) {
  const raw = String(value || '').trim();
  if (/^\d{14}$/.test(raw)) return raw;
  try {
    const url = new URL(raw);
    if (url.hostname.toLowerCase() !== 'rastreamento.superfrete.com') return '';
    const code = url.hash.slice(1).trim();
    return /^\d{14}$/.test(code) ? code : '';
  } catch {
    return '';
  }
}

export function normalizeSuperfreteCarrierTrackingCode(value) {
  const raw = String(value || '').trim();
  const numericCode = normalizeSuperfreteTrackingCode(raw);
  if (numericCode) return numericCode;

  let code = raw;
  try {
    const url = new URL(raw);
    if (url.hostname.toLowerCase() !== 'rastreamento.superfrete.com') return '';
    code = url.hash.slice(1).trim();
  } catch {
    // A plain carrier tracking code is also accepted below.
  }

  const normalized = code.toUpperCase();
  if (/^\d{14}$/.test(normalized)) return normalized;
  return /^[A-Z0-9-]{5,40}$/.test(normalized) && /[A-Z]/.test(normalized) && /\d/.test(normalized)
    ? normalized
    : '';
}

export function superfreteTrackingUrl(trackingCode) {
  const code = normalizeSuperfreteCarrierTrackingCode(trackingCode);
  return code ? `https://rastreamento.superfrete.com/#${code}` : '';
}

export function correiosOfficialTrackingUrl(trackingCode) {
  const code = String(trackingCode || '').trim().toUpperCase();
  if (!code) return 'https://rastreamento.correios.com.br/app/index.php';
  return `https://rastreamento.correios.com.br/app/index.php?objeto=${encodeURIComponent(code)}`;
}

/** Links públicos com o código já preenchido (API do contrato não cobre postagem fora do cartão). */
export function isIntlTrackingCode(trackingCode) {
  const code = String(trackingCode || '').trim().toUpperCase();
  return /^(RN|RR|CP|CD|CK|CL|CM|CN|CO|CR|CS|CT|CU|CV|CW|CX|CY|CZ|LK|LM|LP|LV|LY|UA|UB|UC|UD|UE|UF|UG|UH|UI|UJ|UK|UL|UM|UN|UP|UQ|UR|US|UT|UU|UV|UW|UX|UY|UZ)/.test(code);
}

export function externalTrackingLinks(trackingCode) {
  const code = String(trackingCode || '').trim().toUpperCase();
  if (!code) return [];
  const q = encodeURIComponent(code);
  if (isIntlTrackingCode(code)) {
    // 17TRACK não devolve mais Correios BR — só ParcelsApp.
    return [
      {
        id: 'parcelsapp',
        label: 'ParcelsApp',
        url: `https://parcelsapp.com/en/tracking/${q}`
      }
    ];
  }
  return [
    {
      id: 'correios',
      label: 'Correios',
      url: correiosOfficialTrackingUrl(code)
    }
  ];
}

export function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2
    + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function calcMotoboyPrice(cfg, distanceKm) {
  const billableKm = Math.ceil(Math.max(0, distanceKm));
  const raw = cfg.basePrice + billableKm * cfg.pricePerKm;
  return {
    price: Math.max(cfg.minPrice, Math.round(raw * 100) / 100),
    billableKm,
    distanceKm: Math.round(distanceKm * 10) / 10
  };
}
