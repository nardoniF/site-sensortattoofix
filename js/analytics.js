(function () {
  const VENDA_KEY = 'stf_venda_registrada';
  const LOG_QUEUE_KEY = 'stf_log_queue';
  const LOG_QUEUE_MAX = 40;
  const LOG_DEDUP_MS = 1200;
  let ultimoCliqueLink = { href: '', ts: 0 };

  const ANCORA_DESTINOS = {
    'onde-comprar': 'menu_comprar',
    problema: 'secao_problema',
    paliativos: 'secao_paliativos',
    produtos: 'secao_produtos',
    'quem-somos': 'secao_quem_somos',
    faq: 'faq',
    contato: 'secao_contato'
  };

  function canTrack() {
    return typeof window.gtag === 'function';
  }

  function track(evento, dados) {
    if (!canTrack()) return;
    window.gtag('event', evento, dados || {});
  }

  function trackVenda(orderId, total, pagamento) {
    if (!orderId || !canTrack()) return;
    const key = VENDA_KEY + ':' + orderId;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');

    const valor = Number(total) || 0;
    const forma = pagamento === 'paypal' ? 'paypal'
      : (pagamento === 'credit_card' || pagamento === 'cartao' ? 'cartao' : 'pix');

    track('purchase', {
      transaction_id: orderId,
      value: valor,
      currency: 'BRL',
      pagamento: forma
    });
    track('venda_confirmada', {
      pedido: orderId,
      valor,
      moeda: 'BRL',
      pagamento: forma
    });
  }

  function normalizarTexto(s) {
    return String(s || '').trim().replace(/\s+/g, ' ').slice(0, 100);
  }

  function hrefAbsoluto(href) {
    if (!href) return '';
    try {
      return new URL(href, location.href).href;
    } catch {
      return href;
    }
  }

  function detectarSecao(el) {
    const wrap = el.closest('[data-secao]');
    if (wrap) return wrap.getAttribute('data-secao');

    const section = el.closest('section[id]');
    if (section?.id) return section.id;

    if (el.closest('header')) return 'header';
    if (el.closest('footer, .site-footer')) return 'footer';
    if (el.closest('.site-trust-bar')) return 'faixa_compra';
    if (el.closest('.hero')) return 'hero';
    if (el.closest('.whatsapp-float')) return 'whatsapp_flutuante';
    if (el.closest('.checkout-main')) return 'checkout';
    if (el.closest('.loja-main, .loja-page')) return 'loja';
    if (el.closest('#conta-login, #conta-panel')) return 'minha_conta';
    if (el.closest('.contact-box')) return 'contato';
    if (el.closest('.nav-panel')) return 'menu';
    if (el.closest('.stores-layout')) return 'onde-comprar';
    if (el.closest('.loja-marketplaces')) return 'loja_marketplaces';
    if (el.closest('.loja-hero')) return 'loja_intro';
    if (el.closest('.loja-card')) return 'loja_produto';
    if (el.closest('.faq-item, #faq, [id*="faq"]')) return 'faq';

    return 'pagina';
  }

  function classificarDestino(href, el) {
    if (el?.classList?.contains('logo-img-link')) return 'logo';
    if (!href || href === '#') {
      if (el?.closest('.faq-item, #faq')) return 'faq';
      return 'ancora';
    }
    const h = href.toLowerCase();
    if (h.startsWith('#') || (h.includes('#') && !h.includes('://'))) {
      const frag = h.replace(/^[^#]*#/, '').split('?')[0];
      if (ANCORA_DESTINOS[frag]) return ANCORA_DESTINOS[frag];
      if (frag.includes('faq') || frag.includes('duvida')) return 'faq';
      return frag ? 'ancora_' + frag.replace(/[^a-z0-9_-]/gi, '') : 'ancora';
    }
    if (h.includes('mercadolivre')) return 'mercado_livre';
    if (h.includes('amazon.')) return 'amazon';
    if (h.includes('shopee')) return 'shopee';
    if (h.includes('tiktok_shop') || h.includes('utm_content=tiktok_shop')) return 'tiktok_shop';
    if (h.includes('vt.tiktok.com')) return 'tiktok_shop';
    if (h.includes('tiktok.com')) return 'tiktok';
    if (h.includes('instagram.com')) return 'instagram';
    if (h.includes('youtube.com') || h.includes('youtu.be')) return 'youtube';
    if (h.includes('facebook.com')) return 'facebook';
    if (h.includes('wa.me') || h.includes('whatsapp')) return 'whatsapp';
    if (h.includes('loja.html')) return 'loja_oficial';
    if (h.includes('comprar.html')) return 'checkout';
    if (h.includes('minha-conta')) return 'minha_conta';
    if (h.includes('index.html') || h.endsWith('/en/') || h.endsWith('/')) return 'home';
    if (h.includes('formsubmit.co') || h.startsWith('mailto:') || h.startsWith('tel:')) return 'contato';
    try {
      const url = new URL(href, location.href);
      if (url.hash) {
        const frag = url.hash.replace(/^#/, '');
        if (ANCORA_DESTINOS[frag]) return ANCORA_DESTINOS[frag];
        if (frag.includes('faq')) return 'faq';
        if (frag) return 'ancora_' + frag.replace(/[^a-z0-9_-]/gi, '');
      }
      if (url.origin !== location.origin) return 'externo';
      return 'interno';
    } catch {
      return 'outro';
    }
  }

  function linkRastreavel(link) {
    const href = (link.getAttribute('href') || '').trim();
    if (!href || href === '#' || /^javascript:/i.test(href)) return false;
    return true;
  }

  const CLICK_I18N_OVERRIDES = {
    it: 'STF_I18N_IT',
    de: 'STF_I18N_DE',
    es: 'STF_I18N_ES',
    pl: 'STF_I18N_PL',
    sl: 'STF_I18N_SL',
    fr: 'STF_I18N_FR',
    nl: 'STF_I18N_NL',
    sv: 'STF_I18N_SV',
    no: 'STF_I18N_NO',
    fi: 'STF_I18N_FI',
    ja: 'STF_I18N_JA'
  };
  let clickRotuloPtMap = null;

  function mapaRotuloCliquePt() {
    if (clickRotuloPtMap) return clickRotuloPtMap;
    const map = Object.create(null);
    const addPar = (origem, destino) => {
      const src = normalizarTexto(origem);
      const dest = normalizarTexto(destino);
      if (!src || !dest || src === dest) return;
      if (src.indexOf('{') !== -1 || dest.indexOf('{') !== -1) return;
      if (!map[src]) map[src] = dest;
      const lower = src.toLowerCase();
      if (lower && !map[lower]) map[lower] = dest;
    };
    const strings = window.STF_I18N && window.STF_I18N.STRINGS;
    const pt = strings && strings.pt;
    if (!pt) return map;
    const langs = { en: strings.en };
    Object.keys(CLICK_I18N_OVERRIDES).forEach((lang) => {
      langs[lang] = strings[lang] || (window[CLICK_I18N_OVERRIDES[lang]]
        ? Object.assign({}, strings.en || {}, window[CLICK_I18N_OVERRIDES[lang]])
        : null);
    });
    if (window.STF_I18N_PT_EU) langs['pt-eu'] = Object.assign({}, pt, window.STF_I18N_PT_EU);
    Object.keys(langs).forEach((lang) => {
      const dict = langs[lang];
      if (!dict) return;
      Object.keys(dict).forEach((key) => addPar(dict[key], pt[key]));
    });
    clickRotuloPtMap = map;
    return map;
  }

  function rotuloCliqueEmPortugues(texto) {
    const n = normalizarTexto(texto);
    if (!n) return n;
    if (typeof window.stfRotuloCliquePt === 'function') {
      try {
        const mapped = window.stfRotuloCliquePt(n);
        if (mapped) return mapped;
      } catch (_) { /* fallback abaixo */ }
    }
    const map = mapaRotuloCliquePt();
    return map[n] || map[n.toLowerCase()] || n;
  }

  function rotuloElemento(el) {
    const fixo = el.getAttribute('data-rotulo');
    if (fixo) return rotuloCliqueEmPortugues(fixo);

    const evento = el.getAttribute('data-evento');
    if (evento) return normalizarTexto(evento.replace(/^clique_/, '').replace(/_/g, ' '));

    const aria = el.getAttribute('aria-label');
    if (aria) return rotuloCliqueEmPortugues(aria);

    const title = el.getAttribute('title');
    if (title) return rotuloCliqueEmPortugues(title);

    if (el.classList.contains('nav-lang')) return 'Troca idioma';
    if (el.classList.contains('logo-img-link')) return 'Logo';
    if (el.classList.contains('whatsapp-float')) return 'WhatsApp flutuante';
    if (el.classList.contains('cart-nav-link')) return 'Carrinho';
    if (el.classList.contains('loja-btn-buy')) return 'Comprar produto';
    if (el.classList.contains('loja-btn-add')) return 'Adicionar ao carrinho';
    if (el.classList.contains('store-link')) return rotuloCliqueEmPortugues(el.querySelector('h3')?.textContent || el.textContent);
    if (el.classList.contains('store-official-bar')) return 'Loja oficial';
    if (el.classList.contains('social-link')) return rotuloCliqueEmPortugues(el.textContent);
    if (el.closest('summary')) return rotuloCliqueEmPortugues(el.closest('summary')?.textContent);

    const slug = el.getAttribute('data-slug');
    if (slug) return normalizarTexto(slug);

    return rotuloCliqueEmPortugues(el.textContent);
  }

  function payloadBase(el, extras) {
    return Object.assign({
      secao: detectarSecao(el),
      rotulo: rotuloElemento(el),
      pagina: location.pathname || '/',
      titulo_pagina: document.title || '',
      idioma: document.documentElement.lang || 'pt-br',
      evento_legado: el.getAttribute('data-evento') || ''
    }, extras || {});
  }

  function visitanteId() {
    function readCookie(name) {
      const m = document.cookie.match(new RegExp('(?:^|; )' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '=([^;]*)'));
      return m ? decodeURIComponent(m[1]) : '';
    }
    let id = '';
    try { id = localStorage.getItem('stf_visitor_id') || ''; } catch (_) { /* ignore */ }
    if (!id) id = readCookie('stf_vid');
    if (!id) id = 'v_' + (crypto.randomUUID?.() || String(Date.now()));
    try { localStorage.setItem('stf_visitor_id', id); } catch (_) { /* ignore */ }
    document.cookie = 'stf_vid=' + encodeURIComponent(id) + '; path=/; max-age=31536000; SameSite=Lax';
    return id;
  }

  function resumirUserAgent() {
    const ua = navigator.userAgent || '';
    const mobile = /Mobile|Android|iPhone|iPad/i.test(ua);
    let browser = 'outro';
    if (/Edg\//i.test(ua)) browser = 'Edge';
    else if (/Chrome\//i.test(ua)) browser = 'Chrome';
    else if (/Safari\//i.test(ua) && !/Chrome/i.test(ua)) browser = 'Safari';
    else if (/Firefox\//i.test(ua)) browser = 'Firefox';
    return (mobile ? 'mobile' : 'desktop') + ' / ' + browser;
  }

  function lerUsuarioContaLog() {
    try {
      const viaApi = window.STF_ACCOUNT?.getUser?.();
      if (viaApi?.email) return viaApi;
      const raw = localStorage.getItem('stf_customer_user');
      if (raw) {
        const u = JSON.parse(raw);
        if (u?.email) return u;
      }
    } catch (_) { /* ignore */ }
    return null;
  }

  function contextoVisitante() {
    const ctx = {
      visitante_id: visitanteId(),
      referrer: normalizarTexto(document.referrer || '(direto)'),
      dispositivo: resumirUserAgent(),
      fuso: Intl.DateTimeFormat().resolvedOptions().timeZone || ''
    };
    const user = lerUsuarioContaLog();
    if (user) {
      ctx.cliente_nome = normalizarTexto(user.nome || '');
      ctx.cliente_email = normalizarTexto(user.email || '');
    }
    return ctx;
  }

  function capturarOrigemSessao() {
    const key = 'stf_origem_sessao';
    try {
      const saved = sessionStorage.getItem(key);
      if (saved) return JSON.parse(saved);
    } catch (_) { /* ignore */ }

    const classified = typeof stfClassificarOrigem === 'function'
      ? stfClassificarOrigem(location.search, document.referrer)
      : { origem_trafego: 'direto', origem_trafego_label: 'Acesso direto' };
    const params = new URLSearchParams(location.search || '');

    const data = {
      origem_trafego: classified.origem_trafego,
      origem_trafego_label: classified.origem_trafego_label,
      utm_source: normalizarTexto(params.get('utm_source') || ''),
      utm_medium: normalizarTexto(params.get('utm_medium') || ''),
      utm_campaign: normalizarTexto(params.get('utm_campaign') || params.get('gad_campaignid') || '')
    };
    try { sessionStorage.setItem(key, JSON.stringify(data)); } catch (_) { /* ignore */ }
    return data;
  }

  function humanizarDestino(destino) {
    if (destino && destino.startsWith('entrada_')) {
      const slug = destino.replace(/^entrada_/, '').replace(/_/g, ' ');
      const map = {
        home: 'Entrada — Home BR',
        'home en': 'Entrada — Home EN',
        'home it': 'Entrada — Home IT',
        loja: 'Entrada — Loja BR',
        'loja en': 'Entrada — Loja EN',
        'loja it': 'Entrada — Loja IT',
        checkout: 'Entrada — Checkout BR',
        'checkout en': 'Entrada — Checkout EN',
        'checkout it': 'Entrada — Checkout IT',
        'onde comprar': 'Entrada — Onde comprar BR',
        'onde comprar en': 'Entrada — Onde comprar EN',
        'onde comprar it': 'Entrada — Onde comprar IT',
        'minha conta': 'Entrada — Minha conta BR',
        'minha conta en': 'Entrada — Minha conta EN',
        'minha conta it': 'Entrada — Minha conta IT'
      };
      return map[slug] || ('Entrada — ' + slug.replace(/\b\w/g, (c) => c.toUpperCase()));
    }
    const map = {
      pageview: 'Entrada na página',
      mercado_livre: 'Mercado Livre',
      shopee: 'Shopee',
      tiktok_shop: 'TikTok Shop',
      tiktok: 'TikTok',
      instagram: 'Instagram',
      youtube: 'YouTube',
      facebook: 'Facebook',
      amazon: 'Amazon',
      loja_oficial: 'Loja Oficial (site)',
      menu_comprar: 'Menu — Onde comprar',
      secao_problema: 'Menu — O problema',
      secao_paliativos: 'Menu — Paliativos',
      secao_produtos: 'Menu — Produtos',
      secao_quem_somos: 'Menu — Quem somos',
      secao_contato: 'Menu — Contato',
      ancora: 'Âncora na página',
      checkout: 'Checkout',
      whatsapp: 'WhatsApp',
      home: 'Página inicial',
      interno: 'Link interno',
      externo: 'Link externo',
      faq: 'FAQ',
      logo: 'Logo',
      botao: 'Botão',
      contato: 'Contato',
      minha_conta: 'Minha conta'
    };
    if (map[destino]) return map[destino];
    if (destino && destino.startsWith('ancora_')) {
      return 'Âncora — ' + destino.replace(/^ancora_/, '').replace(/_/g, ' ');
    }
    return (destino || '—').replace(/_/g, ' ');
  }

  function humanizarSecao(secao) {
    const map = {
      'onde-comprar': 'Onde Comprar',
      faixa_compra: 'Faixa do topo (envio/pagamento)',
      hero: 'Banner principal',
      header: 'Menu do site',
      footer: 'Rodapé',
      produtos: 'Seção Produtos',
      faq: 'FAQ',
      loja: 'Loja',
      loja_intro: 'Intro da loja',
      loja_produto: 'Card de produto na loja',
      checkout: 'Checkout',
      minha_conta: 'Minha Conta',
      contato: 'Fale Conosco',
      whatsapp_flutuante: 'Botão WhatsApp flutuante',
      menu: 'Menu mobile'
    };
    return map[secao] || (secao || '—').replace(/_/g, ' ').replace(/-/g, ' ');
  }

  function siteLocaleTag() {
    const lang = String(document.documentElement.lang || '').toLowerCase();
    if (lang.startsWith('pt')) return 'BR';
    if (lang.startsWith('en')) return 'EN';
    if (lang.startsWith('it')) return 'IT';
    if (lang.startsWith('de')) return 'DE';
    if (lang.startsWith('es')) return 'ES';
    if (lang.startsWith('pl')) return 'PL';
    if (lang.startsWith('sl')) return 'SL';
    const path = String(location.pathname || '').toLowerCase();
    const m = path.match(/\/(it|de|es|pl|sl|en)(\/|$)/);
    if (m) {
      const map = { it: 'IT', de: 'DE', es: 'ES', pl: 'PL', sl: 'SL', en: 'EN' };
      return map[m[1]] || 'EN';
    }
    const host = String(location.hostname || '').toLowerCase();
    if (/sensortattoofix\.com\.br$/.test(host)) return 'BR';
    if (/^(www\.)?sensortattoofix\.com$/.test(host)) return 'EN';
    return 'BR';
  }

  function humanizarPagina(path) {
    const raw = String(path || '').trim();
    if (!raw) return '';
    const pathOnly = raw.split('?')[0].split('#')[0] || '/';
    const norm = pathOnly.replace(/\\/g, '/').toLowerCase();
    const loc = siteLocaleTag();
    if (norm === '/' || norm.endsWith('/index.html') || norm === '/en' || norm.endsWith('/en/')
      || norm === '/it' || norm.endsWith('/it/')
      || norm === '/de' || norm.endsWith('/de/')
      || norm === '/es' || norm.endsWith('/es/')
      || norm === '/pl' || norm.endsWith('/pl/')
      || norm === '/sl' || norm.endsWith('/sl/')) {
      return 'Home ' + loc;
    }
    const parts = norm.split('/').filter(Boolean);
    const file = (parts[parts.length - 1] || '').replace(/\.html$/i, '');
    const map = {
      loja: 'Loja',
      comprar: 'Checkout',
      'onde-comprar': 'Onde comprar',
      'minha-conta': 'Minha conta',
      admin: 'Admin',
      pedidos: 'Pedidos'
    };
    if (map[file]) return map[file] + ' ' + loc;
    return (file.replace(/[-_]/g, ' ') || pathOnly) + ' ' + loc;
  }

  function humanizarReferrer(ref) {
    const r = (ref || '').toLowerCase();
    if (!r || r === '(direto)') return 'Acesso direto';
    if (r.includes('google.')) return 'Google';
    if (r.includes('instagram.')) return 'Instagram';
    if (r.includes('facebook.')) return 'Facebook';
    if (r.includes('tiktok.')) return 'TikTok';
    if (r.includes('youtube.')) return 'YouTube';
    if (r.includes('mercadolivre')) return 'Mercado Livre';
    if (r.includes('amazon.')) return 'Amazon';
    if (r.includes('shopee')) return 'Shopee';
    try {
      return new URL(ref).hostname.replace(/^www\./, '');
    } catch {
      return ref;
    }
  }

  function humanizarDispositivo(dispositivo) {
    if (!dispositivo) return '—';
    return dispositivo
      .replace(/^mobile\b/i, 'Celular')
      .replace(/^desktop\b/i, 'Computador')
      .replace(/\s*\/\s*/, ' · ');
  }

  function sessaoVisitaId() {
    let id = sessionStorage.getItem('stf_sessao_visita');
    if (!id) {
      id = 's_' + (crypto.randomUUID?.() || String(Date.now()));
      sessionStorage.setItem('stf_sessao_visita', id);
      sessionStorage.setItem('stf_sessao_seq', '0');
    }
    return id;
  }

  function proximaSequencia() {
    const n = (parseInt(sessionStorage.getItem('stf_sessao_seq') || '0', 10) || 0) + 1;
    sessionStorage.setItem('stf_sessao_seq', String(n));
    return n;
  }

  function apiBaseUrl() {
    const raw = window.CONFIG_BOOTSTRAP?.configApiUrl ||
      'https://api.sensortattoofix.com.br';
    return String(raw).replace(/\/$/, '');
  }

  function sameOriginBase() {
    return String(location.origin || '').replace(/\/$/, '');
  }

  function registrarServiceWorkerLog() {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('/stf-log-sw.js', { scope: '/' }).catch(() => {});
  }

  function isStfPublicHost() {
    const host = (location.hostname || '').toLowerCase();
    return /^(www\.)?sensortattoofix\.com(\.br)?$/.test(host);
  }

  function logClickEndpoints() {
    const urls = [];
    const base = apiBaseUrl();
    if (base) urls.push(base + '/analytics/click');
    // Same-origin beacon (.com and .com.br) — more reliable on fast Buy/PayPal exits
    if (isStfPublicHost()) {
      urls.push(sameOriginBase() + '/stf-log');
    }
    return urls;
  }

  function logPixelEndpoints() {
    const urls = [];
    const base = apiBaseUrl();
    if (base) urls.push(base + '/analytics/pixel.gif');
    if (isStfPublicHost()) {
      urls.push(sameOriginBase() + '/stf-log/pixel.gif');
    }
    return urls;
  }

  function logApiBases() {
    const base = apiBaseUrl();
    return base ? [base] : [];
  }

  function lerFilaLog() {
    try {
      const ls = localStorage.getItem(LOG_QUEUE_KEY);
      if (ls) return JSON.parse(ls);
      return JSON.parse(sessionStorage.getItem(LOG_QUEUE_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function salvarFilaLog(q) {
    const s = JSON.stringify(q);
    try { localStorage.setItem(LOG_QUEUE_KEY, s); } catch (_) { /* ignore */ }
    try { sessionStorage.setItem(LOG_QUEUE_KEY, s); } catch (_) { /* ignore */ }
  }

  function postLogJson(url, json, urgente) {
    const opts = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: json,
      keepalive: true,
      credentials: 'omit'
    };
    return fetch(url, opts);
  }

  function respostaLogOk(res, data) {
    if (!res || !res.ok) return false;
    if (data && data.deduped) return true;
    if (data && (data.dropped || data.retry || data.error === 'storage')) return false;
    return res.status === 202 || !!(data && data.ok);
  }

  function enviarLogFetchSequencial(urls, json, payload, idx) {
    if (!urls[idx]) {
      enfileirarLog(payload);
      return;
    }
    postLogJson(urls[idx], json, true)
      .then((res) => res.json().catch(() => null).then((data) => {
        if (respostaLogOk(res, data)) return;
        enviarLogFetchSequencial(urls, json, payload, idx + 1);
      }))
      .catch(() => enviarLogFetchSequencial(urls, json, payload, idx + 1));
  }

  function enviarLogPayload(body, urgente) {
    const urls = logClickEndpoints();
    if (!urls.length) return false;
    const payload = Object.assign({}, body, {
      log_key: window.CONFIG_BOOTSTRAP?.clickLogKey || '',
      client_event_id: body.client_event_id || ('e_' + (crypto.randomUUID?.() || String(Date.now() + '_' + Math.random().toString(36).slice(2, 8))))
    });
    const json = JSON.stringify(payload);
    const primary = urls[0];

    // One transport per click. Beacon+fetch+pixel used to persist the same tap 3 times
    // (server dedupe ran after the write, so concurrent copies all landed).
    if (urgente && primary && typeof navigator.sendBeacon === 'function') {
      try {
        if (navigator.sendBeacon(primary, new Blob([json], { type: 'application/json' }))) {
          return true;
        }
      } catch (_) { /* fall through to fetch */ }
    }

    enviarLogFetchSequencial(urls, json, payload, 0);
    return true;
  }

  function enviarLogPixel(payload) {
    const key = payload.log_key || window.CONFIG_BOOTSTRAP?.clickLogKey || '';
    if (!key) return;
    const q = new URLSearchParams({
      log_key: key,
      tipo: payload.tipo || 'clique',
      destino: payload.destino || '',
      destino_label: (payload.destino_label || '').slice(0, 48),
      rotulo: (payload.rotulo || '').slice(0, 100),
      secao: (payload.secao || '').slice(0, 48),
      elemento: (payload.elemento || '').slice(0, 24),
      href: (payload.href || '').slice(0, 180),
      visitante_id: payload.visitante_id || '',
      sessao_visita: payload.sessao_visita || '',
      sequencia: String(payload.sequencia || 0),
      pagina: (payload.pagina || '').slice(0, 120),
      origem_trafego: (payload.origem_trafego || '').slice(0, 32),
      origem_trafego_label: (payload.origem_trafego_label || '').slice(0, 48),
      utm_source: (payload.utm_source || '').slice(0, 48),
      utm_medium: (payload.utm_medium || '').slice(0, 32),
      dispositivo: (payload.dispositivo || '').slice(0, 48),
      referrer: (payload.referrer || '').slice(0, 120),
      client_event_id: (payload.client_event_id || '').slice(0, 48),
      client_ts: String(payload.client_ts || Date.now())
    }).toString();
    logPixelEndpoints().forEach((base) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = base + '?' + q;
    });
  }

  function enfileirarLog(body) {
    try {
      const q = lerFilaLog();
      q.push(body);
      while (q.length > LOG_QUEUE_MAX) q.shift();
      salvarFilaLog(q);
    } catch (_) { /* ignore */ }
  }

  function siteHostTag() {
    const host = String(location.hostname || '').toLowerCase();
    if (/^(www\.)?sensortattoofix\.com\.br$/.test(host)) return 'com.br';
    if (/^(www\.)?sensortattoofix\.com$/.test(host)) return 'com';
    return /\.com\.br$/i.test(host) ? 'com.br' : 'com';
  }

  function montarCorpoLog(data) {
    const visitante = contextoVisitante();
    const origem = capturarOrigemSessao();
    const tipo = data.tipo || (data.elemento === 'pageview' ? 'pageview' : 'clique');
    return {
      tipo,
      destino: data.destino || '',
      destino_label: humanizarDestino(data.destino),
      rotulo: rotuloCliqueEmPortugues(data.rotulo || ''),
      secao: data.secao || '',
      secao_label: humanizarSecao(data.secao),
      elemento: data.elemento || tipo,
      href: data.href || '',
      pagina: data.pagina ? humanizarPagina(data.pagina) : humanizarPagina(location.pathname),
      titulo_pagina: data.titulo_pagina || document.title || '',
      idioma: data.idioma || document.documentElement.lang || 'pt-br',
      site_host: siteHostTag(),
      referrer: normalizarTexto(visitante.referrer || '(direto)'),
      dispositivo: humanizarDispositivo(visitante.dispositivo),
      fuso: visitante.fuso,
      visitante_id: visitante.visitante_id,
      sessao_visita: sessaoVisitaId(),
      sequencia: proximaSequencia(),
      cliente_nome: visitante.cliente_nome || '',
      cliente_email: visitante.cliente_email || '',
      origem_trafego: origem.origem_trafego || '',
      origem_trafego_label: origem.origem_trafego_label || '',
      utm_source: origem.utm_source || '',
      utm_medium: origem.utm_medium || '',
      utm_campaign: origem.utm_campaign || '',
      client_ts: Date.now()
    };
  }

  function flushLogQueue() {
    if (!logClickEndpoints().length) return;
    let q;
    try {
      q = lerFilaLog();
    } catch {
      return;
    }
    if (!q.length) return;
    salvarFilaLog([]);
    q.forEach((body) => {
      enviarLogPayload(Object.assign({}, body, {
        client_event_id: 'q_' + (crypto.randomUUID?.() || String(Date.now() + '_' + Math.random().toString(36).slice(2, 8)))
      }), true);
    });
  }

  function linkSaiDaPagina(href) {
    const h = (href || '').trim();
    if (!h || h === '#') return false;
    try {
      const dest = new URL(h, location.href);
      if (dest.hash && dest.pathname === location.pathname && dest.search === location.search) return false;
      if (dest.origin !== location.origin) return true;
      return (dest.pathname + dest.search) !== (location.pathname + location.search);
    } catch {
      return true;
    }
  }

  function mesmaAbaSaiDaPagina(link, href) {
    if (!link) return false;
    const target = String(link.target || '').toLowerCase();
    if (target === '_blank' || target === '_new') return false;
    return linkSaiDaPagina(href);
  }

  function registrarLog(data) {
    if (!logClickEndpoints().length) return;

    try {
      const body = montarCorpoLog(data);
      const tipo = body.tipo || 'clique';
      // Beacon only when this tab is actually leaving. Home, _blank (ML/Shopee/Amazon)
      // and in-page clicks stay on fetch — beacon-only dropped pageviews after the
      // triple-log fix.
      const usarBeacon = tipo !== 'pageview' && mesmaAbaSaiDaPagina(
        data.link || null,
        data.href
      );
      enviarLogPayload(body, usarBeacon);
    } catch (err) {
      console.warn('stf log:', err);
    }
  }

  function classificarEntradaPagina() {
    const path = location.pathname.replace(/\\/g, '/').toLowerCase();
    const parts = path.split('/').filter(Boolean);
    const file = parts[parts.length - 1] || 'index.html';
    const loc = siteLocaleTag(); // BR | EN | IT
    const suffix = loc === 'BR' ? '' : '_' + loc.toLowerCase();
    const labelLoc = loc;

    function pack(baseSlug, baseLabel) {
      return {
        slug: baseSlug + suffix,
        rotulo: 'Entrada — ' + baseLabel + ' ' + labelLoc
      };
    }

    if (file === 'index.html' || path.endsWith('/') || !file.includes('.')
      || file === 'en' || file === 'it') {
      return pack('home', 'Home');
    }
    if (file.includes('loja')) return pack('loja', 'Loja');
    if (file.includes('comprar')) return pack('checkout', 'Checkout');
    if (file.includes('onde-comprar')) return pack('onde_comprar', 'Onde comprar');
    if (file.includes('minha-conta')) return pack('minha_conta', 'Minha conta');
    const base = file.replace(/\.html$/i, '').replace(/[^a-z0-9_-]/gi, '_') || 'pagina';
    return pack(base, base.replace(/_/g, ' '));
  }

  let pageviewSentThisLoad = false;

  function registrarPageview() {
    if (pageviewSentThisLoad) return;
    pageviewSentThisLoad = true;

    const { slug, rotulo } = classificarEntradaPagina();
    registrarLog({
      tipo: 'pageview',
      elemento: 'entrada',
      destino: 'entrada_' + slug,
      secao: slug,
      rotulo,
      href: location.href,
      pagina: humanizarPagina(location.pathname),
      titulo_pagina: document.title || '',
      urgente: false
    });
  }

  function trackSecaoLink(link) {
    if (!linkRastreavel(link)) return;
    const href = link.getAttribute('href');
    const abs = hrefAbsoluto(href);
    const now = Date.now();
    if (ultimoCliqueLink.href === abs && now - ultimoCliqueLink.ts < LOG_DEDUP_MS) return;
    ultimoCliqueLink = { href: abs, ts: now };
    const payload = payloadBase(link, {
      elemento: 'link',
      href: abs,
      destino: classificarDestino(href, link),
      link,
      urgente: mesmaAbaSaiDaPagina(link, href)
    });
    track('secao_link', payload);
    registrarLog(payload);
  }

  function trackFaqAbertura(details) {
    const summary = details.querySelector('summary');
    if (!summary) return;
    const payload = payloadBase(summary, {
      elemento: 'faq',
      href: '',
      destino: 'faq',
      rotulo: rotuloCliqueEmPortugues(summary.textContent) || 'Pergunta FAQ'
    });
    track('secao_link', payload);
    registrarLog(payload);
  }

  function trackSecaoBotao(btn) {
    const summary = btn.closest('summary');
    if (summary) {
      const payload = payloadBase(summary, {
        elemento: 'faq',
        href: '',
        destino: 'faq',
        rotulo: rotuloCliqueEmPortugues(summary.textContent) || 'Pergunta FAQ'
      });
      track('secao_link', payload);
      registrarLog(payload);
      return;
    }

    const payload = payloadBase(btn, {
      elemento: 'botao',
      href: '',
      destino: classificarDestino('', btn),
      tipo_botao: btn.type || 'button'
    });
    if (payload.destino === 'ancora' && payload.secao === 'faq') payload.destino = 'faq';
    track('secao_link', payload);
    registrarLog(payload);
  }

  function onLinkPointer(e) {
    if (e.button !== 0) return;
    const link = e.target.closest('a[href]');
    if (link) trackSecaoLink(link);
  }

  function onLinkClick(e) {
    if (e.button !== 0 || e.defaultPrevented) return;
    const link = e.target.closest('a[href]');
    if (!link || !linkRastreavel(link)) return;
    const href = link.getAttribute('href');
    if (!mesmaAbaSaiDaPagina(link, href)) return;
    trackSecaoLink(link);
  }

  function onClickCapture(e) {
    const link = e.target.closest('a[href]');
    if (link) return;

    const btn = e.target.closest('button');
    if (btn && !btn.closest('summary')) trackSecaoBotao(btn);
  }

  function iniciarRastreamentoSite() {
    registrarServiceWorkerLog();
    capturarOrigemSessao();
    flushLogQueue();
    registrarPageview();

    document.addEventListener('pointerdown', onLinkPointer, true);
    document.addEventListener('click', onLinkClick, true);
    document.addEventListener('click', onClickCapture, true);

    document.addEventListener('toggle', (e) => {
      const details = e.target;
      if (details?.tagName === 'DETAILS' && details.open) trackFaqAbertura(details);
    }, true);

    window.addEventListener('pagehide', flushLogQueue);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') flushLogQueue();
    });
    setInterval(flushLogQueue, 8000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciarRastreamentoSite);
  } else {
    iniciarRastreamentoSite();
  }

  window.STF_ANALYTICS = { track, trackVenda, trackPurchase: trackVenda };
})();
