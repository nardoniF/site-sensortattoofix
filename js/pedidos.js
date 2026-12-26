(function () {
  const SESSION_KEY = 'stf_admin_token';
  const bootstrap = window.CONFIG_BOOTSTRAP || {};
  const embedded = !!document.getElementById('admin-tab-pedidos');
  let allOrders = [];
  let wired = false;
  let manualCustomersCache = [];
  let manualCustomersLoaded = false;
  let manualCustomersLoading = null;
  let editingManualOrderId = null;
  const selectedOrderIds = new Set();
  const printingLabelOrderIds = new Set();
  let lastRenderedOrders = [];

  function $(id) {
    return document.getElementById(id);
  }

  const els = {
    login: $('pedidos-login'),
    panel: embedded ? $('admin-tab-pedidos') : $('pedidos-panel'),
    loginForm: $('pedidos-login-form'),
    status: $('pedidos-orders-status') || $('pedidos-manual-status') || $('pedidos-status'),
    tbody: $('pedidos-tbody'),
    count: $('pedidos-count'),
    empty: $('pedidos-empty'),
    filterSearch: $('filter-search'),
    filterStatus: $('filter-status')
  };

  function apiBase() {
    const token = sessionStorage.getItem(SESSION_KEY);
    const fromForm = document.querySelector('#admin-config-form [name="apiBaseUrl"]')?.value?.trim();
    if (token && fromForm) return fromForm.replace(/\/$/, '');
    return (bootstrap.configApiUrl || '').replace(/\/$/, '');
  }

  function showLoginView() {
    if (embedded) return;
    if (els.login) els.login.hidden = false;
    if (els.panel) els.panel.hidden = true;
    document.body.classList.add('pedidos-login-only');
  }

  function showPanelView() {
    if (els.login) els.login.hidden = true;
    if (els.panel) els.panel.hidden = false;
    document.body.classList.remove('pedidos-login-only');
  }

  function adminAuthHeaders() {
    const token = sessionStorage.getItem(SESSION_KEY);
    if (!token) throw new Error('Faça login primeiro.');
    return { Authorization: 'Bearer ' + token };
  }

  function escapeHtml(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderKvQuotaBanner(dw) {
    const el = $('pedidos-kv-quota');
    if (!el) return;
    if (!dw || typeof dw !== 'object') {
      el.innerHTML = '';
      return;
    }
    const wUsed = Number(dw.writesToday ?? dw.clickWritesToday) || 0;
    const wMax = Number(dw.writeLimit ?? dw.limit) > 0 ? Number(dw.writeLimit ?? dw.limit) : 1000;
    const wPct = Number.isFinite(Number(dw.percent))
      ? Number(dw.percent)
      : (wMax > 0 ? Math.min(100, Math.round((wUsed / wMax) * 100)) : 0);
    const rUsed = Number(dw.readsToday);
    const rMax = Number(dw.readLimit) > 0 ? Number(dw.readLimit) : 100000;
    const rPct = Number.isFinite(Number(dw.readPercent))
      ? Number(dw.readPercent)
      : (Number.isFinite(rUsed) ? Math.min(100, Math.round((rUsed / rMax) * 100)) : null);
    const exhausted = !!dw.exhausted;
    const over = !!dw.overFreeLimit || wPct >= 100;
    const critical = !!dw.critical || wPct >= 85;
    const near = !!dw.near || wPct >= 70;
    const fromCf = dw.source === 'cloudflare';
    const resetBr = dw.resetsAtBr || dw.resetsHintBr || '21:00 Brasília (00:00 UTC)';
    const sourceLabel = fromCf ? 'Cloudflare' : 'estimativa';

    let flagClass = 'clicks-kv--ok';
    let icon = 'fa-check-circle';
    let text = `Writes KV hoje (${sourceLabel}): ${wUsed.toLocaleString('pt-BR')} / ${wMax.toLocaleString('pt-BR')} (${wPct}%). Renova às ${resetBr}.`;
    if (exhausted) {
      flagClass = 'clicks-kv--full';
      icon = 'fa-ban';
      text = `KV recusou write — ${wUsed.toLocaleString('pt-BR')} / ${wMax.toLocaleString('pt-BR')}. Pedido da loja vai no D1; só criar conta ainda usa KV. Renova às ${resetBr}.`;
    } else if (over || critical) {
      flagClass = over ? 'clicks-kv--warn' : 'clicks-kv--full';
      icon = 'fa-exclamation-triangle';
      text = `Writes KV (${sourceLabel}): ${wUsed.toLocaleString('pt-BR')} / ${wMax.toLocaleString('pt-BR')} (${wPct}%)${over ? ' — acima do free' : ' — crítico'}. Renova às ${resetBr}.`;
    } else if (near) {
      flagClass = 'clicks-kv--warn';
      icon = 'fa-exclamation-circle';
    } else if (!fromCf) {
      flagClass = 'clicks-kv--warn';
      icon = 'fa-exclamation-circle';
      text = `Writes KV (estimativa): ${wUsed.toLocaleString('pt-BR')} / ${wMax.toLocaleString('pt-BR')} (${wPct}%). Renova às ${resetBr}.`;
    }

    const readsLine = Number.isFinite(rUsed)
      ? `<div class="clicks-stats-row"><dt>Reads KV</dt><dd>${rUsed.toLocaleString('pt-BR')} / ${rMax.toLocaleString('pt-BR')} (${rPct}%)</dd></div>`
      : '';

    el.innerHTML = `<div class="clicks-kv-flag ${flagClass}" role="status">
        <i class="fas ${icon}" aria-hidden="true"></i>
        <span>${escapeHtml(text)}</span>
      </div>
      <details class="clicks-stats-details">
        <summary class="clicks-stats-summary"><i class="fas fa-chevron-right clicks-stats-chevron" aria-hidden="true"></i> Cota KV (pedidos)</summary>
        <dl class="clicks-stats-dl">
          <div class="clicks-stats-row"><dt>Writes (UTC)</dt><dd>${wUsed.toLocaleString('pt-BR')} / ${wMax.toLocaleString('pt-BR')} (${wPct}%)</dd></div>
          ${readsLine}
          <div class="clicks-stats-row"><dt>Fonte</dt><dd>${escapeHtml(fromCf ? 'Cloudflare KV Analytics' : 'Estimativa local')}</dd></div>
        </dl>
        <p class="clicks-kv-note">Conta, sessão e tokens usam <strong>STORE_KV</strong>. Pedido da loja e vendas ML/Shopee/Amazon vão no D1. Cliques também D1.</p>
      </details>`;
  }

  async function loadKvQuota() {
    const token = sessionStorage.getItem(SESSION_KEY);
    const base = apiBase();
    if (!token || !base || !$('pedidos-kv-quota')) return;
    try {
      const res = await fetch(base.replace(/\/$/, '') + '/admin/kv-usage', {
        headers: { Authorization: 'Bearer ' + token },
        cache: 'no-store'
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Falha cota KV');
      renderKvQuotaBanner(data.dailyWrites || {});
    } catch (err) {
      const el = $('pedidos-kv-quota');
      if (el) {
        el.innerHTML = `<div class="clicks-kv-flag clicks-kv--warn" role="status">
          <i class="fas fa-exclamation-circle" aria-hidden="true"></i>
          <span>Cota KV indisponível: ${escapeHtml(err.message || err)}</span>
        </div>`;
      }
    }
  }

  async function apiPost(path) {
    const res = await fetch(apiBase() + path, {
      method: 'POST',
      headers: adminAuthHeaders()
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Erro na requisição.');
    }
    return res.json().catch(() => ({}));
  }

  async function apiDelete(path) {
    const res = await fetch(apiBase() + path, {
      method: 'DELETE',
      headers: adminAuthHeaders()
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Erro na requisição.');
    }
    return res.json().catch(() => ({}));
  }

  function showStatus(msg, type) {
    if (!els.status) return;
    els.status.textContent = msg;
    els.status.className = 'admin-status form-status ' + (type || '');
    els.status.hidden = !msg;
  }

  function orderShortLabel(o) {
    if (!o) return '';
    const who = (o.nome || '').trim() || o.orderId || '';
    return o.orderId && who && who !== o.orderId ? `${o.orderId} (${who})` : String(o.orderId || who);
  }

  /** Traduz erro bruto dos Correios para algo legível no Admin. */
  function humanizeCorreiosMsg(raw, order) {
    const msg = String(raw || '').trim();
    if (!msg) return '';
    const where = order ? ` Pedido ${orderShortLabel(order)}.` : '';
    if (/PRZ-101|cepDestino|CEP destinat/i.test(msg)) {
      if (order && (isCorreiosIntlOrder(order) || String(order.pais || '').toLowerCase() !== 'brasil')) {
        return `Correios (API nacional) não aceitam CEP/código postal estrangeiro para prazo/pré-postagem.${where} Use Etiqueta local ou Minhas Exportações (MEXPO). Detalhe técnico: ${msg}`;
      }
      return `Correios recusaram o CEP de destino (inválido ou incompleto).${where} Confira o CEP no pedido. Detalhe técnico: ${msg}`;
    }
    if (/PPN-201|API Prazo/i.test(msg)) {
      return `Falha ao consultar prazo nos Correios.${where} ${msg}`;
    }
    if (/GTW-012|86720|CON-011/i.test(msg)) {
      return `Aguardando liberação de serviço no cartão Correios.${where} ${msg}`;
    }
    return msg + (where && !msg.includes(String(order?.orderId || '')) ? where : '');
  }

  function formatDate(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
  }

  function formatDateCell(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    const date = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const time = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    return `${date}<br><small>${time}</small>`;
  }

  function formatBRL(n) {
    return Number(n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  function statusBadgeHtml(status) {
    if (status === 'paid') {
      return '<span class="status-badge status-paid"><i class="fas fa-check-circle" aria-hidden="true"></i> Pago</span>';
    }
    return '<span class="status-badge status-pending"><i class="fas fa-clock" aria-hidden="true"></i> Aguardando</span>';
  }

  /** Etiqueta/Carta: pago ou aguardando (envio gratuito / parceria antes do PIX). */
  function canPrintLabelOrLetter(o) {
    const st = String(o?.status || '').toLowerCase();
    return st === 'paid' || st === 'pending_payment' || st === 'pending';
  }

  function watchModel(o) {
    return window.STF_ORDER_WATCH?.formatModel(o) || o.smartwatch || '—';
  }

  function perUnitModels(o) {
    return (Array.isArray(o?.items) ? o.items : [])
      .flatMap((item) => Array.isArray(item?.models) ? item.models : [])
      .map((model) => String(model || '').trim())
      .filter(Boolean);
  }

  function hasPerUnitModels(o) {
    return perUnitModels(o).length > 0;
  }

  function hasMultiplePerUnitModels(o) {
    return perUnitModels(o).length > 1;
  }

  function commissionerCell(o) {
    if (!o.couponCode) return '—';
    const name = o.couponCommissionerName || o.couponCode;
    const parts = [];
    if (o.couponCommissionAmount != null) {
      parts.push(formatBRL(o.couponCommissionAmount));
      if (o.couponCommissionPercent != null) parts.push(`${o.couponCommissionPercent}%`);
    } else if (o.couponDiscount) {
      parts.push(`desc. −${formatBRL(o.couponDiscount)}`);
    }
    const extra = parts.length ? ` (${parts.join(' · ')})` : '';
    return `${name}${extra}`;
  }

  function escHtml(text) {
    return String(text ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function escAttr(text) {
    return escHtml(text).replace(/'/g, '&#39;');
  }

  function watchModelOnly(o) {
    const models = perUnitModels(o);
    if (models.length > 1) return 'Ver nos itens';
    if (models.length === 1) return models[0];
    const model = String(o?.modeloRelogio || o?.smartwatch || '').trim();
    const obs = String(o?.observacoes ?? '').trim();
    if (o?.modeloRelogio) return o.modeloRelogio;
    if (!model || model === 'N/A') return obs ? 'Outro / sob medida' : '—';
    if (model.includes('Outro modelo')) return obs ? 'Outro modelo' : model;
    return model || '—';
  }

  function watchCellHtml(o) {
    const model = watchModelOnly(o);
    const obs = String(o?.observacoes ?? '').trim();
    const full = watchModel(o);
    const tip = hasMultiplePerUnitModels(o)
      ? 'Modelos detalhados nos itens do pedido'
      : (full && full !== model && !hasPerUnitModels(o) ? full : (obs ? `${model} — ${obs}` : model));
    let inner = `<span class="pedidos-watch-model">${escHtml(model)}</span>`;
    if (obs) {
      inner += `<br><small class="pedidos-watch-obs">${escHtml(obs)}</small>`;
    }
    return `<div class="pedidos-clamp-3" title="${escAttr(tip)}">${inner}</div>`;
  }

  function paymentCellHtml(o) {
    const pay = String(o.pagamento || '—').trim() || '—';
    const html = escHtml(pay).replace(/ \/ /g, '<br>');
    return `<div class="pedidos-clamp-3 pedidos-cell-pay" title="${escAttr(pay)}">${html}</div>`;
  }

  function isUberOrder(o) {
    const provider = String(o.shippingProvider || '').toLowerCase();
    if (provider === 'uber') return true;
    return String(o.shippingMethodId || '').toLowerCase().includes('uber');
  }

  function isMotoboyOrder(o) {
    const provider = String(o.shippingProvider || '').toLowerCase();
    if (provider === 'motoboy') return true;
    return String(o.shippingMethodId || '').toLowerCase().includes('motoboy');
  }

  function isSuperfreteOrder(o) {
    const provider = String(o.shippingProvider || '').toLowerCase();
    if (provider === 'superfrete') return true;
    const method = String(o.shippingMethodId || '').toLowerCase();
    return method.includes('superfrete') || method.startsWith('br-sf-');
  }

  function superfreteCartStatusLabel(status) {
    const value = String(status || '').trim().toLowerCase();
    if (value === 'released') return 'Liberada — buscando rastreio';
    if (value === 'posted') return 'Postada — buscando rastreio';
    if (value === 'delivered') return 'Entregue — buscando rastreio';
    if (value === 'canceled' || value === 'cancelled') return 'Cancelada no Super Frete';
    return 'No carrinho SF — pague lá';
  }

  function isCorreiosBrOrder(o) {
    if (o.internationalLensOnly) return false;
    const provider = String(o.shippingProvider || '').toLowerCase();
    if (provider === 'uber' || provider === 'motoboy' || provider === 'superfrete') return false;
    const method = String(o.shippingMethodId || '').toLowerCase();
    if (method.includes('uber') || method.includes('motoboy') || method.includes('superfrete') || method.startsWith('br-sf-')) return false;
    const pais = String(o.paisCode || o.pais || '').toUpperCase();
    if (pais && pais !== 'BR' && !pais.includes('BRASIL')) return false;
    if (String(o.shipmentType || '') === 'documento' || String(o.shipmentType || '') === 'encomenda') return false;
    if (method.startsWith('int-')) return false;
    return true;
  }

  function isCorreiosIntlOrder(o) {
    if (isUberOrder(o) || isMotoboyOrder(o)) return false;
    const method = String(o.shippingMethodId || '').toLowerCase();
    if (method.startsWith('int-')) return true;
    const st = String(o.shipmentType || '');
    if (st === 'documento' || st === 'encomenda') return true;
    if (o.internationalLensOnly) return true;
    if (/internacional|international|exporta\s*f[aá]cil|documento\s+intern/i.test(String(o.shippingService || ''))) {
      return true;
    }
    const pais = String(o.paisCode || o.pais || '').toUpperCase();
    if (pais && pais !== 'BR' && !pais.includes('BRASIL')) return true;
    const cepDigits = String(o.cep || '').replace(/\D/g, '');
    if (cepDigits && cepDigits.length !== 8) return true;
    return false;
  }

  function isManualIntlOrder(o) {
    if (!isManualOrder(o)) return false;
    const countryCode = String(o.paisCode || '').trim().toUpperCase();
    const countryName = String(o.pais || '').trim().toLowerCase();
    const service = String(o.shippingService || '');
    const shipmentType = String(o.shipmentType || '');
    const cepDigits = String(o.cep || '').replace(/\D/g, '');
    return /internacional|international|exporta\s*f[aá]cil|documento\s+intern/i.test(service)
      || shipmentType === 'documento'
      || shipmentType === 'encomenda'
      || !!o.internationalLensOnly
      || (countryCode !== '' && countryCode !== 'BR')
      || (countryName !== '' && !/^(br|brasil|brazil)$/i.test(countryName))
      || (cepDigits !== '' && cepDigits.length !== 8);
  }

  function isCorreiosLabelOrder(o) {
    return isCorreiosBrOrder(o) || isCorreiosIntlOrder(o);
  }

  function superfreteServiceLabel(sid) {
    const n = Number(sid);
    const map = { 1: 'PAC', 2: 'SEDEX', 17: 'Mini Envios', 3: 'Jadlog', 31: 'Loggi', 33: 'J&T' };
    return map[n] || null;
  }

  function shippingKindLabel(o) {
    const provider = String(o.shippingProvider || '').toLowerCase();
    if (provider === 'uber') return 'Uber';
    if (provider === 'motoboy') return 'Motoboy';
    const method = String(o.shippingMethodId || '').toLowerCase();
    if (method.includes('uber')) return 'Uber';
    if (method.includes('motoboy')) return 'Motoboy';
    const fromSf = superfreteServiceLabel(o.superfreteService);
    if (fromSf) return fromSf;
    if (method.includes('sf-pac') || method.includes('pac')) return 'PAC';
    if (method.includes('sf-sedex') || method.includes('sedex')) return 'SEDEX';
    const svc = String(o.shippingService || '').trim();
    if (svc) return svc;
    if (isCorreiosBrOrder(o)) return 'Correios';
    return 'Frete';
  }

  function shippingDaysLabel(o) {
    const days = Number(o.shippingDays);
    if (!Number.isFinite(days) || days <= 0) return null;
    return days === 1 ? '1 dia' : `${days} dias`;
  }

  function correiosTrackingPageUrl(code) {
    const c = String(code || '').trim();
    if (!c) return '';
    return `/rastreio.html?codigo=${encodeURIComponent(c)}`;
  }

  function superfreteTrackingPageUrl(code) {
    const c = String(code || '').trim();
    return /^\d{14}$/.test(c) ? `https://rastreamento.superfrete.com/#${c}` : '';
  }

  function correiosEntregaStatusLabel(o) {
    const last = String(o.correiosTrackingLastEvent?.description || '').trim();
    const st = String(o.correiosTrackingStatus || '').trim();
    const prePostOnly = new Set(['', 'Pré-postado', 'Sem eventos', 'Aguardando postagem na agência', 'Indisponível']);
    if (last) return last.length > 48 ? `${last.slice(0, 48)}…` : last;
    if (st && !prePostOnly.has(st)) return st;
    if (o.correiosTrackingCode || o.correiosPrePostagemId || o.correiosPrePostagemAt) return 'Pré-postado';
    return 'Aguardando pré-postagem';
  }

  function freteCell(o) {
    const kind = escHtml(shippingKindLabel(o));
    const paid = Number(o.frete);
    const hasPaid = Number.isFinite(paid) && paid >= 0;
    const est = Number(o.correiosFreteEstimado);
    const hasEst = isCorreiosBrOrder(o) && Number.isFinite(est) && est > 0;

    let html = '';
    if (hasEst) {
      html += `<strong class="pedidos-frete-correios">${formatBRL(est)}</strong>`;
      if (hasPaid) html += `<br><small class="pedidos-frete-paid">Cliente: ${formatBRL(paid)}</small>`;
    } else if (hasPaid) {
      html += `<strong>${formatBRL(paid)}</strong>`;
    } else {
      html += '<small class="pedidos-track-muted">—</small>';
    }
    html += `<br><small class="pedidos-frete-kind">${kind}</small>`;
    const prazo = shippingDaysLabel(o);
    if (prazo) html += `<br><small class="pedidos-frete-prazo">${escHtml(prazo)}</small>`;
    return html;
  }

  function entregaCell(o) {
    if (o.status !== 'paid') return '<small class="pedidos-track-muted">—</small>';

    const superfreteCode = normalizeSuperfreteTrackingCode(o.superfreteTrackingCode || o.correiosTrackingCode);
    if (isUberOrder(o)) {
      const status = escHtml(o.uberDeliveryStatus || 'Solicitado');
      if (o.uberTrackingUrl) {
        return `<a href="${escHtml(o.uberTrackingUrl)}" target="_blank" rel="noopener" class="pedidos-track-link" onclick="event.stopPropagation()">Uber</a><br><small class="pedidos-track-status">${status}</small>`;
      }
      return `<small class="pedidos-track-status">Uber</small><br><small>${status}</small>`;
    }

    if (isMotoboyOrder(o)) {
      const notified = o.motoboyNotifiedAt ? 'Motoboy avisado' : 'Aguardando aviso';
      return `<small class="pedidos-track-status">Motoboy</small><br><small>${notified}</small>`;
    }

    if (isSuperfreteOrder(o) || superfreteCode) {
      if (o.superfreteSkipped) {
        return `<small class="pedidos-track-muted" title="${escAttr(o.superfreteSkipped)}">Teste — sem etiqueta SF</small>`;
      }
      const track = superfreteCode || o.superfreteTrackingCode || o.correiosTrackingCode;
      if (track) {
        const url = superfreteTrackingPageUrl(track);
        const tracking = url
          ? `<a href="${url}" target="_blank" rel="noopener" class="pedidos-track-link" onclick="event.stopPropagation()">${escHtml(track)}</a>`
          : escHtml(track);
        return `<small class="pedidos-track-status">${escHtml(o.shippingService || 'Super Frete')}</small><br><small>${tracking}</small>`;
      }
      if (o.superfreteCartError) {
        const tip = o.superfreteCartError;
        return `<small class="pedidos-track-warn" title="${escAttr(tip)}">Falha SuperFrete — passe o mouse</small>`;
      }
      if (o.superfreteCartId) {
        const st = superfreteCartStatusLabel(o.superfreteCartStatus);
        return `<small class="pedidos-track-status">${escHtml(o.shippingService || 'Super Frete')}</small><br><small>${st}</small>`;
      }
      return `<small class="pedidos-track-muted">${escHtml(o.shippingService || 'Super Frete')} — etiqueta pendente</small>`;
    }

    if (isCorreiosBrOrder(o)) {
      if (o.correiosPrePostagemError && !o.correiosTrackingCode) {
        const tip = humanizeCorreiosMsg(o.correiosPrePostagemError, o);
        return `<small class="pedidos-track-warn" title="${escAttr(tip)}">Falha na etiqueta Correios — passe o mouse</small>`;
      }
      if (!o.correiosTrackingCode) {
        if (o.correiosPrePostagemId || o.correiosPrePostagemAt) {
          const prazo = shippingDaysLabel(o);
          return '<small class="pedidos-track-status">Pré-postado</small>'
            + (prazo ? `<br><small class="pedidos-frete-prazo">${escHtml(prazo)}</small>` : '');
        }
        return '<small class="pedidos-track-muted">Aguardando pré-postagem</small>';
      }
      const code = escHtml(o.correiosTrackingCode);
      const url = correiosTrackingPageUrl(o.correiosTrackingCode);
      const status = escHtml(correiosEntregaStatusLabel(o));
      const prazo = shippingDaysLabel(o);
      return `<a href="${url}" target="_blank" rel="noopener" class="pedidos-track-link" onclick="event.stopPropagation()">${code}</a><br><small class="pedidos-track-status">${status}</small>`
        + (prazo ? `<br><small class="pedidos-frete-prazo">${escHtml(prazo)}</small>` : '');
    }

    if (isCorreiosIntlOrder(o)) {
      if (o.correiosTrackingCode) {
        const code = escHtml(o.correiosTrackingCode);
        const url = correiosTrackingPageUrl(o.correiosTrackingCode);
        const status = escHtml(o.correiosTrackingStatus || 'Rastreio');
        return `<a href="${url}" target="_blank" rel="noopener" class="pedidos-track-link" onclick="event.stopPropagation()">${code}</a><br><small class="pedidos-track-status">${status}</small>`;
      }
      return '<small class="pedidos-track-warn">Sem rastreio</small>';
    }

    return '<small class="pedidos-track-muted">—</small>';
  }

  const CORREIOS_STATUS_OPTIONS = [
    { value: '', label: '(não alterar)' },
    { value: 'Pré-postado', label: 'Pré-postado' },
    { value: 'Aguardando postagem na agência', label: 'Aguardando postagem na agência' },
    { value: 'Postado', label: 'Postado' },
    { value: 'Em trânsito', label: 'Em trânsito' },
    { value: 'Saiu para entrega', label: 'Saiu para entrega' },
    { value: 'Entregue', label: 'Entregue' }
  ];

  const MANUAL_SHIPPING_METHODS = [
    { id: '', label: '(manter atual)' },
    { id: 'br-mini-envios', label: 'Mini Envios (contrato/API)' },
    { id: 'br-carta-registrada', label: 'Carta Registrada (contrato)' },
    { id: 'correios-manual-pac', label: 'PAC (balcão manual)' },
    { id: 'correios-manual-sedex', label: 'SEDEX (balcão manual)' },
    { id: 'correios-manual-outro', label: 'Outro (ver observação)' }
  ];

  function detailRow(label, valueHtml) {
    return `<div class="pedidos-detail-row"><span class="pedidos-detail-label">${label}</span><span class="pedidos-detail-value">${valueHtml}</span></div>`;
  }

  function infoTip(text) {
    const t = String(text || '').trim();
    if (!t) return '';
    return `<button type="button" class="pedidos-info-tip" title="${escAttr(t)}" aria-label="Ajuda">i</button>`;
  }

  function foldSection(title, innerHtml, opts = {}) {
    if (!innerHtml) return '';
    const open = opts.open ? ' open' : '';
    const extra = opts.className ? ` ${opts.className}` : '';
    return `
      <details class="pedidos-fold${extra}"${open}>
        <summary class="pedidos-fold-summary">
          <span>${escHtml(title)}</span>
          <i class="fas fa-chevron-down pedidos-fold-chevron" aria-hidden="true"></i>
        </summary>
        <div class="pedidos-fold-body">${innerHtml}</div>
      </details>`;
  }

  function orderItemsSummaryHtml(o) {
    const items = Array.isArray(o.items) ? o.items : [];
    if (!items.length) {
      if (o.produto) return detailRow('Pedido', escHtml(o.produto));
      return detailRow('Pedido', '—');
    }
    const list = items.map((item) => {
      const qty = Number(item.qty) || 1;
      const name = item.name || item.nome || item.productId || 'Item';
      const modelCounts = new Map();
      (Array.isArray(item.models) ? item.models : []).forEach((model) => {
        const name = String(model || '').trim();
        if (name) modelCounts.set(name, (modelCounts.get(name) || 0) + 1);
      });
      const models = [...modelCounts].map(([model, quantity]) => `${quantity}× ${model}`);
      const modelsHtml = models.length
        ? `<br><small>${escHtml(models.join('\n')).replace(/\n/g, '<br>')}</small>`
        : '';
      return `<li>${escHtml(String(qty))}× ${escHtml(name)}${modelsHtml}</li>`;
    }).join('');
    return detailRow('Pedido', `<ul class="pedidos-audit-items">${list}</ul>`);
  }

  function manualShippingSection(o) {
    if (o.status !== 'paid') return '';
    if (isUberOrder(o) || isMotoboyOrder(o)) return '';
    const currentTrackingCode = o.superfreteTrackingCode || o.correiosTrackingCode || '';
    const isSuperfrete = isSuperfreteOrder(o) || !!normalizeSuperfreteTrackingCode(currentTrackingCode);
    const isBr = isCorreiosBrOrder(o);
    const isIntl = isCorreiosIntlOrder(o);
    const currentStatus = String(o.correiosTrackingStatus || '').trim();
    const statusOpts = CORREIOS_STATUS_OPTIONS.map((opt) => {
      const selected = opt.value && opt.value === currentStatus ? ' selected' : '';
      return `<option value="${escHtml(opt.value)}"${selected}>${escHtml(opt.label)}</option>`;
    }).join('');
    const methodId = String(o.shippingMethodId || '');
    const methodOpts = MANUAL_SHIPPING_METHODS.map((m) => {
      const selected = m.id && m.id === methodId ? ' selected' : '';
      return `<option value="${escHtml(m.id)}"${selected}>${escHtml(m.label)}</option>`;
    }).join('');
    const trackingVal = escHtml(isSuperfrete
      ? (o.superfreteTrackingCode || o.correiosTrackingCode || '')
      : (o.correiosTrackingCode || ''));
    const noteVal = escHtml(o.correiosShippingManualNote || '');
    const freteVal = formatFreteInput(o.correiosFreteEstimado);
    const daysVal = Number(o.shippingDays) > 0 ? String(Math.round(Number(o.shippingDays))) : '';
    const manualAt = o.correiosManualUpdatedAt
      ? `<p class="pedidos-detail-muted">Última atualização manual: ${formatDate(o.correiosManualUpdatedAt)}</p>`
      : '';
    const heading = isSuperfrete ? 'Atualizar rastreio SuperFrete' : isIntl ? 'Atualizar rastreio internacional' : 'Rastreio manual do envio';
    const hint = isSuperfrete
      ? 'Cole o código de rastreio da transportadora ou o link do SuperFrete. Ao salvar, o código fica no pedido e o e-mail de rastreio é enviado à cliente.'
      : isIntl
        ? 'Cole o código completo dos Correios (13 caracteres, ex.: RN000689771BR). O e-mail de rastreio só é enviado na primeira vez que um código válido é salvo — cliques repetidos não reenviam.'
      : 'Use quando a busca automática falhar ou o envio tiver sido feito fora da API. Aceita código Correios (13 caracteres), código SuperFrete (14 dígitos ou código da transportadora) ou link SuperFrete.';
    const trackPlaceholder = isSuperfrete ? 'Ex.: SLGE1KTNI2SVF ou link SuperFrete'
      : isIntl ? 'Ex.: RN000689771BR' : 'Ex.: AP170797068BR';
    const brOnlyFields = isBr ? `
          <label class="pedidos-shipping-field">
            <span class="pedidos-shipping-label">Tipo envio</span>
            <select class="pedidos-shipping-method">${methodOpts}</select>
          </label>
          <label class="pedidos-shipping-field">
            <span class="pedidos-shipping-label">Valor frete (R$)</span>
            <input type="text" class="pedidos-shipping-price" value="${escHtml(freteVal)}" placeholder="Ex.: 20,07" inputmode="decimal" />
          </label>
          <label class="pedidos-shipping-field">
            <span class="pedidos-shipping-label">Prazo (dias)</span>
            <input type="number" class="pedidos-shipping-days" value="${escHtml(daysVal)}" min="1" max="60" placeholder="Ex.: 7" />
          </label>
          <p class="pedidos-shipping-quote-hint pedidos-detail-muted"></p>` : '';
    return `
      <div class="pedidos-shipping-block">
        <h4 class="pedidos-subheading">${escHtml(heading)} ${infoTip(hint)}</h4>
        <div class="pedidos-shipping-manual">
          <label class="pedidos-shipping-field">
            <span class="pedidos-shipping-label">Código rastreio</span>
            <input type="text" class="pedidos-shipping-tracking" value="${trackingVal}" placeholder="${trackPlaceholder}" maxlength="120" />
          </label>
          <label class="pedidos-shipping-field">
            <span class="pedidos-shipping-label">Status entrega</span>
            <select class="pedidos-shipping-status">${statusOpts}</select>
          </label>
          ${brOnlyFields}
          <label class="pedidos-shipping-field pedidos-shipping-field--wide">
            <span class="pedidos-shipping-label">Observação</span>
            <input type="text" class="pedidos-shipping-note" value="${noteVal}" placeholder="${isIntl ? 'Ex.: postado documento intl' : 'Ex.: postado PAC balcão SP'}" maxlength="200" />
          </label>
          <button type="button" class="btn-save-shipping">Salvar envio</button>
          <p class="pedidos-shipping-feedback pedidos-shipping-save-feedback" hidden></p>
        </div>
        ${manualAt}
      </div>`;
  }

  function orderFreteEditSection(o) {
    if (o.status !== 'paid') return '';
    const freteVal = formatFreteInput(o.frete);
    const productVal = formatFreteInput(o.valorProduto);
    const b = moneyBreakdown(o);
    const help = 'Checkout: valor que o cliente pagou. Se baixar o frete, a diferença vai para o produto. Se baixar o produto (taxa PayPal, etc.), o total que entrou vira produto + frete.';
    const origNote = o.freteOriginal != null && Number(o.freteOriginal) !== Number(o.frete)
      ? `<p class="pedidos-detail-muted">Frete cobrado no checkout: ${formatBRL(o.freteOriginal)}</p>`
      : '';
    const checkoutProduct = o.valorProdutoAtCheckout != null
      ? `<p class="pedidos-detail-muted">Produto no checkout: ${formatBRL(o.valorProdutoAtCheckout)}</p>`
      : '';
    const entrouTxt = b.fromCharge
      ? `${escHtml(formatMoney(b.entered.foreign, b.currency))} · ${formatBRL(b.entered.brl)}`
      : formatBRL(b.entered.brl);
    return `
      <div class="pedidos-acerto-block">
        <h4 class="pedidos-subheading">Frete e acerto do pedido ${infoTip(help)}</h4>
        ${origNote}
        ${checkoutProduct}
        <div class="pedidos-shipping-manual">
          <label class="pedidos-shipping-field">
            <span class="pedidos-shipping-label">Frete real (R$)</span>
            <input type="text" class="pedidos-order-frete" value="${escHtml(freteVal)}" placeholder="Ex.: 28,00" inputmode="decimal" />
          </label>
          <label class="pedidos-shipping-field">
            <span class="pedidos-shipping-label">Produto / acerto (R$)</span>
            <input type="text" class="pedidos-order-produto" value="${escHtml(productVal)}" placeholder="Ex.: 472,00" inputmode="decimal" />
          </label>
          <p class="pedidos-detail-muted">Entrou: <strong>${entrouTxt}</strong>${b.fees.brl > 0.009 ? ` · Taxa: ${formatBRL(b.fees.brl)}` : ''}</p>
          <p class="pedidos-detail-muted">Líquido na mão: <strong class="pedidos-order-total">${formatBRL(b.liquido.brl)}</strong> <small>(entrou − frete − taxa)</small></p>
          <button type="button" class="btn-save-order-frete">Salvar acerto</button>
          <p class="pedidos-frete-feedback" hidden></p>
        </div>
      </div>`;
  }

  function deliveryDetailBlock(o) {
    if (o.status !== 'paid') {
      return '<p class="pedidos-detail-muted">Pagamento ainda não confirmado.</p>';
    }
    if (isUberOrder(o)) {
      const parts = [`<strong>Uber Direct</strong>`];
      if (o.uberDeliveryStatus) parts.push(`Status: ${escHtml(o.uberDeliveryStatus)}`);
      if (o.uberTrackingUrl) {
        parts.push(`<a href="${escHtml(o.uberTrackingUrl)}" target="_blank" rel="noopener" class="pedidos-track-link">Abrir rastreio Uber</a>`);
      }
      if (o.uberDispatchError) parts.push(`<span class="pedidos-track-warn">${escHtml(o.uberDispatchError)}</span>`);
      if (o.uberDispatchSkipped) parts.push(`<span class="pedidos-track-muted">${escHtml(o.uberDispatchSkipped)}</span>`);
      return parts.join('<br>');
    }
    if (isMotoboyOrder(o)) {
      const parts = ['<strong>Motoboy</strong>'];
      if (o.motoboyNotifiedAt) parts.push(`Avisado em ${formatDate(o.motoboyNotifiedAt)}`);
      if (o.motoboyCourierEmails?.length) parts.push(`E-mails: ${escHtml(o.motoboyCourierEmails.join(', '))}`);
      if (o.motoboyNotifyError) parts.push(`<span class="pedidos-track-warn">${escHtml(o.motoboyNotifyError)}</span>`);
      return parts.join('<br>');
    }
    if (isSuperfreteOrder(o)) {
      const code = String(o.superfreteTrackingCode || o.correiosTrackingCode || '').trim();
      const parts = [`<strong>${escHtml(String(o.shippingService || 'Super Frete'))}</strong>`];
      if (code) {
        const url = superfreteTrackingPageUrl(code);
        parts.push(url
          ? `<strong class="pedidos-detail-av"><a href="${url}" target="_blank" rel="noopener" class="pedidos-track-link">${escHtml(code)}</a></strong>`
          : `<strong class="pedidos-detail-av">${escHtml(code)}</strong>`);
        if (o.correiosTrackingStatus) parts.push(`<span class="pedidos-track-status">${escHtml(o.correiosTrackingStatus)}</span>`);
        if (o.trackingEmailSentAt) {
          parts.push(`<small class="pedidos-detail-muted">E-mail de rastreio enviado em ${formatDate(o.trackingEmailSentAt)}</small>`);
        }
      } else {
        parts.push('<span class="pedidos-track-muted">Sem código de rastreio</span>');
      }
      return parts.join('<br>');
    }
    if (isCorreiosBrOrder(o)) {
      const parts = [];
      if (o.correiosTrackingCode) {
        const url = correiosTrackingPageUrl(o.correiosTrackingCode);
        parts.push(`<strong class="pedidos-detail-av"><a href="${url}" target="_blank" rel="noopener" class="pedidos-track-link">${escHtml(o.correiosTrackingCode)}</a></strong>`);
        parts.push(`<span class="pedidos-track-status">${escHtml(correiosEntregaStatusLabel(o))}</span>`);
        if (o.correiosTrackingLastEvent?.description && o.correiosTrackingStatus && o.correiosTrackingStatus !== o.correiosTrackingLastEvent.description) {
          parts.push(`<small class="pedidos-detail-muted">${escHtml(o.correiosTrackingStatus)}</small>`);
        }
        if (o.correiosTrackingLastEvent?.date) {
          parts.push(`<small class="pedidos-detail-muted">${formatDate(o.correiosTrackingLastEvent.date)}</small>`);
        }
        parts.push(externalTrackLinksHtml(o.correiosTrackingCode));
      } else if (o.correiosPrePostagemId || o.correiosPrePostagemAt) {
        parts.push('<span class="pedidos-track-status">Pré-postado</span> — aguardando código de rastreio');
      } else {
        parts.push('<span class="pedidos-track-muted">Aguardando pré-postagem</span>');
      }
      if (o.correiosPrePostagemError) {
        parts.push(`<span class="pedidos-track-warn">${escHtml(humanizeCorreiosMsg(o.correiosPrePostagemError, o))}</span>`);
      }
      if (o.correiosShippingManualNote) {
        parts.push(`<small class="pedidos-detail-muted">Obs.: ${escHtml(o.correiosShippingManualNote)}</small>`);
      }
      const prazo = shippingDaysLabel(o);
      if (prazo) parts.push(`<small class="pedidos-frete-prazo">Prazo: ${escHtml(prazo)}</small>`);
      return parts.join('<br>') || '<span class="pedidos-track-muted">—</span>';
    }
    if (isCorreiosIntlOrder(o)) {
      const parts = [`<strong>${escHtml(String(o.shippingService || 'International mail'))}</strong>`];
      if (o.correiosTrackingCode) {
        const url = correiosTrackingPageUrl(o.correiosTrackingCode);
        parts.push(`<strong class="pedidos-detail-av"><a href="${url}" target="_blank" rel="noopener" class="pedidos-track-link">${escHtml(o.correiosTrackingCode)}</a></strong>`);
        if (o.correiosTrackingStatus) parts.push(`<span class="pedidos-track-status">${escHtml(o.correiosTrackingStatus)}</span>`);
        parts.push(externalTrackLinksHtml(o.correiosTrackingCode));
        if (o.trackingEmailSentAt) {
          parts.push(`<small class="pedidos-detail-muted">E-mail de rastreio enviado em ${formatDate(o.trackingEmailSentAt)}</small>`);
        }
      } else {
        parts.push('<span class="pedidos-track-muted">Sem código — cole em Rastreio internacional abaixo</span>');
      }
      if (o.correiosShippingManualNote) {
        parts.push(`<small class="pedidos-detail-muted">Obs.: ${escHtml(o.correiosShippingManualNote)}</small>`);
      }
      return parts.join('<br>');
    }
    return '<span class="pedidos-track-muted">—</span>';
  }

  function formatMoney(amount, currency) {
    const n = Number(amount);
    const cur = String(currency || 'BRL').toUpperCase();
    if (!Number.isFinite(n)) return '—';
    try {
      return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: cur }).format(n);
    } catch {
      return `${cur} ${n.toFixed(2)}`;
    }
  }

  /** Entrou / Frete / Líquido — mesma fórmula das vendas (charge÷fx no intl). */
  function moneyBreakdown(o) {
    const fn = window.STFSalesMoney?.storeOrderMoneyBreakdown;
    if (typeof fn === 'function') return fn(o);
    const freteBrl = Math.round(Math.max(0, Number(o?.frete) || 0) * 100) / 100;
    const feesBrl = Math.round(Math.max(0, Number(o?.paypalFee) || 0) * 100) / 100;
    const cur = String(o?.chargeCurrency || '').toUpperCase();
    const amt = o?.chargeAmount != null ? Number(o.chargeAmount) : NaN;
    const rate = o?.chargeFxRate != null ? Number(o.chargeFxRate) : NaN;
    if (cur && cur !== 'BRL' && amt > 0 && rate > 0) {
      const enteredBrl = Math.round((amt / rate) * 100) / 100;
      let freteF = Math.round(freteBrl * rate * 100) / 100;
      if (freteF > amt) freteF = amt;
      const feeF = Math.round(feesBrl * rate * 100) / 100;
      return {
        fromCharge: true,
        currency: cur,
        fxRate: rate,
        entered: { foreign: Math.round(amt * 100) / 100, brl: enteredBrl },
        frete: { foreign: freteF, brl: freteBrl },
        fees: { foreign: feeF, brl: feesBrl },
        liquido: {
          foreign: Math.round(Math.max(0, amt - freteF - feeF) * 100) / 100,
          brl: Math.round(Math.max(0, enteredBrl - freteBrl - feesBrl) * 100) / 100
        }
      };
    }
    const total = Math.round(Number(o?.total || 0) * 100) / 100;
    const paid = o?.totalPaid != null ? Math.round(Number(o.totalPaid) * 100) / 100 : 0;
    const enteredBrl = paid > 0 ? paid : total;
    return {
      fromCharge: false,
      currency: 'BRL',
      fxRate: null,
      entered: { foreign: null, brl: enteredBrl },
      frete: { foreign: null, brl: freteBrl },
      fees: { foreign: null, brl: feesBrl },
      liquido: {
        foreign: null,
        brl: Math.round(Math.max(0, enteredBrl - freteBrl - feesBrl) * 100) / 100
      }
    };
  }

  function formatForeignAndBrl(foreign, currency, brl) {
    if (foreign != null && currency && currency !== 'BRL') {
      return `<strong>${escHtml(formatMoney(foreign, currency))}</strong><br><small>${formatBRL(brl)}</small>`;
    }
    return `<strong>${formatBRL(brl)}</strong>`;
  }

  function totalLiquidoCell(o) {
    const b = moneyBreakdown(o);
    const tip = b.fromCharge
      ? `Entrou ${formatMoney(b.entered.foreign, b.currency)} (${formatBRL(b.entered.brl)}) − frete ${formatBRL(b.frete.brl)}${b.fees.brl > 0.009 ? ` − taxa ${formatBRL(b.fees.brl)}` : ''} = líquido`
      : `Entrou ${formatBRL(b.entered.brl)} − frete ${formatBRL(b.frete.brl)}${b.fees.brl > 0.009 ? ` − taxa ${formatBRL(b.fees.brl)}` : ''} = líquido`;
    let html = `<strong class="pedidos-liquido" title="${escAttr(tip)}">${formatBRL(b.liquido.brl)}</strong>`;
    if (b.fromCharge) {
      html += `<br><small class="pedidos-liquido-fx" title="${escAttr(tip)}">${escHtml(formatMoney(b.liquido.foreign, b.currency))}</small>`;
    }
    html += `<br><small class="pedidos-entrou-hint">entrou ${b.fromCharge ? escHtml(formatMoney(b.entered.foreign, b.currency)) : formatBRL(b.entered.brl)}</small>`;
    return html;
  }

  function checkoutLocaleLabel(locale) {
    const map = {
      pt: 'Português (BR)',
      en: 'English',
      it: 'Italiano',
      de: 'Deutsch',
      es: 'Español',
      pl: 'Polski',
      sl: 'Slovenščina',
      fr: 'Français',
      nl: 'Nederlands',
      sv: 'Svenska',
      no: 'Norsk',
      fi: 'Suomi'
    };
    const l = String(locale || '').trim().toLowerCase();
    if (!l) return '— (não gravado)';
    return map[l] || l.toUpperCase();
  }

  function paymentProviderLabel(o) {
    const p = String(o.paymentProvider || '').toLowerCase();
    if (p === 'stripe') return 'Stripe (cartão)';
    if (p === 'paypal') return 'PayPal';
    if (p === 'asaas') return 'Asaas';
    if (p === 'static_pix' || p === 'mercadopago' || p === 'mp') return 'PIX / Mercado Pago';
    if (p) return p;
    const pay = String(o.pagamento || '').toLowerCase();
    if (pay.includes('stripe')) return 'Stripe (cartão)';
    if (pay.includes('paypal')) return 'PayPal';
    if (pay.includes('pix')) return 'PIX';
    return o.pagamento || '—';
  }

  function isBrazilOrder(o) {
    const code = String(o?.paisCode || '').trim().toUpperCase();
    if (code === 'BR') return true;
    if (code && code !== 'BR') return false;
    return /brasil/i.test(String(o?.pais || ''));
  }

  function orderStreetLine(o) {
    const rua = String(o?.rua || '').trim();
    const num = String(o?.numero || '').trim();
    if (rua && num) {
      if (rua === num) return rua;
      if (rua.startsWith(num + ' ') || rua.startsWith(num + ',')) return rua;
      if (new RegExp(`\\b${num.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(rua)) return rua;
      // Internacional: número faz parte da rua (ex.: 12012 Amber Meadows Lane)
      if (!isBrazilOrder(o) && /^\d+[A-Za-z]?$/.test(num)) return `${num} ${rua}`.replace(/\s+/g, ' ').trim();
      return `${rua}, ${num}`;
    }
    if (rua) return rua;
    const blob = String(o?.endereco || '').replace(/\s+/g, ' ').trim();
    if (!blob) return '';
    return blob.split(/\s*[,—]\s*/)[0].trim();
  }

  function orderCityLine(o) {
    return String(o?.cidade || '').trim();
  }

  function orderStateLine(o) {
    return String(o?.uf || o?.estado || o?.state || '').trim();
  }

  function orderPostalCode(o) {
    const postal = String(o?.cep || o?.postalCode || o?.postal || '').trim();
    if (!postal) return '';
    const num = String(o?.numero || '').trim();
    // Número da casa mal gravado como “CEP”
    if (num && postal === num) return '';
    const street = orderStreetLine(o);
    if (street && (street.startsWith(postal + ' ') || street === postal) && /^\d{4,6}$/.test(postal) && !isBrazilOrder(o)) {
      return '';
    }
    return postal;
  }

  function orderAddressRows(o) {
    const rows = [];
    const street = orderStreetLine(o);
    const city = orderCityLine(o);
    const state = orderStateLine(o);
    const postal = orderPostalCode(o);
    const complemento = String(o?.complemento || '').trim();
    const bairro = String(o?.bairro || '').trim();
    const br = isBrazilOrder(o);

    if (street) rows.push(detailRow('Endereço', escHtml(street)));
    else if (o.endereco) rows.push(detailRow('Endereço', escHtml(String(o.endereco).trim())));
    if (complemento) rows.push(detailRow('Complemento', escHtml(complemento)));
    if (br && bairro && bairro.toLowerCase() !== city.toLowerCase()) {
      rows.push(detailRow('Bairro', escHtml(bairro)));
    }
    if (city) rows.push(detailRow('Cidade', escHtml(city)));
    if (state) rows.push(detailRow('Estado', escHtml(state)));
    if (postal) rows.push(detailRow(br ? 'CEP' : 'Caixa postal', escHtml(postal)));
    return rows.join('');
  }

  function addressEditSection(o) {
    const field = (label, className, value, maxLength, placeholder = '') => `
      <label class="pedidos-shipping-field">
        <span class="pedidos-shipping-label">${label}</span>
        <input type="text" class="pedidos-address-${className}" value="${escHtml(value || '')}"
          maxlength="${maxLength}" placeholder="${placeholder}" />
      </label>`;
    const superfrete = isSuperfreteOrder(o);
    return `
      <details class="pedidos-fold pedidos-fold--address">
        <summary class="pedidos-fold-summary">
          <span>Corrigir endereço de entrega</span>
          <i class="fas fa-chevron-down pedidos-fold-chevron" aria-hidden="true"></i>
        </summary>
        <div class="pedidos-fold-body pedidos-shipping-block">
          ${superfrete && o.superfreteCartId
            ? '<p class="pedidos-track-warn">Já existe um carrinho na Super Frete. Alterar este endereço atualiza o pedido, mas não altera o carrinho existente; corrija também no painel da transportadora.</p>'
            : ''}
          <div class="pedidos-shipping-manual">
            ${field('CEP / Código postal', 'cep', o.cep || o.postalCode || o.postal, 24)}
            ${field('Rua / Endereço', 'rua', o.rua, 200)}
            ${field('Número', 'numero', o.numero, superfrete ? 10 : 40, superfrete ? 'Máximo 10 caracteres' : '')}
            ${field('Complemento', 'complemento', o.complemento, 120)}
            ${field('Bairro / Distrito', 'bairro', o.bairro, 120)}
            ${field('Cidade', 'cidade', o.cidade, 120)}
            ${field('Estado / UF / Região', 'uf', o.uf || o.estado || o.state, 40)}
            <button type="button" class="btn-save-order-address">Salvar endereço</button>
            <p class="pedidos-address-feedback pedidos-shipping-feedback" hidden></p>
          </div>
        </div>
      </details>`;
  }

  function chargeBreakdownRows(o) {
    const b = moneyBreakdown(o);
    const kind = escHtml(shippingKindLabel(o));
    const prazo = shippingDaysLabel(o);
    const rows = [];

    rows.push(detailRow('Entrou', formatForeignAndBrl(b.entered.foreign, b.currency, b.entered.brl)));
    rows.push(detailRow('Frete', formatForeignAndBrl(b.frete.foreign, b.currency, b.frete.brl)));
    if (b.fees.brl > 0.009) {
      rows.push(detailRow('Taxa gateway', formatForeignAndBrl(b.fees.foreign, b.currency, b.fees.brl)));
    }
    rows.push(detailRow('Líquido', formatForeignAndBrl(b.liquido.foreign, b.currency, b.liquido.brl)));

    if (!b.fromCharge) {
      const est = Number(o.correiosFreteEstimado);
      if (isCorreiosBrOrder(o) && Number.isFinite(est) && est > 0) {
        rows.push(detailRow('Correios (est.)', `<strong>${formatBRL(est)}</strong>`));
      }
    }
    rows.push(detailRow('Tipo envio', kind));
    if (prazo) rows.push(detailRow('Prazo entrega', prazo));
    return rows.join('');
  }

  function externalTrackLinksHtml(code) {
    const c = normalizeTrackingCode(code);
    if (!c) return '';
    const q = encodeURIComponent(c);
    const intl = /^(RN|RR|CP|CD|CK|CL|CM|CN|CO|CR|CS|CT|CU|CV|CW|CX|CY|CZ|LK|LM|LP|LV|LY|UA|UB|UC|UD|UE|UF|UG|UH|UI|UJ|UK|UL|UM|UN|UP|UQ|UR|US|UT|UU|UV|UW|UX|UY|UZ)/.test(c);
    const links = intl
      ? [
        { label: 'ParcelsApp', url: `https://parcelsapp.com/en/tracking/${q}` }
      ]
      : [
        { label: 'Correios', url: `https://rastreamento.correios.com.br/app/index.php?objeto=${q}` }
      ];
    return `<div class="pedidos-track-ext">${links.map((l) =>
      `<a href="${escHtml(l.url)}" target="_blank" rel="noopener" class="pedidos-track-link">${escHtml(l.label)}</a>`
    ).join(' · ')}</div>`;
  }

  function freteMarkupBreakdown(o) {
    const frete = Number(o.frete);
    if (!Number.isFinite(frete) || frete < 0) return null;
    const baseStored = Number(o.intlBasePrice);
    const markupStored = Number(o.intlSurcharge);
    const cfg = storeConfigCache || {};
    const flat = Number(o.intlFlatSurcharge ?? cfg.internationalSurcharge) || 0;
    const mult = Math.max(1, Number(o.intlMultiplier ?? cfg.internationalShippingMultiplier) || 1);
    if (Number.isFinite(baseStored) && baseStored > 0) {
      const markup = Number.isFinite(markupStored) && markupStored >= 0
        ? markupStored
        : Math.round((frete - baseStored) * 100) / 100;
      return { base: baseStored, markup, frete, flat, mult };
    }
    if ((flat > 0 || mult > 1) && !isBrazilOrder(o)) {
      const base = Math.round(((frete - flat) / mult) * 100) / 100;
      if (base > 0 && base <= frete + 0.001) {
        return {
          base,
          markup: Math.round((frete - base) * 100) / 100,
          frete,
          flat,
          mult
        };
      }
    }
    return { base: frete, markup: 0, frete, flat, mult };
  }

  function formatFreteMarkupNote(brk) {
    if (!brk) return '';
    const parts = [];
    if (brk.base > 0 && brk.markup > 0.009) {
      parts.push(`cotação ${formatBRL(brk.base)}`);
      if (brk.mult > 1.001) {
        const pct = Math.round((brk.mult - 1) * 100);
        parts.push(`× ${String(brk.mult).replace('.', ',')} (+${pct}% markup)`);
      }
      if (brk.flat > 0.009) parts.push(`+ acréscimo fixo ${formatBRL(brk.flat)}`);
      parts.push(`= markup ${formatBRL(brk.markup)}`);
      return ` <small>(${parts.join(' ')})</small>`;
    }
    if (brk.mult <= 1.001 && !(brk.flat > 0.009)) {
      return ' <small>(sem markup de frete internacional)</small>';
    }
    return '';
  }

  function formatProductTableNote(o, bruto, catalog) {
    if (catalog == null || !(catalog > 0)) return '';
    const diff = Math.round((bruto - catalog) * 100) / 100;
    if (Math.abs(diff) <= 0.009) {
      return ` <small>(cadastro ${formatBRL(catalog)} — sem acréscimo no produto)</small>`;
    }
    if (diff > 0) {
      const pct = Math.round((diff / catalog) * 100);
      return ` <small>(cadastro ${formatBRL(catalog)} + acréscimo ${formatBRL(diff)}${pct ? ` ≈ +${pct}%` : ''})</small>`;
    }
    return ` <small>(cadastro ${formatBRL(catalog)} − ${formatBRL(Math.abs(diff))})</small>`;
  }

  function catalogProductBrl(o) {
    const products = storeConfigCache?.products || [];
    if (!products.length || !Array.isArray(o.items) || !o.items.length) return null;
    let sum = 0;
    let found = 0;
    for (const item of o.items) {
      const p = products.find((x) => x.id === item.productId || x.slug === item.productId || x.id === item.slug);
      const price = Number(p?.price);
      if (!p || !Number.isFinite(price) || price <= 0) continue;
      sum += price * (Number(item.qty) || 1);
      found += 1;
    }
    return found ? Math.round(sum * 100) / 100 : null;
  }

  function orderItemsAuditHtml(o) {
    const items = Array.isArray(o.items) ? o.items : [];
    if (!items.length) {
      if (o.produto) return detailRow('Itens', escHtml(o.produto));
      return '';
    }
    const list = items.map((item) => {
      const qty = Number(item.qty) || 1;
      const name = item.name || item.nome || item.productId || 'Item';
      const price = Number(item.price);
      const priceTxt = Number.isFinite(price) ? ` · ${formatBRL(price)}` : '';
      const id = item.productId || item.slug ? ` <code>${escHtml(item.productId || item.slug)}</code>` : '';
      const modelCounts = new Map();
      (Array.isArray(item.models) ? item.models : []).forEach((model) => {
        const name = String(model || '').trim();
        if (name) modelCounts.set(name, (modelCounts.get(name) || 0) + 1);
      });
      const models = [...modelCounts].map(([model, quantity]) => `${quantity}× ${model}`);
      const modelsTxt = models.length
        ? `<br><small>Modelos:<br>${escHtml(models.join('\n')).replace(/\n/g, '<br>')}</small>`
        : '';
      return `<li>${escHtml(String(qty))}× ${escHtml(name)}${priceTxt}${id}${modelsTxt}</li>`;
    }).join('');
    return detailRow('Itens pedidos', `<ul class="pedidos-audit-items">${list}</ul>`);
  }

  function orderAuditRows(o) {
    const rows = [];
    const b = moneyBreakdown(o);

    rows.push(detailRow(
      'Entrou (moeda cobrada)',
      formatForeignAndBrl(b.entered.foreign, b.currency, b.entered.brl)
      + (b.fromCharge && b.fxRate
        ? `<br><small>câmbio BRL→${escHtml(b.currency)}: ${escHtml(String(b.fxRate))}</small>`
        : '')
    ));
    {
      const brk = freteMarkupBreakdown(o);
      rows.push(detailRow(
        'Destinado ao frete',
        formatForeignAndBrl(b.frete.foreign, b.currency, b.frete.brl) + formatFreteMarkupNote(brk)
      ));
    }
    if (b.fees.brl > 0.009) {
      rows.push(detailRow(
        'Taxa gateway',
        `− ${formatForeignAndBrl(b.fees.foreign, b.currency, b.fees.brl)}`
      ));
    }
    rows.push(detailRow(
      'Líquido na mão',
      formatForeignAndBrl(b.liquido.foreign, b.currency, b.liquido.brl)
      + ' <small>(entrou − frete − taxa; antes do custo do kit)</small>'
    ));

    rows.push(detailRow('Idioma do site', escHtml(checkoutLocaleLabel(o.checkoutLocale))));
    rows.push(detailRow('País / código', `${escHtml(o.pais || '—')}${o.paisCode ? ` · <code>${escHtml(o.paisCode)}</code>` : ''}`));
    rows.push(detailRow('Meio de pagamento', `${escHtml(paymentProviderLabel(o))}${o.pagamento ? ` · ${escHtml(o.pagamento)}` : ''}`));
    if (o.stripePaymentIntentId) {
      rows.push(detailRow('Stripe PI', `<code>${escHtml(o.stripePaymentIntentId)}</code>`));
    }
    if (o.paypalOrderId) {
      rows.push(detailRow('PayPal order', `<code>${escHtml(o.paypalOrderId)}</code>`));
    }

    const itemsRow = orderItemsAuditHtml(o);
    if (itemsRow) rows.push(itemsRow);
    if (!hasPerUnitModels(o) && (o.smartwatch || o.modeloRelogio)) {
      rows.push(detailRow('Smartwatch', escHtml(watchModel(o))));
    }
    if (o.observacoes) rows.push(detailRow('Observações', escHtml(o.observacoes)));

    const bruto = Number(o.valorProdutoAtCheckout ?? o.valorProdutoOriginal ?? o.valorProduto);
    const pago = Number(o.valorProduto);
    const catalog = catalogProductBrl(o);

    if (Number.isFinite(bruto) && bruto > 0) {
      rows.push(detailRow(
        'Produto (tabela BRL)',
        `<strong>${formatBRL(bruto)}</strong>${formatProductTableNote(o, bruto, catalog)}`
      ));
    }
    if (o.couponCode) {
      let cupom = escHtml(o.couponCode);
      if (o.couponPercent != null) cupom += ` (${o.couponPercent}%)`;
      if (o.couponDiscount) cupom += ` — desc. ${formatBRL(o.couponDiscount)}`;
      rows.push(detailRow('Cupom', cupom));
    }
    if (Number.isFinite(pago) && pago >= 0 && (!Number.isFinite(bruto) || Math.abs(pago - bruto) > 0.009)) {
      rows.push(detailRow('Produto no livro (BRL)', `<strong>${formatBRL(pago)}</strong>`));
    }
    if (o.productAdjust != null && Number(o.productAdjust) !== 0) {
      rows.push(detailRow('Acerto extra', formatBRL(o.productAdjust)));
    }
    const sfLabel = superfreteServiceLabel(o.superfreteService);
    const escolhido = sfLabel || shippingKindLabel(o);
    rows.push(detailRow('Frete escolhido', escHtml(escolhido)));
    if (o.totalPaid != null && Number.isFinite(Number(o.totalPaid)) && !b.fromCharge) {
      rows.push(detailRow('Checkout (cliente, BRL)', formatBRL(o.totalPaid)));
    }
    if (Number.isFinite(Number(o.total)) && Math.abs(Number(o.total) - b.entered.brl) > 0.05) {
      rows.push(detailRow(
        'Total livro (referência)',
        `${formatBRL(o.total)} <small>— não usar como “entrou” quando há cobrança intl</small>`
      ));
    }
    if (o.paidAt) rows.push(detailRow('Pago em', formatDate(o.paidAt)));
    if (o.createdAt) rows.push(detailRow('Criado em', formatDate(o.createdAt)));

    const acerto = orderFreteEditSection(o);
    return foldSection(
      'Auditoria do pedido',
      `<div class="pedidos-detail-grid">${rows.join('')}</div>${acerto || ''}`,
      { className: 'pedidos-fold--audit' }
    );
  }

  function freteDetailRows(o) {
    return chargeBreakdownRows(o);
  }

  let orderModalEl = null;

  function closeOrderModal() {
    if (orderModalEl) orderModalEl.hidden = true;
  }

  function normalizeTrackingCode(raw) {
    return String(raw || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase();
  }

  function normalizeSuperfreteTrackingCode(raw) {
    const text = String(raw || '').trim();
    if (/^\d{14}$/.test(text)) return text;
    try {
      const url = new URL(text);
      if (url.hostname.toLowerCase() !== 'rastreamento.superfrete.com') return '';
      const code = url.hash.slice(1).trim();
      return /^\d{14}$/.test(code) ? code : '';
    } catch {
      return '';
    }
  }

  function normalizeSuperfreteCarrierTrackingCode(raw) {
    const text = String(raw || '').trim();
    const numericCode = normalizeSuperfreteTrackingCode(text);
    if (numericCode) return numericCode;

    let code = text;
    try {
      const url = new URL(text);
      if (url.hostname.toLowerCase() !== 'rastreamento.superfrete.com') return '';
      code = url.hash.slice(1).trim();
    } catch {
      // Plain carrier codes are validated below.
    }

    const normalized = code.toUpperCase();
    if (/^\d{14}$/.test(normalized)) return normalized;
    return /^[A-Z0-9-]{5,40}$/.test(normalized) && /[A-Z]/.test(normalized) && /\d/.test(normalized)
      ? normalized
      : '';
  }

  function inferMethodFromTracking(code) {
    const c = normalizeTrackingCode(code);
    if (c.startsWith('AP')) return 'correios-manual-pac';
    if (c.startsWith('AV')) return 'br-mini-envios';
    if (c.startsWith('AD') || c.startsWith('AB')) return 'correios-manual-sedex';
    return null;
  }

  function formatFreteInput(n) {
    const v = Number(n);
    if (!Number.isFinite(v) || v <= 0) return '';
    return v.toFixed(2).replace('.', ',');
  }

  function parseFreteInput(raw) {
    return parseFloat(String(raw || '').replace(/\./g, '').replace(',', '.')) || 0;
  }

  async function fetchShippingMethodQuote(orderId, methodId) {
    if (!methodId || methodId === 'correios-manual-outro') return null;
    const res = await fetch(
      apiBase() + '/orders/' + encodeURIComponent(orderId) + '/shipping-method-quote?methodId=' + encodeURIComponent(methodId),
      { headers: adminAuthHeaders() }
    );
    if (!res.ok) return null;
    return res.json().catch(() => null);
  }

  function wireManualShippingForm(body, o) {
    const methodSelect = body.querySelector('.pedidos-shipping-method');
    const trackingInput = body.querySelector('.pedidos-shipping-tracking');
    const priceInput = body.querySelector('.pedidos-shipping-price');
    const daysInput = body.querySelector('.pedidos-shipping-days');
    const quoteHint = body.querySelector('.pedidos-shipping-quote-hint');

    const applyQuote = async (methodId, opts = {}) => {
      if (!methodId || methodId === 'correios-manual-outro') {
        if (quoteHint) quoteHint.textContent = '';
        return;
      }
      if (quoteHint) quoteHint.textContent = 'Consultando Correios…';
      const quote = await fetchShippingMethodQuote(o.orderId, methodId);
      if (!quote?.price) {
        if (quoteHint) quoteHint.textContent = 'Cotação indisponível — informe valor e prazo manualmente.';
        return;
      }
      if (priceInput && opts.fillPrice !== false) priceInput.value = formatFreteInput(quote.price);
      if (daysInput && opts.fillDays !== false) daysInput.value = String(quote.days);
      if (quoteHint) {
        quoteHint.textContent = quote.source === 'correios'
          ? 'Valor e prazo preenchidos via API Correios.'
          : 'Estimativa — ajuste se pagou outro valor no balcão.';
      }
    };

    methodSelect?.addEventListener('change', () => applyQuote(methodSelect.value));
    trackingInput?.addEventListener('blur', () => {
      const inferred = inferMethodFromTracking(trackingInput.value);
      if (!inferred || !methodSelect) return;
      const current = String(methodSelect.value || '');
      if (!current || current === 'br-mini-envios' || current === '(manter atual)') {
        methodSelect.value = inferred;
        applyQuote(inferred);
      }
    });

    const code = normalizeTrackingCode(o.correiosTrackingCode || trackingInput?.value);
    let methodId = String(methodSelect?.value || o.shippingMethodId || '').trim();
    if (!methodId && code) methodId = inferMethodFromTracking(code) || '';
    if (methodId && methodSelect && !methodSelect.value) methodSelect.value = methodId;
    const needsQuote = methodId && methodId !== 'correios-manual-outro'
      && (!Number(o.correiosFreteEstimado) || !Number(o.shippingDays));
    if (needsQuote) applyQuote(methodId);
  }

  function ensureOrderModal() {
    if (orderModalEl) return orderModalEl;
    const wrap = document.createElement('div');
    wrap.id = 'pedidos-order-modal';
    wrap.className = 'pedidos-order-modal';
    wrap.hidden = true;
    wrap.innerHTML = `
      <div class="pedidos-order-modal-backdrop" data-close-modal></div>
      <div class="pedidos-order-modal-dialog" role="dialog" aria-modal="true" aria-labelledby="pedidos-order-modal-title">
        <button type="button" class="pedidos-order-modal-close" data-close-modal aria-label="Fechar">&times;</button>
        <h2 id="pedidos-order-modal-title" class="pedidos-order-modal-title"></h2>
        <div id="pedidos-order-modal-body" class="pedidos-order-modal-body"></div>
      </div>`;
    document.body.appendChild(wrap);
    wrap.querySelectorAll('[data-close-modal]').forEach((el) => {
      el.addEventListener('click', closeOrderModal);
    });
    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && !wrap.hidden) closeOrderModal();
    });
    orderModalEl = wrap;
    return wrap;
  }

  function renderOrderModal(o) {
    const title = document.getElementById('pedidos-order-modal-title');
    const body = document.getElementById('pedidos-order-modal-body');
    if (!title || !body) return;

    title.textContent = o.orderId;

    const commissioner = o.couponCode
      ? escHtml(o.couponCommissionerName || o.couponCode) +
        (o.couponCommissionAmount != null
          ? ` — ${formatBRL(o.couponCommissionAmount)}${o.couponCommissionPercent != null ? ` (${o.couponCommissionPercent}%)` : ''}`
          : o.couponDiscount ? ` — desc. −${formatBRL(o.couponDiscount)}` : '') +
        (o.couponCommissionerPix ? `<br><small>PIX: ${escHtml(o.couponCommissionerPix)}</small>` : '')
      : '—';

    const chargeCur = String(o.chargeCurrency || '').toUpperCase();
    const chargeAmt = o.chargeAmount != null ? Number(o.chargeAmount) : null;
    const hasForeignCharge = chargeCur && chargeCur !== 'BRL' && Number.isFinite(chargeAmt);

    body.innerHTML = `
      ${isManualOrder(o) ? `
        <div class="pedidos-manual-edit-bar">
          <span class="pedidos-manual-pill">Venda avulsa</span>
          <button type="button" class="btn-edit-manual" title="Corrigir este lançamento avulso">
            <i class="fas fa-edit" aria-hidden="true"></i> Editar avulsa
          </button>
        </div>` : ''}
      <div class="pedidos-detail-grid">
        ${detailRow('Data', formatDateCell(o.createdAt))}
        ${detailRow('Cliente', `${escHtml(o.nome)}<br><small>${escHtml(o.email || '—')}</small><br><small>${escHtml(o.telefone || '—')}</small>`)}
        ${o.cpf ? detailRow('CPF', escHtml(o.cpf)) : ''}
        ${hasPerUnitModels(o) ? '' : detailRow('Smartwatch', escHtml(watchModel(o)))}
        ${orderItemsSummaryHtml(o)}
        ${orderAddressRows(o)}
        ${detailRow('País', escHtml(o.pais || '—'))}
        ${detailRow('Idioma do site', escHtml(checkoutLocaleLabel(o.checkoutLocale)))}
        ${detailRow('Pagamento', escHtml(paymentProviderLabel(o)))}
        ${isManualOrder(o) && o.salesChannel ? detailRow('Canal', escHtml(o.salesChannel)) : ''}
        ${detailRow('Comissionado', commissioner)}
        ${hasForeignCharge ? chargeBreakdownRows(o) : freteDetailRows(o)}
      </div>
      ${addressEditSection(o)}
      ${foldSection(
        'Entrega e rastreio',
        `${deliveryDetailBlock(o)}${manualShippingSection(o)}`,
        { className: 'pedidos-fold--entrega' }
      )}
      ${orderAuditRows(o)}
    `;

    body.querySelector('.btn-edit-manual')?.addEventListener('click', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      beginEditManualOrder(o);
    });

    body.querySelector('.btn-save-order-address')?.addEventListener('click', async () => {
      const feedback = body.querySelector('.pedidos-address-feedback');
      const saveButton = body.querySelector('.btn-save-order-address');
      const showFeedback = (message, type) => {
        feedback.textContent = message;
        feedback.className = 'pedidos-address-feedback pedidos-shipping-feedback form-status ' + (type || '');
        feedback.hidden = !message;
      };
      const fields = ['cep', 'rua', 'numero', 'complemento', 'bairro', 'cidade', 'uf'];
      const payload = Object.fromEntries(fields.map((name) => [
        name,
        String(body.querySelector(`.pedidos-address-${name}`)?.value || '').trim()
      ]));
      if (isSuperfreteOrder(o) && payload.numero.length > 10) {
        showFeedback('A Super Frete aceita no máximo 10 caracteres no número. Corrija o campo antes de salvar.', 'error');
        return;
      }

      if (saveButton) saveButton.disabled = true;
      showFeedback('', '');
      try {
        const saved = await saveOrderAddress(o.orderId, payload);
        if (!saved || saved.error) {
          showFeedback(saved?.error || 'Não foi possível salvar o endereço.', 'error');
          return;
        }
        for (const field of [...fields, 'endereco', 'addressUpdatedAt']) {
          o[field] = saved[field] ?? null;
        }
        const index = allOrders.findIndex((item) => item.orderId === o.orderId);
        if (index >= 0) {
          for (const field of [...fields, 'endereco', 'addressUpdatedAt']) {
            allOrders[index][field] = saved[field] ?? null;
          }
        }
        applyFilters();
        renderOrderModal(o);
        body.querySelector('.pedidos-fold--address')?.setAttribute('open', '');
        showStatus(saved.existingSuperfreteCart
          ? 'Endereço do pedido atualizado. O carrinho Super Frete já criado não foi alterado; ajuste-o também no painel Super Frete.'
          : 'Endereço do pedido atualizado.', saved.existingSuperfreteCart ? 'warn' : 'success');
      } catch (error) {
        showFeedback(error?.message || 'Não foi possível salvar o endereço.', 'error');
      } finally {
        if (saveButton) saveButton.disabled = false;
      }
    });

    wireManualShippingForm(body, o);
    wireOrderFreteForm(body, o);
    body.querySelectorAll('.pedidos-info-tip').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const msg = btn.getAttribute('title') || '';
        if (msg) window.alert(msg);
      });
    });

    body.querySelector('.btn-save-shipping')?.addEventListener('click', async () => {
      const trackingInput = body.querySelector('.pedidos-shipping-tracking');
      const statusSelect = body.querySelector('.pedidos-shipping-status');
      const methodSelect = body.querySelector('.pedidos-shipping-method');
      const priceInput = body.querySelector('.pedidos-shipping-price');
      const daysInput = body.querySelector('.pedidos-shipping-days');
      const noteInput = body.querySelector('.pedidos-shipping-note');
      const feedbackEl = body.querySelector('.pedidos-shipping-save-feedback');
      const saveBtn = body.querySelector('.btn-save-shipping');
      const showFeedback = (msg, type) => {
        if (!feedbackEl) return;
        feedbackEl.textContent = msg;
        feedbackEl.className = 'pedidos-shipping-feedback pedidos-shipping-save-feedback form-status ' + (type || '');
        feedbackEl.hidden = !msg;
      };

      const rawTracking = String(trackingInput?.value || '').trim();
      const superfreteCode = normalizeSuperfreteCarrierTrackingCode(rawTracking);
      const isSuperfrete = isSuperfreteOrder(o) || !!superfreteCode;
      const code = isSuperfrete ? superfreteCode : normalizeTrackingCode(rawTracking);
      if (isSuperfrete && rawTracking && !code) {
        showFeedback('Código SuperFrete inválido. Informe o código da transportadora ou cole o link completo.', 'error');
        return;
      }
      if (trackingInput && code && code !== trackingInput.value) trackingInput.value = code;
      const payload = {};
      const existingCode = normalizeSuperfreteTrackingCode(o.superfreteTrackingCode || o.correiosTrackingCode)
        || normalizeTrackingCode(o.correiosTrackingCode);
      if (code !== existingCode) {
        if (!code) {
          showFeedback('Informe o código de rastreio.', 'error');
          return;
        }
        if (isSuperfrete && !normalizeSuperfreteCarrierTrackingCode(code)) {
          showFeedback('Código SuperFrete inválido. Informe o código da transportadora ou cole o link completo.', 'error');
          return;
        }
        if (!isSuperfrete && !/^[A-Z]{2}\d{9}[A-Z]{2}$/.test(code)) {
          const need = 13 - code.length;
          const hint = need > 0
            ? `Incompleto (${code.length}/13). Faltam ${need} caractere(s) — ex.: RN000689771BR`
            : 'Formato: 2 letras + 9 números + 2 letras — ex.: RN000689771BR';
          showFeedback(hint, 'error');
          return;
        }
        payload.trackingCode = code;
      }
      const statusVal = String(statusSelect?.value || '').trim();
      if (statusVal && statusVal !== String(o.correiosTrackingStatus || '').trim()) {
        payload.correiosTrackingStatus = statusVal;
      } else if (payload.trackingCode && !statusVal && !o.correiosTrackingStatus) {
        payload.correiosTrackingStatus = 'Postado';
      }
      const methodVal = String(methodSelect?.value || '').trim();
      if (methodVal && methodVal !== String(o.shippingMethodId || '').trim()) {
        payload.shippingMethodId = methodVal;
      }
      const noteVal = String(noteInput?.value || '').trim();
      if (noteVal !== String(o.correiosShippingManualNote || '').trim()) {
        payload.correiosShippingManualNote = noteVal;
      }
      const orderFreteInput = body.querySelector('.pedidos-order-frete');
      const orderFreteVal = parseFreteInput(orderFreteInput?.value);
      const existingOrderFrete = Number(o.frete);
      if (Number.isFinite(orderFreteVal) && orderFreteVal >= 0 && orderFreteVal !== existingOrderFrete) {
        payload.frete = orderFreteVal;
      }
      const orderProductInput = body.querySelector('.pedidos-order-produto');
      const orderProductVal = parseFreteInput(orderProductInput?.value);
      const existingProduct = Number(o.valorProduto);
      if (Number.isFinite(orderProductVal) && orderProductVal >= 0 && orderProductVal !== existingProduct) {
        payload.valorProduto = orderProductVal;
      }
      const priceVal = parseFreteInput(priceInput?.value);
      const existingPrice = Number(o.correiosFreteEstimado);
      if (priceVal > 0 && priceVal !== existingPrice) {
        payload.correiosFreteEstimado = priceVal;
      }
      const daysVal = parseInt(String(daysInput?.value || ''), 10);
      const existingDays = Number(o.shippingDays);
      if (Number.isFinite(daysVal) && daysVal > 0 && daysVal !== existingDays) {
        payload.shippingDays = daysVal;
      }
      if (!Object.keys(payload).length) {
        showFeedback('Nenhuma alteração para salvar.', 'warn');
        return;
      }

      showFeedback('', '');
      const prevLabel = saveBtn?.textContent || '';
      if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.textContent = 'Salvando…';
      }
      try {
        const saved = await saveShippingOverride(o.orderId, payload);
        if (!saved || saved.error) {
          showFeedback(saved?.error || 'Não foi possível salvar. Verifique o código e tente de novo.', 'error');
          return;
        }
        applyShippingOverrideToOrder(o, saved);
        const idx = allOrders.findIndex((x) => x.orderId === o.orderId);
        if (idx >= 0) applyShippingOverrideToOrder(allOrders[idx], saved);
        applyFilters();
        closeOrderModal();
        let emailed = '';
        if (payload.trackingCode) {
          if (saved.trackingEmailSent) emailed = ' — e-mail de rastreio enviado (só desta vez)';
          else if (saved.trackingEmailSentAt) {
            emailed = ' — e-mail de rastreio já tinha sido enviado antes (não reenviado)';
          } else if (saved.trackingEmailSkipped) {
            emailed = ' — não foi possível enviar o e-mail; confira o e-mail cadastrado no pedido';
          }
        }
        showStatus('Envio atualizado' + (saved.trackingCode ? ': ' + saved.trackingCode : '') + emailed, 'success');
      } finally {
        if (saveBtn) {
          saveBtn.disabled = false;
          saveBtn.textContent = prevLabel;
        }
      }
    });
  }

  function wireOrderFreteForm(body, o) {
    const freteInput = body.querySelector('.pedidos-order-frete');
    const saveBtn = body.querySelector('.btn-save-order-frete');
    const feedbackEl = body.querySelector('.pedidos-frete-feedback');
    if (!freteInput || !saveBtn) return;

    const showFeedback = (msg, type) => {
      if (!feedbackEl) return;
      feedbackEl.textContent = msg;
      feedbackEl.className = 'pedidos-frete-feedback form-status ' + (type || '');
      feedbackEl.hidden = !msg;
    };

    saveBtn.addEventListener('click', async () => {
      const productInput = body.querySelector('.pedidos-order-produto');
      const freteVal = parseFreteInput(freteInput.value);
      const productVal = parseFreteInput(productInput?.value);
      const existingFrete = Number(o.frete);
      const existingProduct = Number(o.valorProduto);
      if (!Number.isFinite(freteVal) || freteVal < 0) {
        showFeedback('Informe um valor de frete válido.', 'error');
        return;
      }
      const payload = {};
      if (freteVal !== existingFrete) payload.frete = freteVal;
      if (Number.isFinite(productVal) && productVal >= 0 && productVal !== existingProduct) {
        payload.valorProduto = productVal;
      }
      if (!Object.keys(payload).length) {
        showFeedback('Nenhuma alteração para salvar.', 'warn');
        return;
      }
      saveBtn.disabled = true;
      const prevLabel = saveBtn.textContent;
      saveBtn.textContent = 'Salvando…';
      showFeedback('', '');
      try {
        const saved = await saveShippingOverride(o.orderId, payload);
        if (!saved || saved.error) {
          showFeedback(saved?.error || 'Não foi possível salvar.', 'error');
          return;
        }
        applyShippingOverrideToOrder(o, saved);
        const idx = allOrders.findIndex((x) => x.orderId === o.orderId);
        if (idx >= 0) applyShippingOverrideToOrder(allOrders[idx], saved);
        applyFilters();
        const bSaved = moneyBreakdown(o);
        const totalEl = body.querySelector('.pedidos-order-total');
        if (totalEl) totalEl.textContent = formatBRL(bSaved.liquido.brl);
        if (productInput && saved.valorProduto != null) {
          productInput.value = formatFreteInput(saved.valorProduto);
        }
        showFeedback(
          `Acerto salvo — entrou ${formatBRL(bSaved.entered.brl)} · frete ${formatBRL(bSaved.frete.brl)} · líquido ${formatBRL(bSaved.liquido.brl)}`,
          'success'
        );
        showStatus(`Pedido ${o.orderId}: líquido ${formatBRL(bSaved.liquido.brl)} (frete ${formatBRL(bSaved.frete.brl)})`, 'success');
      } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = prevLabel;
      }
    });
  }

  function applyShippingOverrideToOrder(order, data) {
    if (!order || !data) return;
    if (data.trackingCode) {
      order.correiosTrackingCode = data.trackingCode;
      if (isSuperfreteOrder(order) || normalizeSuperfreteTrackingCode(data.trackingCode)) {
        order.superfreteTrackingCode = data.trackingCode;
      }
      order.correiosPrePostagemError = null;
    }
    if (data.correiosTrackingStatus) order.correiosTrackingStatus = data.correiosTrackingStatus;
    if (data.shippingMethodId) order.shippingMethodId = data.shippingMethodId;
    if (data.shippingService) order.shippingService = data.shippingService;
    if (data.correiosShippingManualNote != null) {
      order.correiosShippingManualNote = data.correiosShippingManualNote;
    }
    if (data.correiosFreteEstimado != null) order.correiosFreteEstimado = data.correiosFreteEstimado;
    if (data.frete != null) order.frete = data.frete;
    if (data.freteOriginal != null) order.freteOriginal = data.freteOriginal;
    if (data.total != null) order.total = data.total;
    if (data.totalPaid != null) order.totalPaid = data.totalPaid;
    if (data.valorProduto != null) order.valorProduto = data.valorProduto;
    if (data.productAdjust != null) order.productAdjust = data.productAdjust;
    if (data.valorProdutoAtCheckout != null) order.valorProdutoAtCheckout = data.valorProdutoAtCheckout;
    if (data.paypalFee != null) order.paypalFee = data.paypalFee;
    if (data.shippingDays != null) order.shippingDays = data.shippingDays;
    if (data.shippingServiceCode != null) order.shippingServiceCode = data.shippingServiceCode;
    if (data.trackingEmailSentAt) order.trackingEmailSentAt = data.trackingEmailSentAt;
    order.correiosManualUpdatedAt = new Date().toISOString();
  }

  function applyCorreiosSyncResults(data) {
    for (const order of allOrders) {
      const summary = data.orders?.[order.orderId];
      if (!summary) continue;
      if (summary.trackingCode) order.correiosTrackingCode = summary.trackingCode;
      if (summary.status) order.correiosTrackingStatus = summary.status;
      if (summary.lastEvent) order.correiosTrackingLastEvent = summary.lastEvent;
      if (summary.events) order.correiosTrackingEvents = summary.events;
      if (summary.correiosFreteEstimado != null) order.correiosFreteEstimado = summary.correiosFreteEstimado;
      if (summary.correiosFreteEstimado != null || summary.trackingCode || summary.status) {
        order.correiosTrackingUpdatedAt = new Date().toISOString();
      }
    }
  }

  async function syncCorreiosOrders(orderIds, forceAvSync = false) {
    if (!orderIds.length) return null;
    const res = await fetch(apiBase() + '/admin/correios-tracking', {
      method: 'POST',
      headers: { ...adminAuthHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderIds, forceAvSync })
    });
    if (!res.ok) return null;
    const data = await res.json().catch(() => ({}));
    applyCorreiosSyncResults(data);
    return data;
  }

  async function showOrderDetails(o) {
    ensureOrderModal();
    renderOrderModal(o);
    if (orderModalEl) orderModalEl.hidden = false;

    const body = document.getElementById('pedidos-order-modal-body');
    let fresh = o;

    // Não gera pré-postagem ao abrir — só no botão Etiqueta.
    if (
      o.status === 'paid'
      && isCorreiosIntlOrder(o)
      && o.correiosPrePostagemError
      && !o.correiosTrackingCode
      && body
      && !body.querySelector('.pedidos-intl-label-note')
    ) {
      body.insertAdjacentHTML(
        'beforeend',
        '<p class="pedidos-intl-label-note admin-meta">'
          + escHtml(humanizeCorreiosMsg(o.correiosPrePostagemError, o))
          + '</p>'
      );
    }

    // Carrinho SF sem rastreio: consulta de novo mesmo se a loja ainda marcar "pending".
    if (
      fresh.status === 'paid'
      && isSuperfreteOrder(fresh)
      && fresh.superfreteCartId
      && !['canceled', 'cancelled'].includes(String(fresh.superfreteCartStatus || '').toLowerCase())
      && !fresh.superfreteTrackingCode
      && !fresh.correiosTrackingCode
    ) {
      pollSuperfreteTracking(fresh, body);
    }

    // Se a pré-postagem já existe e falta o AV, só consulta rastreio (sem criar nada novo).
    const needsAv = fresh.status === 'paid' && isCorreiosLabelOrder(fresh) && !fresh.correiosTrackingCode
      && (fresh.correiosPrePostagemId || fresh.correiosPrePostagemAt);
    if (!needsAv) return;

    if (body && !body.querySelector('.pedidos-detail-sync-av')) {
      body.insertAdjacentHTML('beforeend', '<p class="pedidos-detail-sync pedidos-detail-sync-av">Buscando código AV nos Correios…</p>');
    }
    await syncCorreiosOrders([fresh.orderId], true);
    fresh = allOrders.find((x) => x.orderId === fresh.orderId) || fresh;
    renderOrderModal(fresh);
    applyFilters();
  }

  async function pollSuperfreteTracking(order, body) {
    const orderId = order.orderId;
    if (body && !body.querySelector('.pedidos-detail-sync-sf')) {
      body.insertAdjacentHTML(
        'beforeend',
        '<p class="pedidos-detail-sync pedidos-detail-sync-sf">Buscando rastreio no Super Frete (pode demorar alguns minutos)…</p>'
      );
    }
    const maxAttempts = 36; // ~6 min a cada 10s
    for (let i = 0; i < maxAttempts; i++) {
      try {
        const res = await fetch(
          apiBase() + '/orders/' + encodeURIComponent(orderId) + '/superfrete-tracking',
          { method: 'POST', headers: adminAuthHeaders() }
        );
        const data = await res.json().catch(() => ({}));
        if (data.trackingCode) {
          const live = allOrders.find((x) => x.orderId === orderId) || order;
          live.superfreteTrackingCode = data.trackingCode;
          live.correiosTrackingCode = data.trackingCode;
          live.correiosTrackingStatus = live.correiosTrackingStatus || 'Pré-postado';
          if (data.status) live.superfreteCartStatus = data.status;
          const idx = allOrders.findIndex((x) => x.orderId === orderId);
          if (idx >= 0) Object.assign(allOrders[idx], {
            superfreteTrackingCode: live.superfreteTrackingCode,
            correiosTrackingCode: live.correiosTrackingCode,
            correiosTrackingStatus: live.correiosTrackingStatus,
            superfreteCartStatus: live.superfreteCartStatus
          });
          if (orderModalEl && !orderModalEl.hidden
            && document.getElementById('pedidos-order-modal-title')?.textContent === orderId) {
            renderOrderModal(live);
          }
          applyFilters();
          showStatus('Rastreio Super Frete: ' + data.trackingCode, 'success');
          break;
        }
      } catch (_) { /* keep trying */ }
      if (i < maxAttempts - 1) await new Promise((r) => setTimeout(r, 10000));
    }
    document.querySelector('.pedidos-detail-sync-sf')?.remove();
  }

  function openPdfBase64(b64, filename) {
    if (window.STF_CORREIOS_LABEL_PRINT?.openPdfBase64(b64, filename)) return;
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener';
    if (filename) a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  const AV_SCAN_PATTERNS = [/AV\d{9}[A-Z]{2}/g, /[A-Z]{2}\d{9}[A-Z]{2}/g];

  function pickAvFromMatches(matches) {
    if (!matches?.length) return null;
    const av = matches.find((m) => m.startsWith('AV'));
    return av || matches[0];
  }

  function scanAvInString(text) {
    if (!text) return null;
    const upper = String(text).toUpperCase();
    for (const re of AV_SCAN_PATTERNS) {
      re.lastIndex = 0;
      const found = pickAvFromMatches(upper.match(re));
      if (found) return found;
    }
    return null;
  }

  function decodePdfLiteral(str) {
    return str.replace(/\\([0-7]{1,3}|.)/g, (_, seq) => {
      if (seq.length <= 3 && /^[0-7]+$/.test(seq)) return String.fromCharCode(parseInt(seq, 8));
      if (seq === 'n') return '\n';
      if (seq === 'r') return '\r';
      if (seq === 't') return '\t';
      return seq;
    });
  }

  function scanAvInPdfRaw(raw) {
    let code = scanAvInString(raw);
    if (code) return code;
    const literalRe = /\(([^()\\]*(?:\\.[^()\\]*)*)\)/g;
    let m;
    while ((m = literalRe.exec(raw)) !== null) {
      code = scanAvInString(decodePdfLiteral(m[1]));
      if (code) return code;
    }
    const hexRe = /<([0-9A-Fa-f\s]+)>/g;
    while ((m = hexRe.exec(raw)) !== null) {
      const hex = m[1].replace(/\s/g, '');
      if (hex.length < 26 || hex.length % 2) continue;
      let decoded = '';
      for (let i = 0; i < hex.length; i += 2) {
        decoded += String.fromCharCode(parseInt(hex.slice(i, i + 2), 16));
      }
      code = scanAvInString(decoded);
      if (code) return code;
    }
    return null;
  }

  async function inflatePdfChunk(bytes) {
    for (const format of ['deflate', 'deflate-raw']) {
      try {
        const buf = await new Response(
          new Blob([bytes]).stream().pipeThrough(new DecompressionStream(format))
        ).arrayBuffer();
        return new Uint8Array(buf);
      } catch {
        /* try next */
      }
    }
    return null;
  }

  async function scanAvInFlateStreams(raw) {
    const streamRe = /stream\r?\n/g;
    let match;
    while ((match = streamRe.exec(raw)) !== null) {
      const ctx = raw.slice(Math.max(0, match.index - 400), match.index);
      if (!/\/FlateDecode|\/Fl[^a-zA-Z]/i.test(ctx)) continue;
      const dataStart = match.index + match[0].length;
      const endIdx = raw.indexOf('endstream', dataStart);
      if (endIdx < 0) continue;
      const chunk = raw.slice(dataStart, endIdx).replace(/\r?\n$/, '');
      const bytes = Uint8Array.from(chunk, (c) => c.charCodeAt(0) & 0xff);
      const inflated = await inflatePdfChunk(bytes);
      if (!inflated?.length) continue;
      let code = scanAvInBytes(inflated);
      if (code) return code;
      code = scanAvInPdfRaw(String.fromCharCode.apply(null, inflated.subarray(0, Math.min(inflated.length, 500000))));
      if (code) return code;
    }
    return null;
  }

  function scanAvInBytes(bytes) {
    if (!bytes?.length || bytes.length < 13) return null;
    let fallback = null;
    for (let i = 0; i <= bytes.length - 13; i += 1) {
      const b0 = bytes[i];
      const b1 = bytes[i + 1];
      if (b0 < 65 || b0 > 90 || b1 < 65 || b1 > 90) continue;
      let digitsOk = true;
      for (let j = 2; j <= 10; j += 1) {
        const c = bytes[i + j];
        if (c < 48 || c > 57) { digitsOk = false; break; }
      }
      if (!digitsOk) continue;
      const b11 = bytes[i + 11];
      const b12 = bytes[i + 12];
      if (b11 < 65 || b11 > 90 || b12 < 65 || b12 > 90) continue;
      const code = String.fromCharCode(b0, b1, ...bytes.slice(i + 2, i + 13));
      if (code.startsWith('AV')) return code;
      if (!fallback) fallback = code;
    }
    return fallback;
  }

  async function extractAvFromPdfBase64(b64) {
    if (!b64) return null;
    try {
      const raw = atob(String(b64));
      const bytes = Uint8Array.from(raw, (c) => c.charCodeAt(0) & 0xff);
      let code = scanAvInBytes(bytes);
      if (code) return code;
      code = scanAvInPdfRaw(raw);
      if (code) return code;
      return await scanAvInFlateStreams(raw);
    } catch {
      return null;
    }
  }

  async function saveCorreiosAv(orderId, trackingCode) {
    const res = await fetch(apiBase() + '/orders/' + encodeURIComponent(orderId) + '/correios-av', {
      method: 'PATCH',
      headers: { ...adminAuthHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ trackingCode })
    });
    if (!res.ok) return null;
    return res.json().catch(() => null);
  }

  async function saveShippingOverride(orderId, payload) {
    const res = await fetch(apiBase() + '/orders/' + encodeURIComponent(orderId) + '/shipping', {
      method: 'PATCH',
      headers: { ...adminAuthHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { error: data.error || 'Não foi possível salvar o envio.' };
    }
    return data;
  }

  async function saveOrderAddress(orderId, payload) {
    const res = await fetch(apiBase() + '/orders/' + encodeURIComponent(orderId) + '/address', {
      method: 'PATCH',
      headers: { ...adminAuthHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { error: data.error || 'Não foi possível salvar o endereço.' };
    return data;
  }

  async function printOrderLabel(order, button) {
    const orderId = String(order?.orderId || '');
    if (!orderId || printingLabelOrderIds.has(orderId)) return;
    printingLabelOrderIds.add(orderId);
    if (button) button.disabled = true;
    try {
      showStatus('Consultando / preparando carrinho Super Frete…', '');
      const labelUrl = apiBase() + '/orders/' + encodeURIComponent(order.orderId) + '/shipping-label'
      const res = await fetch(labelUrl, {
        method: 'POST',
        headers: adminAuthHeaders()
      });
      const data = await res.json().catch(() => ({}));
      if (data.duplicateLabel) {
        showStatus(data.error || data.message || 'Já existe etiqueta para esta pessoa. Nenhuma nova etiqueta foi criada.', 'warn');
        return;
      }
      if (data.mode === 'pdf' && data.pdfBase64) {
        openPdfBase64(data.pdfBase64, 'etiqueta-' + order.orderId + '.pdf');
        let trackingCode = data.trackingCode ? String(data.trackingCode).trim().toUpperCase() : null;
        if (!trackingCode) {
          trackingCode = await extractAvFromPdfBase64(data.pdfBase64);
          if (trackingCode) await saveCorreiosAv(order.orderId, trackingCode);
        }
        if (trackingCode) {
          order.correiosTrackingCode = trackingCode;
          const idx = allOrders.findIndex((x) => x.orderId === order.orderId);
          if (idx >= 0) {
            allOrders[idx].correiosTrackingCode = trackingCode;
            allOrders[idx].correiosTrackingStatus = allOrders[idx].correiosTrackingStatus || 'Pré-postado';
          }
        }
        await syncCorreiosOrders([order.orderId], true);
        const fresh = allOrders.find((x) => x.orderId === order.orderId) || order;
        if (orderModalEl && !orderModalEl.hidden
          && document.getElementById('pedidos-order-modal-title')?.textContent === order.orderId) {
          renderOrderModal(fresh);
        }
        applyFilters();
        const track = fresh.correiosTrackingCode ? ' — rastreio ' + fresh.correiosTrackingCode : '';
        if (fresh.correiosTrackingCode) {
          showStatus('Etiqueta Correios aberta' + track, 'success');
        } else {
          showStatus('Etiqueta aberta, mas AV não detectado. Abra o pedido e cole o AV da etiqueta.', 'warn');
        }
        return;
      }
      if (data.mode === 'superfrete') {
        if (data.cartId) {
          order.superfreteCartId = data.cartId;
          order.superfreteCartStatus = data.status || order.superfreteCartStatus;
          if (data.price != null) order.superfreteCartPrice = data.price;
        }
        const tracking = data.tracking || data.trackingCode;
        if (tracking) {
          order.superfreteTrackingCode = tracking;
          order.correiosTrackingCode = tracking;
          order.correiosTrackingStatus = order.correiosTrackingStatus || 'Pré-postado';
        }
        if (data.error) order.superfreteCartError = data.error;
        else if (!data.skipped) order.superfreteCartError = null;
        if (data.skipped) order.superfreteSkipped = data.message;
        const idx = allOrders.findIndex((x) => x.orderId === order.orderId);
        if (idx >= 0) Object.assign(allOrders[idx], {
          superfreteCartId: order.superfreteCartId,
          superfreteCartStatus: order.superfreteCartStatus,
          superfreteCartPrice: order.superfreteCartPrice,
          superfreteTrackingCode: order.superfreteTrackingCode,
          correiosTrackingCode: order.correiosTrackingCode,
          correiosTrackingStatus: order.correiosTrackingStatus,
          superfreteCartError: order.superfreteCartError,
          superfreteSkipped: order.superfreteSkipped
        });
        applyFilters();
        const freshOrder = allOrders.find((item) => item.orderId === order.orderId) || order;
        if (orderModalEl && !orderModalEl.hidden
          && document.getElementById('pedidos-order-modal-title')?.textContent === order.orderId) {
          renderOrderModal(freshOrder);
        }
        const panel = data.openUrl || data.panelUrl || 'https://web.superfrete.com/#/minhas-etiquetas';
        const msg = data.message || data.error || 'Super Frete';
        showStatus(msg, data.skipped ? 'warn' : (data.error ? 'error' : (data.status !== 'released' ? 'warn' : 'success')));
        if (!data.skipped) {
          window.open(panel, '_blank', 'noopener');
        }
        if (!data.skipped && !tracking && !order.correiosTrackingCode) {
          pollSuperfreteTracking(order, document.getElementById('pedidos-order-modal-body'));
        }
        return;
      }
      if (data.useClient && window.STF_ORDER_LABEL) {
        window.STF_ORDER_LABEL.print(order);
        const why = humanizeCorreiosMsg(data.error || data.detail || data.message || 'Etiqueta local', order);
        showStatus('Correios oficial falhou — abri etiqueta local. ' + why, 'warn');
        if (data.mexpoUrl) {
          console.warn('Pré-postagem internacional: use', data.mexpoUrl);
        }
        return;
      }
      throw new Error(data.error || data.detail || 'Falha ao gerar etiqueta');
    } catch (err) {
      if (isSuperfreteOrder(order)) {
        showStatus(err.message || 'Falha ao consultar ou preparar carrinho Super Frete.', 'error');
      } else if (window.STF_ORDER_LABEL) {
        window.STF_ORDER_LABEL.print(order);
        showStatus('Correios oficial falhou — abri etiqueta local. ' + humanizeCorreiosMsg(err.message || 'Erro', order), 'warn');
      } else {
        showStatus(humanizeCorreiosMsg(err.message || 'Erro ao gerar etiqueta', order), 'error');
      }
    } finally {
      printingLabelOrderIds.delete(orderId);
      if (button) button.disabled = false;
    }
  }

  function renderTable(orders) {
    if (!els.tbody) return;
    els.tbody.innerHTML = '';
    lastRenderedOrders = orders.slice();
    const visibleIds = new Set(orders.map((o) => o.orderId));
    [...selectedOrderIds].forEach((id) => {
      if (!visibleIds.has(id) && !allOrders.some((o) => o.orderId === id)) {
        selectedOrderIds.delete(id);
      }
    });
    if (!orders.length) {
      if (els.empty) els.empty.hidden = false;
      syncSelectAllCheckbox();
      return;
    }
    if (els.empty) els.empty.hidden = true;

    orders.forEach((o) => {
      const tr = document.createElement('tr');
      const checked = selectedOrderIds.has(o.orderId);
      if (checked) tr.classList.add('is-selected');
      tr.innerHTML = `
        <td class="pedidos-col-select" onclick="event.stopPropagation()">
          <input type="checkbox" class="pedidos-row-select" data-order-id="${escHtml(o.orderId)}" ${checked ? 'checked' : ''} aria-label="Selecionar pedido ${escHtml(o.orderId)}">
        </td>
        <td class="pedidos-data">${formatDateCell(o.createdAt)}</td>
        <td class="pedidos-cliente">${escHtml(o.nome)}<br><small>${escHtml(o.email || '')}</small><br><small>${escHtml(o.telefone || '')}</small></td>
        <td class="pedidos-watch">${watchCellHtml(o)}</td>
        <td>${escHtml(o.pais || '—')}</td>
        <td class="pedidos-pay">${paymentCellHtml(o)}</td>
        <td>${commissionerCell(o)}</td>
        <td class="pedidos-total">${totalLiquidoCell(o)}</td>
        <td class="pedidos-frete">${freteCell(o)}</td>
        <td class="pedidos-entrega">${entregaCell(o)}</td>
        <td class="pedidos-actions">
          <div class="pedidos-actions-inner">
          ${statusBadgeHtml(o.status)}
          ${isManualOrder(o) ? '<span class="pedidos-manual-pill" title="Lançamento avulso">Avulsa</span>' : ''}
          ${isManualOrder(o) ? '<button type="button" class="btn-edit-manual" title="Editar venda avulsa"><i class="fas fa-edit" aria-hidden="true"></i> Editar</button>' : ''}
          ${canPrintLabelOrLetter(o) ? `<button type="button" class="btn-print-label" title="Imprimir etiqueta térmica"><i class="fas fa-print"></i> Etiqueta</button>` : ''}
          ${canPrintLabelOrLetter(o) && (isCorreiosIntlOrder(o) || isManualIntlOrder(o)) ? (() => {
            const n = letterCountForOrder(o);
            const label = n > 1 ? `Cartas (${n})` : 'Carta';
            return `<button type="button" class="btn-print-letter" title="Cartas thank-you internacionais — ${n} folha(s)"><i class="fas fa-envelope-open-text"></i> ${label}</button>`;
          })() : ''}
          ${o.status !== 'paid' ? `<button type="button" class="btn-confirm-pay" data-order-id="${o.orderId}">${/paypal/i.test(String(o.pagamento || o.paymentProvider || '')) ? 'Marcar pago' : 'Confirmar PIX'}</button>` : ''}
          </div>
        </td>
      `;

      tr.querySelector('.pedidos-row-select')?.addEventListener('change', (ev) => {
        const id = ev.currentTarget.dataset.orderId;
        if (ev.currentTarget.checked) selectedOrderIds.add(id);
        else selectedOrderIds.delete(id);
        tr.classList.toggle('is-selected', ev.currentTarget.checked);
        syncSelectAllCheckbox();
      });

      tr.querySelector('.btn-edit-manual')?.addEventListener('click', (ev) => {
        ev.stopPropagation();
        beginEditManualOrder(o);
      });

      tr.querySelector('.btn-print-label')?.addEventListener('click', (ev) => {
        ev.stopPropagation();
        printOrderLabel(o, ev.currentTarget);
      });

      tr.querySelector('.btn-print-letter')?.addEventListener('click', (ev) => {
        ev.stopPropagation();
        openOrderLetters(o);
      });

      tr.querySelector('.btn-confirm-pay')?.addEventListener('click', async (ev) => {
        ev.stopPropagation();
        const orderId = ev.currentTarget.dataset.orderId;
        if (!confirm(`Confirmar pagamento do pedido ${orderId}?`)) return;
        try {
          await apiPost(`/orders/${encodeURIComponent(orderId)}/confirm`);
          showStatus(`Pedido ${orderId} marcado como pago.`, 'success');
          await loadOrders();
        } catch (err) {
          showStatus(err.message, 'error');
        }
      });

      tr.addEventListener('click', () => showOrderDetails(o));
      els.tbody.appendChild(tr);
    });
    syncSelectAllCheckbox();
  }

  function syncSelectAllCheckbox() {
    const master = $('pedidos-select-all');
    if (!master) return;
    const n = lastRenderedOrders.length;
    const selectedVisible = lastRenderedOrders.filter((o) => selectedOrderIds.has(o.orderId)).length;
    master.checked = n > 0 && selectedVisible === n;
    master.indeterminate = selectedVisible > 0 && selectedVisible < n;
  }

  function selectedOrders() {
    return allOrders.filter((o) => selectedOrderIds.has(o.orderId));
  }

  function buildDeleteConfirmMessage(orders) {
    const names = orders.map((o) => (o.nome || '').trim() || o.orderId);
    const paidCount = orders.filter((o) => o.status === 'paid').length;
    const correiosCount = orders.filter((o) => isCorreiosBrOrder(o) && (o.correiosPrePostagemId || o.correiosTrackingCode)).length;
    let head;
    if (orders.length === 1) {
      head = `Tem certeza que deseja excluir o registro de compra de ${names[0]}?`;
    } else if (orders.length <= 5) {
      head = `Tem certeza que deseja excluir os registros de compra de ${names.join(', ')}?`;
    } else {
      head = `Tem certeza que deseja excluir ${orders.length} registros de compra?\n\nInclui: ${names.slice(0, 5).join(', ')}…`;
    }
    const notes = [
      '',
      'Remove da lista do site e do perfil do cliente.',
      'Não estorna PIX/cartão no Mercado Pago ou Asaas.'
    ];
    if (paidCount) notes.push(`${paidCount} pedido(s) pago(s) na seleção.`);
    if (correiosCount) {
      notes.push(`${correiosCount} com pré-postagem Correios — será cancelada automaticamente quando possível.`);
    }
    return head + notes.join('\n');
  }

  async function deleteSelectedOrders() {
    const orders = selectedOrders();
    if (!orders.length) {
      showStatus('Selecione pelo menos um pedido para excluir.', 'warn');
      return;
    }
    if (!confirm(buildDeleteConfirmMessage(orders))) return;
    let ok = 0;
    let fail = 0;
    const warnParts = [];
    for (const o of orders) {
      try {
        const data = await apiDelete(`/orders/${encodeURIComponent(o.orderId)}`);
        selectedOrderIds.delete(o.orderId);
        ok += 1;
        if (data.correiosCancel && !data.correiosCancel.ok && (data.correiosCancel.detail || data.correiosCancel.error)) {
          warnParts.push(`${o.orderId}: ${data.correiosCancel.detail || data.correiosCancel.error}`);
        }
      } catch (err) {
        fail += 1;
        warnParts.push(`${o.orderId}: ${err.message || 'erro'}`);
      }
    }
    if (fail && !ok) {
      showStatus(`Falha ao excluir: ${warnParts.join(' · ')}`, 'error');
    } else if (warnParts.length) {
      showStatus(`${ok} excluído(s). Atenção: ${warnParts.join(' · ')}`, 'warn');
    } else {
      showStatus(ok === 1 ? 'Pedido excluído.' : `${ok} pedidos excluídos.`, 'success');
    }
    await loadOrders();
  }

  function applyFilters() {
    const q = (els.filterSearch?.value || '').toLowerCase();
    const st = els.filterStatus?.value || '';
    const filtered = allOrders.filter((o) => {
      const matchQ = !q || [o.orderId, o.nome, o.email, o.smartwatch, o.observacoes, o.modeloRelogio, o.pais, o.couponCode, o.couponCommissionerName].join(' ').toLowerCase().includes(q);
      const matchS = !st || o.status === st;
      return matchQ && matchS;
    });
    filtered.sort((a, b) => String(b?.createdAt || '').localeCompare(String(a?.createdAt || '')));
    if (els.count) els.count.textContent = `${filtered.length} pedido(s)`;
    renderTable(filtered);
  }

  let storeConfigCache = null;

  function letterCountForOrder(o) {
    if (!window.STF_ORDER_LETTERS) return 1;
    return window.STF_ORDER_LETTERS.countSlots(o, storeConfigCache || {});
  }

  function openOrderLetters(o) {
    const url = `docs/cartas/carta-agradecimento-intl.html?order=${encodeURIComponent(o.orderId)}`;
    try {
      const token = sessionStorage.getItem('stf_admin_token');
      if (token) {
        localStorage.setItem('stf_letter_handoff', JSON.stringify({ token, at: Date.now() }));
      }
    } catch (_) { /* ignore */ }
    window.open(url, '_blank');
  }

  async function validateSession() {
    const token = sessionStorage.getItem(SESSION_KEY);
    const base = apiBase();
    if (!token || !base) return false;
    const res = await fetch(base + '/admin/session', {
      headers: { Authorization: 'Bearer ' + token },
      cache: 'no-store'
    });
    return res.ok;
  }

  async function loadStoreConfig() {
    const base = apiBase();
    if (base) {
      try {
        const res = await fetch(base + '/config', { cache: 'no-store' });
        if (res.ok) {
          const cfg = await res.json();
          storeConfigCache = cfg;
          window.STF_ORDER_LABEL?.configure(cfg.shipping);
          return;
        }
      } catch (e) {
        console.warn(e);
      }
    }
    try {
      const res = await fetch('/data/store-config.json?v=' + Date.now());
      if (res.ok) {
        const cfg = await res.json();
        storeConfigCache = cfg;
        window.STF_ORDER_LABEL?.configure(cfg.shipping);
      }
    } catch (e) {
      console.warn(e);
    }
  }

  function fillDatalist(id, values) {
    const list = $(id);
    if (!list) return;
    const uniqueValues = [...new Set(values.map((value) => String(value || '').trim()).filter(Boolean))];
    list.replaceChildren(...uniqueValues.map((value) => {
      const option = document.createElement('option');
      option.value = value;
      return option;
    }));
  }

  function loadManualCatalogOptions() {
    const products = Array.isArray(storeConfigCache?.products) ? storeConfigCache.products : [];
    const productNames = products.map((product) => product.name || product.namePt || product.slug);
    const models = Array.isArray(storeConfigCache?.smartwatchModels) ? storeConfigCache.smartwatchModels : [];
    const modelNames = models.map((model) => typeof model === 'string' ? model : (model?.name || model?.model || model?.label));
    fillDatalist('pedidos-product-options', productNames);
    fillDatalist('pedidos-watch-options', modelNames);
  }

  function manualField(root, name) {
    return root?.querySelector?.(`[name="${name}"]`) || null;
  }

  function manualFormValues(root) {
    const data = {};
    root?.querySelectorAll?.('input[name], select[name], textarea[name]')?.forEach((el) => {
      if (el.disabled) return;
      if ((el.type === 'checkbox' || el.type === 'radio') && !el.checked) return;
      data[el.name] = el.value;
    });
    return data;
  }

  function resetManualForm(root) {
    root?.querySelectorAll?.('input, select, textarea')?.forEach((el) => {
      if (el.disabled || el.type === 'hidden') return;
      if (el.tagName === 'SELECT') {
        el.selectedIndex = 0;
        return;
      }
      if (el.type === 'checkbox' || el.type === 'radio') {
        el.checked = !!el.defaultChecked;
        return;
      }
      el.value = el.defaultValue || '';
    });
  }

  function isManualOrder(o) {
    return String(o?.source || '') === 'manual';
  }

  function manualProductNameFromOrder(o) {
    if (Array.isArray(o?.items) && o.items[0]?.name) return String(o.items[0].name);
    const raw = String(o?.produto || '').trim();
    const m = raw.match(/^\d+\s*x\s+(.+)$/i);
    return m ? m[1].trim() : raw;
  }

  function manualQtyFromOrder(o) {
    if (Array.isArray(o?.items) && o.items[0]?.qty != null) {
      const q = Number(o.items[0].qty);
      if (Number.isFinite(q) && q >= 1) return q;
    }
    const m = String(o?.produto || '').match(/^(\d+)\s*x\s+/i);
    if (m) return Number(m[1]) || 1;
    return 1;
  }

  function toDateInputValue(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (!Number.isFinite(d.getTime())) return '';
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  }

  function setManualEditUi(active, orderId) {
    editingManualOrderId = active ? (orderId || null) : null;
    const form = $('pedidos-manual-form');
    const entry = form?.closest?.('details');
    const summary = entry?.querySelector?.('summary');
    const submitButton = $('btn-pedidos-manual-submit') || form?.querySelector?.('#btn-pedidos-manual-submit, [type="submit"]');
    const cancelBtn = $('btn-pedidos-manual-cancel-edit');
    if (summary) {
      summary.innerHTML = active
        ? `<i class="fas fa-edit" aria-hidden="true"></i> Editando venda avulsa ${escHtml(editingManualOrderId || '')}`
        : '<i class="fas fa-plus-circle" aria-hidden="true"></i> Lançar venda avulsa';
    }
    if (submitButton) {
      submitButton.innerHTML = active
        ? '<i class="fas fa-save" aria-hidden="true"></i> Salvar alterações'
        : '<i class="fas fa-save" aria-hidden="true"></i> Registrar venda';
    }
    if (cancelBtn) cancelBtn.hidden = !active;
    if (entry && active) entry.open = true;
  }

  function fillManualFormFromOrder(order) {
    const form = $('pedidos-manual-form');
    if (!form || !order) return;
    const qty = manualQtyFromOrder(order);
    const values = {
      customerUserId: order.userId || '',
      saleDate: toDateInputValue(order.createdAt || order.paidAt),
      salesChannel: order.salesChannel || 'WhatsApp',
      nome: order.nome || '',
      email: order.email || '',
      telefone: order.telefone || '',
      cpf: order.cpf || '',
      smartwatch: order.smartwatch || '',
      produto: manualProductNameFromOrder(order),
      quantidade: String(qty),
      valorProduto: order.valorProduto != null ? String(order.valorProduto) : '',
      frete: order.frete != null ? String(order.frete) : '0',
      pagamento: order.pagamento || order.paymentMethod || '',
      shippingService: order.shippingService || '',
      trackingCode: order.correiosTrackingCode || '',
      pais: order.pais || 'Brasil',
      cep: order.cep || '',
      rua: order.rua || '',
      numero: order.numero || '',
      complemento: order.complemento || '',
      bairro: order.bairro || '',
      cidade: order.cidade || '',
      uf: order.uf || '',
      observacoes: order.observacoes || ''
    };
    Object.entries(values).forEach(([name, value]) => {
      const field = manualField(form, name);
      if (!field) return;
      if (field.tagName === 'SELECT') {
        const opt = [...field.options].find((o) => o.value === value);
        if (opt) field.value = value;
        else if (value) {
          const custom = document.createElement('option');
          custom.value = value;
          custom.textContent = value;
          field.appendChild(custom);
          field.value = value;
        }
        return;
      }
      field.value = value;
    });
  }

  function beginEditManualOrder(order) {
    if (!isManualOrder(order)) {
      showStatus('Só vendas avulsas podem ser editadas por aqui.', 'warn');
      return;
    }
    fillManualFormFromOrder(order);
    setManualEditUi(true, order.orderId);
    closeOrderModal();
    const form = $('pedidos-manual-form');
    form?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
    manualField(form, 'nome')?.focus?.();
    showStatus(`Editando venda avulsa ${order.orderId}. Corrija os campos e clique em Salvar alterações.`, 'success');
  }

  function cancelEditManualOrder() {
    const form = $('pedidos-manual-form');
    resetManualForm(form);
    const saleDateInput = manualField(form, 'saleDate');
    if (saleDateInput) {
      const now = new Date();
      saleDateInput.value = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
    }
    setManualEditUi(false);
    showStatus('Edição cancelada.', '');
  }

  async function loadManualCustomerOptions() {
    const select = manualField($('pedidos-manual-form'), 'customerUserId');
    const token = sessionStorage.getItem(SESSION_KEY);
    const base = apiBase();
    if (!select || !token || !base || manualCustomersLoaded) return;
    if (manualCustomersLoading) return manualCustomersLoading;

    const loadingOption = document.createElement('option');
    loadingOption.value = '';
    loadingOption.textContent = 'Carregando cadastros...';
    select.replaceChildren(loadingOption);
    manualCustomersLoading = (async () => {
      const res = await fetch(base + '/admin/customers', {
        headers: { Authorization: 'Bearer ' + token },
        cache: 'no-store'
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Não foi possível carregar os clientes.');
      manualCustomersCache = Array.isArray(data.customers) ? data.customers.filter((customer) => customer.userId) : [];
      const defaultOption = document.createElement('option');
      defaultOption.value = '';
      defaultOption.textContent = 'Novo cliente / sem vínculo';
      select.replaceChildren(defaultOption);
      manualCustomersCache.forEach((customer) => {
        const option = document.createElement('option');
        option.value = customer.userId;
        option.textContent = [customer.nome || 'Sem nome', customer.email].filter(Boolean).join(' · ');
        select.appendChild(option);
      });
      manualCustomersLoaded = true;
    })();
    try {
      await manualCustomersLoading;
    } catch (err) {
      const fallbackOption = document.createElement('option');
      fallbackOption.value = '';
      fallbackOption.textContent = 'Lista indisponível; preencha manualmente';
      select.replaceChildren(fallbackOption);
      select.title = err.message || 'Não foi possível carregar os clientes.';
    } finally {
      manualCustomersLoading = null;
    }
  }

  async function refreshCorreiosTracking(orders) {
    const staleMs = 30 * 60 * 1000;
    const now = Date.now();
    const ids = orders
      .filter((o) => o.status === 'paid')
      .filter((o) => {
        if (!isCorreiosBrOrder(o)) return false;
        return o.correiosTrackingCode || o.correiosPrePostagemId || o.correiosPrePostagemAt || o.correiosFreteEstimado == null;
      })
      .filter((o) => {
        if (isCorreiosBrOrder(o) && !o.correiosTrackingCode && (o.correiosPrePostagemId || o.correiosPrePostagemAt)) return true;
        const st = String(o.correiosTrackingStatus || '').toLowerCase();
        if (st === 'entregue' || st.includes('entregue ao destinat')) return false;
        if (!o.correiosTrackingUpdatedAt) return true;
        return now - new Date(o.correiosTrackingUpdatedAt).getTime() > staleMs;
      })
      .map((o) => o.orderId)
      .slice(0, 20);
    if (!ids.length) return;
    try {
      await syncCorreiosOrders(ids, false);
    } catch (err) {
      console.warn('Rastreio Correios:', err);
    }
  }

  async function loadOrders() {
    const token = sessionStorage.getItem(SESSION_KEY);
    const base = apiBase();
    if (!token || !base) throw new Error('Faça login na API primeiro.');

    await loadStoreConfig();
    loadManualCatalogOptions();
    loadManualCustomerOptions().catch(() => {});

    const res = await fetch(base + '/orders', {
      headers: { Authorization: 'Bearer ' + token },
      cache: 'no-store'
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(
        (data && data.error) || (res.status === 503
          ? 'Cota D1 esgotada hoje — veja os e-mails de Novo pedido; lista volta ~21:00 Brasília.'
          : 'Erro ao carregar pedidos.')
      );
    }
    if (!Array.isArray(data)) {
      throw new Error(data?.error || 'Resposta inválida da API de pedidos.');
    }
    allOrders = data;
    await refreshCorreiosTracking(allOrders);
    applyFilters();
    loadKvQuota().catch(() => {});
  }

  function wireControls() {
    if (wired) return;
    wired = true;

  els.loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    showStatus('Entrando...', '');
    const base = apiBase();
      if (!base) { showStatus('API não configurada. Verifique js/config-bootstrap.js.', 'error'); return; }

    try {
      const fd = new FormData(els.loginForm);
      const res = await fetch(base + '/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: fd.get('username'), password: fd.get('password') })
      });
      if (!res.ok) throw new Error('Login inválido.');
      const data = await res.json();
      sessionStorage.setItem(SESSION_KEY, data.token);
        showPanelView();
      await loadOrders();
      showStatus('', '');
    } catch (err) {
      showStatus(err.message, 'error');
    }
  });

    $('btn-refresh')?.addEventListener('click', () => loadOrders().catch((e) => {
      const msg = e?.message || String(e || '');
      showStatus(
        /failed to fetch|networkerror|load failed/i.test(msg)
          ? 'Falha de rede/API ao carregar pedidos. Tente de novo em alguns segundos (se persistir: cota D1 do dia).'
          : msg,
        'error'
      );
    }));
    const manualOrderForm = $('pedidos-manual-form');
    const saleDateInput = manualField(manualOrderForm, 'saleDate');
    const customerSelect = manualField(manualOrderForm, 'customerUserId');
    const submitButton = $('btn-pedidos-manual-submit') || manualOrderForm?.querySelector?.('#btn-pedidos-manual-submit, [type="submit"]');
    customerSelect?.addEventListener('change', (event) => {
      const customer = manualCustomersCache.find((item) => item.userId === event.currentTarget.value);
      if (!customer) return;
      const address = customer.address || {};
      const values = {
        nome: customer.nome,
        email: customer.email,
        telefone: customer.telefone,
        cpf: customer.cpf,
        pais: 'Brasil',
        cep: address.cep,
        rua: address.rua,
        numero: address.numero,
        complemento: address.complemento,
        bairro: address.bairro,
        cidade: address.cidade,
        uf: address.uf
      };
      Object.entries(values).forEach(([name, value]) => {
        const field = manualField(manualOrderForm, name);
        if (field) field.value = value || '';
      });
    });
    if (saleDateInput && !saleDateInput.value) {
      const today = new Date();
      saleDateInput.value = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-');
    }
    const submitManualOrder = async () => {
      const required = ['saleDate', 'nome', 'smartwatch', 'produto', 'quantidade', 'valorProduto', 'pagamento'];
      for (const name of required) {
        const field = manualField(manualOrderForm, name);
        if (field && !String(field.value || '').trim()) {
          field.focus();
          showStatus('Preencha os campos obrigatórios da venda avulsa.', 'error');
          return;
        }
      }
      const formData = manualFormValues(manualOrderForm);
      const [year, month, day] = String(formData.saleDate || '').split('-').map(Number);
      formData.createdAt = new Date(year, month - 1, day, 12).toISOString();
      formData.quantidade = Number(formData.quantidade);
      formData.valorProduto = Number(formData.valorProduto);
      formData.frete = Number(formData.frete || 0);
      delete formData.saleDate;
      const editingId = editingManualOrderId;
      if (submitButton) submitButton.disabled = true;
      showStatus(editingId ? 'Salvando alterações da venda avulsa...' : 'Registrando venda avulsa...', '');
      try {
        const url = editingId
          ? apiBase() + '/admin/orders/manual/' + encodeURIComponent(editingId)
          : apiBase() + '/admin/orders/manual';
        const res = await fetch(url, {
          method: editingId ? 'PUT' : 'POST',
          headers: { ...adminAuthHeaders(), 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || (editingId ? 'Não foi possível salvar a edição.' : 'Não foi possível registrar a venda.'));
        allOrders = [data.order, ...allOrders.filter((order) => order.orderId !== data.order?.orderId)];
        applyFilters();
        resetManualForm(manualOrderForm);
        if (saleDateInput) {
          const now = new Date();
          saleDateInput.value = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
        }
        setManualEditUi(false);
        const entry = manualOrderForm.closest('details');
        if (entry) entry.open = false;
        showStatus(
          editingId
            ? `Venda avulsa ${data.order.orderId} atualizada.`
            : `Venda registrada como pedido ${data.order.orderId}. Ela já está disponível na contabilidade de Vendas.`,
          'success'
        );
      } catch (err) {
        showStatus(err.message || 'Não foi possível registrar a venda.', 'error');
      } finally {
        if (submitButton) submitButton.disabled = false;
      }
    };
    submitButton?.addEventListener('click', (event) => {
      event.preventDefault();
      submitManualOrder().catch((e) => showStatus(e.message || 'Não foi possível registrar a venda.', 'error'));
    });
    $('btn-pedidos-manual-cancel-edit')?.addEventListener('click', () => cancelEditManualOrder());
    manualOrderForm?.addEventListener('submit', (event) => {
      event.preventDefault();
      submitManualOrder().catch((e) => showStatus(e.message || 'Não foi possível registrar a venda.', 'error'));
    });
    manualOrderForm?.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && event.target?.tagName !== 'TEXTAREA') {
        event.preventDefault();
        submitManualOrder().catch((e) => showStatus(e.message || 'Não foi possível registrar a venda.', 'error'));
      }
    });
    $('btn-delete-selected')?.addEventListener('click', () => {
      deleteSelectedOrders().catch((e) => showStatus(e.message, 'error'));
    });
    $('pedidos-select-all')?.addEventListener('change', (ev) => {
      const on = !!ev.currentTarget.checked;
      lastRenderedOrders.forEach((o) => {
        if (on) selectedOrderIds.add(o.orderId);
        else selectedOrderIds.delete(o.orderId);
      });
      els.tbody?.querySelectorAll('.pedidos-row-select').forEach((cb) => {
        cb.checked = on;
        cb.closest('tr')?.classList.toggle('is-selected', on);
      });
      syncSelectAllCheckbox();
    });
    $('btn-export-csv')?.addEventListener('click', async () => {
    const token = sessionStorage.getItem(SESSION_KEY);
    const res = await fetch(apiBase() + '/orders?format=csv', { headers: { Authorization: 'Bearer ' + token } });
    const blob = await res.blob();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'pedidos-sensortattoofix.csv';
    a.click();
  });
    $('btn-export-json')?.addEventListener('click', async () => {
      const token = sessionStorage.getItem(SESSION_KEY);
      const res = await fetch(apiBase() + '/orders?format=json', { headers: { Authorization: 'Bearer ' + token } });
      if (!res.ok) {
        showStatus('Erro ao exportar JSON.', 'error');
        return;
      }
      const blob = await res.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'pedidos-sensortattoofix.json';
      a.click();
    });
    $('btn-logout-pedidos')?.addEventListener('click', () => {
    sessionStorage.removeItem(SESSION_KEY);
      showLoginView();
  });
  els.filterSearch?.addEventListener('input', applyFilters);
  els.filterStatus?.addEventListener('change', applyFilters);
  }

  function initStandalone() {
    wireControls();
    if (sessionStorage.getItem(SESSION_KEY) && apiBase()) {
      validateSession().then((ok) => {
        if (!ok) {
          sessionStorage.removeItem(SESSION_KEY);
          showLoginView();
          return;
        }
        showPanelView();
        loadOrders().catch(() => {
          sessionStorage.removeItem(SESSION_KEY);
          showLoginView();
        });
      });
    } else {
      showLoginView();
    }
  }

  window.STF_PEDIDOS = {
    loadOrders,
    refresh: () => loadOrders()
  };

  if (embedded) {
    wireControls();
  } else {
    document.addEventListener('DOMContentLoaded', initStandalone);
  }
})();
