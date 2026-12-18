window.STF_FOOTER = (function () {
  const INFO = {
    brandPlain: 'Sensor TattooFix',
    brandTitle: 'Sensor <span class="logo-accent">TattooFix</span>',
    company: '3N20 Soluções Tecnológicas',
    cnpj: '29.321.223/0001-32',
    patentNational: 'BR 20 2026 010875 3',
    patentInternational: 'PCT/BR2026/050304',
    city: 'São Paulo, SP'
  };

  const SOCIAL = [
    { id: 'instagram', href: 'https://www.instagram.com/sensortattoofix', icon: 'fab fa-instagram', label: 'Instagram' },
    { id: 'tiktok', href: 'https://www.tiktok.com/@sensortattoofixofc', icon: 'fab fa-tiktok', label: 'TikTok' },
    { id: 'youtube', href: 'https://www.youtube.com/@Sensortattoofix-ofc', icon: 'fab fa-youtube', label: 'YouTube' },
    { id: 'facebook', href: 'https://www.facebook.com/profile.php?id=61588858629597', icon: 'fab fa-facebook', label: 'Facebook' }
  ];

  const I18N = {
    pt: {
      socialTitle: 'Siga nossas redes oficiais',
      faq: 'FAQ',
      community: 'Comunidade',
      articles: 'Artigos',
      feedback: 'O que faltou no site?',
      commissioner: 'Seja comissionado',
      patentLinePrefix: 'Pedido INPI',
      patentLineJoin: 'PCT',
      rights: 'Todos os direitos reservados.',
      crashSeeAlso: 'Veja também',
      crashTagline: 'Para sensores trincados'
    },
    en: {
      socialTitle: 'Follow our official channels',
      faq: 'FAQ',
      community: 'Community',
      articles: 'Articles',
      feedback: 'What was missing?',
      commissioner: 'Become an affiliate',
      patentLinePrefix: 'Patent pending · INPI',
      patentLineJoin: 'PCT',
      rights: 'All rights reserved.',
      crashSeeAlso: 'See also',
      crashTagline: 'For cracked sensors'
    },
    it: {
      socialTitle: 'Segui i nostri canali ufficiali',
      faq: 'FAQ',
      community: 'Comunità',
      articles: 'Articoli',
      feedback: 'Cosa mancava sul sito?',
      commissioner: 'Diventa affiliato',
      patentLinePrefix: 'Domanda di protezione · INPI',
      patentLineJoin: 'PCT',
      rights: 'Tutti i diritti riservati.',
      crashSeeAlso: 'Vedi anche',
      crashTagline: 'Per sensori incrinati'
    },
    de: {
      socialTitle: 'Folgen Sie unseren offiziellen Kanälen',
      faq: 'FAQ',
      community: 'Community',
      articles: 'Artikel',
      feedback: 'Was hat auf der Website gefehlt?',
      commissioner: 'Partner werden',
      patentLinePrefix: 'Schutzanmeldung · INPI',
      patentLineJoin: 'PCT',
      rights: 'Alle Rechte vorbehalten.',
      crashSeeAlso: 'Siehe auch',
      crashTagline: 'Für gerissene Sensoren'
    },
    es: {
      socialTitle: 'Sigue nuestras redes oficiales',
      faq: 'FAQ',
      community: 'Comunidad',
      articles: 'Artículos',
      feedback: '¿Qué faltaba en el sitio?',
      commissioner: 'Sé afiliado',
      patentLinePrefix: 'Solicitud de protección · INPI',
      patentLineJoin: 'PCT',
      rights: 'Todos los derechos reservados.',
      crashSeeAlso: 'Ver también',
      crashTagline: 'Para sensores agrietados'
    },
    pl: {
      socialTitle: 'Obserwuj nasze oficjalne kanały',
      faq: 'FAQ',
      community: 'Społeczność',
      articles: 'Artykuły',
      feedback: 'Czego brakowało na stronie?',
      commissioner: 'Zostań partnerem',
      patentLinePrefix: 'Wniosek o ochronę · INPI',
      patentLineJoin: 'PCT',
      rights: 'Wszelkie prawa zastrzeżone.',
      crashSeeAlso: 'Zobacz też',
      crashTagline: 'Do pękniętych czujników'
    },
    sl: {
      socialTitle: 'Sledite našim uradnim kanalom',
      faq: 'FAQ',
      community: 'Skupnost',
      articles: 'Članki',
      feedback: 'Kaj je manjkalo na spletni strani?',
      commissioner: 'Postanite partner',
      patentLinePrefix: 'Vloga za zaščito · INPI',
      patentLineJoin: 'PCT',
      rights: 'Vse pravice pridržane.',
      crashSeeAlso: 'Glej tudi',
      crashTagline: 'Za razpokane senzorje'
    },
    fr: {
      socialTitle: 'Suivez nos réseaux officiels',
      faq: 'FAQ',
      community: 'Communauté',
      articles: 'Articles',
      feedback: 'Qu\'est-ce qui manquait sur le site ?',
      commissioner: 'Devenir affilié',
      patentLinePrefix: 'Demande de protection · INPI',
      patentLineJoin: 'PCT',
      rights: 'Tous droits réservés.',
      crashSeeAlso: 'Voir aussi',
      crashTagline: 'Pour capteurs fissurés'
    },
    nl: {
      socialTitle: 'Volg onze officiële kanalen',
      faq: 'FAQ',
      community: 'Community',
      articles: 'Artikelen',
      feedback: 'Wat ontbrak er op de site?',
      commissioner: 'Word affiliate',
      patentLinePrefix: 'Beschermingsaanvraag · INPI',
      patentLineJoin: 'PCT',
      rights: 'Alle rechten voorbehouden.',
      crashSeeAlso: 'Bekijk ook',
      crashTagline: 'Voor gebarsten sensoren'
    },
    sv: {
      socialTitle: 'Följ våra officiella kanaler',
      faq: 'FAQ',
      community: 'Gemenskap',
      articles: 'Artiklar',
      feedback: 'Vad saknades på sajten?',
      commissioner: 'Bli partner',
      patentLinePrefix: 'Skyddsansökan · INPI',
      patentLineJoin: 'PCT',
      rights: 'Alla rättigheter förbehållna.',
      crashSeeAlso: 'Se också',
      crashTagline: 'För spruckna sensorer'
    },
    no: {
      socialTitle: 'Følg våre offisielle kanaler',
      faq: 'FAQ',
      community: 'Fellesskap',
      articles: 'Artikler',
      feedback: 'Hva manglet på siden?',
      commissioner: 'Bli partner',
      patentLinePrefix: 'Beskyttelsessøknad · INPI',
      patentLineJoin: 'PCT',
      rights: 'Alle rettigheter reservert.',
      crashSeeAlso: 'Se også',
      crashTagline: 'For sprukne sensorer'
    },
    fi: {
      socialTitle: 'Seuraa virallisia kanaviamme',
      faq: 'FAQ',
      community: 'Yhteisö',
      articles: 'Artikkelit',
      feedback: 'Mitä sivustolta puuttui?',
      commissioner: 'Ryhdy kumppaniksi',
      patentLinePrefix: 'Suojahakemus · INPI',
      patentLineJoin: 'PCT',
      rights: 'Kaikki oikeudet pidätetään.',
      crashSeeAlso: 'Katso myös',
      crashTagline: 'Halkeilleille sensoreille'
    },
    ja: {
      socialTitle: '公式チャンネルをフォロー',
      faq: 'FAQ',
      community: 'コミュニティ',
      articles: '記事',
      feedback: 'サイトに足りなかったことは？',
      commissioner: 'パートナーになる',
      patentLinePrefix: '保護出願 · INPI',
      patentLineJoin: 'PCT',
      rights: '全著作権所有。',
      crashSeeAlso: '関連ページ',
      crashTagline: 'ひび割れたセンサー向け'
    }
  };

  function t(lang) {
    return I18N[lang] || I18N.pt;
  }

  function isIntlHost() {
    return !!(window.STF_SITE?.isIntlHost?.() || /\.sensortattoofix\.com$/i.test(location.hostname));
  }

  function detectLang() {
    if (window.STF_PAGE_LANG?.get) return window.STF_PAGE_LANG.get();
    if (window.STF_I18N?.getLang) return window.STF_I18N.getLang();
    if (isIntlHost()) {
      if (location.pathname.includes('/it/')) return 'it';
      if (location.pathname.includes('/de/')) return 'de';
      if (location.pathname.includes('/es/')) return 'es';
      if (location.pathname.includes('/pl/')) return 'pl';
      if (location.pathname.includes('/sl/')) return 'sl';
      if (location.pathname.includes('/fr/')) return 'fr';
      if (location.pathname.includes('/nl/')) return 'nl';
      if (location.pathname.includes('/sv/')) return 'sv';
      if (location.pathname.includes('/no/')) return 'no';
      if (location.pathname.includes('/fi/')) return 'fi';
      if (location.pathname.includes('/ja/')) return 'ja';
      if (location.pathname.includes('/pt/')) return 'pt';
      return 'en';
    }
    if (location.pathname.includes('/it/')) return 'it';
    if (location.pathname.includes('/de/')) return 'de';
    if (location.pathname.includes('/es/')) return 'es';
    if (location.pathname.includes('/pl/')) return 'pl';
    if (location.pathname.includes('/sl/')) return 'sl';
    if (location.pathname.includes('/fr/')) return 'fr';
    if (location.pathname.includes('/nl/')) return 'nl';
    if (location.pathname.includes('/sv/')) return 'sv';
    if (location.pathname.includes('/no/')) return 'no';
    if (location.pathname.includes('/fi/')) return 'fi';
    if (location.pathname.includes('/ja/')) return 'ja';
    if (location.pathname.includes('/en/')) return 'en';
    return 'pt';
  }

  function prefixFrom(el) {
    if (el.dataset.prefix) return el.dataset.prefix;
    const lang = detectLang();
    // .com already lives at / or /de/ /es/ … — same-folder links, no ../
    if (isIntlHost()) return '';
    if (lang !== 'pt') return '../';
    return '';
  }

  /** Prefixo para assets em /images — em /es/, /de/… precisa de ../ mesmo no .com */
  function imagesPrefix(el) {
    if (el.dataset.prefix) return el.dataset.prefix;
    if (/^\/(en|it|de|es|pl|sl|fr|nl|sv|no|fi)(\/|$)/.test(location.pathname)) return '../';
    return '';
  }

  function socialEnabled(id) {
    if (window.STF_CHANNELS?.entryEnabled) {
      return window.STF_CHANNELS.entryEnabled('socials', id, window.CHECKOUT_CONFIG?.channels || null);
    }
    return true;
  }

  function socialHref(item) {
    const url = window.CHECKOUT_CONFIG?.channels?.socials?.[item.id]?.url;
    return (url && String(url).trim()) || item.href;
  }

  function patentLine(lang) {
    const s = t(lang);
    if (isIntlHost()) {
      const intl = {
        de: `Schutzanmeldung · ${INFO.patentInternational}`,
        es: `Solicitud de protección · ${INFO.patentInternational}`,
        pl: `Wniosek o ochronę · ${INFO.patentInternational}`,
        sl: `Vloga za zaščito · ${INFO.patentInternational}`,
        it: `Domanda di protezione · ${INFO.patentInternational}`,
        fr: `Demande de protection · ${INFO.patentInternational}`,
        nl: `Beschermingsaanvraag · ${INFO.patentInternational}`,
        sv: `Skyddsansökan · ${INFO.patentInternational}`,
        no: `Beskyttelsessøknad · ${INFO.patentInternational}`,
        fi: `Suojahakemus · ${INFO.patentInternational}`,
        ja: `保護出願 · ${INFO.patentInternational}`,
        en: `Patent pending · ${INFO.patentInternational}`
      };
      return intl[lang] || intl.en;
    }
    return `${s.patentLinePrefix} ${INFO.patentNational} / ${s.patentLineJoin} ${INFO.patentInternational}`;
  }

  function legalBlock(lang) {
    const s = t(lang);
    const year = new Date().getFullYear();
    if (isIntlHost()) {
      return `
      <div class="footer-legal">
        <p class="footer-legal-brand">${INFO.brandTitle}</p>
        <p class="footer-legal-meta">3N20</p>
        <p class="footer-legal-meta footer-legal-meta--muted">${patentLine(lang)}</p>
        <p class="footer-legal-copy">&copy; ${year} ${INFO.brandPlain}. ${s.rights}</p>
      </div>
    `;
    }
    return `
      <div class="footer-legal">
        <p class="footer-legal-brand">${INFO.brandTitle}</p>
        <p class="footer-legal-meta">${INFO.company} · CNPJ ${INFO.cnpj}</p>
        <p class="footer-legal-meta footer-legal-meta--muted">${patentLine(lang)}</p>
        <p class="footer-legal-copy">&copy; ${year} ${INFO.brandPlain} · ${INFO.company}. ${s.rights}</p>
      </div>
    `;
  }

  function socialBlock(lang, prefix) {
    const s = t(lang);
    const enabled = SOCIAL.filter((item) => socialEnabled(item.id));
    if (!enabled.length) {
      return `
      <div class="footer-social">
        <div class="footer-faq-link"><a href="#faq">${s.faq}</a> · <a href="${prefix}comunidade.html"><i class="fas fa-comments" aria-hidden="true"></i> ${s.community}</a> · <a href="#guias">${s.articles}</a></div>
        <div class="footer-action-links">
          <button type="button" class="footer-action-btn footer-action-btn--feedback stf-feedback-trigger">
            <i class="fas fa-comment-dots" aria-hidden="true"></i>
            <span>${s.feedback}</span>
          </button>
          ${isIntlHost() ? '' : `
          <a class="footer-action-btn footer-action-btn--affiliate" href="${prefix}comissionado.html">
            <i class="fas fa-handshake" aria-hidden="true"></i>
            <span>${s.commissioner}</span>
          </a>`}
        </div>
      </div>
    `;
    }
    const links = enabled.map((item) => {
      const rotulo = `Footer ${item.label}${lang !== 'pt' ? ' ' + lang.toUpperCase() : ''}`;
      return `<a href="${socialHref(item)}" target="_blank" rel="noopener" class="social-link" data-channel="social:${item.id}" data-rotulo="${rotulo}"><i class="${item.icon}"></i> ${item.label}</a>`;
    }).join('');
    return `
      <div class="footer-social">
        <h4>${s.socialTitle}</h4>
        <div class="social-icons-footer">${links}</div>
        <div class="footer-faq-link"><a href="#faq">${s.faq}</a> · <a href="${prefix}comunidade.html"><i class="fas fa-comments" aria-hidden="true"></i> ${s.community}</a> · <a href="#guias">${s.articles}</a></div>
        <div class="footer-action-links">
          <button type="button" class="footer-action-btn footer-action-btn--feedback stf-feedback-trigger">
            <i class="fas fa-comment-dots" aria-hidden="true"></i>
            <span>${s.feedback}</span>
          </button>
          ${isIntlHost() ? '' : `
          <a class="footer-action-btn footer-action-btn--affiliate" href="${prefix}comissionado.html">
            <i class="fas fa-handshake" aria-hidden="true"></i>
            <span>${s.commissioner}</span>
          </a>`}
        </div>
      </div>
    `;
  }

  function crashfixHref(lang) {
    const utm = 'utm_source=sensortattoofix&utm_medium=site&utm_campaign=crosspromo_crashfix&utm_content=footer_promo';
    if (lang === 'pt') return `https://www.sensorcrashfix.com.br/?${utm}`;
    const pathLangs = ['it', 'de', 'es', 'pl', 'sl', 'fr', 'nl', 'sv', 'no', 'fi'];
    if (pathLangs.includes(lang)) return `https://www.sensorcrashfix.com/${lang}/?${utm}`;
    return `https://www.sensorcrashfix.com/?${utm}`;
  }

  function crashfixPromo(lang, prefix) {
    // Oculto: cross-promo CrashFix no rodapé (pedido do admin).
    return '';
  }

  function render(el) {
    const mode = el.dataset.siteFooter || 'compact';
    const lang = el.dataset.lang || detectLang();
    const prefix = prefixFrom(el);
    const imgPrefix = imagesPrefix(el);
    const social = mode === 'full' ? socialBlock(lang, prefix) : '';
    el.innerHTML = `
      <div class="footer-shell">
        <div class="footer-main">${social}${legalBlock(lang)}</div>
        ${crashfixPromo(lang, imgPrefix)}
      </div>
    `;
  }

  function refreshAll() {
    document.querySelectorAll('[data-site-footer]').forEach(render);
    document.querySelectorAll('.stf-feedback-trigger').forEach((btn) => {
      btn.addEventListener('click', () => window.STF_FEEDBACK?.open?.());
    });
  }

  document.addEventListener('DOMContentLoaded', refreshAll);
  window.addEventListener('stf-config-ready', refreshAll);

  return { render, refreshAll, INFO, SOCIAL };
})();
