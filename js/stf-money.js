/**
 * BRL → visitor currency. .com uses list prices (PPP-style), not raw FX, for products.
 * Shipping may still use FX rates.
 */
window.STF_MONEY = (function () {
  const COUNTRY_CURRENCY = {
    US: 'USD', CA: 'CAD', MX: 'MXN', GB: 'GBP', IE: 'EUR', FR: 'EUR', DE: 'EUR', IT: 'EUR',
    ES: 'EUR', PT: 'EUR', NL: 'EUR', BE: 'EUR', AT: 'EUR', FI: 'EUR', SI: 'EUR', CH: 'CHF',
    SE: 'SEK', NO: 'NOK', DK: 'DKK', PL: 'PLN', CZ: 'CZK', AU: 'AUD', NZ: 'NZD', JP: 'USD',
    KR: 'KRW', CN: 'CNY', HK: 'HKD', SG: 'SGD', IN: 'INR', AE: 'AED', IL: 'ILS', ZA: 'ZAR',
    AR: 'ARS', CL: 'CLP', CO: 'COP', UY: 'UYU', PY: 'PYG', BR: 'BRL'
  };

  /** Page lang → charge/display currency on .com (list price / PPP). */
  const LANG_CURRENCY = {
    pt: 'BRL',
    en: 'USD',
    it: 'EUR',
    de: 'EUR',
    es: 'EUR',
    pl: 'PLN',
    sl: 'EUR',
    fr: 'EUR',
    nl: 'EUR',
    fi: 'EUR',
    sv: 'SEK',
    no: 'NOK',
    ja: 'USD'
  };

  const LANG_COUNTRY = {
    en: 'US', it: 'IT', de: 'DE', es: 'ES', pl: 'PL', sl: 'SI',
    fr: 'FR', nl: 'NL', sv: 'SE', no: 'NO', fi: 'FI', pt: 'PT', ja: 'JP'
  };

  function isComPtPath() {
    if (window.STF_PAGE_LANG?.isComPtPath) return !!window.STF_PAGE_LANG.isComPtPath();
    const p = typeof location !== 'undefined' ? location.pathname : '';
    return isIntlHost() && (p === '/pt' || p.indexOf('/pt/') === 0);
  }

  const LOCALE = {
    USD: 'en-US', EUR: 'de-DE', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', CHF: 'de-CH',
    JPY: 'ja-JP', BRL: 'pt-BR', SEK: 'sv-SE', NOK: 'nb-NO', PLN: 'pl-PL'
  };

  const COUNTRY_LOCALE = {
    IT: 'it-IT', US: 'en-US', GB: 'en-GB', BR: 'pt-BR', FR: 'fr-FR', NL: 'nl-NL',
    DE: 'de-DE', ES: 'es-ES', PL: 'pl-PL', SI: 'sl-SI', SE: 'sv-SE', NO: 'nb-NO', FI: 'fi-FI', JP: 'ja-JP'
  };

  let cache = { currency: null, rate: null, at: 0 };

  function resetCache() {
    cache = { currency: null, rate: null, at: 0 };
  }

  function isIntlHost() {
    return !!(window.STF_SITE?.isIntlHost?.() || /\.sensortattoofix\.com$/i.test(location.hostname));
  }

  function pageLang() {
    if (window.STF_PAGE_LANG?.get) return window.STF_PAGE_LANG.get();
    if (window.STF_I18N?.getLang) return window.STF_I18N.getLang();
    const path = typeof location !== 'undefined' ? location.pathname : '';
    if (path === '/pt' || path.indexOf('/pt/') === 0) return 'pt';
    const m = path.match(/^\/(en|it|de|es|pl|sl|fr|nl|sv|no|fi|ja)(\/|$)/i);
    if (m) return m[1].toLowerCase();
    if (isIntlHost()) return 'en';
    return 'pt';
  }

  function registryCurrencies(config) {
    const list = config?.intlCurrencies || window.STF_STORE_CONFIG?.intlCurrencies || null;
    return Array.isArray(list) ? list.filter((c) => c && c.active !== false && c.code) : null;
  }

  function currencyForCountry(code, config) {
    const c = String(code || '').toUpperCase();
    const list = registryCurrencies(config);
    if (list) {
      for (const row of list) {
        if ((row.countries || []).map((x) => String(x).toUpperCase()).includes(c)) {
          return String(row.code).toUpperCase();
        }
      }
    }
    return COUNTRY_CURRENCY[c] || 'USD';
  }

  function currencyForLang(lang, config) {
    const l = String(lang || pageLang() || 'en').toLowerCase();
    // .com /pt/ = Portugal INT → EUR (never BRL list price on the European storefront)
    if (l === 'pt' && isComPtPath()) return 'EUR';
    if (l === 'pt') return 'BRL';
    const list = registryCurrencies(config);
    if (list) {
      for (const row of list) {
        if ((row.langs || []).map((x) => String(x).toLowerCase()).includes(l)) {
          return String(row.code).toUpperCase();
        }
      }
    }
    return LANG_CURRENCY[l] || (isIntlHost() ? 'USD' : 'BRL');
  }

  function localeFor(currency, countryCode) {
    const byCountry = COUNTRY_LOCALE[String(countryCode || '').toUpperCase()];
    if (byCountry) return byCountry;
    return LOCALE[currency] || 'en-US';
  }

  function apiBase(config) {
    return String(config?.api?.baseUrl || window.CONFIG_BOOTSTRAP?.configApiUrl || '').replace(/\/$/, '');
  }

  function visitorCountry() {
    const lang = pageLang();
    if (LANG_COUNTRY[lang]) return LANG_COUNTRY[lang];
    if (isIntlHost()) return 'US';
    return 'BR';
  }

  function isVisitorLocalized() {
    if (isIntlHost()) return true;
    const path = typeof location !== 'undefined' ? location.pathname : '';
    return /^\/(en|it|de|es|pl|sl|fr|nl|sv|no|fi|ja)(\/|$)/.test(path);
  }

  function formatBRL(n) {
    return Number(n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  function formatForeign(amount, currency, countryCode) {
    const cur = currency || 'USD';
    const opts = { style: 'currency', currency: cur };
    if (cur === 'JPY' || cur === 'KRW') {
      opts.minimumFractionDigits = 0;
      opts.maximumFractionDigits = 0;
    }
    return Number(amount || 0).toLocaleString(localeFor(cur, countryCode), opts);
  }

  async function loadRate(apiBaseUrl, currency) {
    const cur = String(currency || 'USD').toUpperCase();
    if (cur === 'BRL') return 1;
    if (cache.currency === cur && Date.now() - cache.at < 3600000) return cache.rate;
    const base = String(apiBaseUrl || '').replace(/\/$/, '');
    if (!base) return null;
    try {
      const res = await fetch(`${base}/fx/rate?to=${encodeURIComponent(cur)}`, { cache: 'no-store' });
      if (!res.ok) return null;
      const data = await res.json();
      const rate = Number(data.rate);
      if (!Number.isFinite(rate) || rate <= 0) return null;
      cache = { currency: cur, rate, at: Date.now() };
      return rate;
    } catch {
      return null;
    }
  }

  /** Valor em BRL × rate = moeda estrangeira (1 BRL = rate USD). */
  function convertFromBrl(amountBrl, rate) {
    if (!rate || rate <= 0) return null;
    return Math.round(Number(amountBrl || 0) * rate * 100) / 100;
  }

  function formatDual(amountBrl, currency, rate, countryCode) {
    const brl = formatBRL(amountBrl);
    if (!currency || currency === 'BRL' || !rate) return brl;
    const foreign = convertFromBrl(amountBrl, rate);
    if (foreign == null) return brl;
    return `${formatForeign(foreign, currency, countryCode)} (${brl})`;
  }

  function formatPrimary(amountBrl, currency, rate, countryCode) {
    const dual = formatDual(amountBrl, currency, rate, countryCode);
    return dual.includes(' (') ? dual.split(' (')[0] : dual;
  }

  function visitorDisplayCurrency(countryCode, config) {
    // Host .com.br = mercado BR em BRL (evita cards USD + sidebar R$ com ?lang=en).
    if (window.STF_SITE?.isBrHost?.()) return 'BRL';
    if (isIntlHost() || isVisitorLocalized()) {
      return currencyForLang(pageLang(), config);
    }
    const country = String(countryCode || visitorCountry()).toUpperCase();
    const cur = currencyForCountry(country, config);
    return cur === 'BRL' ? 'BRL' : cur;
  }

  function priceFieldForCurrency(currency) {
    const cur = String(currency || '').toUpperCase();
    if (!/^[A-Z]{3}$/.test(cur)) return null;
    return 'price' + cur[0] + cur.slice(1).toLowerCase();
  }

  /** BR kit → INT lens (Admin markup + list prices live only on INT). */
  const BR_KIT_TO_INTL_LENS_ID = {
    'kit-sensor-tattoofix': 'optical-lens-intl',
    kit: 'optical-lens-intl',
    'kit-smartband-tattoofix': 'optical-lens-smartband-intl'
  };

  function marketsOf(product) {
    return Array.isArray(product?.markets)
      ? product.markets.map((m) => String(m).toUpperCase())
      : [];
  }

  function pickForeignListPrice(product, currency) {
    if (!product) return null;
    const field = priceFieldForCurrency(currency);
    if (!field) return null;
    const n = Number(product[field]);
    return Number.isFinite(n) && n > 0 ? n : null;
  }

  /**
   * .com.br carts keep BR kit ids; Admin markup lives on INT twins.
   * Prefer INT twin when BR row has no intl pricing fields.
   */
  function resolveProductForIntlPricing(product, config) {
    if (!product || typeof product !== 'object') return product || null;
    const markets = marketsOf(product);
    const hasList = !!(
      pickForeignListPrice(product, 'USD')
      || pickForeignListPrice(product, 'EUR')
      || (product.intlMarkupPercent != null && Number.isFinite(Number(product.intlMarkupPercent)))
    );
    if (markets.includes('INT') && !markets.includes('BR')) return product;
    if (hasList) return product;

    const list = Array.isArray(config?.products) ? config.products : [];
    const id = String(product.id || product.slug || '');
    const twinId = BR_KIT_TO_INTL_LENS_ID[id] || null;
    if (twinId) {
      const twin = list.find((p) => p && (p.id === twinId || p.slug === twinId));
      if (twin) return twin;
    }
    const brl = Number(product.price) || 0;
    if (brl > 0) {
      const byPrice = list.find((p) => {
        const m = marketsOf(p);
        return m.includes('INT') && !m.includes('BR')
          && Math.abs((Number(p.price) || 0) - brl) < 0.05;
      });
      if (byPrice) return byPrice;
    }
    return product;
  }

  /** List prices from product (markup×FX already applied on save). Uses INT twin when needed. */
  function configuredForeignPrice(product, currency, config) {
    if (!product) return null;
    const priced = resolveProductForIntlPricing(product, config) || product;
    const cur = String(currency || 'USD').toUpperCase();
    return pickForeignListPrice(priced, cur);
  }

  function intlMarkupPercentFor(product, config) {
    const priced = resolveProductForIntlPricing(product, config) || product;
    const markupRaw = Number(priced?.intlMarkupPercent);
    return Number.isFinite(markupRaw) && markupRaw >= 0 ? markupRaw : 65;
  }

  async function formatProductForVisitor(product, config, countryCode) {
    const country = String(countryCode || visitorCountry()).toUpperCase();
    const cur = visitorDisplayCurrency(country, config);
    const priced = resolveProductForIntlPricing(product, config) || product;
    const fixed = configuredForeignPrice(priced, cur, config);
    if (fixed != null) return formatForeign(fixed, cur, country);
    // Sem list price: aplicar markup do Admin antes do FX — nunca BRL cru × câmbio.
    const pct = intlMarkupPercentFor(priced, config);
    const baseBrl = Math.round((Number(priced?.price) || Number(product?.price) || 0) * (1 + pct / 100) * 100) / 100;
    return formatForVisitor(baseBrl, config, countryCode);
  }

  async function formatForVisitor(amountBrl, config, countryCode) {
    const country = String(countryCode || visitorCountry()).toUpperCase();
    if (isIntlHost() || isVisitorLocalized()) {
      const cur = visitorDisplayCurrency(country, config);
      if (cur === 'BRL') return formatBRL(amountBrl);
      const rate = await loadRate(apiBase(config), cur);
      if (!rate) return formatBRL(amountBrl);
      return formatForeign(convertFromBrl(amountBrl, rate), cur, country);
    }
    if (country === 'BR') return formatBRL(amountBrl);
    const cur = currencyForCountry(country, config);
    if (cur === 'BRL') return formatBRL(amountBrl);
    const rate = await loadRate(apiBase(config), cur);
    if (!rate) return formatBRL(amountBrl);
    return formatDual(amountBrl, cur, rate, country);
  }

  async function formatPrimaryForVisitor(amountBrl, config, countryCode, product) {
    if (product && (isIntlHost() || isVisitorLocalized())) {
      const text = await formatProductForVisitor(product, config, countryCode);
      return text.includes(' (') ? text.split(' (')[0] : text;
    }
    const country = String(countryCode || visitorCountry()).toUpperCase();
    if (isIntlHost() || isVisitorLocalized()) {
      const cur = visitorDisplayCurrency(country, config);
      const rate = await loadRate(apiBase(config), cur);
      if (!rate) return formatBRL(amountBrl);
      return formatForeign(convertFromBrl(amountBrl, rate), cur, country);
    }
    if (country === 'BR') return formatBRL(amountBrl);
    const cur = currencyForCountry(country, config);
    if (cur === 'BRL') return formatBRL(amountBrl);
    const rate = await loadRate(apiBase(config), cur);
    if (!rate) return formatBRL(amountBrl);
    return formatPrimary(amountBrl, cur, rate, country);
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

  return {
    currencyForCountry,
    currencyForLang,
    pageLang,
    loadRate,
    resetCache,
    convertFromBrl,
    formatBRL,
    formatForeign,
    formatDual,
    formatPrimary,
    visitorDisplayCurrency,
    configuredForeignPrice,
    resolveProductForIntlPricing,
    intlMarkupPercentFor,
    formatProductForVisitor,
    formatForVisitor,
    formatPrimaryForVisitor,
    visitorCountry,
    isIntlHost,
    apiBase,
    computePayPalFee,
    LANG_CURRENCY
  };
})();
