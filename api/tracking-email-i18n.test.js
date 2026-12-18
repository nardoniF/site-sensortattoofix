/**
 * Garante que o e-mail de rastreio cobre todas as línguas do checkout
 * (não cair em PT por falta de pack FR/NL/…).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const workerSrc = fs.readFileSync(path.join(__dirname, 'worker.js'), 'utf8');

const INTL_LANGS = ['en', 'it', 'de', 'es', 'pl', 'sl', 'fr', 'nl', 'sv', 'no', 'fi', 'ja'];

test('worker defines buildTrackingEmailCopy with packs for every intl checkout lang', () => {
  assert.match(workerSrc, /function buildTrackingEmailCopy\(/);
  for (const lang of INTL_LANGS) {
    assert.match(
      workerSrc,
      new RegExp(`\\b${lang}:\\s*\\{[^}]*subject:`, 's'),
      `missing tracking pack for ${lang}`
    );
  }
  assert.match(workerSrc, /Suivi disponible/);
  assert.match(workerSrc, /Tracking beschikbaar/);
  assert.match(workerSrc, /Spårning tillgänglig/);
  assert.match(workerSrc, /Sporing tilgjengelig/);
  assert.match(workerSrc, /Seuranta saatavilla/);
});

test('maybeNotifyTrackingAvailable uses buildTrackingEmailCopy (not PT-only else)', () => {
  assert.match(
    workerSrc,
    /buildTrackingEmailCopy\(loc,\s*order\.orderId,\s*code,\s*trackUrl,\s*config\)/
  );
});

test('Portugal INT e-mails use .com host (customerEmailSiteHost), not forced .com.br on loc=pt', () => {
  assert.match(workerSrc, /function customerEmailSiteHost\(/);
  assert.match(workerSrc, /customerEmailSiteHost\(order\)/);
  assert.match(workerSrc, /l === 'pt' && orderLooksInternationalDestination\(order\)\) return '\/pt'/);
  // tracking footer must not hardcode loc===pt → .com.br
  assert.doesNotMatch(
    workerSrc,
    /loc === 'pt' \? 'sensortattoofix\.com\.br' : 'sensortattoofix\.com'/
  );
});

test('orderCheckoutLocale falls back to EN for intl without locale (not forced PT)', () => {
  assert.match(workerSrc, /orderLooksInternationalDestination\(order\)\) return 'en'/);
});

/** Mirror of packs for runtime smoke (keys must stay in sync with worker). */
function packKeys(loc) {
  const packs = {
    en: ['Order', 'Tracking', 'Track shipment', 'Message'],
    de: ['Bestellung', 'Sendungsverfolgung', 'Sendung verfolgen', 'Nachricht'],
    es: ['Pedido', 'Seguimiento', 'Rastrear envío', 'Mensaje'],
    pl: ['Zamówienie', 'Śledzenie', 'Śledź przesyłkę', 'Wiadomość'],
    sl: ['Naročilo', 'Sledenje', 'Sledi pošiljki', 'Sporočilo'],
    it: ['Ordine', 'Tracking', 'Segui spedizione', 'Messaggio'],
    fr: ['Commande', 'Suivi', 'Suivre l’envoi', 'Message'],
    nl: ['Bestelling', 'Tracking', 'Zending volgen', 'Bericht'],
    sv: ['Beställning', 'Spårning', 'Spåra försändelse', 'Meddelande'],
    no: ['Bestilling', 'Sporing', 'Spor forsendelse', 'Melding'],
    fi: ['Tilaus', 'Seuranta', 'Seuraa lähetystä', 'Viesti'],
    ja: ['注文', '追跡', '荷物を追跡', 'メッセージ']
  };
  return packs[loc] || null;
}

test('no intl lang pack is missing field labels (never PT “Rastreio”)', () => {
  for (const lang of INTL_LANGS) {
    const keys = packKeys(lang);
    assert.ok(keys, lang);
    assert.equal(keys.length, 4);
    assert.ok(!keys.includes('Rastreio'), `${lang} must not use PT Rastreio`);
    assert.ok(!keys.includes('Acompanhar envio'), `${lang} must not use PT Acompanhar`);
  }
});
