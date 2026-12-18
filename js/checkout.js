/** Moeda do comprador — embutido no checkout para não depender de arquivo separado no deploy. */
window.STF_MONEY = window.STF_MONEY || (function () {
  const COUNTRY_CURRENCY = {
    US: 'USD', CA: 'CAD', MX: 'MXN', GB: 'GBP', IE: 'EUR', FR: 'EUR', DE: 'EUR', IT: 'EUR',
    ES: 'EUR', PT: 'EUR', NL: 'EUR', BE: 'EUR', AT: 'EUR', CH: 'CHF', SE: 'SEK', NO: 'NOK',
    DK: 'DKK', PL: 'PLN', CZ: 'CZK', AU: 'AUD', NZ: 'NZD', JP: 'USD', KR: 'KRW', CN: 'CNY',
    HK: 'HKD', SG: 'SGD', IN: 'INR', AE: 'AED', IL: 'ILS', ZA: 'ZAR', AR: 'ARS', CL: 'CLP',
    CO: 'COP', UY: 'UYU', PY: 'PYG', BR: 'BRL'
  };
  const LOCALE = { USD: 'en-US', EUR: 'de-DE', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', CHF: 'de-CH', JPY: 'ja-JP', BRL: 'pt-BR' };
  let cache = { currency: null, rate: null, at: 0 };
  function currencyForCountry(code) {
    return COUNTRY_CURRENCY[String(code || '').toUpperCase()] || 'USD';
  }
  function localeFor(currency) { return LOCALE[currency] || 'en-US'; }
  function formatBRL(n) {
    return Number(n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }
  function formatForeign(amount, currency) {
    const opts = { style: 'currency', currency: currency || 'USD' };
    if (currency === 'JPY' || currency === 'KRW') {
      opts.minimumFractionDigits = 0;
      opts.maximumFractionDigits = 0;
    }
    return Number(amount || 0).toLocaleString(localeFor(currency), opts);
  }
  async function loadRate(apiBase, currency) {
    const cur = String(currency || 'USD').toUpperCase();
    if (cur === 'BRL') return 1;
    if (cache.currency === cur && Date.now() - cache.at < 3600000) return cache.rate;
    const base = String(apiBase || '').replace(/\/$/, '');
    if (!base) return null;
    try {
      const res = await fetch(`${base}/fx/rate?to=${encodeURIComponent(cur)}`, { cache: 'no-store' });
      if (!res.ok) return null;
      const data = await res.json();
      const rate = Number(data.rate);
      if (!Number.isFinite(rate) || rate <= 0) return null;
      cache = { currency: cur, rate, at: Date.now() };
      return rate;
    } catch { return null; }
  }
  function convertFromBrl(amountBrl, rate) {
    if (!rate || rate <= 0) return null;
    return Math.round(Number(amountBrl || 0) * rate * 100) / 100;
  }
  function formatDual(amountBrl, currency, rate) {
    const brl = formatBRL(amountBrl);
    if (!currency || currency === 'BRL' || !rate) return brl;
    const foreign = convertFromBrl(amountBrl, rate);
    return foreign == null ? brl : `${formatForeign(foreign, currency)} (${brl})`;
  }
  function computePayPalFee(subtotalBrl, cfg) {
    const paypal = cfg?.payments?.paypal || {};
    const pct = Number(paypal.feePercent);
    const fixed = Number(paypal.feeFixedBRL);
    const percent = Number.isFinite(pct) && pct >= 0 ? pct : 5;
    const fixedBrl = Number.isFinite(fixed) && fixed >= 0 ? fixed : 0.6;
    const base = Math.max(0, Number(subtotalBrl) || 0);
    return Math.round((base * percent / 100 + fixedBrl) * 100) / 100;
  }
  function resetCache() { cache = { currency: null, rate: null, at: 0 }; }
  function isIntlHost() {
    return !!(window.STF_SITE?.isIntlHost?.() || /\.sensortattoofix\.com$/i.test(location.hostname));
  }
  async function formatForVisitor(amountBrl, config) {
    if (isIntlHost()) {
      const rate = await loadRate(String(config?.api?.baseUrl || window.CONFIG_BOOTSTRAP?.configApiUrl || '').replace(/\/$/, ''), 'USD');
      if (!rate) return formatBRL(amountBrl);
      return formatForeign(convertFromBrl(amountBrl, rate), 'USD');
    }
    return formatBRL(amountBrl);
  }
  return {
    currencyForCountry, loadRate, resetCache, convertFromBrl, formatBRL, formatForeign, formatDual,
    formatForVisitor, formatPrimaryForVisitor: formatForVisitor, isIntlHost, computePayPalFee, visitorCountry: function () {
      if (isIntlHost()) return location.pathname.includes('/it/') ? 'IT' : 'US';
      return 'BR';
    }
  };
})();

(function () {
  const OUTRO_MODELO = 'Outro modelo (informar nas observações)';

  function L(key, vars) {
    return window.STF_I18N?.t(key, vars) || key;
  }

  /**
   * Hard market shell: BR (.com.br PT) vs INT L (EN/IT / .com).
   * Prefer body[data-checkout-market] so HTML never inherits the wrong fields.
   */
  function checkoutMarket() {
    const raw = String(document.body?.dataset?.checkoutMarket || '').toLowerCase();
    if (raw === 'br' || raw === 'intl') return raw;
    if (document.body?.classList?.contains('checkout-page-intl')) return 'intl';
    const lang = (document.documentElement.lang || '').toLowerCase();
    if (lang.startsWith('en') || lang.startsWith('it')) return 'intl';
    if (/\/(en|it)\//.test(location.pathname)) return 'intl';
    if (window.STF_SITE?.isIntlHost?.() || /\.sensortattoofix\.com$/i.test(location.hostname)) return 'intl';
    return 'br';
  }

  function isIntlCheckoutShell() {
    return checkoutMarket() === 'intl';
  }

  /** @deprecated use isIntlCheckoutShell — kept for call sites that mean EN/IT shell */
  function isLocalizedSite() {
    return isIntlCheckoutShell();
  }

  function checkoutLocale() {
    if (!isIntlCheckoutShell()) return 'pt';
    const lang = window.STF_I18N?.getLang?.() || window.STF_PAGE_LANG?.get?.() || 'en';
    const ok = ['en', 'it', 'de', 'es', 'pl', 'sl', 'fr', 'nl', 'sv', 'no', 'fi'];
    return ok.includes(lang) ? lang : 'en';
  }

  /** EN/IT checkout on .com.br path: PayPal only. On .com: Stripe (if live) + PayPal. */
  function isIntlEmbeddedCheckout() {
    if (!isIntlCheckoutShell()) return false;
    return !!(window.STF_SITE?.isIntlHost?.() || /\.sensortattoofix\.com$/i.test(location.hostname));
  }

  function isPaypalOnlyIntlCheckout() {
    return isIntlCheckoutShell() && !isIntlEmbeddedCheckout();
  }

  /** Lock address/payment panels to the HTML market shell before country logic runs. */
  function applyCheckoutMarketShell() {
    const intl = isIntlCheckoutShell();
    if (intl) {
      isInternational = true;
      if (els.addressBr) els.addressBr.hidden = true;
      if (els.addressIntl) els.addressIntl.hidden = false;
      if (els.paymentOptionsBr) {
        els.paymentOptionsBr.hidden = true;
        els.paymentOptionsBr.querySelectorAll('input[name="pagamento"]').forEach((r) => {
          r.disabled = true;
          r.checked = false;
        });
      }
      if (els.paymentOptionsIntl) els.paymentOptionsIntl.hidden = false;
      if (els.paymentNoticeBr) els.paymentNoticeBr.hidden = true;
      if (els.paymentNoticeIntl) els.paymentNoticeIntl.hidden = false;
      // Confirm step: never leave PIX QR visible on intl shell
      const pixUi = document.getElementById('pix-ui');
      if (pixUi) pixUi.hidden = true;
      if (els.summaryPaypalRow) {
        els.summaryPaypalRow.hidden = true;
        els.summaryPaypalRow.style.display = 'none';
      }
      if (els.selfTestPayWrap) els.selfTestPayWrap.hidden = true;
      syncIntlDisplayCurrency();
    } else {
      // BR shell keeps CEP/PIX defaults; country can still switch to intl later
      displayCurrency = 'BRL';
      fxRate = null;
      if (els.addressBr) els.addressBr.hidden = false;
      if (els.addressIntl) els.addressIntl.hidden = true;
      if (els.paymentOptionsBr) els.paymentOptionsBr.hidden = false;
      if (els.paymentOptionsIntl) els.paymentOptionsIntl.hidden = true;
      if (els.paymentNoticeBr) els.paymentNoticeBr.hidden = false;
      if (els.paymentNoticeIntl) els.paymentNoticeIntl.hidden = true;
    }
    updateCpfLabel();
    updatePhoneField();
  }

  /** Never show Stripe with test keys or when API says disabled. */
  function isStripeLiveReady() {
    const stripe = cfg?.payments?.stripe || {};
    const pk = String(stripe.publishableKey || '');
    if (stripe.enabled === false) return false;
    if (!pk) return false;
    if (/^pk_test_/.test(pk)) return false;
    return /^pk_live_/.test(pk) || stripe.enabled === true;
  }

  function localizeShippingServiceName(opt) {
    if (!opt) return '';
    const raw = String(opt.service || '').replace(/\s*\(?\s*Super\s*Frete\s*\)?\s*/gi, '').trim();
    // BR / domestic: keep carrier labels from the API (PAC, Jadlog…) — no Super Frete branding
    if (!isLocalizedSite()) return raw || opt.service || '';
    if (opt.shipmentType === 'documento' || opt.methodId === 'int-documento') {
      return L('shipping.serviceDocument');
    }
    if (opt.shipmentType === 'encomenda' || opt.methodId === 'int-encomenda' || opt.source === 'correios-export') {
      return L('shipping.serviceParcel');
    }
    if (opt.source === 'config' || opt.methodId === 'config-fallback') {
      return L('shipping.intlDefault');
    }
    return raw || opt.service || L('shipping.intlDefault');
  }

  /** Distinct Standard vs Express labels when lens-only quotes share a generic title. */
  function lensOnlyShippingTitle(opt, list) {
    const options = Array.isArray(list) ? list.filter(Boolean) : [];
    if (options.length < 2) return L('shipping.standard') || L('shipping.lensOnlyTitle');
    const prices = options.map((o) => Number(o.price)).filter((n) => Number.isFinite(n));
    const days = options.map((o) => Number(o.days)).filter((n) => Number.isFinite(n) && n > 0);
    const price = Number(opt?.price);
    const optDays = Number(opt?.days);
    if (prices.length >= 2) {
      const min = Math.min(...prices);
      const max = Math.max(...prices);
      if (min !== max && Number.isFinite(price)) {
        return price <= min ? L('shipping.standard') : L('shipping.express');
      }
    }
    if (days.length >= 2 && Number.isFinite(optDays)) {
      const minDays = Math.min(...days);
      const maxDays = Math.max(...days);
      if (minDays !== maxDays) {
        return optDays <= minDays ? L('shipping.express') : L('shipping.standard');
      }
    }
    // Fallback: cheaper index → standard (list already sorted by API)
    const idx = options.indexOf(opt);
    if (idx <= 0) return L('shipping.standard');
    return L('shipping.express');
  }

  /** Display label for watch models — translate PT leftovers like "1ª Geração". */
  function localizeWatchModelLabel(model) {
    const raw = String(model || '');
    if (!raw) return raw;
    // Prefer active UI lang (path, ?lang=, host) — not only intl shell host.
    const lang = (
      window.STF_I18N?.getLang?.()
      || window.STF_PAGE_LANG?.get?.()
      || (isLocalizedSite() ? checkoutLocale() : 'pt')
    ).toLowerCase().slice(0, 2);
    if (!lang || lang === 'pt') return raw;
    const ordinalEn = (n) => {
      const v = Number(n);
      if (v === 1) return '1st';
      if (v === 2) return '2nd';
      if (v === 3) return '3rd';
      return `${v}th`;
    };
    if (lang === 'it') {
      return raw
        .replace(/(\d+)\s*ª\s*Geração/gi, (_, n) => `${n}ª generazione`)
        .replace(/\bGeração\b/gi, 'generazione');
    }
    // en + other intl langs: English generation labels
    return raw
      .replace(/(\d+)\s*ª\s*Geração/gi, (_, n) => `${ordinalEn(n)} Generation`)
      .replace(/\bGeração\b/gi, 'Generation');
  }

  function lojaHref() {
    return window.STF_I18N?.lojaHref?.() || 'loja.html';
  }

  function resolveProductImage(image, product) {
    if (window.STF_PRODUCT_MERGE?.resolveProductImage) {
      return window.STF_PRODUCT_MERGE.resolveProductImage(image, product);
    }
    const raw = String(image || '').trim() || 'images/brand/sensortattoofix.jpg';
    if (/^https?:\/\//i.test(raw)) return raw;
    return raw.startsWith('/') ? raw : '/' + raw.replace(/^\.\//, '');
  }

  function resolveProductThumb(image, product) {
    if (window.STF_PRODUCT_MERGE?.resolveProductThumb) {
      return window.STF_PRODUCT_MERGE.resolveProductThumb(image, product);
    }
    return resolveProductImage(image, product);
  }

  function inferAggregatedImage(product) {
    if (window.STF_PRODUCT_MERGE?.inferAggregatedImage) {
      return window.STF_PRODUCT_MERGE.inferAggregatedImage(product);
    }
    return '/images/produtos/pelicula-squircle.svg';
  }

  let lightboxEls = null;

  function ensureLightbox() {
    if (lightboxEls) return lightboxEls;
    const root = document.getElementById('stf-product-lightbox');
    if (!root) return null;
    const closeBtn = root.querySelector('.stf-lightbox-close');
    if (closeBtn) closeBtn.setAttribute('aria-label', L('agregados.zoomClose'));
    lightboxEls = {
      root,
      img: document.getElementById('stf-lightbox-img'),
      caption: document.getElementById('stf-lightbox-caption'),
      close: closeBtn
    };
    lightboxEls.close?.addEventListener('click', closeProductLightbox);
    root.addEventListener('click', (e) => {
      if (e.target === root) closeProductLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && root && !root.hidden) closeProductLightbox();
    });
    return lightboxEls;
  }

  function openProductLightbox(src, caption) {
    const lb = ensureLightbox();
    if (!lb || !src) return;
    lb.img.src = src;
    lb.img.alt = caption || '';
    if (lb.caption) lb.caption.textContent = caption || '';
    lb.root.hidden = false;
    lb.root.setAttribute('aria-hidden', 'false');
    document.body.classList.add('stf-lightbox-open');
    lb.close?.focus();
  }

  function closeProductLightbox() {
    const lb = ensureLightbox();
    if (!lb) return;
    lb.root.hidden = true;
    lb.root.setAttribute('aria-hidden', 'true');
    lb.img.removeAttribute('src');
    if (lb.caption) lb.caption.textContent = '';
    document.body.classList.remove('stf-lightbox-open');
  }

  function bindProductZoom(root) {
    if (!root) return;
    root.querySelectorAll('[data-product-zoom]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openProductLightbox(
          btn.getAttribute('data-product-zoom'),
          btn.getAttribute('data-product-zoom-caption') || ''
        );
      });
    });
  }

  function renderZoomableThumb(thumbSrc, fullSrc, caption, fallback, extraClass) {
    const thumb = escapeHtml(thumbSrc);
    const full = escapeHtml(fullSrc || thumbSrc);
    const fb = escapeHtml(fallback || fullSrc || thumbSrc);
    const zoomLabel = escapeHtml(L('agregados.zoomImage'));
    const cap = escapeHtml(caption || '');
    return `
      <button type="button" class="stf-product-zoom-btn stf-product-zoom-btn--aggregated ${extraClass || ''}" data-product-zoom="${full}" data-product-zoom-caption="${cap}" aria-label="${zoomLabel}">
        <img src="${thumb}" alt="" loading="lazy" onerror="this.onerror=null;this.src='${fb}'">
        <span class="stf-product-zoom-icon" aria-hidden="true"><i class="fas fa-search-plus"></i></span>
      </button>`;
  }

  function setPayBtnLabel(key) {
    const label = els.btnPay?.querySelector('.btn-checkout-label');
    if (label) label.textContent = L(key);
    else if (els.btnPay) els.btnPay.textContent = L(key);
  }

  function updateCpfLabel() {
    if (!els.cpfLabel || !els.cpfInput) return;
    // Intl shell / international destination: never show CPF (BR-only field)
    if (isIntlCheckoutShell() || isInternational) {
      els.cpfLabel.hidden = true;
      els.cpfInput.removeAttribute('required');
      els.cpfInput.value = '';
      return;
    }
    els.cpfLabel.hidden = false;
    const text = L('form.cpf') + ' *';
    els.cpfLabel.classList.add('checkout-infield');
    // Only strip text nodes — never destroy nested wrappers if HTML changes
    [...els.cpfLabel.childNodes].forEach((node) => {
      if (node.nodeType === 3) els.cpfLabel.removeChild(node);
    });
    els.cpfInput.placeholder = text;
    els.cpfInput.setAttribute('aria-label', text);
    els.cpfInput.setAttribute('required', '');
  }

  let cfg, products = [];
  let shippingCost = null, shippingInfo = null, shippingOptions = [], pollTimer = null, isInternational = false;
  let pendingSelfTest = null;

  const els = {
    form: document.getElementById('checkout-form'),
    steps: document.querySelectorAll('.checkout-step'),
    indicators: document.querySelectorAll('.step-indicator'),
    btnNext: document.getElementById('btn-next'),
    btnBack: document.getElementById('btn-back'),
    btnPay: document.getElementById('btn-pay'),
    cep: document.getElementById('cep'),
    paisCode: document.getElementById('pais-code'),
    addressBr: document.getElementById('address-br'),
    addressIntl: document.getElementById('address-intl'),
    smartwatchBrandSelect: document.getElementById('smartwatch-brand-select'),
    smartwatchSelect: document.getElementById('smartwatch-select'),
    watchModelFields: null,
    checkoutWatchBlock: document.getElementById('checkout-watch-block'),
    smartwatchHint: document.getElementById('smartwatch-hint'),
    smartwatchSensorWarn: document.getElementById('smartwatch-sensor-warn'),
    smartwatchError: document.getElementById('smartwatch-error'),
    summaryProduct: document.getElementById('summary-product'),
    summaryShipping: document.getElementById('summary-shipping'),
    summaryShippingLabel: document.getElementById('summary-shipping-label'),
    summaryPaypalRow: document.getElementById('summary-paypal-row'),
    summaryPaypal: document.getElementById('summary-paypal'),
    summaryTotal: document.getElementById('summary-total'),
    stickyTotal: document.getElementById('checkout-sticky-total'),
    stickyTotalValue: document.getElementById('checkout-sticky-total-value'),
    shippingHint: document.getElementById('shipping-hint'),
    shippingOptionsWrap: document.getElementById('shipping-options-wrap'),
    shippingOptionsEl: document.getElementById('shipping-options'),
    pixQr: document.getElementById('pix-qr'),
    pixCopy: document.getElementById('pix-copy'),
    pixCopyArea: document.getElementById('pix-copy-area'),
    pixAmount: document.getElementById('pix-amount'),
    orderId: document.getElementById('order-id'),
    paymentStatus: document.getElementById('payment-status'),
    cardPayLink: document.getElementById('card-pay-link'),
    cardPayText: document.getElementById('card-pay-text'),
    paypalPayLink: document.getElementById('paypal-pay-link'),
    pixUi: document.getElementById('pix-ui'),
    cardUi: document.getElementById('card-ui'),
    paypalUi: document.getElementById('paypal-ui'),
    paymentOptionsBr: document.getElementById('payment-options-br'),
    paymentOptionsIntl: document.getElementById('payment-options-intl'),
    paymentNoticeBr: document.getElementById('payment-notice-br'),
    paymentNoticeIntl: document.getElementById('payment-notice-intl'),
    cpfLabel: document.getElementById('cpf-label'),
    cpfInput: document.getElementById('cpf-input'),
    paymentPanel: document.getElementById('payment-panel'),
    confirmTitle: document.getElementById('confirm-title'),
    confirmHint: document.getElementById('confirm-hint'),
    cartSidebar: document.getElementById('cart-sidebar-items'),
    peliculaUpsell: document.getElementById('pelicula-upsell'),
    checkoutSidebar: document.querySelector('.checkout-sidebar'),
    observacoesWrap: document.getElementById('observacoes-wrap'),
    observacoes: document.getElementById('observacoes'),
    observacoesError: document.getElementById('observacoes-error'),
    observacoesLabelText: document.getElementById('observacoes-label-text'),
    criarConta: document.getElementById('criar-conta'),
    senhaWrap: document.getElementById('senha-wrap'),
    checkoutSenha: document.getElementById('checkout-senha'),
    accountCreateWrap: document.getElementById('account-create-wrap'),
    accountGuestWrap: document.getElementById('account-guest-wrap'),
    accountLoggedWrap: document.getElementById('account-logged-wrap'),
    accountLoggedName: document.getElementById('account-logged-name'),
    checkoutAccountRegister: document.getElementById('checkout-account-register'),
    checkoutAccountLogin: document.getElementById('checkout-account-login'),
    checkoutLoginEmail: document.getElementById('checkout-login-email'),
    checkoutLoginSenha: document.getElementById('checkout-login-senha'),
    checkoutLoginStatus: document.getElementById('checkout-login-status'),
    btnCheckoutLogin: document.getElementById('btn-checkout-login'),
    couponInput: document.getElementById('coupon-code'),
    btnApplyCoupon: document.getElementById('btn-apply-coupon'),
    couponMessage: document.getElementById('coupon-message'),
    checkoutCoupon: document.getElementById('checkout-coupon'),
    summaryDiscountRow: document.getElementById('summary-discount-row'),
    summaryDiscountLabel: document.getElementById('summary-discount-label'),
    summaryDiscount: document.getElementById('summary-discount'),
    selfTestPayWrap: document.getElementById('self-test-pay-wrap'),
    btnSkipTestPay: document.getElementById('btn-skip-test-pay')
  };

  let currentStep = 1;
  let shippingQuotePending = false;
  let orderSidebarLocked = false;
  let orderSidebarSnapshot = null;
  let appliedCoupon = null;
  let intlPayMounted = false;
  /** Prevents double-submit races (two POSTs before btnPay.disabled sticks). */
  let payInFlight = false;

  function apiBase() {
    return ((cfg?.api?.baseUrl) || window.CONFIG_BOOTSTRAP?.configApiUrl || '').replace(/\/$/, '');
  }

  function formatBRL(v) {
    return Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  let fxRate = null;
  let displayCurrency = 'BRL';
  /** Invalida FX async ao trocar país — evita carrinho preso em US$/€ depois de voltar ao BR. */
  let displayCurrencyEpoch = 0;

  function destinationIsBrazil() {
    if (isIntlCheckoutShell() || window.STF_MONEY?.isIntlHost?.()) return false;
    const dest = String(els.paisCode?.value || '').trim().toUpperCase();
    return !dest || dest === 'BR';
  }

  /** Moedas que o Admin ativa para preço intl (tem list price / FX estável). */
  function activeCheckoutCurrencies() {
    const list = Array.isArray(cfg?.intlCurrencies) ? cfg.intlCurrencies : [];
    const codes = list
      .filter((c) => c && c.active !== false && c.code)
      .map((c) => String(c.code).toUpperCase())
      .filter((c) => c && c !== 'BRL');
    return codes.length ? codes : ['USD', 'EUR', 'GBP', 'PLN', 'SEK', 'NOK'];
  }

  function registryCurrencyForCountry(pais) {
    const code = String(pais || '').toUpperCase();
    const list = Array.isArray(cfg?.intlCurrencies) ? cfg.intlCurrencies : [];
    for (const row of list) {
      if (!row || row.active === false) continue;
      const cur = String(row.code || '').toUpperCase();
      if (!cur || cur === 'BRL') continue;
      const countries = (row.countries || []).map((x) => String(x).toUpperCase());
      if (countries.includes(code)) return cur;
    }
    return null;
  }

  function intlDisplayCurrency() {
    // Destino abroad: só moedas do registro Admin (USD/EUR/…).
    // CL/CO/AR/MX etc. NÃO têm câmbio estável → USD (nunca R$ nacional).
    const pais = String(els.paisCode?.value || '').trim().toUpperCase();
    if (pais && pais !== 'BR') {
      const fromRegistry = registryCurrencyForCountry(pais);
      if (fromRegistry) return fromRegistry;
      const FALLBACK_COUNTRY_CUR = {
        PT: 'EUR', RO: 'EUR', ES: 'EUR', FR: 'EUR', DE: 'EUR', IT: 'EUR', NL: 'EUR',
        BE: 'EUR', AT: 'EUR', IE: 'EUR', FI: 'EUR', SI: 'EUR', PL: 'PLN', SE: 'SEK',
        NO: 'NOK', GB: 'GBP', US: 'USD', CA: 'USD', AU: 'USD', NZ: 'USD',
        HK: 'USD', SG: 'USD'
      };
      const fb = FALLBACK_COUNTRY_CUR[pais];
      if (fb && activeCheckoutCurrencies().includes(fb)) return fb;
      return 'USD';
    }
    if (window.STF_MONEY?.visitorDisplayCurrency) {
      const v = window.STF_MONEY.visitorDisplayCurrency(window.STF_MONEY.visitorCountry?.(), cfg);
      if (v && v !== 'BRL' && activeCheckoutCurrencies().includes(String(v).toUpperCase())) return v;
    }
    if (window.STF_MONEY?.currencyForLang) {
      const v = window.STF_MONEY.currencyForLang(checkoutLocale(), cfg);
      if (v && v !== 'BRL' && activeCheckoutCurrencies().includes(String(v).toUpperCase())) return v;
    }
    const loc = checkoutLocale();
    if (loc === 'sv') return 'SEK';
    if (loc === 'no') return 'NOK';
    if (loc === 'pl') return 'PLN';
    if (['it', 'de', 'es', 'sl', 'fr', 'nl', 'fi'].includes(loc)) return 'EUR';
    return 'USD';
  }

  function syncIntlDisplayCurrency() {
    if (destinationIsBrazil() || (!isInternational && !isIntlCheckoutShell())) {
      displayCurrency = 'BRL';
      return;
    }
    isInternational = true;
    let cur = intlDisplayCurrency() || 'USD';
    if (!cur || cur === 'BRL' || !activeCheckoutCurrencies().includes(String(cur).toUpperCase())) {
      cur = 'USD';
    }
    displayCurrency = cur;
  }

  async function refreshDisplayCurrency() {
    const epoch = ++displayCurrencyEpoch;
    if (destinationIsBrazil() || (!isInternational && !isIntlCheckoutShell())) {
      fxRate = null;
      displayCurrency = 'BRL';
      return epoch;
    }
    syncIntlDisplayCurrency();
    const wanted = displayCurrency;
    if (window.STF_MONEY?.loadRate) {
      const rate = await window.STF_MONEY.loadRate(apiBase(), wanted);
      if (epoch !== displayCurrencyEpoch) return epoch;
      if (destinationIsBrazil()) {
        fxRate = null;
        displayCurrency = 'BRL';
        isInternational = false;
        return epoch;
      }
      fxRate = rate;
      // CLP/COP/ARS etc. quebram o FX → cai em USD, nunca em R$ cru.
      if (!fxRate && wanted !== 'USD') {
        displayCurrency = 'USD';
        fxRate = await window.STF_MONEY.loadRate(apiBase(), 'USD');
        if (epoch !== displayCurrencyEpoch) return epoch;
        if (destinationIsBrazil()) {
          fxRate = null;
          displayCurrency = 'BRL';
          isInternational = false;
          return epoch;
        }
      }
    }
    return epoch;
  }

  function formatCheckoutMoney(v, product, mode) {
    try {
      // Destino BR: sempre R$ — cobre € e US$ presos (lente INT / FX async atrasado).
      if (destinationIsBrazil()) return formatBRL(v);
      const onIntl = isInternational || isIntlCheckoutShell() || window.STF_MONEY?.isIntlHost?.();
      if (!onIntl) return formatBRL(v);
      if (!displayCurrency || displayCurrency === 'BRL') syncIntlDisplayCurrency();
      const cur = displayCurrency || intlDisplayCurrency() || 'USD';
      if (cur === 'BRL') return formatBRL(v);

      const brl = Number(v) || 0;
      const country = window.STF_MONEY?.visitorCountry?.() || els.paisCode?.value || 'US';
      const decimals = (cur === 'SEK' || cur === 'NOK') ? 0 : 2;
      const factor = 10 ** decimals;
      const roundFx = (n) => Math.round(Number(n || 0) * factor) / factor;

      function emit(foreign) {
        if (window.STF_MONEY?.formatForeign) {
          return window.STF_MONEY.formatForeign(foreign, cur, country);
        }
        return formatChargeMoney(foreign, cur);
      }

      /** Linha do carrinho: list price Admin (INT twin) ou BRL×(1+markup%)×FX — nunca FX cru. */
      if (product) {
        const priced = window.STF_MONEY?.resolveProductForIntlPricing?.(product, cfg) || product;
        const unitBrl = Number(product.price) || Number(priced.price) || 0;
        const qty = unitBrl > 0 && Math.abs(brl - unitBrl) >= 0.001 ? (brl / unitBrl) : 1;
        if (Number.isFinite(qty) && qty > 0) {
          const unitForeign = window.STF_MONEY?.configuredForeignPrice?.(priced, cur, cfg);
          if (unitForeign != null && unitBrl > 0) {
            return emit(Math.round(unitForeign * qty * 100) / 100);
          }
          if (fxRate && unitBrl > 0) {
            const pct = window.STF_MONEY?.intlMarkupPercentFor?.(priced, cfg);
            const markupPct = Number.isFinite(Number(pct)) ? Number(pct) : 65;
            const base = unitBrl * (1 + markupPct / 100);
            return emit(roundFx(base * fxRate * qty));
          }
        }
      }

      /** Cart product totals / discounts: same list-price basis as line items (never raw FX on R$). */
      if (mode === 'cart-products' || mode === 'cart-total') {
        const overrideItems = orderSidebarLocked && orderSidebarSnapshot?.items?.length
          ? orderSidebarSnapshot.items
          : null;
        const parts = cartForeignMoneyParts(cur, overrideItems);
        if (parts.brlProduct > 0 && parts.foreignProduct > 0) {
          const scaled = parts.foreignProduct * (brl / parts.brlProduct);
          if (mode === 'cart-products') return emit(roundFx(scaled));
          const shipBrl = shippingCost == null
            ? (orderSidebarLocked ? Number(orderSidebarSnapshot?.frete ?? 0) || 0 : 0)
            : Number(shippingCost) || 0;
          const productBrl = Math.max(0, brl - shipBrl);
          const foreignProd = parts.foreignProduct * (parts.brlProduct > 0 ? productBrl / parts.brlProduct : 0);
          const foreignShip = (fxRate && shipBrl) ? roundFx(shipBrl * fxRate) : 0;
          return emit(roundFx(foreignProd + foreignShip));
        }
      }

      // Shipping / extras: market FX on BRL.
      if (fxRate) return emit(roundFx(brl * fxRate));
      // Abroad sem FX da moeda pedida: tenta list price USD (Admin) — nunca R$ nacional.
      if (onIntl && product) {
        const priced = window.STF_MONEY?.resolveProductForIntlPricing?.(product, cfg) || product;
        const unitBrl = Number(product.price) || Number(priced.price) || 0;
        const qty = unitBrl > 0 && Math.abs(brl - unitBrl) >= 0.001 ? (brl / unitBrl) : 1;
        const usd = window.STF_MONEY?.configuredForeignPrice?.(priced, 'USD', cfg);
        if (usd != null && Number.isFinite(qty) && qty > 0) {
          const foreign = Math.round(usd * qty * 100) / 100;
          if (window.STF_MONEY?.formatForeign) {
            return window.STF_MONEY.formatForeign(foreign, 'USD', country);
          }
          return formatChargeMoney(foreign, 'USD');
        }
      }
      return onIntl ? formatChargeMoney(brl, cur === 'BRL' ? 'USD' : cur) : formatBRL(v);
    } catch (e) {
      console.warn('formatCheckoutMoney', e);
      const abroad = isInternational || isIntlCheckoutShell() || window.STF_MONEY?.isIntlHost?.();
      return abroad ? formatChargeMoney(Number(v) || 0, 'USD') : formatBRL(v);
    }
  }

  /** Sum cart BRL vs foreign list prices so subtotal matches line items. */
  function cartForeignMoneyParts(currency, itemsOverride) {
    const cur = String(currency || displayCurrency || 'USD').toUpperCase();
    const items = Array.isArray(itemsOverride) ? itemsOverride : (window.STF_CART?.load() || []);
    let brlProduct = 0;
    let foreignProduct = 0;
    const decimals = (cur === 'SEK' || cur === 'NOK') ? 0 : 2;
    const factor = 10 ** decimals;
    items.forEach((item) => {
      const catalog = products.find((x) => x.id === item.productId || x.slug === item.productId);
      const raw = catalog || item;
      // BR kit no .com.br → gêmeo INT com markup do Admin (priceUsd/EUR).
      const p = window.STF_MONEY?.resolveProductForIntlPricing?.(raw, cfg) || raw;
      const unitBrl = Number(item.price != null ? item.price : raw.price) || 0;
      const qty = Math.max(1, Number(item.qty) || 1);
      brlProduct += unitBrl * qty;
      let unitF = window.STF_MONEY?.configuredForeignPrice?.(p, cur, cfg);
      if (unitF == null && fxRate) {
        const pct = window.STF_MONEY?.intlMarkupPercentFor?.(p, cfg);
        const markupPct = Number.isFinite(Number(pct)) ? Number(pct) : 65;
        const base = unitBrl * (1 + markupPct / 100);
        unitF = Math.round(base * fxRate * factor) / factor;
      }
      if (unitF != null) foreignProduct += Number(unitF) * qty;
    });
    return {
      brlProduct: Math.round(brlProduct * 100) / 100,
      foreignProduct: Math.round(foreignProduct * factor) / factor
    };
  }

  /** Format an amount that is already in USD/EUR/SEK/NOK (do not convert from BRL). */
  function formatChargeMoney(v, currency) {
    try {
      const cur = String(currency || displayCurrency || 'USD').toUpperCase();
      const country = window.STF_MONEY?.visitorCountry?.() || els.paisCode?.value || 'US';
      if (window.STF_MONEY?.formatForeign) {
        return window.STF_MONEY.formatForeign(Number(v) || 0, cur, country);
      }
    } catch (_) { /* fall through */ }
    const c = String(currency || '').toUpperCase();
    if (c === 'EUR') return `€ ${Number(v || 0).toFixed(2)}`;
    if (c === 'SEK') return `${Math.round(Number(v) || 0)} kr`;
    if (c === 'NOK') return `${Math.round(Number(v) || 0)} kr`;
    return `US$ ${Number(v || 0).toFixed(2)}`;
  }

  function formatUsdMoney(v) {
    return formatChargeMoney(v, 'USD');
  }

  function formatSnapshotMoney(amount, currency) {
    const cur = String(currency || '').toUpperCase();
    if (cur === 'USD' || cur === 'EUR' || cur === 'SEK' || cur === 'NOK') return formatChargeMoney(amount, cur);
    return formatCheckoutMoney(amount);
  }

  function currentPayPalFee(_subtotalWithShipping) {
    // Never surcharge the buyer for PayPal processing — not on .com.br, not on .com.
    // Embedded PayPal does not require a visible buyer fee line.
    return 0;
  }

  function onlyDigits(s) { return (s || '').replace(/\D/g, ''); }

  function generateOrderId() {
    const d = new Date(), p = (n) => String(n).padStart(2, '0');
    return `STF-${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}-${Math.random().toString(36).slice(2,6).toUpperCase()}`;
  }

  function maskCep(v) {
    const d = onlyDigits(v).slice(0, 8);
    return d.length > 5 ? d.slice(0,5)+'-'+d.slice(5) : d;
  }

  function maskPhone(v) {
    const d = onlyDigits(v).slice(0, 11);
    return d.length <= 10 ? d.replace(/(\d{2})(\d{4})(\d{0,4})/,'($1) $2-$3').trim()
      : d.replace(/(\d{2})(\d{5})(\d{0,4})/,'($1) $2-$3').trim();
  }

  const PHONE_DIAL = {
    BR: { flag: '🇧🇷', dial: '55' },
    US: { flag: '🇺🇸', dial: '1' },
    CA: { flag: '🇨🇦', dial: '1' },
    AU: { flag: '🇦🇺', dial: '61' },
    NZ: { flag: '🇳🇿', dial: '64' },
    GB: { flag: '🇬🇧', dial: '44' },
    IE: { flag: '🇮🇪', dial: '353' },
    DE: { flag: '🇩🇪', dial: '49' },
    FR: { flag: '🇫🇷', dial: '33' },
    IT: { flag: '🇮🇹', dial: '39' },
    ES: { flag: '🇪🇸', dial: '34' },
    PT: { flag: '🇵🇹', dial: '351' },
    NL: { flag: '🇳🇱', dial: '31' },
    BE: { flag: '🇧🇪', dial: '32' },
    CH: { flag: '🇨🇭', dial: '41' },
    AT: { flag: '🇦🇹', dial: '43' },
    SI: { flag: '🇸🇮', dial: '386' },
    SE: { flag: '🇸🇪', dial: '46' },
    NO: { flag: '🇳🇴', dial: '47' },
    DK: { flag: '🇩🇰', dial: '45' },
    PL: { flag: '🇵🇱', dial: '48' },
    CZ: { flag: '🇨🇿', dial: '420' },
    JP: { flag: '🇯🇵', dial: '81' },
    KR: { flag: '🇰🇷', dial: '82' },
    SG: { flag: '🇸🇬', dial: '65' },
    HK: { flag: '🇭🇰', dial: '852' },
    AE: { flag: '🇦🇪', dial: '971' },
    ZA: { flag: '🇿🇦', dial: '27' },
    MX: { flag: '🇲🇽', dial: '52' },
    AR: { flag: '🇦🇷', dial: '54' },
    CL: { flag: '🇨🇱', dial: '56' },
    CO: { flag: '🇨🇴', dial: '57' },
    UY: { flag: '🇺🇾', dial: '598' },
    PY: { flag: '🇵🇾', dial: '595' },
    FI: { flag: '🇫🇮', dial: '358' }
  };

  function phoneDialEl() {
    return document.getElementById('phone-dial');
  }

  function currentPhoneDial() {
    const code = String(els.paisCode?.value || (isInternational ? '' : 'BR')).toUpperCase();
    if (!code || code === 'OTHER') return null;
    return PHONE_DIAL[code] || null;
  }

  function updatePhoneDialBadge() {
    const dialEl = phoneDialEl();
    const input = els.form?.telefone;
    const wrap = input?.closest('.checkout-phone-field');
    if (!dialEl || !input) return;
    const info = isInternational ? currentPhoneDial() : PHONE_DIAL.BR;
    if (!info) {
      dialEl.hidden = true;
      dialEl.textContent = '';
      wrap?.classList.remove('has-dial');
      return;
    }
    dialEl.hidden = false;
    dialEl.textContent = `${info.flag} +${info.dial}`;
    dialEl.setAttribute('title', `+${info.dial}`);
    wrap?.classList.add('has-dial');
  }

  function stripLeadingDialDigits(digits, dial) {
    let d = String(digits || '');
    const code = String(dial || '');
    if (!d || !code) return d;
    // Colapsa DDI duplicado (+358358… → 358…) e remove um prefixo se o usuário colou intl completo
    while (d.startsWith(code + code)) d = d.slice(code.length);
    if (d.startsWith(code) && d.length > code.length + 4) d = d.slice(code.length);
    return d;
  }

  function formatPhoneInput(v, intl) {
    if (intl) {
      // National digits only — country dial is shown on the flag badge
      let d = onlyDigits(v).slice(0, 18);
      const info = currentPhoneDial();
      if (info?.dial) d = stripLeadingDialDigits(d, info.dial);
      return d.slice(0, 15);
    }
    return maskPhone(v);
  }

  function phoneForSubmit() {
    const raw = String(els.form?.telefone?.value || '').trim();
    if (!isInternational) return raw;
    let digits = onlyDigits(raw);
    if (!digits) return raw;
    const info = currentPhoneDial();
    if (!info) return `+${digits}`;
    const dial = info.dial;
    digits = stripLeadingDialDigits(digits, dial);
    // Ainda começa com o DDI (número nacional curto que coincide) → não prefixar de novo
    if (digits.startsWith(dial)) return `+${digits}`;
    return `+${dial}${digits}`;
  }

  function updatePhoneField() {
    const input = els.form?.telefone;
    const label = input?.closest('label');
    if (!input || !label) return;
    const key = isInternational ? 'form.phone' : 'form.whatsapp';
    const text = L(key) + ' *';
    label.classList.add('checkout-infield', 'checkout-phone-label');
    input.placeholder = isInternational ? L('form.phoneNationalPh') : L('form.phonePh');
    input.setAttribute('aria-label', text);
    input.inputMode = 'tel';
    updatePhoneDialBadge();
    if (input.value) input.value = formatPhoneInput(input.value, isInternational);
  }

  function maskCpf(v) {
    const d = onlyDigits(v).slice(0, 11);
    return d.replace(/(\d{3})(\d)/,'$1.$2').replace(/(\d{3})(\d)/,'$1.$2').replace(/(\d{3})(\d{1,2})$/,'$1-$2');
  }

  function customerToken() {
    return window.STF_ACCOUNT?.getToken() || '';
  }

  function getCustomerUser() {
    return window.STF_ACCOUNT?.getUser() || null;
  }

  function isRegisterAccountMode() {
    return els.checkoutAccountRegister && !els.checkoutAccountRegister.hidden;
  }

  function showCheckoutLoginStatus(msg, type) {
    if (!els.checkoutLoginStatus) return;
    els.checkoutLoginStatus.textContent = msg;
    els.checkoutLoginStatus.className = 'admin-status form-status ' + (type || '');
    els.checkoutLoginStatus.hidden = !msg;
    if (msg) els.checkoutLoginStatus.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function setCheckoutAccountTab(mode) {
    const isLogin = mode === 'login';
    if (els.checkoutAccountRegister) els.checkoutAccountRegister.hidden = isLogin;
    if (els.checkoutAccountLogin) els.checkoutAccountLogin.hidden = !isLogin;
    document.querySelectorAll('[data-checkout-account-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-checkout-account-tab') === mode);
    });
    showCheckoutLoginStatus('', '');
    if (isLogin) {
      const block = document.getElementById('account-create-wrap') || els.checkoutAccountLogin;
      block?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      const emailEl = els.checkoutLoginEmail || document.getElementById('checkout-login-email');
      setTimeout(() => {
        try { emailEl?.focus?.({ preventScroll: true }); } catch (_) { emailEl?.focus?.(); }
      }, 250);
    }
  }

  function openCheckoutLoginTab(e) {
    if (!document.body?.classList.contains('checkout-page')) return;
    if (getCustomerUser()) return;
    e?.preventDefault?.();
    setCheckoutAccountTab('login');
  }

  async function checkoutLogin() {
    const email = els.checkoutLoginEmail?.value.trim();
    const senha = els.checkoutLoginSenha?.value || '';
    if (!email || !senha) {
      showCheckoutLoginStatus(L('account.loginNeedCreds'), 'error');
      return;
    }
    if (!window.STF_ACCOUNT) {
      showCheckoutLoginStatus(L('account.loginUnavailable'), 'error');
      return;
    }
    els.btnCheckoutLogin.disabled = true;
    showCheckoutLoginStatus(L('account.loginEntering'), '');
    try {
      const data = await window.STF_ACCOUNT.login(email, senha);
      prefillCustomer(data.user);
      renderCheckoutAccountUI();
      showCheckoutLoginStatus(L('account.loginOk'), 'success');
    } catch (err) {
      showCheckoutLoginStatus(err.message || L('account.loginFail'), 'error');
    } finally {
      els.btnCheckoutLogin.disabled = false;
    }
  }

  function renderCheckoutAccountUI() {
    const user = getCustomerUser();
    if (els.accountLoggedWrap && els.accountGuestWrap) {
      if (user) {
        const name = window.STF_ACCOUNT.displayName(user);
        const loggedP = els.accountLoggedWrap.querySelector('p:first-child');
        if (loggedP) {
          loggedP.innerHTML = `<i class="fas fa-user-check"></i> ${L('account.logged', { name: `<strong id="account-logged-name">${escapeHtml(name)}</strong>` })}`;
        }
        const ordersHint = els.accountLoggedWrap.querySelector('.checkout-hint');
        if (ordersHint) {
          ordersHint.innerHTML = `${L('account.ordersAt')} <a href="${window.STF_I18N?.accountHref?.() || 'minha-conta.html'}">${L('account.myAccount')}</a>.`;
        }
        els.accountLoggedWrap.hidden = false;
        els.accountGuestWrap.hidden = true;
        if (els.accountCreateWrap) els.accountCreateWrap.hidden = true;
      } else {
        els.accountLoggedWrap.hidden = true;
        els.accountGuestWrap.hidden = false;
        if (els.accountCreateWrap) els.accountCreateWrap.hidden = false;
      }
    }
    if (user) prefillCustomer(user);
  }

  function syncModelPickerInvalid(select) {
    const trigger = select?.closest?.('.model-picker')?.querySelector('.model-picker-trigger');
    if (!trigger) return;
    const invalid = select.classList.contains('invalid') && !select.value;
    trigger.classList.toggle('is-invalid', invalid);
  }

  function clearWatchFieldError() {
    els.smartwatchBrandSelect?.classList.remove('invalid');
    els.smartwatchSelect?.classList.remove('invalid');
    els.watchModelFields?.querySelectorAll('.invalid').forEach((el) => el.classList.remove('invalid'));
    els.watchModelFields?.querySelectorAll('.model-picker-trigger.is-invalid').forEach((el) => {
      el.classList.remove('is-invalid');
    });
    if (els.checkoutWatchBlock) els.checkoutWatchBlock.classList.remove('checkout-watch-block--error');
    if (els.smartwatchError) {
      els.smartwatchError.hidden = true;
      els.smartwatchError.textContent = '';
    }
  }

  function showWatchFieldError(msg) {
    const firstEmpty = watchModelSelects().find((select) => !select.value);
    if (firstEmpty) {
      firstEmpty.classList.add('invalid');
      syncModelPickerInvalid(firstEmpty);
    } else {
      els.smartwatchSelect?.classList.add('invalid');
      syncModelPickerInvalid(els.smartwatchSelect);
    }
    if (els.checkoutWatchBlock) {
      els.checkoutWatchBlock.hidden = false;
      els.checkoutWatchBlock.classList.add('checkout-watch-block--error');
      els.checkoutWatchBlock.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
    const focusEl = firstEmpty?.closest('.model-picker')?.querySelector('.model-picker-trigger')
      || firstEmpty
      || els.smartwatchSelect;
    focusEl?.focus?.();
    if (els.smartwatchError) {
      els.smartwatchError.textContent = msg;
      els.smartwatchError.hidden = false;
    }
  }

  function clearObservacoesFieldError() {
    els.observacoes?.classList.remove('invalid');
    if (els.observacoesError) {
      els.observacoesError.hidden = true;
      els.observacoesError.textContent = '';
    }
  }

  function showObservacoesFieldError(msg) {
    els.observacoes?.classList.add('invalid');
    if (els.observacoesWrap) {
      els.observacoesWrap.hidden = false;
      els.observacoesWrap.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
    els.observacoes?.focus();
    if (els.observacoesError) {
      els.observacoesError.textContent = msg;
      els.observacoesError.hidden = false;
    }
  }

  function cartSubtotal() {
    return window.STF_CART?.subtotal() || 0;
  }

  function escapeHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  }

  function isOutroModelo(value) {
    return value === OUTRO_MODELO || value === L('watch.otherModel')
      || String(value || '').includes('Outro modelo')
      || String(value || '').includes('Other model');
  }

  function updateSmartwatchVisibility() {
    const needsWatch = window.STF_CART?.requiresSmartwatch();
    if (els.checkoutWatchBlock) els.checkoutWatchBlock.hidden = !needsWatch;
    if (els.smartwatchBrandSelect) els.smartwatchBrandSelect.required = false;
    if (els.smartwatchSelect) els.smartwatchSelect.required = false;
    if (!needsWatch) clearWatchFieldError();
    renderWatchModelFields();
    updateWatchBlockCopy();
    updateObservacoesField();
  }

  function updateObservacoesField() {
    const needsWatch = window.STF_CART?.requiresSmartwatch();
    if (!els.observacoesWrap || !els.observacoes) return;

    if (!needsWatch) {
      els.observacoesWrap.hidden = true;
      els.observacoes.required = false;
      els.observacoes.value = '';
      return;
    }

    els.observacoesWrap.hidden = false;
    const outro = watchModelSelects().some((select) => isOutroModelo(select.value))
      || isOutroModelo(els.smartwatchSelect?.value);
    els.observacoes.required = outro;
    if (els.observacoesLabelText) {
      els.observacoesLabelText.textContent = outro ? `${L('form.notesRequired')} *` : L('form.notesOptional');
    }
    const otherSelect = watchModelSelects().find((select) => isOutroModelo(select.value));
    const otherItem = otherSelect
      ? (window.STF_CART?.load() || []).find((item) => item.productId === otherSelect.dataset.productId)
      : null;
    const otherProduct = otherItem
      ? products.find((candidate) => candidate.id === otherItem.productId || candidate.slug === otherItem.productId) || otherItem
      : null;
    const band = otherProduct ? isSmartbandProduct(otherProduct) : cartDeviceKind() === 'smartband';
    els.observacoes.placeholder = outro
      ? L(band ? 'form.bandNotesPhRequired' : 'form.notesPhRequired')
      : L('form.notesPhOptional');
  }

  function cartLineName(item) {
    const p = products.find((x) => x.id === item.productId || x.slug === item.productId);
    if (p && window.STF_PELICULA) return window.STF_PELICULA.productLabel(p);
    return item.name;
  }

  function updateSensorWarn() {
    const el = els.smartwatchSensorWarn;
    if (!el) return;
    const cart = window.STF_CART?.load() || [];
    const mismatches = [];
    cart.forEach((item) => {
      const product = products.find((candidate) => candidate.id === item.productId || candidate.slug === item.productId)
        || item;
      const lensSensor = Number(product.sensorMm);
      if (item.aggregated || product.aggregated || !lensSensor) return;
      (item.models || []).forEach((watchModel) => {
        const watchSensor = Number(cfg?.smartwatchModelMeta?.[watchModel]?.sensorMm);
        if (watchSensor && Math.abs(watchSensor - lensSensor) > 0.5) {
          mismatches.push(L('form.sensorMismatch', { watch: watchSensor, lens: lensSensor }));
        }
      });
    });
    if (mismatches.length) {
      el.textContent = [...new Set(mismatches)].join(' ');
      el.hidden = false;
      return;
    }
    el.hidden = true;
    el.textContent = '';
  }

  function cartHasAggregated() {
    return (window.STF_CART?.load() || []).some((item) => {
      if (item.aggregated === true) return true;
      const p = products.find((x) => x.id === item.productId || x.slug === item.productId);
      return p?.aggregated === true;
    });
  }

  function isIntlDocumentShipping(opt) {
    const tipo = opt?.shipmentType ?? shippingInfo?.shipmentType;
    return isInternational && tipo === 'documento';
  }

  function renderPeliculaUpsell() {
    try {
      renderPeliculaUpsellUnsafe();
    } catch (err) {
      console.warn('pelicula upsell:', err);
    }
  }

  function renderPeliculaUpsellUnsafe() {
    const wrap = els.peliculaUpsell;
    if (!wrap || !window.STF_PELICULA) return;
    if (orderSidebarLocked) {
      wrap.hidden = true;
      wrap.innerHTML = '';
      return;
    }

    const needsWatch = window.STF_CART?.requiresSmartwatch();
    const watchModel = els.smartwatchSelect?.value || '';
    if (isInternational && (!shippingInfo || shippingInfo.shipmentType === 'documento')) {
      wrap.hidden = true;
      wrap.innerHTML = '';
      return;
    }
    if (!needsWatch || !watchModel || isOutroModelo(watchModel)) {
      wrap.hidden = true;
      wrap.innerHTML = '';
      return;
    }

    const inCart = new Set((window.STF_CART?.load() || []).map((i) => i.productId));
    const compatible = window.STF_PELICULA.findCompatible(watchModel, products, cfg?.smartwatchModelMeta)
      .filter((p) => !inCart.has(p.id));

    if (!compatible.length) {
      wrap.hidden = true;
      wrap.innerHTML = '';
      return;
    }

    const peliculas = compatible.filter((p) => window.STF_PELICULA.productType(p) !== 'pulseira');
    const pulseiras = compatible.filter((p) => window.STF_PELICULA.productType(p) === 'pulseira');
    const hasBoth = peliculas.length > 0 && pulseiras.length > 0;

    function renderCard(p) {
      const type = window.STF_PELICULA.productType(p);
      const addKey = type === 'pulseira' ? 'pulseira.add' : 'pelicula.add';
      const imgFull = resolveProductImage(p.image, p);
      const imgFallback = inferAggregatedImage(p);
      const title = window.STF_PELICULA.upsellShortLabel
        ? window.STF_PELICULA.upsellShortLabel(p)
        : window.STF_PELICULA.productLabel(p);
      const desc = window.STF_PELICULA.upsellShortDescription
        ? window.STF_PELICULA.upsellShortDescription(p)
        : '';
      return `
        <div class="pelicula-upsell-card" data-pelicula-id="${escapeHtml(p.id)}">
          ${renderZoomableThumb(imgFull, imgFull, title, imgFallback, 'pelicula-upsell-img-btn')}
          <div class="pelicula-upsell-info">
            <strong>${escapeHtml(title)}</strong>
            ${desc ? `<p class="pelicula-upsell-desc">${escapeHtml(desc)}</p>` : ''}
            <span class="pelicula-upsell-price">${formatCheckoutMoney(p.price, p)}</span>
          </div>
          <button type="button" class="pelicula-upsell-btn" data-pelicula-add="${escapeHtml(p.id)}" data-product-type="${escapeHtml(type)}">${escapeHtml(L(addKey))}</button>
        </div>
      `;
    }

    function renderSection(icon, labelKey, items) {
      if (!items.length) return '';
      const header = hasBoth
        ? `<h4 class="pelicula-upsell-section"><i class="fas ${icon}"></i> ${escapeHtml(L(labelKey))}</h4>`
        : '';
      return `${header}${items.map(renderCard).join('')}`;
    }

    wrap.hidden = false;
    wrap.innerHTML = `
      <h3 class="pelicula-upsell-title"><i class="fas fa-gift"></i> ${escapeHtml(L('agregados.upsellTitle'))}</h3>
      <p class="pelicula-upsell-hint">${escapeHtml(L('agregados.upsellHint'))}</p>
      ${renderSection('fa-shield-alt', 'agregados.sectionPelicula', peliculas)}
      ${renderSection('fa-clock', 'agregados.sectionPulseira', pulseiras)}
    `;

    wrap.querySelectorAll('[data-pelicula-add]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-pelicula-add');
        const p = products.find((x) => x.id === id || x.slug === id);
        if (!p || !window.STF_CART) return;
        if (isInternational && shippingInfo?.shipmentType === 'documento') {
          alert(L('alert.intlDocNoAggregated'));
          return;
        }
        if (p.aggregated && isInternational && (!shippingInfo || shippingInfo.shipmentType === 'documento')) {
          alert(L('alert.intlDocNoAggregated'));
          return;
        }
        window.STF_CART.add({
          ...p,
          image: resolveProductImage(p.image, p),
          name: window.STF_PELICULA.productLabel(p)
        }, 1);
        shippingCost = null;
        shippingInfo = null;
        shippingOptions = [];
        renderCartSidebar();
        updateSummary();
        quoteShipping();
        btn.disabled = true;
        const inCartKey = btn.getAttribute('data-product-type') === 'pulseira' ? 'pulseira.inCart' : 'pelicula.inCart';
        btn.textContent = L(inCartKey);
      });
    });
    bindProductZoom(wrap);
  }

  function seedCouponFromUrl() {
    const params = new URLSearchParams(location.search);
    const code = params.get('cupom') || params.get('coupon');
    if (!code || !els.couponInput) return;
    els.couponInput.value = code;
    const clean = location.pathname + (location.hash || '');
    history.replaceState({}, '', clean);
    applyCoupon();
  }

  function seedCartFromUrl() {
    const params = new URLSearchParams(location.search);
    const slug = params.get('produto');
    if (!slug) return false;
    const p = products.find((x) => x.slug === slug || x.id === slug);
    if (!p || window.STF_PELICULA?.isAggregated(p)) return false;
    // comprar=1 used to clear the cart and replace it with this SKU.
    // If the shopper already has items (Adicionar mais produtos), only add.
    if (!window.STF_CART.hasProduct?.(p)) {
      window.STF_CART.add(p, 1);
    }
    params.delete('produto');
    params.delete('comprar');
    const q = params.toString();
    history.replaceState({}, '', location.pathname + (q ? '?' + q : '') + (location.hash || ''));
    return true;
  }

  function resolveGrossProductTotal(data) {
    if (!data) return 0;
    const disc = Number(data.couponDiscount ?? data.desconto ?? 0) || 0;
    const pct = Number(data.couponPercent ?? 0) || 0;
    const sub = Number(data.subtotal ?? data.valorProdutoOriginal ?? data.valorProduto ?? 0);

    if (disc <= 0) return sub;
    if (pct > 0) {
      const impliedGross = Math.round((disc / (pct / 100)) * 100) / 100;
      if (Math.abs(sub - impliedGross) < 0.03) return sub;
      if (Math.abs(sub + disc - impliedGross) < 0.03) return impliedGross;
    }
    if (data.valorProdutoOriginal != null && Math.abs(Number(data.valorProdutoOriginal) - sub) > 0.01) {
      return Number(data.valorProdutoOriginal);
    }
    return Math.round((sub + disc) * 100) / 100;
  }

  function snapshotFromOrder(data) {
    const selfTest = !!(data.selfTestPix || data.selfTestPayPal || data.selfTestStripe || data.selfTestTester);
    const chargeCur = String(data.chargeCurrency || '').toUpperCase();
    const chargeAmt = data.chargeAmount != null ? Number(data.chargeAmount) : null;
    const intlChargeOk = /^(USD|EUR|SEK|NOK|PLN|GBP)$/.test(chargeCur);
    const useForeignTotal = chargeAmt != null && intlChargeOk
      && (selfTest || isIntlEmbeddedCheckout() || window.STF_MONEY?.isIntlHost?.());
    return {
      produto: data.produto || '',
      subtotal: resolveGrossProductTotal(data),
      desconto: data.couponDiscount ?? 0,
      frete: selfTest ? (data.freteOriginal ?? data.frete ?? 0) : (data.frete ?? 0),
      total: useForeignTotal ? (selfTest ? Math.max(0.01, chargeAmt) : chargeAmt) : (data.total ?? 0),
      totalCurrency: useForeignTotal ? chargeCur : 'BRL',
      totalOriginal: selfTest ? (data.totalOriginal ?? null) : null,
      couponPercent: data.couponPercent ?? null,
      selfTest
    };
  }

  function productTotalAfterCoupon() {
    const subtotal = cartSubtotal();
    const disc = appliedCoupon?.desconto || 0;
    return Math.max(0, subtotal - disc);
  }

  function clearAppliedCoupon(showMsg) {
    appliedCoupon = null;
    if (showMsg) showCouponMessage('', '');
    updateSummary();
    maybeRefreshShippingAfterCoupon();
  }

  function maybeRefreshShippingAfterCoupon() {
    try {
      if (isInternational) return;
      const cep = onlyDigits(els.cep?.value || '');
      if (cep.length === 8 && typeof quoteShipping === 'function') {
        quoteShipping();
      }
    } catch (_) { /* ignore */ }
  }

  function showCouponMessage(msg, type) {
    if (!els.couponMessage) return;
    els.couponMessage.textContent = msg || '';
    els.couponMessage.hidden = !msg;
    els.couponMessage.className = 'checkout-coupon-msg' + (type ? ` is-${type}` : '');
  }

  async function applyCoupon() {
    const code = String(els.couponInput?.value || '').trim();
    if (!code) {
      clearAppliedCoupon(false);
      showCouponMessage(L('coupon.empty'), 'error');
      return;
    }
    const base = apiBase();
    if (!base) {
      showCouponMessage(L('coupon.noApi'), 'error');
      return;
    }
    if (window.STF_CART?.isEmpty()) {
      showCouponMessage(L('alert.cartEmpty'), 'error');
      return;
    }
    els.btnApplyCoupon.disabled = true;
    showCouponMessage(L('coupon.validating'), '');
    try {
      const cartItems = window.STF_CART.load();
      const res = await fetch(base + '/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          items: cartItems.map((i) => ({
            productId: i.productId,
            qty: i.qty,
            models: Array.isArray(i.models) ? [...i.models] : []
          })),
          smartwatch: (cartItems.find((item) => item.requiresSmartwatch !== false)?.models || []).find(Boolean) || ''
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || L('coupon.invalid'));
      appliedCoupon = {
        code: data.code,
        percent: data.percent,
        desconto: data.desconto,
        label: data.label
      };
      if (els.couponInput) els.couponInput.value = data.code;
      showCouponMessage(L('coupon.applied', { pct: data.percent }), 'success');
      updateSummary();
      maybeRefreshShippingAfterCoupon();
    } catch (err) {
      appliedCoupon = null;
      showCouponMessage(err.message || L('coupon.invalid'), 'error');
      updateSummary();
      maybeRefreshShippingAfterCoupon();
    } finally {
      els.btnApplyCoupon.disabled = false;
    }
  }

  function refreshCouponAfterCartChange() {
    if (!appliedCoupon?.code) return;
    const savedCode = appliedCoupon.code;
    if (els.couponInput) els.couponInput.value = savedCode;
    applyCoupon();
  }

  function updateSidebarTitle() {
    const titleEl = document.querySelector('.cart-sidebar-title');
    if (!titleEl) return;
    const key = orderSidebarLocked ? 'cart.orderTitle' : 'cart.title';
    const icon = orderSidebarLocked ? 'fa-receipt' : 'fa-shopping-cart';
    titleEl.innerHTML = `<i class="fas ${icon}"></i> ${escapeHtml(L(key))}`;
  }

  function renderLockedSidebar() {
    if (!els.cartSidebar) return;
    const snap = orderSidebarSnapshot;
    updateSidebarTitle();
    if (snap?.items?.length) {
      els.cartSidebar.innerHTML = snap.items.map((item) => {
        const catalog = products.find((x) => x.id === item.productId || x.slug === item.productId);
        const lineProduct = catalog || item;
        const imgFull = resolveProductImage(item.image, lineProduct);
        const lineName = cartLineName(item);
        const thumb = item.aggregated
          ? renderZoomableThumb(imgFull, imgFull, lineName, imgFull, 'cart-line-img-btn')
          : `<img src="${escapeHtml(imgFull)}" alt="" class="cart-line-img" loading="lazy" onerror="this.onerror=null;this.src='/images/brand/sensortattoofix.jpg'">`;
        const qtyLabel = item.qty > 1
          ? `${item.qty} × ${formatCheckoutMoney(item.price, lineProduct)}`
          : formatCheckoutMoney(item.price, lineProduct);
        return `
        <div class="cart-line cart-line-locked">
          ${thumb}
          <div class="cart-line-info">
            <strong>${escapeHtml(lineName)}</strong>
            <span class="cart-line-price">${formatCheckoutMoney(item.price * item.qty, lineProduct)}</span>
            <span class="cart-line-qty-label">${escapeHtml(qtyLabel)}</span>
            ${cartModelSummaryHtml(item)}
          </div>
        </div>`;
      }).join('');
      bindProductZoom(els.cartSidebar);
    } else if (snap?.produto) {
      els.cartSidebar.innerHTML = `<p class="cart-order-produto">${escapeHtml(snap.produto)}</p>`;
    } else {
      els.cartSidebar.innerHTML = '';
    }
    if (snap) {
      els.summaryProduct.textContent = formatCheckoutMoney(resolveGrossProductTotal(snap), null, 'cart-products');
      const disc = snap.desconto ?? 0;
      if (els.summaryDiscountRow) {
        els.summaryDiscountRow.hidden = !disc;
        if (disc) {
          const pct = snap.couponPercent;
          els.summaryDiscountLabel.textContent = pct != null
            ? L('coupon.discountLabel', { pct })
            : L('summary.discount');
          els.summaryDiscount.textContent = '−' + formatCheckoutMoney(disc, null, 'cart-products');
        } else if (els.summaryDiscount) {
          els.summaryDiscount.textContent = '—';
        }
      }
      els.summaryShipping.textContent = formatCheckoutMoney(snap.frete ?? 0, null, 'shipping');
      const totalEl = els.summaryTotal;
      const totalCurrency = (snap.totalCurrency === 'USD' || snap.totalCurrency === 'EUR' || snap.totalCurrency === 'SEK' || snap.totalCurrency === 'NOK')
        ? snap.totalCurrency
        : 'BRL';
      if (totalEl) {
        if (snap.totalCurrency && snap.totalCurrency !== 'BRL') {
          totalEl.textContent = formatChargeMoney(snap.total, snap.totalCurrency);
        } else {
          const frete = Number(snap.frete ?? 0) || 0;
          const gross = resolveGrossProductTotal(snap);
          const after = Math.max(0, gross - (disc || 0));
          totalEl.textContent = formatCheckoutMoney(after + frete, null, 'cart-total');
        }
        totalEl.closest('.summary-row')?.classList.toggle('is-self-test', !!snap.selfTest);
      }
      let selfTestNote = els.checkoutSidebar?.querySelector('.checkout-self-test-note');
      if (snap.selfTest) {
        if (!selfTestNote) {
          selfTestNote = document.createElement('p');
          selfTestNote.className = 'checkout-self-test-note';
          totalEl?.closest('.checkout-summary')?.appendChild(selfTestNote);
        }
        const payLabel = formatSnapshotMoney(
          (snap.totalCurrency && snap.totalCurrency !== 'BRL') ? (snap.total ?? 0.01) : (snap.total ?? 0),
          totalCurrency
        );
        const ref = snap.totalOriginal != null
          ? (isInternational || window.STF_MONEY?.isIntlHost?.()
            ? formatCheckoutMoney(snap.totalOriginal)
            : formatBRL(snap.totalOriginal))
          : null;
        selfTestNote.textContent = ref
          ? L('selfTest.summaryRef', { ref, pay: payLabel })
          : L('selfTest.summaryPay', { pay: payLabel });
        selfTestNote.hidden = false;
      } else if (selfTestNote) {
        selfTestNote.hidden = true;
      }
    }
    if (els.checkoutCoupon) els.checkoutCoupon.hidden = true;
  }

  function lockCheckoutSidebar(snapshot) {
    saveCheckoutCartBackup();
    orderSidebarLocked = true;
    if (snapshot) orderSidebarSnapshot = snapshot;
    els.checkoutSidebar?.classList.add('checkout-sidebar-locked');
    if (els.peliculaUpsell) {
      els.peliculaUpsell.hidden = true;
      els.peliculaUpsell.innerHTML = '';
    }
    window.STF_CART?.clear();
    window.STF_CART?.initBadges?.();
    renderLockedSidebar();
  }

  const CHECKOUT_CART_BACKUP_KEY = 'stf_checkout_cart_backup';
  /** Survives Back from Stripe/PayPal UI so Pay reuses the same pending order (no triple sales). */
  const PENDING_CHECKOUT_ORDER_KEY = 'stf_pending_checkout_order';

  function saveCheckoutCartBackup() {
    if (!window.STF_CART) return;
    try {
      const items = window.STF_CART.load();
      if (items.length) {
        sessionStorage.setItem(CHECKOUT_CART_BACKUP_KEY, JSON.stringify(items));
      }
    } catch (_) { /* ignore */ }
  }

  function rememberPendingCheckoutOrder(orderId, accessToken) {
    if (!orderId || !accessToken) return;
    const payload = { orderId: String(orderId), accessToken: String(accessToken), at: Date.now() };
    try { sessionStorage.setItem(PENDING_CHECKOUT_ORDER_KEY, JSON.stringify(payload)); } catch (_) { /* ignore */ }
  }

  function readPendingCheckoutOrder() {
    try {
      const raw = sessionStorage.getItem(PENDING_CHECKOUT_ORDER_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data?.orderId || !data?.accessToken) return null;
      // Ignore stale leftovers (>24h) so a later purchase is not forced onto an old pending.
      if (data.at && Date.now() - Number(data.at) > 24 * 3600 * 1000) {
        sessionStorage.removeItem(PENDING_CHECKOUT_ORDER_KEY);
        return null;
      }
      return { orderId: String(data.orderId), accessToken: String(data.accessToken) };
    } catch (_) {
      return null;
    }
  }

  function clearPendingCheckoutOrder() {
    try { sessionStorage.removeItem(PENDING_CHECKOUT_ORDER_KEY); } catch (_) { /* ignore */ }
  }

  function restoreCartFromBackup() {
    const raw = sessionStorage.getItem(CHECKOUT_CART_BACKUP_KEY);
    sessionStorage.removeItem(CHECKOUT_CART_BACKUP_KEY);
    if (!raw || !window.STF_CART) return false;
    try {
      const items = JSON.parse(raw);
      if (!Array.isArray(items) || !items.length) return false;
      window.STF_CART.clear();
      items.forEach((item) => window.STF_CART.add(item, item.qty));
      return true;
    } catch {
      return false;
    }
  }

  function unlockCheckoutSidebar() {
    orderSidebarLocked = false;
    orderSidebarSnapshot = null;
    els.checkoutSidebar?.classList.remove('checkout-sidebar-locked');
    updateSidebarTitle();
  }

  function applyOrderShippingState(order) {
    if (!order || order.frete == null) return;
    if (order.paisCode && els.paisCode) {
      isInternational = order.paisCode !== 'BR';
      els.paisCode.value = order.paisCode;
      if (els.addressBr) els.addressBr.hidden = isInternational;
      if (els.addressIntl) els.addressIntl.hidden = !isInternational;
      if (els.summaryShippingLabel) {
        els.summaryShippingLabel.textContent = isInternational ? L('summary.shippingIntl') : L('summary.shipping');
      }
      updatePaymentOptionsForCountry();
      updateCpfLabel();
    }
    shippingCost = Number(order.frete);
    shippingInfo = {
      service: order.shippingService || 'Frete',
      price: shippingCost,
      methodId: order.shippingMethodId || null,
      serviceCode: order.shippingServiceCode || null
    };
  }

  async function fetchOrderForResume(orderId, accessToken) {
    const base = apiBase();
    if (!base || !orderId || !accessToken) return null;
    try {
      const res = await fetch(
        `${base}/orders/${encodeURIComponent(orderId)}?token=${encodeURIComponent(accessToken)}`,
        { cache: 'no-store' }
      );
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }

  function resetIntlEmbeddedPayUi() {
    intlPayMounted = false;
    try { window.STF_INTL_PAY?.clearPayPalDom?.(); } catch (_) { /* ok */ }
    const stripeMount = document.getElementById('stripe-payment-element');
    if (stripeMount) stripeMount.innerHTML = '';
    const stripeConfirm = document.getElementById('btn-stripe-confirm');
    if (stripeConfirm) {
      stripeConfirm.hidden = true;
      stripeConfirm.disabled = false;
      stripeConfirm.onclick = null;
    }
    const stripeLink = document.getElementById('stripe-redirect-link');
    if (stripeLink) {
      stripeLink.hidden = true;
      stripeLink.removeAttribute('href');
    }
    const paypalLink = document.getElementById('paypal-redirect-link');
    if (paypalLink) {
      paypalLink.hidden = true;
      paypalLink.removeAttribute('href');
    }
    document.getElementById('intl-embedded-pay')?.setAttribute('hidden', '');
    document.getElementById('intl-stripe-wrap')?.setAttribute('hidden', '');
    document.getElementById('intl-paypal-wrap')?.setAttribute('hidden', '');
    document.getElementById('payment-notice-intl')?.removeAttribute('hidden');
    document.getElementById('payment-options-intl')?.removeAttribute('hidden');
  }

  async function restoreCheckoutAfterPaymentAbort(orderId, accessToken) {
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
    resetIntlEmbeddedPayUi();
    unlockCheckoutSidebar();
    const orderData = await fetchOrderForResume(orderId, accessToken);
    let restored = restoreCartFromBackup();
    if (!restored && orderData?.items?.length) {
      window.STF_CART.clear();
      orderData.items.forEach((item) => window.STF_CART.add(item, item.qty));
      restored = true;
    }
    if (!restored || window.STF_CART?.isEmpty()) return false;
    if (orderData) applyOrderShippingState(orderData);
    renderCartSidebar();
    renderPeliculaUpsell();
    updateSummary();
    updateSmartwatchVisibility();
    updateContinueButtonVisibility();
    els.btnPay.disabled = false;
    setPayBtnLabel('btn.pay');
    showStep(2);
    return true;
  }

  /** Back from Stripe/PayPal embedded UI — restore cart wiped by lockCheckoutSidebar. */
  async function goBackFromCheckout() {
    if (intlPayMounted || orderSidebarLocked) {
      const pending = readPendingCheckoutOrder();
      // Keep pending orderId in sessionStorage — next Pay must reuse it, not POST /orders again.
      const restored = await restoreCheckoutAfterPaymentAbort(pending?.orderId, pending?.accessToken);
      if (!restored) {
        // Backup missing: still unlock UI so the user is not stuck.
        resetIntlEmbeddedPayUi();
        unlockCheckoutSidebar();
        renderCartSidebar();
        updateSummary();
        showStep(1);
        if (window.STF_CART?.isEmpty()) alert(L('alert.cartEmpty'));
        return;
      }
      try { await window.STF_INTL_PAY?.initUi?.(); } catch (_) { /* ok */ }
      return;
    }
    showStep(1);
  }

  function renderCheckoutKitAlbum() {
    // Always hidden — cart now shows product thumbnails inline; big album is redundant.
    const mount = document.getElementById('checkout-product-album');
    if (mount) { mount.hidden = true; mount.innerHTML = ''; }
  }

  function cartModelSummaryContent(item) {
    const counts = new Map();
    (Array.isArray(item.models) ? item.models : []).forEach((model) => {
      const name = String(model || '').trim();
      if (name) counts.set(name, (counts.get(name) || 0) + 1);
    });
    return [...counts]
      .map(([model, quantity]) => `${quantity}× ${escapeHtml(model)}`)
      .join('<br>');
  }

  function cartModelSummaryHtml(item) {
    const content = cartModelSummaryContent(item);
    return content ? `<small class="cart-line-models">${content}</small>` : '';
  }

  function renderCartSidebar() {
    if (orderSidebarLocked) {
      renderLockedSidebar();
      return;
    }
    els.cartSidebar = document.getElementById('cart-sidebar-items') || els.cartSidebar;
    if (!els.cartSidebar || !window.STF_CART) return;
    const items = window.STF_CART.load();
    renderCheckoutKitAlbum();
    if (!items.length) {
      els.cartSidebar.innerHTML = `<p class="conta-empty">${escapeHtml(L('cart.empty'))}</p>`;
      return;
    }
    els.cartSidebar.innerHTML = items.map((item) => {
      const catalog = products.find((x) => x.id === item.productId || x.slug === item.productId);
      const lineProduct = catalog || item;
      const imgFull = resolveProductImage(item.image, lineProduct);
      const lineName = cartLineName(item);
      const thumb = item.aggregated
        ? renderZoomableThumb(imgFull, imgFull, lineName, imgFull, 'cart-line-img-btn')
        : `<img src="${escapeHtml(imgFull)}" alt="" class="cart-line-img" loading="lazy" onerror="this.onerror=null;this.src='/images/brand/sensortattoofix.jpg'">`;
      return `
      <div class="cart-line" data-product-id="${escapeHtml(item.productId)}">
        ${thumb}
        <div class="cart-line-info">
          <strong>${escapeHtml(cartLineName(item))}</strong>
          <span class="cart-line-price">${formatCheckoutMoney(item.price, lineProduct)}</span>
          ${cartModelSummaryHtml(item)}
          <div class="cart-qty" role="group" aria-label="${escapeHtml(L('cart.qty'))}">
            <button type="button" class="cart-qty-btn" data-delta="-1" aria-label="${escapeHtml(L('cart.decrease'))}">−</button>
            <span class="cart-qty-val">${item.qty}</span>
            <button type="button" class="cart-qty-btn" data-delta="1" aria-label="${escapeHtml(L('cart.increase'))}">+</button>
          </div>
        </div>
        <button type="button" class="cart-remove" title="${escapeHtml(L('cart.remove'))}" aria-label="${escapeHtml(L('cart.remove'))}">&times;</button>
      </div>`;
    }).join('');

    bindProductZoom(els.cartSidebar);

    els.cartSidebar.querySelectorAll('.cart-line').forEach((row) => {
      const id = row.getAttribute('data-product-id');
      row.querySelector('.cart-remove')?.addEventListener('click', () => {
        window.STF_CART.remove(id);
        if (window.STF_CART.isEmpty()) {
          window.location.href = lojaHref();
          return;
        }
        shippingCost = null;
        shippingInfo = null;
        shippingOptions = [];
        renderCartSidebar();
        updateSmartwatchVisibility();
        refreshCouponAfterCartChange();
        updateSummary();
        quoteShipping();
      });
      row.querySelectorAll('.cart-qty-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const delta = Number(btn.getAttribute('data-delta'));
          const current = window.STF_CART.load().find((i) => i.productId === id);
          const p = products.find((x) => x.id === id || x.slug === id);
          window.STF_CART.setQty(id, (current?.qty || 1) + delta, p);
          if (window.STF_CART.isEmpty()) {
            window.location.href = lojaHref();
            return;
          }
          shippingCost = null;
          shippingInfo = null;
          shippingOptions = [];
          renderCartSidebar();
          updateSmartwatchVisibility();
          refreshCouponAfterCartChange();
          updateSummary();
          quoteShipping();
        });
      });
    });
    updateSmartwatchVisibility();
    renderPeliculaUpsell();
    updateSensorWarn();
  }

  async function loadCustomerSession() {
    if (!window.STF_ACCOUNT) return;
    await window.STF_ACCOUNT.refreshSession();
    renderCheckoutAccountUI();
  }

  function prefillCustomer(user) {
    const u = user || getCustomerUser();
    if (!u || !els.form) return;
    const f = els.form;
    if (f.nome) f.nome.value = u.nome || '';
    if (f.email) f.email.value = u.email || '';
    if (f.telefone) f.telefone.value = u.telefone || '';
    if (f.cpf && u.cpf) f.cpf.value = u.cpf;
    const a = u.address;
    if (a) {
      if (f.cep && a.cep) f.cep.value = maskCep(a.cep);
      if (f.rua && a.rua) f.rua.value = a.rua;
      if (f.numero && a.numero) f.numero.value = a.numero;
      if (f.complemento && a.complemento) f.complemento.value = a.complemento;
      if (f.bairro && a.bairro) f.bairro.value = a.bairro;
      if (f.cidade && a.cidade) f.cidade.value = a.cidade;
      if (f.uf && a.uf) f.uf.value = a.uf;
    }
    scheduleQuoteShippingIfReady();
  }

  const SMARTBAND_PRODUCT_RE = /smartband/i;
  const SMARTBAND_MODEL_RE = /\b((smart\s*)?band|mi\s*band|honor\s*band|huawei\s*band|amazfit\s*band|galaxy\s*fit|vivosmart|v[ií]vofit|fitbit\s*(charge|inspire|ace|luxe|air))\b/i;

  function isSmartbandProduct(p) {
    if (!p) return false;
    const type = String(p.deviceType || p.watchKind || '').toLowerCase();
    if (type === 'smartband' || type === 'band') return true;
    if (type === 'smartwatch' || type === 'watch') return false;
    const hay = [p.id, p.slug, p.productId, p.name, p.nameEn, p.nameIt].filter(Boolean).join(' ');
    return SMARTBAND_PRODUCT_RE.test(hay);
  }

  function catalogEntryKind(row) {
    if (!row) return 'smartwatch';
    if (typeof row === 'object') {
      if (Array.isArray(row.kinds) && row.kinds.length) {
        const kinds = row.kinds.map((kind) => String(kind).toLowerCase());
        if (kinds.some((kind) => kind === 'band' || kind === 'smartband')) return 'smartband';
        if (kinds.some((kind) => kind === 'watch' || kind === 'smartwatch')) return 'smartwatch';
      }
      const type = String(row.kind || row.deviceType || '').toLowerCase();
      if (type === 'band' || type === 'smartband') return 'smartband';
      if (type === 'watch' || type === 'smartwatch') return 'smartwatch';
    }
    const label = typeof row === 'string'
      ? row
      : [row.label, row.model].filter(Boolean).join(' ');
    return SMARTBAND_MODEL_RE.test(String(label || '')) ? 'smartband' : 'smartwatch';
  }

  function catalogRowMatchesKind(row, kind) {
    if (!row || !kind || kind === 'all') return true;
    if (typeof row === 'object' && Array.isArray(row.kinds) && row.kinds.length) {
      return row.kinds.some((value) => ['band', 'smartband'].includes(String(value).toLowerCase())
        ? kind === 'smartband'
        : (['watch', 'smartwatch'].includes(String(value).toLowerCase()) && kind === 'smartwatch'));
    }
    return catalogEntryKind(row) === kind;
  }

  function cartDeviceKind() {
    const cart = window.STF_CART?.load() || [];
    let sawBand = false;
    let sawWatch = false;
    cart.forEach((item) => {
      if (item?.aggregated) return;
      const p = products.find((x) => x.id === item.productId || x.slug === item.productId || x.slug === item.slug)
        || item;
      if (!p || p.aggregated || p.requiresSmartwatch === false) return;
      if (isSmartbandProduct(p)) sawBand = true;
      else sawWatch = true;
    });
    if (sawBand && !sawWatch) return 'smartband';
    if (sawWatch && !sawBand) return 'smartwatch';
    return 'all';
  }

  function updateWatchBlockCopy() {
    const kind = cartDeviceKind();
    const hint = document.getElementById('smartwatch-hint');
    if (hint) hint.textContent = kind === 'smartband' ? L('form.bandHint') : L('form.watchHint');
    if (els.checkoutWatchBlock) {
      els.checkoutWatchBlock.dataset.deviceKind = kind;
    }
  }

  function smartwatchBrandOf(model) {
    const m = String(model || '');
    // Single sentinel — never leak "__outro__" into optgroup / brand filter UI.
    if (!m || m === OUTRO_MODELO || isOutroModelo(m)) return '__other__';
    if (m.startsWith('Apple')) return 'Apple';
    if (m.startsWith('Samsung')) return 'Samsung';
    if (m.startsWith('Garmin')) return 'Garmin';
    if (m.startsWith('Amazfit')) return 'Amazfit';
    if (m.startsWith('Xiaomi') || m.startsWith('Redmi')) return 'Xiaomi';
    if (m.startsWith('Huawei')) return 'Huawei';
    if (m.startsWith('Google') || m.startsWith('Pixel')) return 'Google';
    if (m.startsWith('Mobvoi') || m.startsWith('TicWatch')) return 'Mobvoi';
    if (m.startsWith('Fitbit')) return 'Fitbit';
    if (m.startsWith('Polar')) return 'Polar';
    if (m.startsWith('Honor')) return 'Honor';
    if (m.startsWith('Whoop')) return 'Whoop';
    if (m.startsWith('Oura')) return 'Oura';
    if (m.startsWith('Realme')) return 'Realme';
    if (m.startsWith('Oppo')) return 'Oppo';
    if (m.startsWith('OnePlus')) return 'OnePlus';
    if (m.startsWith('Misfit')) return 'Misfit';
    if (m.startsWith('Jawbone')) return 'Jawbone';
    if (m.startsWith('Withings')) return 'Withings';
    if (m.startsWith('Suunto')) return 'Suunto';
    if (m.startsWith('Coros')) return 'Coros';
    return L('watch.groupOthers');
  }

  function smartwatchGroup(model) {
    return smartwatchBrandOf(model);
  }

  function brandGroupLabel(brand) {
    if (brand === '__other__' || brand === '__outro__') return L('watch.otherBrand');
    return brand;
  }

  function watchModelSelects() {
    return [...(els.watchModelFields?.querySelectorAll('.checkout-watch-model-select') || [])];
  }

  function ensureWatchModelMount() {
    if (els.watchModelFields?.isConnected) return els.watchModelFields;
    const legacyFields = els.checkoutWatchBlock?.querySelector('.checkout-watch-fields');
    if (!legacyFields) return null;
    const mount = document.createElement('div');
    mount.className = 'checkout-watch-models';
    mount.id = 'checkout-watch-models';
    mount.setAttribute('role', 'group');
    mount.setAttribute('aria-describedby', 'smartwatch-hint smartwatch-error');
    legacyFields.before(mount);
    legacyFields.hidden = true;
    els.checkoutWatchBlock?.classList.add('checkout-watch-block--per-product');
    els.watchModelFields = mount;
    return mount;
  }

  function modelsForDeviceKind(src, kind) {
    const models = new Set();
    const catalogLabels = new Set();
    const catalog = src?.smartwatchCatalog;
    if (catalog && typeof catalog === 'object') {
      Object.values(catalog).forEach((rows) => {
        (Array.isArray(rows) ? rows : []).forEach((row) => {
          const label = String(typeof row === 'string' ? row : row?.label || row?.model || '').trim();
          if (!label || row?._brandPlaceholder) return;
          catalogLabels.add(label);
          if (catalogRowMatchesKind(row, kind)) models.add(label);
        });
      });
    }
    (src?.smartwatchModels || []).forEach((model) => {
      const label = String(typeof model === 'object' ? model.label || model.model : model || '').trim();
      if (label && !catalogLabels.has(label) && catalogEntryKind(model) === kind) models.add(label);
    });
    models.add(OUTRO_MODELO);
    return [...models].filter(Boolean);
  }

  function setLegacyWatchValue(model) {
    if (els.smartwatchSelect) {
      if (model && ![...els.smartwatchSelect.options].some((option) => option.value === model)) {
        els.smartwatchSelect.add(new Option(model, model));
      }
      els.smartwatchSelect.value = model || '';
    }
    if (els.smartwatchBrandSelect) {
      const brand = model ? smartwatchBrandOf(model) : '';
      els.smartwatchBrandSelect.value = [...els.smartwatchBrandSelect.options].some((option) => option.value === brand)
        ? brand
        : '';
    }
  }

  function renderWatchModelFields() {
    const mount = ensureWatchModelMount();
    if (!mount) return;
    const src = cfg || window.CHECKOUT_CONFIG;
    const lines = (window.STF_CART?.load() || []).map((item) => {
      const product = products.find((candidate) => candidate.id === item.productId || candidate.slug === item.productId || candidate.slug === item.slug)
        || item;
      return { item, product };
    }).filter(({ item, product }) => item.requiresSmartwatch !== false && product.requiresSmartwatch !== false);

    mount.replaceChildren();
    const firstModel = lines.flatMap(({ item }) => item.models || []).find(Boolean) || '';
    setLegacyWatchValue(firstModel);

    lines.forEach(({ item, product }) => {
      const kind = isSmartbandProduct(product) ? 'smartband' : 'smartwatch';
      const models = modelsForDeviceKind(src, kind);
      const section = document.createElement('section');
      section.className = 'checkout-watch-product';
      section.setAttribute('aria-label', `${cartLineName(item)} — ${item.qty}×`);
      const title = document.createElement('h4');
      title.textContent = `${cartLineName(item)} — ${item.qty}×`;
      section.appendChild(title);

      const fields = document.createElement('div');
      fields.className = 'checkout-watch-fields';
      for (let index = 0; index < item.qty; index += 1) {
        const label = document.createElement('label');
        label.className = 'checkout-watch-label';
        const caption = document.createElement('span');
        caption.textContent = `${L('form.watchModel')} ${index + 1}`;
        label.appendChild(caption);

        const select = document.createElement('select');
        select.className = 'checkout-watch-model-select';
        select.dataset.productId = item.productId;
        select.dataset.modelIndex = String(index);
        select.required = true;
        select.setAttribute('aria-label', `${cartLineName(item)} — ${L('form.watchModel')} ${index + 1}`);
        const placeholder = document.createElement('option');
        placeholder.value = '';
        placeholder.textContent = kind === 'smartband' ? L('form.bandSelect') : L('form.watchSelect');
        select.appendChild(placeholder);

        const groups = new Map();
        models.forEach((model) => {
          const brand = isOutroModelo(model) ? '__other__' : smartwatchGroup(model);
          if (!groups.has(brand)) groups.set(brand, []);
          groups.get(brand).push(model);
        });
        groups.forEach((groupModels, brand) => {
          const group = document.createElement('optgroup');
          group.label = brandGroupLabel(brand);
          groupModels.forEach((model) => {
            const option = document.createElement('option');
            option.value = model;
            option.textContent = isOutroModelo(model)
              ? L('watch.otherModel')
              : localizeWatchModelLabel(model);
            group.appendChild(option);
          });
          select.appendChild(group);
        });
        select.value = String(item.models?.[index] || '');
        label.appendChild(select);
        enhanceModelSelect(select);
        fields.appendChild(label);
      }
      section.appendChild(fields);
      mount.appendChild(section);
    });
  }

  /** Searchable model picker over a native <select> (keeps form value in sync). */
  function enhanceModelSelect(select) {
    if (!select || select.dataset.pickerReady === '1') return;
    select.dataset.pickerReady = '1';
    select.classList.add('checkout-watch-model-select--native');

    const wrap = document.createElement('div');
    wrap.className = 'model-picker';
    select.parentNode.insertBefore(wrap, select);
    wrap.appendChild(select);

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'model-picker-trigger';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');

    const panel = document.createElement('div');
    panel.className = 'model-picker-panel';
    panel.hidden = true;

    const brandFilter = document.createElement('select');
    brandFilter.className = 'model-picker-brand';
    brandFilter.setAttribute('aria-label', L('store.modelBrandFilter'));
    const allOpt = document.createElement('option');
    allOpt.value = '';
    allOpt.textContent = L('store.modelBrandAll');
    brandFilter.appendChild(allOpt);
    const brandNames = [...select.querySelectorAll('optgroup')]
      .map((g) => brandGroupLabel(g.label))
      .filter(Boolean);
    // Dedupe after normalizing sentinels (__outro__/__other__ → translated label)
    [...new Set(brandNames)].forEach((name) => {
      const o = document.createElement('option');
      o.value = name;
      o.textContent = name;
      brandFilter.appendChild(o);
    });
    if (brandNames.length > 1) panel.appendChild(brandFilter);

    const search = document.createElement('input');
    search.type = 'search';
    search.className = 'model-picker-search';
    search.placeholder = L('store.modelSearch');
    search.setAttribute('autocomplete', 'off');
    search.setAttribute('aria-label', L('store.modelSearch'));

    const list = document.createElement('ul');
    list.className = 'model-picker-list';
    list.setAttribute('role', 'listbox');

    panel.appendChild(search);
    panel.appendChild(list);
    wrap.appendChild(trigger);
    wrap.appendChild(panel);

    function selectedLabel() {
      const opt = select.selectedOptions?.[0];
      if (opt && opt.value) return opt.textContent;
      const ph = select.querySelector('option[value=""]');
      return (ph && ph.textContent) || L('store.modelPick');
    }

    function syncTrigger() {
      const has = !!select.value;
      trigger.textContent = selectedLabel();
      trigger.classList.toggle('is-placeholder', !has);
      trigger.classList.toggle('is-invalid', select.classList.contains('invalid') && !has);
    }

    function closePanel() {
      panel.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
      wrap.classList.remove('is-open');
    }

    function openPanel() {
      panel.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      wrap.classList.add('is-open');
      search.value = '';
      renderList();
      requestAnimationFrame(() => search.focus());
    }

    function renderList() {
      const q = String(search.value || '').trim().toLowerCase();
      const brand = String(brandFilter.value || '');
      list.innerHTML = '';
      const groups = [...select.querySelectorAll('optgroup')];
      const flat = groups.length
        ? groups
        : [{ label: '', options: [...select.querySelectorAll('option')].filter((o) => o.value) }];

      let matched = 0;
      flat.forEach((group) => {
        const groupLabel = group.label || '';
        if (brand && groupLabel && groupLabel !== brand) return;
        const options = [...(group.options || group.querySelectorAll?.('option') || [])]
          .filter((o) => o.value);
        const hits = options.filter((opt) => {
          const text = opt.textContent || opt.value;
          const loc = localizeWatchModelLabel(opt.value);
          if (!q) return true;
          return text.toLowerCase().includes(q)
            || opt.value.toLowerCase().includes(q)
            || loc.toLowerCase().includes(q);
        });
        if (!hits.length) return;
        if (groupLabel) {
          const header = document.createElement('li');
          header.className = 'model-picker-group';
          header.textContent = groupLabel;
          header.setAttribute('aria-hidden', 'true');
          list.appendChild(header);
        }
        hits.forEach((opt) => {
          const text = opt.textContent || localizeWatchModelLabel(opt.value);
          const li = document.createElement('li');
          li.setAttribute('role', 'option');
          li.className = 'model-picker-option';
          li.dataset.value = opt.value;
          li.textContent = text;
          if (opt.value === select.value) {
            li.setAttribute('aria-selected', 'true');
            li.classList.add('is-selected');
          }
          li.addEventListener('click', () => {
            select.value = opt.value;
            select.classList.remove('invalid');
            select.dispatchEvent(new Event('change', { bubbles: true }));
            syncTrigger();
            closePanel();
          });
          list.appendChild(li);
          matched += 1;
        });
      });
      if (!matched) {
        const empty = document.createElement('li');
        empty.className = 'model-picker-empty';
        empty.textContent = '—';
        list.appendChild(empty);
      }
    }

    trigger.addEventListener('click', () => {
      if (panel.hidden) openPanel();
      else closePanel();
    });
    search.addEventListener('input', () => renderList());
    brandFilter.addEventListener('change', () => {
      search.value = '';
      renderList();
      search.focus();
    });
    document.addEventListener('click', (ev) => {
      if (!wrap.contains(ev.target)) closePanel();
    });
    select.addEventListener('change', syncTrigger);
    syncTrigger();
  }

  function intlCountryLocale() {
    if (!isIntlCheckoutShell()) return 'pt-BR';
    const lang = checkoutLocale();
    const map = {
      en: 'en', it: 'it', de: 'de', es: 'es', pl: 'pl', sl: 'sl',
      fr: 'fr', nl: 'nl', sv: 'sv', no: 'nb', fi: 'fi'
    };
    return map[lang] || 'en';
  }

  function intlCountryLabel(code, ptLabel) {
    if (!isLocalizedSite()) return ptLabel || code;
    try {
      const dn = new Intl.DisplayNames([intlCountryLocale()], { type: 'region' });
      return dn.of(code) || ptLabel || code;
    } catch {
      return ptLabel || code;
    }
  }

  /** País ISO default no checkout INT conforme idioma da página (ES→ES, …). */
  function countrySelectTouched() {
    return !!(window.__stfCountryUserTouched || els.paisCode?.dataset?.stfUserTouched === '1');
  }

  function markCountrySelectTouched() {
    window.__stfCountryUserTouched = true;
    if (els.paisCode) els.paisCode.dataset.stfUserTouched = '1';
  }

  function applyLangDefaultCountrySelect() {
    if (!isIntlCheckoutShell() || orderSidebarLocked || !els.paisCode) return;
    if (els.paisCode.options.length < 2) return;
    // Não sobrescrever se o usuário já escolheu (race com boot async / retries).
    if (countrySelectTouched()) {
      updatePhoneField();
      return;
    }
    const def = defaultIntlCountry();
    if (!def) return;
    if (![...els.paisCode.options].some((o) => o.value === def)) return;
    const cur = String(els.paisCode.value || '').trim();
    // Só aplica default quando vazio/BR — nunca força de volta (ex.: FI → US).
    if (!cur || cur === 'BR') {
      els.paisCode.dataset.stfProgrammatic = '1';
      els.paisCode.value = def;
      delete els.paisCode.dataset.stfProgrammatic;
      toggleAddressForm();
    } else {
      updatePhoneField();
    }
  }

  function defaultIntlCountry() {
    if (window.STF_PAGE_LANG?.defaultCountryForLang) {
      return window.STF_PAGE_LANG.defaultCountryForLang();
    }
    const lang = (
      window.STF_I18N?.getLang?.()
      || document.documentElement.lang
      || ''
    ).toLowerCase().slice(0, 2);
    const map = {
      pt: 'BR', en: 'US', it: 'IT', de: 'DE', es: 'ES', pl: 'PL', sl: 'SI',
      fr: 'FR', nl: 'NL', sv: 'SE', no: 'NO', fi: 'FI'
    };
    return map[lang] || null;
  }

  async function fetchVisitorCountryCode() {
    const base = apiBase() || (window.CONFIG_BOOTSTRAP?.configApiUrl || '').replace(/\/$/, '');
    if (!base) return null;
    try {
      const res = await fetch(`${base}/visitor/geo`, { cache: 'no-store' });
      if (!res.ok) return null;
      const data = await res.json();
      const code = String(data.country || '').trim().toUpperCase();
      if (!code || code === 'XX' || code === 'T1' || code === 'OTHER') return null;
      return code;
    } catch {
      return null;
    }
  }

  async function resolveDefaultCheckoutCountry() {
    // .com.br (mercado BR): sempre Brasil no primeiro load.
    // Se o cara trocar pra EUA/outro país no select, aí sim dólar/moeda estrangeira.
    if (!isIntlCheckoutShell()) return 'BR';
    // Shell intl (.com /en/it/…): idioma da página, depois geo, depois US.
    const fromLang = defaultIntlCountry();
    if (fromLang) return fromLang;
    const geo = await fetchVisitorCountryCode();
    if (geo && geo !== 'BR') return geo;
    return 'US';
  }

  async function initializeLocalizedCheckout() {
    if (orderSidebarLocked || !els.paisCode) return;
    const def = await resolveDefaultCheckoutCountry();
    if (!def) return;
    // Garante opção do país (BR já vem no HTML; abroad precisa da lista intl).
    if (def !== 'BR' && ![...els.paisCode.options].some((o) => o.value === def)) {
      try { populateCountrySelect(cfg || window.CHECKOUT_CONFIG); } catch (_) { /* ignore */ }
    }
    if (def !== 'BR' && ![...els.paisCode.options].some((o) => o.value === def)) return;
    const cur = String(els.paisCode.value || '').trim();
    // Mercado BR (.com.br): força BR no boot se ainda está vazio/US (bug antigo).
    // Não pisa se o usuário já escolheu outro país (ex.: EUA → dólar).
    if (!isIntlCheckoutShell()) {
      if (countrySelectTouched()) {
        updatePhoneField();
        return;
      }
      if (!cur || cur === 'US') {
        els.paisCode.dataset.stfProgrammatic = '1';
        els.paisCode.value = 'BR';
        delete els.paisCode.dataset.stfProgrammatic;
        toggleAddressForm();
      } else {
        updatePhoneField();
      }
      return;
    }
    // Shell intl: default do idioma só se vazio/BR — nunca reverter FI/IT/… para US.
    if (countrySelectTouched()) {
      updatePhoneField();
      return;
    }
    if (!cur || cur === 'BR') {
      els.paisCode.dataset.stfProgrammatic = '1';
      els.paisCode.value = def;
      delete els.paisCode.dataset.stfProgrammatic;
      toggleAddressForm();
    } else {
      updatePhoneField();
    }
  }

  function populateCountrySelect(config) {
    const src = config || cfg || window.CHECKOUT_CONFIG;
    if (!els.paisCode || !src) return;
    const keep = String(els.paisCode.value || '').trim();
    const intl = src.internationalShipping || {};
    if (isLocalizedSite()) {
      const brOpt = els.paisCode.querySelector('option[value="BR"]');
      if (brOpt) brOpt.remove();
    }
    while (els.paisCode.options.length > 1) {
      els.paisCode.remove(1);
    }
    const locale = intlCountryLocale();
    const fromApi = Array.isArray(src.internationalCountries) ? src.internationalCountries : null;
    const entries = fromApi && fromApi.length
      ? fromApi.map((row) => ({
        code: String(row.code || '').toUpperCase(),
        label: intlCountryLabel(row.code, row.label || intl[row.code]?.label)
      }))
      : Object.entries(intl)
        .filter(([code]) => code !== 'OTHER')
        .map(([code, z]) => ({ code, label: intlCountryLabel(code, z.label) }));
    entries
      .filter((e) => e.code && e.code !== 'BR' && e.code !== 'OTHER')
      .sort((a, b) => a.label.localeCompare(b.label, locale))
      .forEach(({ code, label }) => {
        const o = document.createElement('option');
        o.value = code;
        o.textContent = label;
        els.paisCode.appendChild(o);
      });
    const other = document.createElement('option');
    other.value = 'OTHER';
    other.textContent = L('country.other');
    els.paisCode.appendChild(other);
    if (keep && [...els.paisCode.options].some((o) => o.value === keep)) {
      els.paisCode.dataset.stfProgrammatic = '1';
      els.paisCode.value = keep;
      delete els.paisCode.dataset.stfProgrammatic;
      updatePhoneField();
      return;
    }
    applyLangDefaultCountrySelect();
  }

  function populateSelects() {
    try {
      renderWatchModelFields();
      populateCountrySelect();
    } catch (err) {
      console.error('populateSelects:', err);
      try { populateCountrySelect(window.CHECKOUT_CONFIG); } catch (e) { console.error('populateCountrySelect fallback:', e); }
    }
  }

  function intlProductCopy() {
    return cfg.internationalProduct || {};
  }

  /** .com / EN-IT checkout: only document mail (lens). No kit/parcel choice. */
  function isLensOnlyIntlCheckout() {
    // Do not call bare isIntlHost() — that helper lives in the STF_MONEY IIFE only.
    return isIntlCheckoutShell()
      || !!(window.STF_MONEY?.isIntlHost?.() || window.STF_SITE?.isIntlHost?.()
        || /\.sensortattoofix\.com$/i.test(location.hostname));
  }

  function buildIntlProductNote(shipmentType) {
    // Lens-only market: no kit-vs-parcel notice (single shipping mode).
    if (isLensOnlyIntlCheckout()) return '';
    if (isLocalizedSite()) {
      if (shipmentType === 'documento') return L('shipping.noticeDocument');
      if (shipmentType === 'encomenda') return L('shipping.noticeParcel');
      return '';
    }
    const ip = intlProductCopy();
    if (shipmentType === 'documento') return ip.documentNotice || '';
    if (shipmentType === 'encomenda') return ip.encomendaNotice || '';
    return '';
  }

  function shippingOptionNoticeHtml(shipmentType) {
    if (!isInternational || !shipmentType) return '';
    const text = buildIntlProductNote(shipmentType);
    if (!text) return '';
    const parts = text.split(/\n\n+/).map((p) => p.trim()).filter(Boolean);
    if (parts.length <= 1) {
      return `<div class="shipping-card-notice"><p>${escapeHtml(text)}</p></div>`;
    }
    const inner = parts.map((p, i) => {
      const foot = i === parts.length - 1 ? ' shipping-notice-foot' : '';
      return `<p class="shipping-notice-line${foot}">${escapeHtml(p)}</p>`;
    }).join('');
    return `<div class="shipping-card-notice">${inner}</div>`;
  }

  function formatArrivalDate(days) {
    const n = Math.max(1, Math.round(Number(days) || 15));
    const d = new Date();
    d.setDate(d.getDate() + n);
    const loc = checkoutLocale() === 'it' ? 'it-IT'
      : checkoutLocale() === 'en' ? 'en-US'
        : 'pt-BR';
    try {
      return d.toLocaleDateString(loc, { day: 'numeric', month: 'short', year: 'numeric' });
    } catch (_) {
      return d.toISOString().slice(0, 10);
    }
  }

  function filterIntlShippingForLensOnly(options) {
    let list = options || [];
    if (!isLensOnlyIntlCheckout()) return list;
    const docs = list.filter((o) =>
      o.shipmentType === 'documento'
      || o.methodId === 'int-documento'
      || /documento|document|carta/i.test(String(o.service || o.id || ''))
    );
    if (docs.length) return docs;
    // Fallback quotes without shipmentType → treat as document for .com
    return list.map((o) => ({
      ...o,
      shipmentType: o.shipmentType || 'documento',
      methodId: o.methodId === 'int-encomenda' ? 'int-documento' : (o.methodId || 'int-documento')
    }));
  }

  function isPayPalIntlAvailable() {
    const paypal = cfg?.payments?.paypal || {};
    return paypal.internationalEnabled !== false;
  }

  function isPayPalBrAvailable() {
    const paypal = cfg?.payments?.paypal || {};
    return paypal.brazilEnabled !== false;
  }

  function isCardBrMercadoPago() {
    return cfg?.payments?.cardBr?.provider === 'mercadopago';
  }

  function updateCardBrPaymentHint() {
    const cardOpt = els.paymentOptionsBr?.querySelector('input[value="CARTAO"]')?.closest('.payment-option');
    const small = cardOpt?.querySelector('small');
    if (small) {
      small.textContent = L(isCardBrMercadoPago() ? 'pay.cardBrHintMp' : 'pay.cardBrHint');
    }
  }

  /** Alinha hints Stripe/PayPal à moeda realmente cobrada (não “USD” fixo com total em EUR). */
  function applyIntlPayCurrencyCopy() {
    if (!isInternational && !isIntlCheckoutShell()) return;
    const cur = (displayCurrency && displayCurrency !== 'BRL')
      ? String(displayCurrency).toUpperCase()
      : String(intlDisplayCurrency() || 'USD').toUpperCase();
    window.STF_I18N?.applyPayCurrencyCopy?.(cur);
    const stripeSmall = els.paymentOptionsIntl?.querySelector('.payment-option-stripe small');
    if (stripeSmall) stripeSmall.textContent = L('pay.stripeHint', { currency: cur });
    const paypalSmall = els.paymentOptionsIntl?.querySelector('.payment-option-paypal small');
    if (paypalSmall) {
      paypalSmall.textContent = L('pay.paypalHintUsd', { currency: cur })
        || L('pay.paypalHint', { currency: cur });
    }
  }

  function updatePaymentOptionsForCountry() {
    if (isIntlCheckoutShell()) isInternational = true;
    const paypalIntl = isInternational && isPayPalIntlAvailable();
    const paypalBr = !isInternational && isPayPalBrAvailable();
    const paypalOnlyIntl = isInternational && isPaypalOnlyIntlCheckout();
    const intlEmbedded = isInternational && isIntlEmbeddedCheckout();
    const stripeReady = intlEmbedded && isStripeLiveReady();
    if (els.paymentOptionsBr) els.paymentOptionsBr.hidden = isInternational;
    if (els.paymentOptionsIntl) els.paymentOptionsIntl.hidden = !isInternational;
    if (els.paymentNoticeBr) els.paymentNoticeBr.hidden = isInternational;
    if (els.paymentNoticeIntl) els.paymentNoticeIntl.hidden = !isInternational;
    const cardIntlRow = els.paymentOptionsIntl?.querySelector('.payment-option-intl-card');
    if (cardIntlRow) cardIntlRow.hidden = paypalOnlyIntl || intlEmbedded;
    const stripeRow = els.paymentOptionsIntl?.querySelector('.payment-option-stripe');
    if (stripeRow) stripeRow.hidden = !stripeReady;
    const paypalIntlRow = els.paymentOptionsIntl?.querySelector('.payment-option-paypal');
    if (paypalIntlRow) paypalIntlRow.hidden = !paypalIntl;
    const paypalBrRow = els.paymentOptionsBr?.querySelector('.payment-option-paypal');
    if (paypalBrRow) paypalBrRow.hidden = !paypalBr;
    els.paymentOptionsBr?.querySelectorAll('input[name="pagamento"]').forEach((r) => {
      const isPaypal = r.value === 'PAYPAL';
      r.disabled = isInternational || (isPaypal && !paypalBr);
    });
    els.paymentOptionsIntl?.querySelectorAll('input[name="pagamento"]').forEach((r) => {
      const isPaypal = r.value === 'PAYPAL';
      const isCard = r.value === 'CARTAO';
      const isStripe = r.value === 'STRIPE';
      r.disabled = !isInternational
        || (isPaypal && !paypalIntl)
        || (isCard && (paypalOnlyIntl || intlEmbedded))
        || (isStripe && !stripeReady);
      if (isStripe && !stripeReady) r.checked = false;
    });
    if (els.paymentNoticeIntl) {
      let noticeKey = 'pay.noticeIntlAll';
      if (intlEmbedded && stripeReady) noticeKey = 'pay.noticeIntlEmbedded';
      else if (intlEmbedded && !stripeReady) noticeKey = 'pay.noticeIntlPaypalOnly';
      else if (paypalOnlyIntl) noticeKey = 'pay.noticeIntlPaypalOnly';
      else if (!paypalIntl) noticeKey = 'pay.noticeIntlNoPaypal';
      const chargeCur = (displayCurrency && displayCurrency !== 'BRL')
        ? displayCurrency
        : (intlDisplayCurrency() || 'USD');
      els.paymentNoticeIntl.dataset.stfNoticeKey = noticeKey;
      els.paymentNoticeIntl.innerHTML = `<i class="fas fa-info-circle"></i> ${L(noticeKey, { currency: chargeCur })}`;
    }
    applyIntlPayCurrencyCopy();
    els.form?.querySelectorAll('input[name="pagamento"]').forEach((r) => { r.checked = false; });
    if (isInternational) {
      const stripe = els.paymentOptionsIntl?.querySelector('input[value="STRIPE"]');
      const paypal = els.paymentOptionsIntl?.querySelector('input[value="PAYPAL"]');
      if (stripeReady && stripe) {
        stripe.checked = true;
      } else if (paypalIntl && paypal) {
        paypal.checked = true;
      } else {
        const cardIntl = els.paymentOptionsIntl?.querySelector('input[value="CARTAO"]');
        if (cardIntl && !paypalOnlyIntl && !intlEmbedded) cardIntl.checked = true;
        else if (paypalIntl && paypal) paypal.checked = true;
      }
    } else {
      const pix = els.paymentOptionsBr?.querySelector('input[value="PIX"]');
      if (pix) pix.checked = true;
      else {
        const card = els.paymentOptionsBr?.querySelector('input[value="CARTAO"]');
        if (card) card.checked = true;
      }
    }
    updateCardBrPaymentHint();
    updateCpfLabel();
    updatePhoneField();
    updateSummary();
    if (intlEmbedded) window.STF_INTL_PAY?.initUi?.();
  }

  function toggleAddressForm() {
    if (!els.paisCode) return;
    // Intl shell never flips to BR CEP/PIX panels even if country select glitches
    if (isIntlCheckoutShell()) {
      isInternational = true;
      if (els.addressBr) els.addressBr.hidden = true;
      if (els.addressIntl) els.addressIntl.hidden = false;
    } else {
      isInternational = els.paisCode.value !== 'BR';
      // .com EN/IT pages omit #address-br — must not throw or boot never binds/quotes
      if (els.addressBr) els.addressBr.hidden = isInternational;
      if (els.addressIntl) els.addressIntl.hidden = !isInternational;
    }
    if (els.summaryShippingLabel) {
      els.summaryShippingLabel.textContent = isInternational ? L('summary.shippingIntl') : L('summary.shipping');
    }
    updatePaymentOptionsForCountry();
    shippingCost = null;
    shippingInfo = null;
    shippingOptions = [];
    clearShippingOptions();
    if (isInternational) {
      refreshDisplayCurrency().then((epoch) => {
        if (epoch !== displayCurrencyEpoch) return;
        if (destinationIsBrazil()) return;
        applyIntlPayCurrencyCopy();
        updateSummary();
        if (!orderSidebarLocked) renderCartSidebar();
      });
    } else {
      // Voltar ao Brasil: invalida FX async (US$/€) e redesenha linhas do carrinho.
      displayCurrencyEpoch += 1;
      fxRate = null;
      displayCurrency = 'BRL';
      isInternational = false;
      updateSummary();
      if (!orderSidebarLocked) renderCartSidebar();
    }
    if (isInternational) quoteShipping();
    else scheduleQuoteShippingIfReady();
    updatePhoneField();
    window.STF_ADDRESS_AUTOCOMPLETE?.rebind?.();
  }

  function clearShippingOptions() {
    if (els.shippingOptionsEl) els.shippingOptionsEl.innerHTML = '';
    if (els.shippingOptionsWrap) els.shippingOptionsWrap.hidden = true;
    if (els.shippingHint) {
      els.shippingHint.hidden = false;
      els.shippingHint.textContent = L('shipping.hint');
    }
    updateContinueButtonVisibility();
  }

  function shippingSourceLabel(optOrSource) {
    const opt = typeof optOrSource === 'object' && optOrSource ? optOrSource : null;
    const source = opt ? opt.source : optOrSource;
    if (source === 'correios') return L('shipping.sourceCorreios');
    if (source === 'correios-export') return L('shipping.sourceExport');
    if (source === 'uber') return L('shipping.sourceUber');
    if (source === 'motoboy') return L('shipping.sourceMotoboy');
    if (source === 'superfrete') {
      // Cliente vê a transportadora, não o agregador
      const c = String(opt?.company || '').toLowerCase();
      if (c.includes('jadlog')) return 'Jadlog';
      if (c.includes('loggi')) return 'Loggi';
      if (c.includes('j&t') || c.includes('jt express') || c === 'jt') return 'J&T';
      return L('shipping.sourceCorreios');
    }
    if (source === 'config') return L('shipping.sourceConfigShort');
    return L('shipping.sourceEstimateShort');
  }

  function brAddressQuoteParams() {
    const f = els.form;
    const params = new URLSearchParams();
    const add = (key, val) => {
      const v = String(val || '').trim();
      if (v) params.set(key, v);
    };
    add('rua', f.rua?.value);
    add('numero', f.numero?.value);
    add('complemento', f.complemento?.value);
    add('bairro', f.bairro?.value);
    add('cidade', f.cidade?.value);
    add('uf', f.uf?.value);
    return params;
  }

  function selectShippingOption(option) {
    if (!option) return;
    if (isLensOnlyIntlCheckout() && isInternational) {
      option = {
        ...option,
        shipmentType: 'documento',
        methodId: option.methodId === 'int-encomenda' ? 'int-documento' : (option.methodId || 'int-documento')
      };
    }
    if (isIntlDocumentShipping(option) && cartHasAggregated() && !isLensOnlyIntlCheckout()) {
      alert(L('alert.intlDocNoAggregated'));
      const alt = shippingOptions.find((o) => o.shipmentType !== 'documento');
      if (alt) {
        const radio = els.shippingOptionsEl?.querySelector(`input[value="${CSS.escape(String(alt.id))}"]`);
        if (radio) radio.checked = true;
        selectShippingOption(alt);
      }
      return;
    }
    if (isLensOnlyIntlCheckout() && cartHasAggregated()) {
      alert(L('alert.intlDocNoAggregated'));
      return;
    }
    shippingInfo = option;
    shippingCost = option.price;
    updateSummary();
    if (els.summaryShippingLabel) {
      els.summaryShippingLabel.textContent = isInternational ? L('summary.shippingIntl') : L('summary.shipping');
    }
    updateContinueButtonVisibility();
    renderPeliculaUpsell();
  }

  function setContinueLabel(key) {
    const label = els.btnNext?.querySelector('.btn-checkout-label');
    if (label) label.textContent = L(key);
    else if (els.btnNext) els.btnNext.textContent = L(key);
  }

  function updateContinueButtonVisibility() {
    if (!els.btnNext) return;
    const onStep1 = currentStep === 1;
    const onStep2 = currentStep === 2;
    const ready = shippingCost !== null && !!shippingInfo;
    const actions = els.btnNext.closest('.checkout-actions');

    // Sticky com Total nos passos Dados e Pagamento (thumb zone).
    if (actions) {
      actions.classList.toggle('checkout-actions--sticky', onStep1 || onStep2);
      actions.classList.toggle('checkout-actions--with-back', onStep2);
    }
    if (els.stickyTotal) els.stickyTotal.hidden = !(onStep1 || onStep2);

    // Fora do passo 1: esconde Continuar (Pagamento usa Finalizar).
    if (!onStep1) {
      els.btnNext.style.display = 'none';
      els.btnNext.disabled = true;
      els.btnNext.removeAttribute('aria-disabled');
      return;
    }

    // Passo 1: sempre visível — disabled até o frete estar escolhido (evita sensação de tela “travada”).
    const wasDisabled = els.btnNext.disabled;
    els.btnNext.style.display = 'inline-flex';
    els.btnNext.hidden = false;
    if (ready) {
      els.btnNext.disabled = false;
      els.btnNext.removeAttribute('aria-disabled');
      setContinueLabel('btn.continue');
      if (wasDisabled) {
        requestAnimationFrame(() => {
          try { els.btnNext.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (_) { /* ignore */ }
        });
      }
    } else {
      els.btnNext.disabled = true;
      els.btnNext.setAttribute('aria-disabled', 'true');
      setContinueLabel(shippingQuotePending ? 'shipping.calculating' : 'btn.continueNeedShipping');
    }
  }

  function renderShippingOptions(options) {
    if (!els.shippingOptionsEl || !els.shippingOptionsWrap) return;
    let list = Array.isArray(options) ? options : [];
    list = list.filter((o) => o && typeof o === 'object');
    if (isInternational && isLensOnlyIntlCheckout()) {
      list = filterIntlShippingForLensOnly(list);
    } else if (isInternational && cartHasAggregated()) {
      list = list.filter((o) => o.shipmentType !== 'documento');
    }
    shippingOptions = list;
    if (!shippingOptions.length) {
      clearShippingOptions();
      els.shippingHint.hidden = false;
      els.shippingHint.textContent = isInternational && cartHasAggregated() && !isLensOnlyIntlCheckout()
        ? L('shipping.intlDocBlockedAggregated')
        : L('shipping.none');
      return;
    }

    els.shippingHint.hidden = true;
    els.shippingOptionsWrap.hidden = false;
    let defaultIdx = 0;
    if (!isLensOnlyIntlCheckout()) {
      defaultIdx = shippingOptions.findIndex((o) => o.isHighestBid);
      if (defaultIdx < 0) {
        // BR: cheapest; intl (when highest-bid missing): still prefer highest only for intl shell
        defaultIdx = shippingOptions.reduce((best, opt, i) => {
          const cur = Number(opt.price);
          const prev = Number(shippingOptions[best]?.price);
          if (isInternational) return cur > prev ? i : best;
          return cur < prev ? i : best;
        }, 0);
      }
    } else {
      // Cheapest document option
      defaultIdx = shippingOptions.reduce((best, opt, i) =>
        (Number(opt.price) < Number(shippingOptions[best]?.price) ? i : best), 0);
    }
    const lensOnlyUi = isInternational && isLensOnlyIntlCheckout();
    els.shippingOptionsEl.innerHTML = shippingOptions.map((opt, i) => {
      const inputId = `ship-opt-${opt.id}`;
      const checked = i === defaultIdx ? 'checked' : '';
      if (lensOnlyUi) {
        const arrival = formatArrivalDate(opt.days);
        const title = lensOnlyShippingTitle(opt, shippingOptions);
        return `
        <label class="shipping-option" for="${inputId}">
          <input type="radio" name="shippingOption" id="${inputId}" value="${opt.id}" ${checked}
            data-index="${i}">
          <div class="shipping-card shipping-card--lens-only">
            <div class="shipping-card-row">
              <div class="shipping-card-main">
                <strong>${escapeHtml(title)}</strong>
                <small>${escapeHtml(L('shipping.arrivesBy', { date: arrival }))}</small>
              </div>
              <span class="shipping-card-price">${formatCheckoutMoney(opt.price)}</span>
            </div>
          </div>
        </label>
      `;
      }
      const serviceName = localizeShippingServiceName(opt);
      const src = shippingSourceLabel(opt);
      const tipoHint = opt.shipmentType === 'documento' ? ` · ${L('shipping.document')}` : '';
      const timeLabel = opt.source === 'uber'
        ? `~${opt.etaMinutes || 60} ${L('shipping.minutes')}`
        : opt.source === 'motoboy'
          ? L('shipping.motoboyEta', { hours: opt.deliveryHours || 24 })
          : `${opt.days} ${L('shipping.days')}`;
      const distHint = opt.source === 'motoboy' && opt.distanceKm
        ? ` · ~${opt.distanceKm} km`
        : '';
      const notice = shippingOptionNoticeHtml(opt.shipmentType);
      const uberTest = opt.source === 'uber' && opt.testMode
        ? `<div class="shipping-card-notice shipping-card-notice--warn"><p>${escapeHtml(L('shipping.uberTest'))}</p></div>`
        : '';
      return `
        <label class="shipping-option" for="${inputId}">
          <input type="radio" name="shippingOption" id="${inputId}" value="${opt.id}" ${checked}
            data-index="${i}">
          <div class="shipping-card${notice || uberTest ? ' shipping-card--with-notice' : ''}">
            <div class="shipping-card-row">
              <div class="shipping-card-main">
                <strong>${escapeHtml(serviceName)}</strong>
                <small>${timeLabel}${distHint} · ${src}${tipoHint}</small>
              </div>
              <span class="shipping-card-price">${formatCheckoutMoney(opt.price)}</span>
            </div>
            ${uberTest}
            ${notice}
          </div>
        </label>
      `;
    }).join('');

    els.shippingOptionsEl.querySelectorAll('input[name="shippingOption"]').forEach((input) => {
      input.addEventListener('change', () => {
        const idx = Number(input.getAttribute('data-index'));
        try {
          selectShippingOption(shippingOptions[idx]);
        } catch (err) {
          console.warn('selectShippingOption change:', err);
        }
      });
    });

    try {
      selectShippingOption(shippingOptions[defaultIdx]);
    } catch (err) {
      console.warn('selectShippingOption:', err);
      const opt = shippingOptions[defaultIdx];
      if (opt) {
        shippingInfo = opt;
        shippingCost = Number(opt.price);
        try { updateSummary(); } catch (_) { /* ignore */ }
        try { updateContinueButtonVisibility(); } catch (_) { /* ignore */ }
      }
    }
  }

  /** Peso do pacote para frete: prioriza admin (Frete Mini Envios), não o catálogo antigo. */
  function shippingWeightGrams() {
    const shipW = Number(cfg?.shipping?.weightGrams);
    if (shipW > 0) return shipW;
    const cartW = window.STF_CART?.totalWeight();
    if (cartW > 0) return cartW;
    return 5;
  }

  function intlMidpointFromCfg(fallback = 94.9) {
    const zones = cfg?.internationalShipping || {};
    const prices = Object.entries(zones)
      .filter(([k]) => k !== 'OTHER' && k !== 'BR')
      .map(([, z]) => Number(z?.price))
      .filter((p) => Number.isFinite(p) && p > 0);
    if (!prices.length) return fallback;
    return Math.round(((Math.min(...prices) + Math.max(...prices)) / 2) * 100) / 100;
  }

  function intlMidpointDaysFromCfg(fallback = 18) {
    const zones = cfg?.internationalShipping || {};
    const days = Object.entries(zones)
      .filter(([k]) => k !== 'OTHER' && k !== 'BR')
      .map(([, z]) => Number(z?.days))
      .filter((d) => Number.isFinite(d) && d > 0);
    if (!days.length) return fallback;
    return Math.round((Math.min(...days) + Math.max(...days)) / 2);
  }

  /** OTHER / país sem zona: (menor + maior) / 2 — nunca o teto. */
  function intlZoneForQuote(code) {
    const zones = cfg?.internationalShipping || {};
    const c = String(code || '').toUpperCase();
    if (c && c !== 'OTHER' && zones[c]) return zones[c];
    const other = zones.OTHER || { label: 'Outro país', price: 94.9, days: 18 };
    return {
      ...other,
      price: intlMidpointFromCfg(other.price),
      days: intlMidpointDaysFromCfg(other.days || 18)
    };
  }

  function estimateBRMax() {
    const baseWeight = Number(cfg?.shipping?.weightGrams) || 5;
    const weightFactor = Math.min(2.5, Math.max(1, shippingWeightGrams() / baseWeight));
    const maxPrice = Number(cfg?.shipping?.estimateMaxPrice) > 0 ? Number(cfg.shipping.estimateMaxPrice) : 24.9;
    const maxDays = Number(cfg?.shipping?.estimateMaxDays) > 0 ? Number(cfg.shipping.estimateMaxDays) : 14;
    return {
      price: Math.round(maxPrice * weightFactor * 100) / 100,
      days: maxDays,
      service: 'Mini Envios',
      source: 'estimate'
    };
  }

  async function fetchShippingQuote(url) {
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      console.warn('Cotação API indisponível, usando estimativa local.', e);
      return null;
    }
  }

  async function quoteShipping() {
    shippingCost = null;
    shippingInfo = null;
    shippingQuotePending = true;
    updateContinueButtonVisibility();
    const base = apiBase();
    els.shippingHint.hidden = false;
    els.shippingHint.textContent = L('shipping.calculating');
    if (els.shippingOptionsWrap) els.shippingOptionsWrap.hidden = true;

    try {
      const weight = shippingWeightGrams();
      let options = [];

      if (isInternational) {
        const code = els.paisCode.value;
        if (base) {
          const data = await fetchShippingQuote(
            `${base}/shipping/quote?country=${code}&weightGrams=${encodeURIComponent(weight)}${isLensOnlyIntlCheckout() ? '&documentOnly=1' : ''}`
          );
          options = Array.isArray(data?.options) ? data.options : [];
        }
        if (!options.length) {
          const z = intlZoneForQuote(code);
          if (!z) throw new Error(L('country.unsupported'));
          const surcharge = Math.max(0, Number(cfg.internationalSurcharge) || 0);
          const multiplier = Math.max(1, Number(cfg.internationalShippingMultiplier) || 1);
          const basePrice = Number(z.price) || 0;
          const multiplied = Math.round(basePrice * multiplier * 100) / 100;
          const finalPrice = Math.round((multiplied + surcharge) * 100) / 100;
          const markup = Math.round((finalPrice - basePrice) * 100) / 100;
          options = [{
            id: 'config-fallback',
            methodId: 'config-fallback',
            service: L('shipping.intlDefault'),
            price: finalPrice,
            days: z.days,
            source: 'config',
            intlSurcharge: markup || undefined,
            intlFlatSurcharge: surcharge || undefined,
            intlMultiplier: multiplier !== 1 ? multiplier : undefined,
            intlBasePrice: (multiplier !== 1 || surcharge) ? basePrice : undefined
          }];
        }
        await refreshDisplayCurrency();
      } else {
        const cep = onlyDigits(els.cep.value);
        if (cep.length !== 8) {
          shippingQuotePending = false;
          updateContinueButtonVisibility();
          return;
        }
        if (base) {
          const valor = cartSubtotal();
          const addr = brAddressQuoteParams();
          const data = await fetchShippingQuote(
            `${base}/shipping/quote?country=BR&cep=${cep}&weightGrams=${weight}&valor=${valor}&${addr.toString()}`
          );
          options = Array.isArray(data?.options) ? data.options : [];
        }
        if (!options.length) {
          const est = estimateBRMax();
          options = [{
            id: 'estimate',
            methodId: 'estimate',
            service: est.service,
            price: est.price,
            days: est.days,
            source: 'estimate'
          }];
        }
      }

      renderShippingOptions(options);
      updateSummary();
    } catch (err) {
      console.warn('Shipping quote failed:', err);
      try {
        if (isInternational) {
          const code = els.paisCode?.value;
          const z = intlZoneForQuote(code);
          if (z) {
            const surcharge = Math.max(0, Number(cfg?.internationalSurcharge) || 0);
            const multiplier = Math.max(1, Number(cfg?.internationalShippingMultiplier) || 1);
            const basePrice = Number(z.price) || 0;
            const multiplied = Math.round(basePrice * multiplier * 100) / 100;
            const finalPrice = Math.round((multiplied + surcharge) * 100) / 100;
            const markup = Math.round((finalPrice - basePrice) * 100) / 100;
            renderShippingOptions([{
              id: 'config-fallback',
              methodId: 'config-fallback',
              service: L('shipping.intlDefault'),
              price: finalPrice,
              days: z.days,
              source: 'config',
              intlSurcharge: markup || undefined,
              intlFlatSurcharge: surcharge || undefined,
              intlMultiplier: multiplier !== 1 ? multiplier : undefined,
              intlBasePrice: (multiplier !== 1 || surcharge) ? basePrice : undefined
            }]);
          } else {
            clearShippingOptions();
            if (els.shippingHint) els.shippingHint.textContent = L('shipping.error');
          }
        } else {
          const est = estimateBRMax();
          renderShippingOptions([{
            id: 'estimate',
            methodId: 'estimate',
            service: est.service,
            price: est.price,
            days: est.days,
            source: 'estimate'
          }]);
        }
        updateSummary();
      } catch (err2) {
        console.warn('Shipping fallback failed:', err2);
        clearShippingOptions();
        shippingCost = null;
        shippingInfo = null;
        shippingOptions = [];
        if (els.shippingHint) {
          els.shippingHint.hidden = false;
          els.shippingHint.textContent = L('shipping.error');
        }
        try { updateSummary(); } catch (_) { /* ignore */ }
      }
    } finally {
      shippingQuotePending = false;
      updateContinueButtonVisibility();
    }
  }

  function updateSummary() {
    try {
      const gross = cartSubtotal();
      const disc = appliedCoupon?.desconto || 0;
      const afterDisc = Math.max(0, gross - disc);
      const ship = shippingCost;
      const paypalFee = ship === null ? 0 : currentPayPalFee(afterDisc + ship);
      if (els.summaryProduct) els.summaryProduct.textContent = formatCheckoutMoney(gross, null, 'cart-products');
      if (els.summaryDiscountRow) {
        els.summaryDiscountRow.hidden = !disc;
        if (disc) {
          if (els.summaryDiscountLabel) {
            els.summaryDiscountLabel.textContent = L('coupon.discountLabel', { pct: appliedCoupon.percent });
          }
          if (els.summaryDiscount) els.summaryDiscount.textContent = '−' + formatCheckoutMoney(disc, null, 'cart-products');
        } else {
          if (els.summaryDiscountLabel) els.summaryDiscountLabel.textContent = L('summary.discount');
          if (els.summaryDiscount) els.summaryDiscount.textContent = '—';
        }
      }
      if (els.summaryShipping) els.summaryShipping.textContent = ship === null ? '—' : formatCheckoutMoney(ship, null, 'shipping');
      if (els.summaryPaypalRow) {
        els.summaryPaypalRow.hidden = !paypalFee;
        if (paypalFee === 0) els.summaryPaypalRow.style.display = 'none';
        else els.summaryPaypalRow.style.display = '';
        if (paypalFee && els.summaryPaypal) {
          els.summaryPaypal.textContent = formatCheckoutMoney(paypalFee, null, 'shipping');
        }
      }
      {
        const totalText = ship === null
          ? '—'
          : formatCheckoutMoney(afterDisc + ship + paypalFee, null, 'cart-total');
        if (els.summaryTotal) els.summaryTotal.textContent = totalText;
        if (els.stickyTotalValue) els.stickyTotalValue.textContent = totalText;
      }
      if (els.checkoutCoupon) els.checkoutCoupon.hidden = orderSidebarLocked;
    } catch (e) {
      console.warn('updateSummary', e);
    }
  }

  function showStep(step) {
    currentStep = step;
    els.steps?.forEach((s) => s.classList.toggle('active', Number(s.dataset.step) === step));
    els.indicators?.forEach((ind) => {
      const n = Number(ind.dataset.step);
      ind.classList.toggle('active', n === step);
      ind.classList.toggle('done', n < step);
    });
    if (els.btnBack) {
      els.btnBack.style.display = step > 1 && step < 3 ? 'inline-flex' : 'none';
      els.btnBack.hidden = false;
    }
    updateContinueButtonVisibility();
    if (els.btnPay) {
      const showPay = step === 2 && !intlPayMounted;
      els.btnPay.style.display = showPay ? 'inline-flex' : 'none';
      els.btnPay.hidden = !showPay;
    }
    if (step === 3 && orderSidebarLocked) {
      renderLockedSidebar();
    }
    if (step === 2) updatePaymentOptionsForCountry();
  }

  let cepLookupTimer = null;
  let lastCepLookup = '';
  let quoteReadyTimer = null;

  function isBrCepReady() {
    return onlyDigits(els.cep?.value || '').length === 8;
  }

  function brAddressFieldsFilled() {
    const f = els.form;
    return isBrCepReady()
      && String(f.rua?.value || '').trim()
      && String(f.numero?.value || '').trim()
      && String(f.cidade?.value || '').trim()
      && String(f.uf?.value || '').trim();
  }

  function tryQuoteShippingIfReady() {
    if (orderSidebarLocked || currentStep !== 1) return;
    if (isInternational) {
      if (els.paisCode?.value) quoteShipping();
      return;
    }
    if (isBrCepReady()) quoteShipping();
  }

  function scheduleQuoteShippingIfReady() {
    clearTimeout(quoteReadyTimer);
    quoteReadyTimer = setTimeout(() => tryQuoteShippingIfReady(), 120);
  }

  async function lookupCepFromField() {
    if (isInternational) return;
    const cep = onlyDigits(els.cep?.value || '');
    if (cep.length !== 8 || cep === lastCepLookup) return;
    els.cep?.classList.add('loading');
    try {
      const addr = await fetchCep(cep);
      lastCepLookup = cep;
      if (els.form?.rua) els.form.rua.value = addr.logradouro || '';
      if (els.form?.bairro) els.form.bairro.value = addr.bairro || '';
      if (els.form?.cidade) els.form.cidade.value = addr.localidade || '';
      if (els.form?.uf) els.form.uf.value = addr.uf || '';
    } catch (err) {
      console.warn('CEP lookup failed:', err);
      lastCepLookup = '';
      if (els.shippingHint) {
        els.shippingHint.hidden = false;
        els.shippingHint.textContent = L('shipping.cepInvalid');
      }
      return;
    } finally {
      els.cep?.classList.remove('loading');
    }
    // Frete failures must NOT be reported as CEP inválido
    try {
      await quoteShipping();
    } catch (err) {
      console.warn('quote after CEP:', err);
    }
    if (els.form?.numero && !els.form.numero.value) els.form.numero.focus();
  }

  async function fetchCep(cep) {
    const digits = onlyDigits(cep);
    const normalize = (data) => ({
      logradouro: data.logradouro || data.street || '',
      bairro: data.bairro || data.neighborhood || '',
      localidade: data.localidade || data.city || '',
      uf: data.uf || data.state || '',
      cep: data.cep || digits
    });

    const base = (apiBase() || window.CONFIG_BOOTSTRAP?.configApiUrl || '').replace(/\/$/, '');
    if (base) {
      try {
        const res = await fetch(`${base}/cep/${digits}`, { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (data && !data.erro && (data.logradouro || data.localidade || data.street || data.city)) {
            return normalize(data);
          }
        }
      } catch (e) {
        console.warn('CEP API loja:', e);
      }
    }

    try {
      const res = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
      const data = await res.json();
      if (!data?.erro) return normalize(data);
    } catch (e) {
      console.warn('ViaCEP:', e);
    }

    try {
      const res = await fetch(`https://brasilapi.com.br/api/cep/v1/${digits}`);
      if (res.ok) return normalize(await res.json());
    } catch (e) {
      console.warn('BrasilAPI CEP:', e);
    }

    throw new Error(L('shipping.cepInvalid'));
  }

  /** Nome do país no pedido — nunca o fallback genérico "Internacional". */
  function resolveOrderPaisLabel(paisCode) {
    const code = String(paisCode || '').trim().toUpperCase();
    if (!code || code === 'BR') return 'Brasil';
    const zones = cfg.internationalShipping || {};
    if (code === 'OTHER' || code === 'XX' || code === 'T1') {
      return zones.OTHER?.label || 'Outro país';
    }
    const fromZone = zones[code]?.label;
    if (fromZone && String(fromZone).trim() && !/^internacional$/i.test(fromZone)) {
      return String(fromZone).trim();
    }
    try {
      return new Intl.DisplayNames(['pt-BR'], { type: 'region' }).of(code) || code;
    } catch {
      return code;
    }
  }

  function orderDeviceModelsSummary(items) {
    return (Array.isArray(items) ? items : [])
      .filter((item) => Array.isArray(item.models) && item.models.some(Boolean))
      .map((item) => {
        const counts = new Map();
        item.models.forEach((model) => {
          const name = String(model || '').trim();
          if (name) counts.set(name, (counts.get(name) || 0) + 1);
        });
        return `${item.name || item.productId} (${item.qty || item.models.length}):\n${
          [...counts].map(([model, quantity]) => `${quantity}× ${model}`).join('\n')
        }`;
      })
      .join('\n');
  }

  function collectOrderData() {
    const f = els.form;
    const paisCode = els.paisCode.value;
    const paisLabel = resolveOrderPaisLabel(paisCode);

    let data;
    let endereco;
    if (isInternational) {
      const rua = document.getElementById('rua-intl').value.trim();
      const cidade = document.getElementById('cidade-intl').value.trim();
      const provincia = document.getElementById('uf-intl').value.trim();
      const cep = document.getElementById('postal-intl').value.trim();
      data = {
        cep,
        rua,
        numero: '',
        complemento: '',
        bairro: '',
        cidade,
        uf: provincia || paisCode
      };
      const linha2 = provincia ? `${cidade}, ${provincia}` : cidade;
      endereco = `${rua} — ${linha2} — ${paisLabel} ${cep}`;
    } else {
      data = {
        cep: f.cep.value.trim(), rua: f.rua.value.trim(), numero: f.numero.value.trim(),
        complemento: f.complemento.value.trim(), bairro: f.bairro.value.trim(),
        cidade: f.cidade.value.trim(), uf: f.uf.value.trim()
      };
      const comp = data.complemento ? `, ${data.complemento}` : '';
      endereco = `${data.rua}, ${data.numero}${comp} — ${data.bairro}, ${data.cidade}/${data.uf} — ${paisLabel} ${data.cep}`;
    }

    const payload = {
      nome: f.nome.value.trim(), email: f.email.value.trim(),
      telefone: phoneForSubmit(), cpf: f.cpf.value.trim(),
      smartwatch: (window.STF_CART.load().find((item) => item.requiresSmartwatch !== false)?.models || []).find(Boolean) || f.smartwatch.value,
      observacoes: (f.observacoes?.value || '').trim(),
      pais: paisLabel, paisCode,
      ...data, endereco,
      frete: shippingCost,
      shippingService: shippingInfo?.service,
      shippingServiceCode: shippingInfo?.serviceCode || null,
      shippingMethodId: shippingInfo?.methodId || shippingInfo?.id || null,
      shippingProvider: shippingInfo?.source === 'uber' ? 'uber'
        : (shippingInfo?.source === 'motoboy' ? 'motoboy'
          : (shippingInfo?.source === 'superfrete' ? 'superfrete'
            : (shippingInfo?.source === 'correios' ? 'correios' : null))),
      uberQuoteId: shippingInfo?.uberQuoteId || null,
      superfreteService: shippingInfo?.superfreteService || null,
      superfretePackage: shippingInfo?.superfretePackage || null,
      shippingDays: shippingInfo?.days,
      intlBasePrice: shippingInfo?.intlBasePrice ?? null,
      intlSurcharge: shippingInfo?.intlSurcharge ?? null,
      intlFlatSurcharge: shippingInfo?.intlFlatSurcharge ?? null,
      intlMultiplier: shippingInfo?.intlMultiplier ?? null,
      shipmentType: (isLensOnlyIntlCheckout() && isInternational)
        ? 'documento'
        : (shippingInfo?.shipmentType || null),
      internationalLensOnly: isInternational && (
        isLensOnlyIntlCheckout() || shippingInfo?.shipmentType === 'documento'
      ),
      internationalProductNote: isInternational ? buildIntlProductNote(
        (isLensOnlyIntlCheckout() ? 'documento' : shippingInfo?.shipmentType)
      ) : '',
      pagamento: f.querySelector('[name=pagamento]:checked').value,
      checkoutLocale: checkoutLocale(),
      intlEmbedded: isIntlEmbeddedCheckout(),
      items: window.STF_CART.load().map((i) => ({
        productId: i.productId,
        qty: i.qty,
        models: Array.isArray(i.models) ? [...i.models] : []
      }))
    };
    if (appliedCoupon?.code) payload.couponCode = appliedCoupon.code;
    if (isRegisterAccountMode() && els.criarConta?.checked && !getCustomerUser() && !els.accountGuestWrap?.hidden) {
      payload.criarConta = true;
      payload.senha = els.checkoutSenha?.value || '';
    }
    return payload;
  }

  function focusCheckoutField(el) {
    if (!el) return;
    try {
      el.focus({ preventScroll: true });
    } catch (_) {
      el.focus?.();
    }
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }

  function ensureValidationBanner() {
    let banner = document.getElementById('checkout-validation-banner');
    if (banner) return banner;
    const step = els.form?.querySelector('.checkout-step[data-step="1"]');
    if (!step) return null;
    banner = document.createElement('p');
    banner.id = 'checkout-validation-banner';
    banner.className = 'checkout-validation-banner field-error';
    banner.setAttribute('role', 'alert');
    banner.hidden = true;
    const head = step.querySelector('.checkout-step-head');
    if (head?.nextSibling) head.after(banner);
    else step.prepend(banner);
    return banner;
  }

  function clearStep1InlineErrors() {
    clearWatchFieldError();
    clearObservacoesFieldError();
    els.form?.querySelectorAll('.invalid').forEach((el) => el.classList.remove('invalid'));
    els.form?.querySelectorAll('.model-picker-trigger.is-invalid').forEach((el) => {
      el.classList.remove('is-invalid');
    });
    const banner = document.getElementById('checkout-validation-banner');
    if (banner) {
      banner.hidden = true;
      banner.textContent = '';
    }
  }

  function showStep1InlineError(el, msg, opts = {}) {
    if (el) {
      el.classList.add('invalid');
      syncModelPickerInvalid(el);
      if (opts.extra) {
        (Array.isArray(opts.extra) ? opts.extra : [opts.extra]).forEach((node) => {
          if (node) node.classList.add('invalid');
        });
      }
    }
    const banner = ensureValidationBanner();
    if (banner) {
      banner.textContent = msg || L('form.fieldError') || L('alert.required');
      banner.hidden = false;
    }
    const focusTarget = el?.closest?.('.model-picker')?.querySelector('.model-picker-trigger') || el;
    if (focusTarget) focusCheckoutField(focusTarget);
    else if (banner) banner.scrollIntoView({ block: 'center', behavior: 'smooth' });
    return false;
  }

  function cartModelsAreValid() {
    const src = cfg || window.CHECKOUT_CONFIG;
    return (window.STF_CART?.load() || []).every((item) => {
      const product = products.find((candidate) => candidate.id === item.productId || candidate.slug === item.productId || candidate.slug === item.slug)
        || item;
      if (item.requiresSmartwatch === false || product.requiresSmartwatch === false) return true;
      if (!Array.isArray(item.models) || item.models.length !== item.qty) return false;
      const kind = isSmartbandProduct(product) ? 'smartband' : 'smartwatch';
      const compatible = new Set(modelsForDeviceKind(src, kind));
      return item.models.every((model) => model && compatible.has(model));
    });
  }

  function validateStep1() {
    const f = els.form;
    clearStep1InlineErrors();

    if (window.STF_CART?.isEmpty()) {
      return showStep1InlineError(null, L('alert.cartEmpty'));
    }
    const needsWatch = window.STF_CART?.requiresSmartwatch();
    if (!f.nome.value) {
      return showStep1InlineError(f.nome, L('alert.required'));
    }
    if (!f.email.value) {
      return showStep1InlineError(f.email, L('alert.required'));
    }
    if (!f.telefone?.value) {
      return showStep1InlineError(f.telefone, L('alert.required'));
    }
    const phoneDigits = onlyDigits(f.telefone?.value || '');
    if (isInternational) {
      if (phoneDigits.length < 8) {
        return showStep1InlineError(f.telefone, L('alert.phoneIntl'));
      }
    } else if (phoneDigits.length < 10) {
      return showStep1InlineError(f.telefone, L('alert.phoneBr'));
    }
    if (!isInternational && !f.cpf.value) {
      return showStep1InlineError(f.cpf, L('alert.cpf'));
    }
    if (needsWatch && !cartModelsAreValid()) {
      showWatchFieldError(L(cartDeviceKind() === 'smartband' ? 'alert.band' : 'alert.watch'));
      const banner = ensureValidationBanner();
      if (banner) {
        banner.textContent = L(cartDeviceKind() === 'smartband' ? 'alert.band' : 'alert.watch');
        banner.hidden = false;
      }
      return false;
    }
    if (needsWatch && watchModelSelects().some((select) => isOutroModelo(select.value)) && !(f.observacoes?.value || '').trim()) {
      showObservacoesFieldError(L(cartDeviceKind() === 'smartband' ? 'alert.bandNotes' : 'alert.watchNotes'));
      return false;
    }
    if (isRegisterAccountMode() && els.criarConta?.checked && !getCustomerUser() && !els.accountGuestWrap?.hidden) {
      const senha = els.checkoutSenha?.value || '';
      if (senha.length < 6) {
        return showStep1InlineError(els.checkoutSenha, L('alert.password'));
      }
    }
    if (shippingCost === null || !shippingInfo) {
      return showStep1InlineError(els.paisCode, L('alert.shippingWait'));
    }
    if (isIntlDocumentShipping() && cartHasAggregated()) {
      return showStep1InlineError(els.shippingOptionsWrap, L('alert.intlDocNoAggregated'));
    }
    const selectedRadio = els.shippingOptionsEl?.querySelector('input[name="shippingOption"]:checked');
    if (els.shippingOptionsWrap && !els.shippingOptionsWrap.hidden && !selectedRadio) {
      els.shippingOptionsWrap.classList.add('invalid');
      return showStep1InlineError(els.shippingOptionsWrap, L('alert.shippingPick'));
    }
    if (!isInternational) {
      const missingBr = [];
      if (onlyDigits(f.cep.value).length !== 8) missingBr.push(f.cep);
      if (!f.rua.value) missingBr.push(f.rua);
      if (!f.numero.value) missingBr.push(f.numero);
      if (!f.bairro.value) missingBr.push(f.bairro);
      if (!f.cidade.value) missingBr.push(f.cidade);
      if (!f.uf.value) missingBr.push(f.uf);
      if (missingBr.length) {
        missingBr.forEach((node) => node.classList.add('invalid'));
        return showStep1InlineError(missingBr[0], L('alert.addrBr'));
      }
    } else {
      const ruaIntl = document.getElementById('rua-intl');
      const cidadeIntl = document.getElementById('cidade-intl');
      const missingIntl = [];
      if (!ruaIntl?.value) missingIntl.push(ruaIntl);
      if (!cidadeIntl?.value) missingIntl.push(cidadeIntl);
      if (missingIntl.length) {
        missingIntl.forEach((node) => node?.classList.add('invalid'));
        return showStep1InlineError(missingIntl[0], L('alert.addrIntl'));
      }
    }
    // Aba "Já tenho conta": não ir ao pagamento com usuário/senha sem Entrar.
    if (!getCustomerUser() && els.checkoutAccountLogin && !els.checkoutAccountLogin.hidden && !els.accountGuestWrap?.hidden) {
      const loginEmail = (els.checkoutLoginEmail?.value || '').trim();
      const loginSenha = els.checkoutLoginSenha?.value || '';
      if (loginEmail || loginSenha) {
        if (!loginEmail || !loginSenha) {
          showCheckoutLoginStatus(L('account.loginNeedCreds'), 'error');
          focusCheckoutField(loginEmail ? els.checkoutLoginSenha : els.checkoutLoginEmail);
          return false;
        }
        return { needsLogin: true };
      }
    }
    return true;
  }

  async function createOrder(orderData) {
    const base = apiBase();
    if (base) {
      const headers = { 'Content-Type': 'application/json' };
      const token = customerToken();
      if (token) headers.Authorization = 'Bearer ' + token;
      const res = await fetch(base + '/orders', {
        method: 'POST',
        headers,
        body: JSON.stringify(orderData)
      });
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        const err = new Error(errBody.error || L('alert.orderError'));
        if (errBody.code) err.code = errBody.code;
        throw err;
      }
      return res.json();
    }

    const orderId = generateOrderId();
    const body = new FormData();
    body.append('_subject', cfg.formsubmit.subject);
    body.append('_captcha', 'false');
    body.append('_template', 'table');
    const subtotal = cartSubtotal();
    const perUnitModels = orderDeviceModelsSummary(orderData.items);
    const watchFields = {
      Pedido: orderId,
      Nome: orderData.nome,
      ...(perUnitModels
        ? { 'Modelos por produto e unidade': perUnitModels }
        : (orderData.smartwatch && orderData.smartwatch !== 'N/A'
          ? { 'Modelo do relógio': window.STF_ORDER_WATCH?.formatModel(orderData) || orderData.smartwatch }
          : {})),
      Total: formatBRL(subtotal + orderData.frete),
      Endereço: orderData.endereco
    };
    if (orderData.observacoes) watchFields.Observações = orderData.observacoes;
    Object.entries(watchFields).forEach(([k, v]) => body.append(k, v));
    await fetch(`https://formsubmit.co/ajax/${cfg.formsubmit.email}`, { method: 'POST', body, headers: { Accept: 'application/json' } });
    return { order: { ...orderData, orderId, total: subtotal + orderData.frete }, payment: { provider: 'static_pix', billingType: 'PIX' } };
  }

  function showPixUi() {
    if (els.pixUi) els.pixUi.hidden = false;
    if (els.cardUi) els.cardUi.hidden = true;
    if (els.paypalUi) els.paypalUi.hidden = true;
    els.paymentPanel?.classList.remove('mode-card', 'mode-paypal');
    els.paymentPanel?.classList.add('mode-pix');
  }

  function showCardUi() {
    if (els.pixUi) els.pixUi.hidden = true;
    if (els.cardUi) els.cardUi.hidden = false;
    if (els.paypalUi) els.paypalUi.hidden = true;
    els.paymentPanel?.classList.remove('mode-pix', 'mode-paypal');
    els.paymentPanel?.classList.add('mode-card');
  }

  function showPayPalUi(url) {
    if (els.pixUi) els.pixUi.hidden = true;
    if (els.cardUi) els.cardUi.hidden = true;
    if (els.paypalUi) els.paypalUi.hidden = false;
    els.paymentPanel?.classList.remove('mode-pix', 'mode-card');
    els.paymentPanel?.classList.add('mode-paypal');
    if (els.paypalPayLink && url) els.paypalPayLink.href = url;
  }

  function renderPix(orderId, total, payment) {
    showPixUi();
    els.pixQr.innerHTML = '';

    if (payment.pixQrEncoded) {
      const img = document.createElement('img');
      img.src = 'data:image/png;base64,' + payment.pixQrEncoded;
      img.width = 220; img.height = 220;
      els.pixQr.appendChild(img);
      els.pixCopy.value = payment.pixCopyPaste || '';
    } else {
      const payload = PixGenerator.generatePixPayload({
        key: cfg.pix.key, keyType: cfg.pix.keyType,
        merchantName: cfg.pix.merchantName, merchantCity: cfg.pix.merchantCity,
        amount: total, txid: orderId
      });
      new QRCode(els.pixQr, { text: payload, width: 220, height: 220, correctLevel: QRCode.CorrectLevel.M });
      els.pixCopy.value = payload;
    }
  }

  function showCardPayment(url, intlMp) {
    showCardUi();
    els.pixQr.innerHTML = '';
    if (els.cardPayLink && url) els.cardPayLink.href = url;
    if (els.cardPayText) {
      els.cardPayText.textContent = intlMp ? L('card.mp') : L('card.asaas');
    }
    els.confirmTitle.textContent = intlMp ? L('title.orderCard') : L('title.orderRegistered');
    els.confirmHint.textContent = intlMp ? L('hint.mpReturn') : L('confirm.hint');
  }

  let lastPaymentMethod = 'PIX';

  function trackGa(event, params) {
    window.STF_ANALYTICS?.track(event, params);
  }

  function hideSelfTestSkip() {
    if (els.selfTestPayWrap) els.selfTestPayWrap.hidden = true;
    pendingSelfTest = null;
  }

  function showSelfTestSkip(order, orderId, accessToken, total) {
    if (!order?.selfTestPix && !order?.selfTestPayPal && !order?.selfTestTester) {
      hideSelfTestSkip();
      return;
    }
    if (order.status === 'paid') {
      hideSelfTestSkip();
      return;
    }
    pendingSelfTest = { orderId, accessToken, total };
    if (els.selfTestPayWrap) els.selfTestPayWrap.hidden = false;
  }

  function markOrderPaidUi(orderId, total, orderTotal) {
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
    clearPendingCheckoutOrder();
    hideSelfTestSkip();
    els.paymentStatus.className = 'payment-status confirmed';
    els.paymentStatus.innerHTML = `<i class="fas fa-check-circle"></i> ${L('status.paid')}`;
    els.confirmTitle.textContent = L('title.paid');
    window.STF_ANALYTICS?.trackPurchase(orderId, total || orderTotal, lastPaymentMethod);
  }

  async function confirmSelfTestPayment() {
    if (!pendingSelfTest) return;
    const { orderId, accessToken, total } = pendingSelfTest;
    const base = apiBase();
    if (!base) return;
    if (els.btnSkipTestPay) els.btnSkipTestPay.disabled = true;
    try {
      const res = await fetch(`${base}/orders/${encodeURIComponent(orderId)}/confirm-test`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessToken })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || L('alert.orderError'));
      markOrderPaidUi(orderId, total, data.order?.total);
    } catch (err) {
      alert(err.message || L('alert.orderError'));
    } finally {
      if (els.btnSkipTestPay) els.btnSkipTestPay.disabled = false;
    }
  }

  function startPolling(orderId, accessToken, total) {
    const base = apiBase();
    if (!base || !accessToken) return;
    pollTimer = setInterval(async () => {
      try {
        const url = `${base}/orders/${encodeURIComponent(orderId)}?token=${encodeURIComponent(accessToken)}`;
        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) return;
        const order = await res.json();
        if (order.status === 'paid') {
          markOrderPaidUi(orderId, total, order.total);
        }
      } catch (e) { console.warn(e); }
    }, 3000);
  }

  async function processPayment() {
    if (payInFlight) return;
    const pagamento = els.form.querySelector('[name=pagamento]:checked')?.value;
    if (!pagamento) {
      alert(L('alert.paymentPick'));
      return;
    }
    if (isInternational && pagamento === 'PIX') {
      alert(L('alert.paymentPick'));
      return;
    }
    if (isInternational && isPaypalOnlyIntlCheckout() && pagamento !== 'PAYPAL') {
      alert(L('alert.paypalOnlyIntl'));
      return;
    }
    payInFlight = true;
    els.btnPay.disabled = true;
    setPayBtnLabel('btn.processing');
    try {
      if (intlPayMounted) {
        alert(L('alert.paypalCancelRetry') || 'Use the PayPal button above to finish payment.');
        return;
      }
      const orderData = collectOrderData();
      const wantsIntlCard = isInternational && orderData.pagamento === 'CARTAO';
      const wantsCardBr = !isInternational && orderData.pagamento === 'CARTAO';
      const wantsPaypal = orderData.pagamento === 'PAYPAL';
      lastPaymentMethod = wantsPaypal ? 'paypal' : ((wantsCardBr || wantsIntlCard) ? 'credit_card' : 'pix');

      // Reuse pending intl order after Back / Stripe cancel — do not POST /orders again.
      let result = null;
      if (isIntlEmbeddedCheckout() && window.STF_INTL_PAY) {
        const pending = readPendingCheckoutOrder();
        if (pending?.orderId && pending?.accessToken) {
          const existing = await fetchOrderForResume(pending.orderId, pending.accessToken);
          if (existing?.status === 'paid') {
            markOrderPaidUi(pending.orderId, existing.chargeAmount ?? existing.total, existing.total);
            els.orderId.textContent = pending.orderId;
            showStep(3);
            return;
          }
          if (existing?.status === 'pending_payment') {
            result = {
              order: existing,
              accessToken: pending.accessToken,
              payment: existing.payment || {}
            };
          } else {
            clearPendingCheckoutOrder();
          }
        }
      }
      if (!result) {
        result = await createOrder(orderData);
        if (result.order?.orderId && result.accessToken) {
          rememberPendingCheckoutOrder(result.order.orderId, result.accessToken);
        }
      }
      const selfTest = !!(result.order?.selfTestPix || result.order?.selfTestPayPal || result.order?.selfTestStripe || result.order?.selfTestTester);
      const chargeCur = String(result.order?.chargeCurrency || '').toUpperCase();
      const chargeAmt = result.order?.chargeAmount != null ? Number(result.order.chargeAmount) : null;
      const intlChargeOk = /^(USD|EUR|SEK|NOK|PLN|GBP)$/.test(chargeCur);
      const useForeignTotal = chargeAmt != null && intlChargeOk
        && (selfTest || isIntlEmbeddedCheckout());
      const total = useForeignTotal
        ? (selfTest ? Math.max(0.01, chargeAmt) : chargeAmt)
        : (result.order?.total || (cartSubtotal() + orderData.frete));
      const orderSnapshot = {
        items: (window.STF_CART?.load() || []).map((i) => ({ ...i })),
        subtotal: cartSubtotal() || resolveGrossProductTotal(result.order || {}),
        desconto: result.order?.couponDiscount ?? appliedCoupon?.desconto ?? 0,
        couponPercent: result.order?.couponPercent ?? appliedCoupon?.percent ?? null,
        frete: selfTest ? (result.order?.freteOriginal ?? orderData.frete) : (result.order?.frete ?? orderData.frete),
        total,
        totalCurrency: useForeignTotal ? chargeCur : 'BRL',
        totalOriginal: selfTest ? (result.order?.totalOriginal ?? null) : null,
        selfTest
      };
      lockCheckoutSidebar(orderSnapshot);
      const orderId = result.order?.orderId;
      const accessToken = result.accessToken;
      const payment = result.payment || {};
      if (!orderId) throw new Error(L('alert.orderInvalid'));

      if (isIntlEmbeddedCheckout() && window.STF_INTL_PAY) {
        lockCheckoutSidebar(orderSnapshot);
        if (result.customerToken && window.STF_ACCOUNT) {
          const u = getCustomerUser() || { nome: orderData.nome, email: orderData.email };
          window.STF_ACCOUNT.setSession(result.customerToken, u);
          renderCheckoutAccountUI();
          window.STF_ACCOUNT.initNav();
        }
        intlPayMounted = true;
        if (els.btnPay) {
          els.btnPay.hidden = true;
          els.btnPay.style.display = 'none';
          els.btnPay.disabled = true;
        }
        if (els.btnBack) {
          els.btnBack.hidden = false;
          els.btnBack.style.display = 'inline-flex';
        }
        document.getElementById('payment-notice-intl')?.setAttribute('hidden', '');
        document.getElementById('payment-options-intl')?.setAttribute('hidden', '');
        await window.STF_INTL_PAY.payAfterOrder(orderId, accessToken, {
          onSuccess: () => {
            markOrderPaidUi(orderId, total, total);
            window.STF_CART?.clear();
            window.STF_CART?.initBadges?.();
            els.confirmTitle.textContent = L('title.orderRegistered');
            els.orderId.textContent = orderId;
            els.pixAmount.textContent = formatBRL(total);
            els.paymentStatus.hidden = false;
            els.paymentStatus.className = 'payment-status confirmed';
            els.paymentStatus.innerHTML = `<i class="fas fa-check-circle"></i> ${L('status.paid')}`;
            showStep(3);
          }
        });
        startPolling(orderId, accessToken, total);
        return;
      }

      if (result.customerToken && window.STF_ACCOUNT) {
        const u = getCustomerUser() || { nome: orderData.nome, email: orderData.email };
        window.STF_ACCOUNT.setSession(result.customerToken, u);
        renderCheckoutAccountUI();
        window.STF_ACCOUNT.initNav();
      }

      els.pixAmount.textContent = formatBRL(total);
      els.orderId.textContent = orderId;
      els.paymentStatus.hidden = false;
      els.paymentStatus.className = 'payment-status waiting';

      if (wantsPaypal) {
        if (payment.billingType !== 'PAYPAL' || !payment.approveUrl) {
          throw new Error(L('alert.paypalUnavailable'));
        }
        showPayPalUi(payment.approveUrl);
        els.confirmTitle.textContent = L('title.orderPaypal');
        els.confirmHint.textContent = L('hint.paypalReturn');
        els.paymentStatus.innerHTML =
          `<i class="fas fa-spinner fa-spin"></i> ${L('status.redirectPaypal')}`;
        showStep(3);
        window.location.href = payment.approveUrl;
        return;
      } else if (wantsIntlCard) {
        const mpUrl = payment.approveUrl || payment.invoiceUrl;
        if (payment.billingType !== 'MP_CHECKOUT' || !mpUrl) {
          throw new Error(L('alert.intlCardUnavailable'));
        }
        showCardPayment(mpUrl, true);
        els.confirmTitle.textContent = L('title.orderCard');
        els.confirmHint.textContent = L('hint.mpReturn');
        els.paymentStatus.innerHTML =
          `<i class="fas fa-spinner fa-spin"></i> ${L('status.redirectMp')}`;
        showStep(3);
        window.location.href = mpUrl;
        return;
      } else if (wantsCardBr) {
        const mpUrl = payment.approveUrl || payment.invoiceUrl;
        if (payment.billingType === 'MP_CHECKOUT' && mpUrl) {
          showCardPayment(mpUrl, true);
          els.confirmTitle.textContent = L('title.orderCard');
          els.confirmHint.textContent = L('hint.mpReturn');
          els.paymentStatus.innerHTML =
            `<i class="fas fa-spinner fa-spin"></i> ${L('status.redirectMp')}`;
          showStep(3);
          window.location.href = mpUrl;
          return;
        }
        if (payment.billingType !== 'CREDIT_CARD' || !payment.invoiceUrl) {
          throw new Error(L('alert.cardBrUnavailable'));
        }
        showCardPayment(payment.invoiceUrl, false);
        els.paymentStatus.innerHTML =
          `<i class="fas fa-spinner fa-spin"></i> ${L('status.cardWindow')}`;
        try { window.open(payment.invoiceUrl, '_blank', 'noopener,noreferrer'); } catch (_) { /* link visível no botão */ }
      } else {
        renderPix(orderId, total, payment);
        if (payment.autoConfirm) {
          els.paymentStatus.innerHTML = `<i class="fas fa-spinner fa-spin"></i> ${L('status.waitPix')}`;
        } else {
          const wa = (cfg.whatsapp || '5511913394665').replace(/\D/g, '');
          const waText = encodeURIComponent(L('status.pixWhatsappText', { id: orderId, total: formatBRL(total) }));
          els.paymentStatus.innerHTML =
            `<p><strong>${L('status.pixRegistered', { id: orderId })}</strong></p>` +
            `<p>${L('status.pixManualHint')}</p>` +
            `<p><a class="btn-whatsapp-proof" href="https://wa.me/${wa}?text=${waText}" target="_blank" rel="noopener">` +
            `<i class="fab fa-whatsapp"></i> ${L('status.pixWhatsapp')}</a></p>` +
            `<p class="payment-hint-small">${L('status.pixManualConfirm')}</p>`;
        }
      }

      trackGa('pedido_criado', {
        pedido: orderId,
        valor: total,
        moeda: 'BRL',
        pagamento: lastPaymentMethod === 'paypal' ? 'paypal' : (lastPaymentMethod === 'credit_card' ? 'cartao' : 'pix')
      });

      if (accessToken) startPolling(orderId, accessToken, total);
      showSelfTestSkip(result.order, orderId, accessToken, total);
      showStep(3);
    } catch (err) {
      const pending = readPendingCheckoutOrder();
      await restoreCheckoutAfterPaymentAbort(pending?.orderId, pending?.accessToken);
      const msg = err.message || L('alert.orderError');
      const badPw = err.code === 'ACCOUNT_EXISTS_BAD_PASSWORD'
        || /já (tem|existe) (uma )?conta/i.test(msg)
        || /already (has|exists).*account/i.test(msg);
      if (badPw) {
        // Mantém o usuário no checkout: aba Login + erro inline (sem alert / sem Minha Conta).
        showStep(1);
        const emailVal = (els.form?.querySelector('[name=email]')?.value || '').trim();
        const senhaVal = els.checkoutSenha?.value || '';
        setCheckoutAccountTab('login');
        if (els.checkoutLoginEmail && emailVal) els.checkoutLoginEmail.value = emailVal;
        if (els.checkoutLoginSenha && senhaVal) els.checkoutLoginSenha.value = senhaVal;
        showCheckoutLoginStatus(L('alert.accountExistsBadPassword') || msg, 'error');
        setTimeout(() => {
          try { els.checkoutLoginSenha?.focus?.({ preventScroll: true }); } catch (_) {
            els.checkoutLoginSenha?.focus?.();
          }
        }, 280);
      } else {
        alert(msg);
      }
    } finally {
      payInFlight = false;
      if (!intlPayMounted) {
        els.btnPay.disabled = false;
        setPayBtnLabel('btn.pay');
      }
    }
  }

  function bindPasswordToggles() {
    document.querySelectorAll('.checkout-password-toggle').forEach((btn) => {
      if (btn.dataset.bound) return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', () => {
        const input = btn.closest('.checkout-password-wrap')?.querySelector('input');
        if (!input) return;
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        btn.setAttribute('aria-pressed', show ? 'true' : 'false');
        const icon = btn.querySelector('i');
        if (icon) {
          icon.classList.toggle('fa-eye', !show);
          icon.classList.toggle('fa-eye-slash', show);
        }
        btn.setAttribute('aria-label', L(show ? 'account.hidePassword' : 'account.showPassword'));
      });
    });
  }

  let eventsBound = false;

  function bindEvents() {
    if (eventsBound) return;
    try {
      bindPasswordToggles();
      els.paisCode?.addEventListener('change', () => {
        if (els.paisCode?.dataset?.stfProgrammatic !== '1') markCountrySelectTouched();
        toggleAddressForm();
        window.STF_ADDRESS_AUTOCOMPLETE?.rebind?.();
      });
      els.form?.querySelectorAll('input[name="pagamento"]').forEach((r) => {
        r.addEventListener('change', () => updateSummary());
      });
      els.smartwatchBrandSelect?.addEventListener('change', () => {
        clearWatchFieldError();
        updateObservacoesField();
        updateSensorWarn();
        renderPeliculaUpsell();
      });
      els.checkoutWatchBlock?.addEventListener('change', (event) => {
        const select = event.target.closest('.checkout-watch-model-select');
        if (!select) return;
        const productId = select.dataset.productId;
        const index = Number(select.dataset.modelIndex);
        const item = window.STF_CART?.load().find((line) => line.productId === productId);
        if (!item || !Number.isInteger(index)) return;
        const models = Array.from({ length: item.qty }, (_, modelIndex) => String(item.models?.[modelIndex] || ''));
        models[index] = select.value;
        window.STF_CART.setModels(productId, models);
        setLegacyWatchValue(models.find(Boolean) || '');
        clearWatchFieldError();
        updateObservacoesField();
        updateSensorWarn();
        renderPeliculaUpsell();
        const sidebarLine = [...(els.cartSidebar?.querySelectorAll('.cart-line') || [])]
          .find((line) => line.dataset.productId === productId);
        if (sidebarLine) {
          const currentItem = window.STF_CART.load().find((line) => line.productId === productId);
          const oldSummary = sidebarLine.querySelector('.cart-line-models');
          const summary = document.createElement('small');
          summary.className = 'cart-line-models';
          summary.innerHTML = cartModelSummaryContent(currentItem || {});
          if (summary.textContent) {
            if (oldSummary) oldSummary.replaceWith(summary);
            else sidebarLine.querySelector('.cart-line-info')?.insertBefore(summary, sidebarLine.querySelector('.cart-qty'));
          } else {
            oldSummary?.remove();
          }
        }
      });
      els.observacoes?.addEventListener('input', clearObservacoesFieldError);
      els.form?.addEventListener('input', (e) => {
        const t = e.target;
        if (!t || !t.classList?.contains('invalid')) return;
        if (!/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) return;
        t.classList.remove('invalid');
        syncModelPickerInvalid(t);
        const banner = document.getElementById('checkout-validation-banner');
        if (banner && !els.form.querySelector('.invalid')) {
          banner.hidden = true;
          banner.textContent = '';
        }
      });
      els.cep?.addEventListener('input', (e) => {
        e.target.value = maskCep(e.target.value);
        const cep = onlyDigits(e.target.value);
        if (cep.length < 8) lastCepLookup = '';
        else if (cep !== lastCepLookup) lastCepLookup = '';
        if (cep.length === 8) {
          clearTimeout(cepLookupTimer);
          cepLookupTimer = setTimeout(() => lookupCepFromField(), 350);
        }
      });
      els.cep?.addEventListener('blur', () => lookupCepFromField());

      els.form?.telefone?.addEventListener('input', (e) => {
        e.target.value = formatPhoneInput(e.target.value, isInternational);
      });
      els.form?.cpf?.addEventListener('input', (e) => { if (!isInternational) e.target.value = maskCpf(e.target.value); });

      ['rua', 'numero', 'complemento', 'bairro', 'cidade', 'uf'].forEach((field) => {
        const input = els.form?.[field];
        if (!input) return;
        input.addEventListener('blur', () => {
          if (isInternational) return;
          if (isBrCepReady()) scheduleQuoteShippingIfReady();
        });
        input.addEventListener('change', () => {
          if (isInternational) return;
          if (isBrCepReady()) scheduleQuoteShippingIfReady();
        });
      });

      ['postal-intl', 'rua-intl', 'cidade-intl'].forEach((id) => {
        const input = document.getElementById(id);
        input?.addEventListener('blur', () => { if (isInternational) scheduleQuoteShippingIfReady(); });
        input?.addEventListener('change', () => { if (isInternational) scheduleQuoteShippingIfReady(); });
      });

      els.btnNext?.addEventListener('click', async () => {
        const ok = validateStep1();
        if (!ok) return;
        if (ok && ok.needsLogin) {
          await checkoutLogin();
          if (!getCustomerUser()) return;
        }
        showStep(2);
      });
      els.btnBack?.addEventListener('click', () => { goBackFromCheckout(); });
      els.btnPay?.addEventListener('click', processPayment);

      if (els.senhaWrap && els.criarConta) {
        els.senhaWrap.hidden = !els.criarConta.checked;
        els.criarConta.addEventListener('change', () => {
          els.senhaWrap.hidden = !els.criarConta.checked;
          // Sem "Criar conta" ligada: limpa senha pra não parecer que conta foi criada.
          if (!els.criarConta.checked && els.checkoutSenha) els.checkoutSenha.value = '';
        });
      }

      document.querySelectorAll('[data-checkout-account-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          setCheckoutAccountTab(btn.getAttribute('data-checkout-account-tab'));
        });
      });
      els.btnCheckoutLogin?.addEventListener('click', checkoutLogin);
      document.querySelectorAll('[data-account-nav]').forEach((slot) => {
        slot.addEventListener('click', (e) => {
          const loginLink = e.target.closest?.('a.account-nav-login');
          if (loginLink) openCheckoutLoginTab(e);
        });
      });
      window.addEventListener('stf-account-changed', () => renderCheckoutAccountUI());

      document.getElementById('btn-copy-pix')?.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(els.pixCopy?.value || ''); }
        catch { els.pixCopy?.select(); document.execCommand('copy'); }
      });

      els.btnApplyCoupon?.addEventListener('click', () => applyCoupon());
      els.btnSkipTestPay?.addEventListener('click', confirmSelfTestPayment);
      els.couponInput?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          applyCoupon();
        }
      });
      els.couponInput?.addEventListener('input', () => {
        if (appliedCoupon && normalizeCouponInput(els.couponInput.value) !== appliedCoupon.code) {
          appliedCoupon = null;
          showCouponMessage('', '');
          updateSummary();
          maybeRefreshShippingAfterCoupon();
        }
      });
      eventsBound = true;
    } catch (err) {
      console.error('Checkout bindEvents failed:', err);
    }
  }

  function normalizeCouponInput(value) {
    return String(value || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  }

  async function handleMercadoPagoReturn() {
    const params = new URLSearchParams(location.search);
    const mpState = params.get('mp');
    if (!mpState) return false;

    if (mpState === 'failure') {
      alert(L('alert.mpFail'));
      history.replaceState({}, '', location.pathname);
      return true;
    }

    const orderId = params.get('orderId');
    const accessToken = params.get('accessToken');
    if (!orderId || !accessToken) return false;

    els.orderId.textContent = orderId;
    els.paymentStatus.hidden = false;
    lastPaymentMethod = 'credit_card';

    if (mpState === 'success' || params.get('collection_status') === 'approved') {
      els.paymentStatus.className = 'payment-status waiting';
      els.paymentStatus.innerHTML =
        `<i class="fas fa-spinner fa-spin"></i> ${L('status.confirmMp')}`;
    } else {
      els.paymentStatus.className = 'payment-status waiting';
      els.paymentStatus.innerHTML =
        `<i class="fas fa-spinner fa-spin"></i> ${L('status.pendingMp')}`;
    }

    showCardPayment('#', true);
    els.confirmTitle.textContent = mpState === 'success' ? L('title.mpReceived') : L('title.mpProcessing');
    window.STF_CART?.clear();
    window.STF_CART?.initBadges?.();
    try {
      const res = await fetch(
        `${apiBase()}/orders/${encodeURIComponent(orderId)}?token=${encodeURIComponent(accessToken)}`,
        { cache: 'no-store' }
      );
      if (res.ok) {
        const data = await res.json();
        els.pixAmount.textContent = formatBRL(data.total);
        lockCheckoutSidebar(snapshotFromOrder(data));
      } else {
        lockCheckoutSidebar({ produto: orderId, total: 0 });
      }
    } catch {
      lockCheckoutSidebar({ produto: orderId, total: 0 });
    }
    showStep(3);
    startPolling(orderId, accessToken);
    history.replaceState({}, '', location.pathname);
    return true;
  }

  async function handlePayPalReturn() {
    const params = new URLSearchParams(location.search);
    const paypalState = params.get('paypal');
    if (!paypalState) return false;

    const orderId = params.get('orderId');
    const accessToken = params.get('accessToken');

    if (paypalState === 'cancel') {
      history.replaceState({}, '', location.pathname);
      if (orderId && accessToken) rememberPendingCheckoutOrder(orderId, accessToken);
      const restored = await restoreCheckoutAfterPaymentAbort(orderId, accessToken);
      alert(restored ? L('alert.paypalCancelRetry') : L('alert.paypalCancel'));
      return restored;
    }
    if (paypalState !== 'success') return false;

    const paypalOrderId = params.get('token');
    if (!orderId || !accessToken || !paypalOrderId) return false;

    const base = apiBase();
    if (!base) return false;

    try {
      showStep(3);
      els.paymentStatus.hidden = false;
      els.paymentStatus.className = 'payment-status waiting';
      els.paymentStatus.innerHTML = `<i class="fas fa-spinner fa-spin"></i> ${L('status.confirmPaypal')}`;

      const res = await fetch(`${base}/orders/${encodeURIComponent(orderId)}/paypal/capture`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessToken, paypalOrderId })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || L('alert.paypalConfirmFail'));

      els.orderId.textContent = orderId;
      els.pixAmount.textContent = formatBRL(data.order?.total || 0);
      lastPaymentMethod = 'paypal';

      if (data.status === 'paid' || data.order?.status === 'paid') {
        els.paymentStatus.className = 'payment-status confirmed';
        els.paymentStatus.innerHTML = `<i class="fas fa-check-circle"></i> ${L('status.paypalOk')}`;
        els.confirmTitle.textContent = L('title.paid');
        window.STF_ANALYTICS?.trackPurchase(orderId, data.order?.total, 'paypal');
      } else {
        els.paymentStatus.innerHTML = `<i class="fas fa-spinner fa-spin"></i> ${L('status.waitPaypal')}`;
        startPolling(orderId, accessToken, data.order?.total);
      }

      if (data.order) lockCheckoutSidebar(snapshotFromOrder(data.order));
      else lockCheckoutSidebar({ produto: orderId, total: data.order?.total || 0 });

      history.replaceState({}, '', location.pathname);
      return true;
    } catch (err) {
      history.replaceState({}, '', location.pathname);
      const restored = await restoreCheckoutAfterPaymentAbort(orderId, accessToken);
      alert(restored ? `${err.message || L('alert.paypalConfirmError')}\n\n${L('alert.paypalCancelRetry')}` : (err.message || L('alert.paypalConfirmError')));
      return restored;
    }
  }

  async function resumeOrderFromUrl() {
    const params = new URLSearchParams(location.search);
    const pedido = params.get('pedido');
    const token = params.get('token');
    if (!pedido || !token) return false;

    const base = apiBase();
    if (!base) return false;

    try {
      const res = await fetch(
        `${base}/orders/${encodeURIComponent(pedido)}?token=${encodeURIComponent(token)}`,
        { cache: 'no-store' }
      );
      if (!res.ok) return false;
      const data = await res.json();
      if (!data?.orderId) return false;

      els.orderId.textContent = data.orderId;
      els.pixAmount.textContent = formatBRL(data.total);
      els.paymentStatus.hidden = false;

      if (data.status === 'paid') {
        els.paymentStatus.className = 'payment-status confirmed';
        els.paymentStatus.innerHTML = `<i class="fas fa-check-circle"></i> ${L('status.paidAlready')}`;
        els.confirmTitle.textContent = L('title.paid');
        lockCheckoutSidebar(snapshotFromOrder(data));
        hideSelfTestSkip();
        showStep(3);
        history.replaceState({}, '', location.pathname);
        return true;
      }

      if (data.status !== 'pending_payment') return false;

      const payment = data.payment || {};
      lastPaymentMethod = payment.billingType === 'PAYPAL' ? 'paypal'
        : (payment.billingType === 'CREDIT_CARD' || payment.billingType === 'MP_CHECKOUT' ? 'credit_card' : 'pix');

      if (payment.billingType === 'PAYPAL' && payment.approveUrl) {
        showPayPalUi(payment.approveUrl);
        els.paymentStatus.className = 'payment-status waiting';
        els.paymentStatus.innerHTML =
          `<i class="fas fa-spinner fa-spin"></i> ${L('status.paypalBtn')}`;
      } else if (payment.billingType === 'MP_CHECKOUT' && (payment.approveUrl || payment.invoiceUrl)) {
        showCardPayment(payment.approveUrl || payment.invoiceUrl, true);
        els.paymentStatus.className = 'payment-status waiting';
        els.paymentStatus.innerHTML =
          `<i class="fas fa-spinner fa-spin"></i> ${L('status.cardMpLink')}`;
      } else if (payment.billingType === 'CREDIT_CARD' && payment.invoiceUrl) {
        showCardPayment(payment.invoiceUrl, false);
        els.paymentStatus.className = 'payment-status waiting';
        els.paymentStatus.innerHTML =
          `<i class="fas fa-spinner fa-spin"></i> ${L('status.cardLink')}`;
      } else {
        renderPix(data.orderId, data.total, payment);
        els.paymentStatus.className = 'payment-status waiting';
        els.paymentStatus.innerHTML = payment.autoConfirm
          ? `<i class="fas fa-spinner fa-spin"></i> ${L('status.waitPix')}`
          : `<p>${L('status.waitPixManual')}</p>`;
      }

      startPolling(data.orderId, token, data.total);
      showSelfTestSkip(data, data.orderId, token, data.total);
      lockCheckoutSidebar(snapshotFromOrder(data));
      window.STF_CART?.clear();
      window.STF_CART?.initBadges?.();
      showStep(3);
      history.replaceState({}, '', location.pathname);
      return true;
    } catch (e) {
      console.warn('Retomar pedido:', e);
      return false;
    }
  }

  async function handleStripeReturn() {
    const params = new URLSearchParams(location.search);
    const stripeState = params.get('stripe');
    if (!stripeState) return false;
    const orderId = params.get('orderId');
    const accessToken = params.get('accessToken');

    // Hosted Checkout cancel — keep the same pending order for the next Pay click.
    if (stripeState === 'cancel') {
      history.replaceState({}, '', location.pathname);
      if (orderId && accessToken) rememberPendingCheckoutOrder(orderId, accessToken);
      const restored = await restoreCheckoutAfterPaymentAbort(orderId, accessToken);
      if (restored) {
        try { await window.STF_INTL_PAY?.initUi?.(); } catch (_) { /* ok */ }
        alert(L('alert.paypalCancelRetry') || 'Payment cancelled — you can try again.');
      }
      return restored;
    }

    if (stripeState !== 'return') return false;
    if (!orderId || !accessToken) return false;

    rememberPendingCheckoutOrder(orderId, accessToken);
    els.orderId.textContent = orderId;
    els.paymentStatus.hidden = false;
    els.paymentStatus.className = 'payment-status waiting';
    els.paymentStatus.innerHTML = `<i class="fas fa-spinner fa-spin"></i> ${L('status.confirmStripe')}`;
    showStep(3);
    window.STF_CART?.clear();
    window.STF_CART?.initBadges?.();
    try {
      const res = await fetch(
        `${apiBase()}/orders/${encodeURIComponent(orderId)}?token=${encodeURIComponent(accessToken)}`,
        { cache: 'no-store' }
      );
      if (res.ok) {
        const data = await res.json();
        els.pixAmount.textContent = formatBRL(data.total);
        lockCheckoutSidebar(snapshotFromOrder(data));
        if (data.status === 'paid') {
          markOrderPaidUi(orderId, data.chargeAmount ?? data.total, data.total);
          els.confirmTitle.textContent = L('title.orderRegistered');
        } else {
          startPolling(orderId, accessToken, data.total);
        }
      }
    } catch (e) { console.warn(e); }
    history.replaceState({}, '', location.pathname);
    return true;
  }

  async function boot() {
    try {
      els.form = document.getElementById('checkout-form') || els.form;
      els.steps = document.querySelectorAll('.checkout-step');
      els.indicators = document.querySelectorAll('.step-indicator');
      els.btnNext = document.getElementById('btn-next') || els.btnNext;
      els.btnBack = document.getElementById('btn-back') || els.btnBack;
      els.btnPay = document.getElementById('btn-pay') || els.btnPay;
      els.paisCode = document.getElementById('pais-code') || els.paisCode;
      els.addressBr = document.getElementById('address-br') || els.addressBr;
      els.addressIntl = document.getElementById('address-intl') || els.addressIntl;
      els.smartwatchBrandSelect = document.getElementById('smartwatch-brand-select') || els.smartwatchBrandSelect;
      els.smartwatchSelect = document.getElementById('smartwatch-select') || els.smartwatchSelect;
      els.checkoutWatchBlock = document.getElementById('checkout-watch-block') || els.checkoutWatchBlock;
      els.cartSidebar = document.getElementById('cart-sidebar-items') || els.cartSidebar;
      els.summaryProduct = document.getElementById('summary-product') || els.summaryProduct;
      els.summaryShipping = document.getElementById('summary-shipping') || els.summaryShipping;
      els.summaryTotal = document.getElementById('summary-total') || els.summaryTotal;
      els.stickyTotal = document.getElementById('checkout-sticky-total') || els.stickyTotal;
      els.stickyTotalValue = document.getElementById('checkout-sticky-total-value') || els.stickyTotalValue;
      els.checkoutSidebar = document.querySelector('.checkout-sidebar') || els.checkoutSidebar;
      els.shippingHint = document.getElementById('shipping-hint') || els.shippingHint;
      els.shippingOptionsWrap = document.getElementById('shipping-options-wrap') || els.shippingOptionsWrap;
      els.shippingOptionsEl = document.getElementById('shipping-options') || els.shippingOptionsEl;
      els.peliculaUpsell = document.getElementById('pelicula-upsell') || els.peliculaUpsell;
      els.selfTestPayWrap = document.getElementById('self-test-pay-wrap') || els.selfTestPayWrap;
      els.checkoutAccountRegister = document.getElementById('checkout-account-register') || els.checkoutAccountRegister;
      els.checkoutAccountLogin = document.getElementById('checkout-account-login') || els.checkoutAccountLogin;
      els.checkoutLoginEmail = document.getElementById('checkout-login-email') || els.checkoutLoginEmail;
      els.checkoutLoginSenha = document.getElementById('checkout-login-senha') || els.checkoutLoginSenha;
      els.btnCheckoutLogin = document.getElementById('btn-checkout-login') || els.btnCheckoutLogin;
      els.criarConta = document.getElementById('criar-conta') || els.criarConta;
      els.senhaWrap = document.getElementById('senha-wrap') || els.senhaWrap;

      // Bind clicks before any await — otherwise a later boot error leaves Continue / account tabs dead
      bindEvents();

      // Market shell first — never let BR CEP/PIX HTML bleed into EN/IT (or vice versa)
      applyCheckoutMarketShell();
      window.STF_I18N?.applyCheckoutDom?.();
      cfg = await StoreConfig.load();
      products = cfg.products?.length ? cfg.products : (cfg.product ? [cfg.product] : []);
      window.STF_CART?.syncPrices?.(products);
      // Seed BEFORE any later await/throw — otherwise Buy?produto=&comprar=1 bounces to loja.
      seedCartFromUrl();
      populateSelects();
      updateSmartwatchVisibility();
      await initializeLocalizedCheckout();
      if (isInternational) await refreshDisplayCurrency();
      window.STF_CART?.initBadges();
      const mpDone = await handleMercadoPagoReturn();
      const stripeDone = mpDone ? false : await handleStripeReturn();
      const paypalDone = mpDone || stripeDone ? false : await handlePayPalReturn();
      const resumed = mpDone || stripeDone || paypalDone || await resumeOrderFromUrl();
      if (!resumed) {
        seedCartFromUrl();
        if (window.STF_CART?.isEmpty()) {
          const stillBuying = new URLSearchParams(location.search).has('produto');
          if (!stillBuying) {
            window.location.replace(lojaHref());
            return;
          }
        }
        renderCartSidebar();
        updateSummary();
        updatePaymentOptionsForCountry();
        try { if (isIntlEmbeddedCheckout()) await window.STF_INTL_PAY?.initUi?.(); } catch (e) { console.warn('intl pay ui', e); }
        showStep(1);
        seedCouponFromUrl();
      }
      await loadCustomerSession();
      if (!orderSidebarLocked && window.STF_CART && !window.STF_CART.isEmpty()) {
        renderCartSidebar();
        updateSmartwatchVisibility();
        updateSummary();
        window.STF_CART.initBadges();
      }
      scheduleQuoteShippingIfReady();
      setTimeout(scheduleQuoteShippingIfReady, 450);
      setTimeout(scheduleQuoteShippingIfReady, 1200);
      bindEvents();
      trackGa('entrou_loja', {
        valor_produto: cartSubtotal() || cfg.product?.price || 62.9,
        moeda: 'BRL'
      });
      updateCpfLabel();
      updatePhoneField();
    } catch (err) {
      console.error('Checkout boot failed:', err);
      try {
        els.cartSidebar = document.getElementById('cart-sidebar-items');
        els.btnNext = document.getElementById('btn-next') || els.btnNext;
        els.paisCode = document.getElementById('pais-code') || els.paisCode;
        els.form = document.getElementById('checkout-form') || els.form;
        bindEvents();
        seedCartFromUrl();
        if (window.STF_CART && !window.STF_CART.isEmpty()) {
          renderCartSidebar();
          updateSmartwatchVisibility();
          updateSummary();
          window.STF_CART.initBadges();
          showStep(1);
          scheduleQuoteShippingIfReady();
        } else if (!new URLSearchParams(location.search).has('produto')) {
          window.location.replace(lojaHref());
        }
      } catch (e2) {
        console.error('Checkout recovery failed:', e2);
      }
    }
  }

  let bootStarted = false;
  function startCheckoutBoot() {
    if (bootStarted) return;
    bootStarted = true;
    boot().catch((err) => console.error('Checkout boot rejected:', err));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startCheckoutBoot);
  } else {
    startCheckoutBoot();
  }
  window.addEventListener('stf-config-ready', (ev) => {
    if (!document.body?.classList.contains('checkout-page')) return;
    cfg = ev.detail || window.CHECKOUT_CONFIG || cfg;
    products = cfg.products?.length ? cfg.products : (cfg.product ? [cfg.product] : products);
    try {
      populateCountrySelect(cfg);
      renderWatchModelFields();
    } catch (e) {
      console.warn('stf-config-ready populate', e);
    }
    if (!orderSidebarLocked) {
      try { seedCartFromUrl(); } catch (e) { console.warn('stf-config-ready seed', e); }
    }
    initializeLocalizedCheckout().catch(() => {});
    if (!orderSidebarLocked && window.STF_CART && !window.STF_CART.isEmpty()) {
      try {
        renderCartSidebar();
        updateSmartwatchVisibility();
        updateSummary();
        window.STF_CART.initBadges();
      } catch (e) {
        console.warn('stf-config-ready cart render', e);
      }
    }
  });
})();
