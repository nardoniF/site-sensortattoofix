/** Pedido Super Frete já tem carrinho, mas o rastreio ainda não voltou para a loja. */
export function superfreteOrderNeedsTrackingSync(order) {
  if (!order || order.status !== 'paid') return false;
  if (!String(order.superfreteCartId || '').trim()) return false;
  if (String(order.superfreteTrackingCode || order.correiosTrackingCode || '').trim()) return false;
  const status = String(order.superfreteCartStatus || '').trim().toLowerCase();
  if (status === 'canceled' || status === 'cancelled') return false;
  return true;
}

export function superfreteCartStatusLabel(status) {
  const value = String(status || '').trim().toLowerCase();
  if (value === 'released') return 'Liberada — buscando rastreio';
  if (value === 'posted') return 'Postada — buscando rastreio';
  if (value === 'delivered') return 'Entregue — buscando rastreio';
  if (value === 'canceled' || value === 'cancelled') return 'Cancelada no Super Frete';
  return 'No carrinho SF — pague lá';
}
