/**
 * Banner discreto de Natal nas páginas públicas da loja.
 * Cupom NATAL10 — 10% no valor dos produtos (checkout já aplica ?cupom=).
 */
(function () {
  var CODE = 'NATAL10';
  var DISMISS_KEY = 'stf-christmas-banner-dismissed';
  var COPY = {
    pt: { aria: 'Promoção de Natal', text: 'Natal na loja: 10% de desconto com o cupom', cta: 'Usar cupom', copy: 'Copiar cupom', copied: 'Cupom copiado', close: 'Fechar' },
    en: { aria: 'Christmas offer', text: 'Christmas in the store: 10% off with code', cta: 'Use code', copy: 'Copy code', copied: 'Code copied', close: 'Close' },
    it: { aria: 'Offerta di Natale', text: 'Natale in negozio: 10% di sconto con il codice', cta: 'Usa il codice', copy: 'Copia codice', copied: 'Codice copiato', close: 'Chiudi' },
    de: { aria: 'Weihnachtsaktion', text: 'Weihnachten im Shop: 10 % Rabatt mit Code', cta: 'Code nutzen', copy: 'Code kopieren', copied: 'Code kopiert', close: 'Schließen' },
    es: { aria: 'Oferta de Navidad', text: 'Navidad en la tienda: 10% de descuento con el código', cta: 'Usar código', copy: 'Copiar código', copied: 'Código copiado', close: 'Cerrar' },
    pl: { aria: 'Oferta świąteczna', text: 'Święta w sklepie: 10% zniżki z kodem', cta: 'Użyj kodu', copy: 'Kopiuj kod', copied: 'Kod skopiowany', close: 'Zamknij' },
    sl: { aria: 'Božična ponudba', text: 'Božič v trgovini: 10 % popusta s kodo', cta: 'Uporabi kodo', copy: 'Kopiraj kodo', copied: 'Koda kopirana', close: 'Zapri' },
    fr: { aria: 'Offre de Noël', text: 'Noël en boutique : 10 % de réduction avec le code', cta: 'Utiliser le code', copy: 'Copier le code', copied: 'Code copié', close: 'Fermer' },
    nl: { aria: 'Kerstaanbieding', text: 'Kerst in de winkel: 10% korting met code', cta: 'Code gebruiken', copy: 'Code kopiëren', copied: 'Code gekopieerd', close: 'Sluiten' },
    sv: { aria: 'Julerbjudande', text: 'Jul i butiken: 10 % rabatt med koden', cta: 'Använd koden', copy: 'Kopiera koden', copied: 'Koden kopierad', close: 'Stäng' },
    no: { aria: 'Juletilbud', text: 'Jul i butikken: 10 % rabatt med koden', cta: 'Bruk koden', copy: 'Kopier koden', copied: 'Koden kopiert', close: 'Lukk' },
    fi: { aria: 'Joulutarjous', text: 'Joulu kaupassa: 10 % alennus koodilla', cta: 'Käytä koodia', copy: 'Kopioi koodi', copied: 'Koodi kopioitu', close: 'Sulje' },
    ja: { aria: 'クリスマス特典', text: 'ストアのクリスマス：クーポンで10%オフ', cta: 'クーポンを使う', copy: 'コードをコピー', copied: 'コピーしました', close: '閉じる' }
  };

  function detectLang() {
    try {
      if (window.STF_I18N && typeof window.STF_I18N.getLang === 'function') {
        var fromI18n = String(window.STF_I18N.getLang() || '').slice(0, 2).toLowerCase();
        if (COPY[fromI18n]) return fromI18n;
      }
    } catch (_) { /* ignore */ }
    try {
      if (window.STF_PAGE_LANG && typeof window.STF_PAGE_LANG.get === 'function') {
        var fromPage = String(window.STF_PAGE_LANG.get() || '').slice(0, 2).toLowerCase();
        if (COPY[fromPage]) return fromPage;
      }
    } catch (_) { /* ignore */ }
    var q = '';
    try { q = String(new URLSearchParams(location.search).get('lang') || '').slice(0, 2).toLowerCase(); } catch (_) { /* ignore */ }
    if (COPY[q]) return q;
    var path = String(location.pathname || '');
    var m = path.match(/\/(pt|en|it|de|es|pl|sl|fr|nl|sv|no|fi|ja)(?:\/|$)/);
    if (m && COPY[m[1]]) return m[1];
    var html = String(document.documentElement.lang || '').slice(0, 2).toLowerCase();
    if (COPY[html]) return html;
    var host = String(location.hostname || '').toLowerCase();
    if (host === 'sensortattoofix.com' || host === 'www.sensortattoofix.com') return 'en';
    return 'pt';
  }

  function currentPage() {
    var path = String(location.pathname || '').toLowerCase();
    if (path.indexOf('comprar.html') !== -1) return 'comprar';
    if (path.indexOf('loja.html') !== -1) return 'loja';
    return 'home';
  }

  function cartCount() {
    try {
      if (window.STF_CART && typeof window.STF_CART.count === 'function') {
        return Number(window.STF_CART.count()) || 0;
      }
    } catch (_) { /* ignore */ }
    try {
      var items = JSON.parse(localStorage.getItem('stf_cart') || '[]');
      if (!Array.isArray(items)) return 0;
      return items.reduce(function (sum, item) { return sum + (Number(item && item.qty) || 0); }, 0);
    } catch (_) {
      return 0;
    }
  }

  function ctaHref() {
    if (currentPage() === 'home') return 'loja.html';
    if (cartCount() > 0) return 'comprar.html?cupom=' + encodeURIComponent(CODE);
    return '';
  }

  function copyCode(btn, copiedLabel) {
    var done = function () {
      btn.textContent = copiedLabel;
      setTimeout(function () { btn.textContent = btn.getAttribute('data-label') || copiedLabel; }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(CODE).then(done).catch(function () {
        done();
      });
      return;
    }
    done();
  }

  function dismissed() {
    try { return sessionStorage.getItem(DISMISS_KEY) === '1'; } catch (_) { return false; }
  }

  function dismiss() {
    try { sessionStorage.setItem(DISMISS_KEY, '1'); } catch (_) { /* ignore */ }
    var el = document.getElementById('stf-christmas-banner');
    if (el) el.remove();
  }

  function mount() {
    if (dismissed() || document.getElementById('stf-christmas-banner')) return;
    var header = document.querySelector('header');
    if (!header) return;
    var lang = detectLang();
    var copy = COPY[lang] || COPY.pt;
    var page = currentPage();
    var banner = document.createElement('aside');
    banner.id = 'stf-christmas-banner';
    banner.className = 'stf-christmas-banner';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', copy.aria);

    var inner = document.createElement('div');
    inner.className = 'container stf-christmas-banner-inner';

    var text = document.createElement('p');
    text.className = 'stf-christmas-banner-text';
    text.appendChild(document.createTextNode(copy.text + ' '));
    var code = document.createElement('strong');
    code.className = 'stf-christmas-banner-code';
    code.textContent = CODE;
    text.appendChild(code);
    inner.appendChild(text);

    if (page === 'home') {
      var cta = document.createElement('a');
      cta.className = 'stf-christmas-banner-cta';
      cta.href = ctaHref();
      cta.textContent = copy.cta;
      inner.appendChild(cta);
    } else if (page === 'loja') {
      var href = ctaHref();
      if (href) {
        var shopCta = document.createElement('a');
        shopCta.className = 'stf-christmas-banner-cta';
        shopCta.href = href;
        shopCta.textContent = copy.cta;
        inner.appendChild(shopCta);
      } else {
        var copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'stf-christmas-banner-cta';
        copyBtn.setAttribute('data-label', copy.copy);
        copyBtn.textContent = copy.copy;
        copyBtn.addEventListener('click', function () { copyCode(copyBtn, copy.copied); });
        inner.appendChild(copyBtn);
      }
    }

    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'stf-christmas-banner-close';
    close.setAttribute('aria-label', copy.close);
    close.textContent = '×';
    close.addEventListener('click', dismiss);
    inner.appendChild(close);

    banner.appendChild(inner);
    header.insertAdjacentElement('afterend', banner);
  }

  function remountStoreCta() {
    if (currentPage() !== 'loja' || dismissed()) return;
    var banner = document.getElementById('stf-christmas-banner');
    if (banner) banner.remove();
    mount();
  }

  window.addEventListener('stf-cart-updated', remountStoreCta);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
