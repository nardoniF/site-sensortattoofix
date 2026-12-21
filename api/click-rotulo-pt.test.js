import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const jsDir = path.join(root, 'js');

function makeWindow() {
  const location = {
    hostname: 'www.sensortattoofix.com',
    pathname: '/de/comprar.html',
    search: '',
    href: 'https://www.sensortattoofix.com/de/comprar.html'
  };
  const document = {
    readyState: 'loading',
    addEventListener() {},
    documentElement: { lang: 'de' },
    body: { classList: { contains: () => false } },
    querySelector: () => null,
    querySelectorAll: () => [],
    getElementById: () => null
  };
  return {
    location,
    document,
    addEventListener() {},
    sessionStorage: { getItem: () => null, setItem() {} }
  };
}

function load(name, window) {
  const code = fs.readFileSync(path.join(jsDir, name), 'utf8');
  vm.runInNewContext(code, {
    window,
    document: window.document,
    location: window.location,
    console,
    URLSearchParams,
    URL,
    sessionStorage: window.sessionStorage,
    globalThis: window
  }, { filename: name });
}

const OVERRIDE_FILES = [
  'stf-i18n-it-overrides.js',
  'stf-i18n-de-overrides.js',
  'stf-i18n-es-overrides.js',
  'stf-i18n-pl-overrides.js',
  'stf-i18n-sl-overrides.js',
  'stf-i18n-fr-overrides.js',
  'stf-i18n-nl-overrides.js',
  'stf-i18n-sv-overrides.js',
  'stf-i18n-no-overrides.js',
  'stf-i18n-fi-overrides.js',
  'stf-i18n-ja-overrides.js',
  'stf-i18n-pt-eu-overrides.js'
];

test('rótulos de checkout DE/JA/EN/IT viram português no mapa ao vivo', () => {
  const window = makeWindow();
  for (const name of OVERRIDE_FILES) load(name, window);
  load('stf-i18n.js', window);
  load('stf-click-rotulo-pt.js', window);
  const t = window.stfRotuloCliquePt;
  assert.equal(t('Modell auswählen'), 'Selecione o modelo');
  assert.equal(t('Konto erstellen'), 'Criar conta');
  assert.equal(t('Weiter'), 'Continuar');
  assert.equal(t('Bestellung aufgeben'), 'Finalizar pedido');
  assert.equal(t('Continue'), 'Continuar');
  assert.equal(t('Place order'), 'Finalizar pedido');
  assert.equal(t('Create account'), 'Criar conta');
  assert.equal(t('続行'), 'Continuar');
  assert.equal(t('注文する'), 'Finalizar pedido');
  assert.equal(t('Continua'), 'Continuar');
  assert.equal(t('Effettua ordine'), 'Finalizar pedido');
  assert.equal(t('Comprar produto'), 'Comprar produto');
  assert.equal(t('Entrada — Checkout DE'), 'Entrada — Checkout DE');
});

test('Admin traduz cliques antigos pelo mapa compacto, sem i18n da loja', () => {
  const window = makeWindow();
  load('stf-click-rotulo-pt-map.js', window);
  load('stf-click-rotulo-pt.js', window);
  const t = window.stfRotuloCliquePt;
  assert.equal(t('Modell auswählen'), 'Selecione o modelo');
  assert.equal(t('Konto erstellen'), 'Criar conta');
  assert.equal(t('Weiter'), 'Continuar');
  assert.equal(t('Bestellung aufgeben'), 'Finalizar pedido');
  assert.equal(t('続行'), 'Continuar');
});

test('analytics grava rótulo em português e páginas DE seguem em alemão', () => {
  const analytics = fs.readFileSync(path.join(jsDir, 'analytics.js'), 'utf8');
  assert.match(analytics, /function rotuloCliqueEmPortugues/);
  assert.match(analytics, /rotulo: rotuloCliqueEmPortugues\(data\.rotulo \|\| ''\)/);
  const comprarDe = fs.readFileSync(path.join(root, 'de/comprar.html'), 'utf8');
  assert.match(comprarDe, /Konto erstellen/);
  assert.match(comprarDe, /Bestellung aufgeben/);
  assert.match(comprarDe, /Weiter/);
  assert.match(comprarDe, /analytics\.js\?v=53/);
  const admin = fs.readFileSync(path.join(root, 'js/admin.js'), 'utf8');
  assert.match(admin, /function clickRotuloPt/);
  const adminHtml = fs.readFileSync(path.join(root, 'admin.html'), 'utf8');
  assert.match(adminHtml, /stf-click-rotulo-pt-map\.js/);
  assert.match(adminHtml, /admin\.js\?v=302/);
});
