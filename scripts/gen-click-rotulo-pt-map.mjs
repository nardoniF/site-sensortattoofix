/**
 * Gera js/stf-click-rotulo-pt-map.js — mapa reverso UI → PT para o Admin.
 * Uso: node scripts/gen-click-rotulo-pt-map.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const jsDir = path.join(root, 'js');
const MAX_LEN = 90;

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
const window = {
  location,
  document,
  addEventListener() {},
  sessionStorage: { getItem: () => null, setItem() {} }
};

for (const name of [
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
  'stf-i18n-pt-eu-overrides.js',
  'stf-i18n.js',
  'stf-click-rotulo-pt.js'
]) load(name, window);

const live = window.STF_CLICK_ROTULO_PT.dictsFromWindow(window);
if (!live) throw new Error('Não foi possível ler dicionários i18n');
const full = window.STF_CLICK_ROTULO_PT.buildMapFromDicts(live.pt, live.langs);
const compact = {};
for (const [k, v] of Object.entries(full)) {
  if (!k || k.length > MAX_LEN) continue;
  const key = k.toLowerCase();
  if (!compact[key]) compact[key] = v;
}

const out = '/** Mapa reverso UI do visitante → PT. Gerado por scripts/gen-click-rotulo-pt-map.mjs */\n'
  + 'window.STF_CLICK_ROTULO_PT_MAP = '
  + JSON.stringify(compact)
  + ';\n';
fs.writeFileSync(path.join(jsDir, 'stf-click-rotulo-pt-map.js'), out);
console.log('wrote', Object.keys(compact).length, 'keys', out.length, 'bytes');
