/**
 * Detecção centralizada de idioma do site (PT, EN, IT, DE, ES, PL, SL, FR, NL, SV, NO, FI, JA).
 * /pt/ no .com = português europeu INT (Portugal); raiz .com.br = PT-BR.
 */
window.STF_PAGE_LANG = (function () {
  const LANGS = ['pt', 'en', 'it', 'de', 'es', 'pl', 'sl', 'fr', 'nl', 'sv', 'no', 'fi', 'ja'];
  const INTL_PATH_LANGS = ['pt', 'en', 'it', 'de', 'es', 'pl', 'sl', 'fr', 'nl', 'sv', 'no', 'fi', 'ja'];
  const INTL_PATH_RE = /^\/(pt|en|it|de|es|pl|sl|fr|nl|sv|no|fi|ja)(\/|$)/;

  function isComHost() {
    const h = String(location.hostname || '').toLowerCase();
    return h === 'sensortattoofix.com' || h === 'www.sensortattoofix.com';
  }

  function isComPtPath(path) {
    const p = path || location.pathname;
    return p === '/pt' || p.indexOf('/pt/') === 0;
  }

  function fromPath() {
    const path = location.pathname;
    // /pt/ before other checks — on .com this is Portugal INT, not BR.
    if (isComPtPath(path)) return 'pt';
    for (const lang of ['it', 'de', 'es', 'pl', 'sl', 'fr', 'nl', 'sv', 'no', 'fi', 'ja']) {
      if (path === `/${lang}` || path.includes(`/${lang}/`)) return lang;
    }
    if (isComHost()) return 'en';
    if (path.includes('/en/')) return 'en';
    return 'pt';
  }

  function get() {
    try {
      const fromI18n = window.STF_I18N?.getLang?.();
      if (fromI18n && LANGS.includes(fromI18n)) return fromI18n;
    } catch (_) { /* ignore */ }
    // Prefixo /es/, /de/, /pt/, etc. tem prioridade sobre <html lang>
    if (INTL_PATH_RE.test(location.pathname)) return fromPath();
    const html = String(document.documentElement.lang || '').slice(0, 2).toLowerCase();
    if (LANGS.includes(html)) return html;
    return fromPath();
  }

  function isIntlPath(path) {
    const p = path || location.pathname;
    return INTL_PATH_RE.test(p);
  }

  /** Catálogo INT (.com / lente internacional) vs BR (kit nacional). */
  function catalogMarket() {
    if (isComHost()) return 'INT';
    if (isIntlPath()) return 'INT';
    return 'BR';
  }

  const LANG_DEFAULT_COUNTRY = {
    pt: 'BR', en: 'US', it: 'IT', de: 'DE', es: 'ES', pl: 'PL', sl: 'SI',
    fr: 'FR', nl: 'NL', sv: 'SE', no: 'NO', fi: 'FI', ja: 'JP'
  };

  /** ISO país padrão para checkout/endereço conforme idioma do site. */
  function defaultCountryForLang(lang) {
    const l = String(lang || get()).slice(0, 2).toLowerCase();
    if (l === 'pt' && (isComPtPath() || (isComHost() && isIntlPath()))) return 'PT';
    return LANG_DEFAULT_COUNTRY[l] || (l === 'pt' ? 'BR' : 'US');
  }

  return {
    get, LANGS, INTL_PATH_LANGS, isComHost, isComPtPath, fromPath, isIntlPath, catalogMarket,
    LANG_DEFAULT_COUNTRY, defaultCountryForLang
  };
})();
