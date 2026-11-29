/**
 * Comissões de cupom (comissionados) — a pagar no dia 30 (calendário BR).
 * Pedidos loja com couponCommissionAmount; flag commissionPaid tira do a pagar.
 */

export const COMMISSION_PAID_PRESERVE_KEYS = [
  'commissionPaid',
  'commissionPaidAt',
  'commissionPaidNote'
];

export function isCommissionOrder(order) {
  if (!order) return false;
  const amount = Number(order.couponCommissionAmount);
  if (!(amount > 0)) return false;
  const email = String(order.couponCommissionerEmail || '').trim().toLowerCase();
  return email.includes('@');
}

export function isCommissionPaid(order) {
  return !!(order && (order.commissionPaid === true || order._commissionPaid === true));
}

export function pickCommissionPaidFields(order) {
  if (!order || typeof order !== 'object') return {};
  const out = {};
  for (const k of COMMISSION_PAID_PRESERVE_KEYS) {
    if (order[k] != null) out[k] = order[k];
  }
  return out;
}

/** Dia de pagamento no mês: 30, ou último dia se o mês for mais curto (ex.: fev). */
export function commissionPayDay(year, monthNum) {
  const y = Number(year);
  const m = Number(monthNum);
  if (!y || !m || m < 1 || m > 12) return 30;
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return Math.min(30, last);
}

/**
 * Body: { paid: true|false } ou aliases.
 */
export function normalizeCommissionPaidPatch(body) {
  const raw = body && typeof body === 'object' ? body : {};
  const clear = raw.paid === false || raw.commissionPaid === false
    || raw.clear === true
    || raw.paid === 'false' || raw.commissionPaid === 'false';
  const on = raw.paid === true || raw.commissionPaid === true
    || raw.paid === 'true' || raw.commissionPaid === 'true';
  if (clear && !on) {
    return {
      ok: true,
      patch: {
        commissionPaid: false,
        commissionPaidAt: null,
        commissionPaidNote: null
      }
    };
  }
  if (!on) {
    return { ok: false, error: 'Informe paid=true ou paid=false.' };
  }
  const note = raw.note != null || raw.commissionPaidNote != null
    ? String(raw.note ?? raw.commissionPaidNote).trim().slice(0, 200)
    : null;
  return {
    ok: true,
    patch: {
      commissionPaid: true,
      commissionPaidAt: new Date().toISOString(),
      commissionPaidNote: note || null
    }
  };
}

/** Timestamp BR do pedido (pago ou criado). */
export function orderCommissionTs(order) {
  const raw = order?.paidAt || order?.createdAt || order?.soldAt || null;
  const ts = order?._ts || Date.parse(raw || '') || 0;
  return Number.isFinite(ts) && ts > 0 ? ts : 0;
}

export function orderBrYmdParts(order, brDatePartsFn) {
  const ts = orderCommissionTs(order);
  if (!ts || typeof brDatePartsFn !== 'function') return null;
  const p = brDatePartsFn(ts);
  if (!p?.year || !p?.monthNum) return null;
  return {
    year: String(p.year),
    month: String(p.monthNum),
    day: Number(p.day) || 0,
    key: `${p.year}-${p.monthNum}`
  };
}

export function matchesCommissionMonth(order, year, month, brDatePartsFn) {
  const p = orderBrYmdParts(order, brDatePartsFn);
  if (!p) return false;
  return p.year === String(year) && p.month === String(month);
}

function roundMoney(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

/**
 * Agrupa comissões por mês (BR) e por e-mail do comissionado.
 * @returns {Array<{ key, year, monthNum, payDay, people: Array, owed, unpaid, count }>}
 */
export function aggregateCommissionsByMonth(orders, brDatePartsFn) {
  const map = new Map();
  (orders || []).forEach((o) => {
    if (!isCommissionOrder(o)) return;
    const p = orderBrYmdParts(o, brDatePartsFn);
    if (!p) return;
    const email = String(o.couponCommissionerEmail || '').trim().toLowerCase();
    const amount = roundMoney(o.couponCommissionAmount);
    const paid = isCommissionPaid(o);
    if (!map.has(p.key)) {
      map.set(p.key, {
        key: p.key,
        year: p.year,
        monthNum: p.month,
        payDay: commissionPayDay(p.year, p.month),
        byEmail: new Map(),
        owed: 0,
        unpaid: 0,
        count: 0
      });
    }
    const month = map.get(p.key);
    if (!month.byEmail.has(email)) {
      month.byEmail.set(email, {
        email,
        name: String(o.couponCommissionerName || '').trim() || email,
        pix: String(o.couponCommissionerPix || '').trim(),
        count: 0,
        paidCount: 0,
        owed: 0,
        unpaid: 0,
        orderIds: []
      });
    }
    const person = month.byEmail.get(email);
    person.count += 1;
    person.owed = roundMoney(person.owed + amount);
    person.orderIds.push(String(o.orderId || o.externalId || ''));
    if (paid) {
      person.paidCount += 1;
    } else {
      person.unpaid = roundMoney(person.unpaid + amount);
    }
    // Preferir nome/PIX mais recentes não vazios
    const nm = String(o.couponCommissionerName || '').trim();
    if (nm) person.name = nm;
    const pix = String(o.couponCommissionerPix || '').trim();
    if (pix) person.pix = pix;

    month.count += 1;
    month.owed = roundMoney(month.owed + amount);
    if (!paid) month.unpaid = roundMoney(month.unpaid + amount);
  });

  return Array.from(map.values())
    .map((m) => {
      const people = Array.from(m.byEmail.values())
        .map((p) => ({
          ...p,
          allPaid: p.paidCount > 0 && p.paidCount === p.count,
          partialPaid: p.paidCount > 0 && p.paidCount < p.count
        }))
        .sort((a, b) => b.unpaid - a.unpaid || a.name.localeCompare(b.name, 'pt-BR'));
      const { byEmail, ...rest } = m;
      return { ...rest, people };
    })
    .sort((a, b) => String(b.key).localeCompare(String(a.key)));
}
