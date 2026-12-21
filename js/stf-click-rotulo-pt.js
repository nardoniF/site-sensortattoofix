/**
 * Traduz rótulos de clique para português (Admin / log).
 * Não altera textos visíveis da loja ou do checkout.
 */
(function (global) {
  const OVERRIDE_GLOBALS = {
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

  let cachedMap = null;

  function normalizar(s) {
    return String(s || '').trim().replace(/\s+/g, ' ').slice(0, 100);
  }

  function chaveBusca(s) {
    return normalizar(s).toLowerCase();
  }

  function addPar(map, origem, destino) {
    const src = normalizar(origem);
    const dest = normalizar(destino);
    if (!src || !dest || src === dest) return;
    if (src.indexOf('{') !== -1 || dest.indexOf('{') !== -1) return;
    const lower = chaveBusca(src);
    if (!map[src]) map[src] = dest;
    if (lower && !map[lower]) map[lower] = dest;
  }

  function dictsFromWindow(win) {
    const i18n = win && win.STF_I18N;
    const strings = (i18n && i18n.STRINGS) || {};
    const pt = strings.pt;
    if (!pt) return null;

    const langs = { en: strings.en || null };
    Object.keys(OVERRIDE_GLOBALS).forEach((lang) => {
      const merged = strings[lang];
      const over = win[OVERRIDE_GLOBALS[lang]];
      if (merged) langs[lang] = merged;
      else if (over) langs[lang] = Object.assign({}, strings.en || {}, over);
    });
    if (win.STF_I18N_PT_EU) langs['pt-eu'] = Object.assign({}, pt, win.STF_I18N_PT_EU);
    return { pt, langs };
  }

  function buildMapFromDicts(pt, langs) {
    const map = Object.create(null);
    Object.keys(langs || {}).forEach((lang) => {
      const dict = langs[lang];
      if (!dict) return;
      Object.keys(dict).forEach((key) => {
        addPar(map, dict[key], pt[key]);
      });
    });
    return map;
  }

  function mapaAtual() {
    if (cachedMap) return cachedMap;
    const packed = global.STF_CLICK_ROTULO_PT_MAP;
    const live = dictsFromWindow(global);
    if (live) {
      cachedMap = buildMapFromDicts(live.pt, live.langs);
      if (packed && typeof packed === 'object') {
        Object.keys(packed).forEach((k) => {
          if (!cachedMap[k]) cachedMap[k] = packed[k];
        });
      }
      return cachedMap;
    }
    cachedMap = packed && typeof packed === 'object' ? packed : Object.create(null);
    return cachedMap;
  }

  function rotuloCliquePt(texto) {
    const n = normalizar(texto);
    if (!n) return n;
    const map = mapaAtual();
    return map[n] || map[chaveBusca(n)] || n;
  }

  function resetCache() {
    cachedMap = null;
  }

  global.STF_CLICK_ROTULO_PT = {
    rotuloCliquePt,
    buildMapFromDicts,
    dictsFromWindow,
    resetCache
  };
  global.stfRotuloCliquePt = rotuloCliquePt;
})(typeof window !== 'undefined' ? window : globalThis);
