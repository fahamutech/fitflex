#!/usr/bin/env node
// Compares each app's copy of the FitFlex look with design/tokens.json.
// Usage: node design/check-tokens.mjs [--portal <globals.css>] [--app <design_tokens.dart>] [--website <site.css>]
// Defaults read the submodules in this repo. A path that does not exist is skipped and reported.
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const tokens = JSON.parse(readFileSync(join(here, 'tokens.json'), 'utf8'));
const c = tokens.color;

const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, all) => (v.startsWith('--') ? [...a, [v.slice(2), all[i + 1]]] : a), []));

// Where each token lives in each app. css: a CSS custom property. dart: a FFTokens name
// whose light-system value (the first Color in a `kLightSystemUi ? A : B`) is compared.
const map = [
  ['lime', c.lime, { portal: '--color-lime', app: 'volt', website: '--volt' }],
  ['limePressed', c.limePressed, { portal: '--color-lime-pressed', website: '--volt-pressed' }],
  ['forest / ink', c.forest, { portal: '--color-forest', app: 'ink', website: '--ink' }],
  ['light page', c.light.page, { portal: '--color-calm-ground', app: 'lightGround', website: '--calm-ground' }],
  ['light raised', c.light.raised, { portal: '--color-brand-50', app: 'lightRaised', website: '--raised' }],
  ['light line', c.light.line, { portal: '--color-calm-border', app: 'lightLine', website: '--calm-line' }],
  ['ink 2', c.light.ink2, { portal: '--color-gray-500', website: '--calm-fg-3' }],
  ['dark page', c.dark.page, { app: 'darkBg' }],
  ['dark card', c.dark.card, { app: 'darkSurface' }],
  ['dark line', c.dark.line, { app: 'darkBorder' }],
  ['dark text', c.dark.fg, { app: 'darkFgPrimary' }],
  ['band', c.band.page, { website: '--pulse-canvas' }],
  ['band card', c.band.card, { portal: '--color-gray-800', website: '--pulse-card' }],
  ['band line', c.band.line, { website: '--pulse-line' }],
  ['band text', c.band.fg, { website: '--pulse-fg' }],
  ['fuel', c.fuel, { portal: '--color-fuel', app: 'fuel', website: '--fuel' }],
];

const files = {
  portal: args.portal || join(root, 'fitflex-portal/app/globals.css'),
  app: args.app || join(root, 'fitflexmobile/lib/shared/design_tokens.dart'),
  website: args.website || null,
};

const read = (p) => (p && existsSync(p) ? readFileSync(p, 'utf8') : null);
const cssVar = (src, name) => {
  const m = src.match(new RegExp(name.replace(/[-]/g, '\\-') + '\\s*:\\s*(#[0-9a-fA-F]{6})'));
  return m ? m[1].toUpperCase() : null;
};
const dartVar = (src, name) => {
  const m = src.match(new RegExp('static const Color ' + name + '\\s*=\\s*([^;]+);'));
  if (!m) return null;
  const hex = m[1].match(/0x[fF]{2}([0-9a-fA-F]{6})/);
  return hex ? '#' + hex[1].toUpperCase() : null;
};

let drift = 0;
for (const [app, path] of Object.entries(files)) {
  const src = read(path);
  if (!src) { console.log(`${app}: skipped (${path || 'no path given'})`); continue; }
  const rows = [];
  for (const [label, want, where] of map) {
    const name = where[app];
    if (!name) continue;
    const got = app === 'app' ? dartVar(src, name) : cssVar(src, name);
    const ok = got === want.toUpperCase();
    if (!ok) drift++;
    rows.push(`  ${ok ? 'ok  ' : 'DIFF'} ${label.padEnd(14)} ${name.padEnd(22)} ${got || 'missing'}${ok ? '' : `  (want ${want})`}`);
  }
  console.log(`${app}: ${path}\n${rows.join('\n')}`);
}
console.log(drift ? `\n${drift} value(s) differ from design/tokens.json.` : '\nAll checked values match design/tokens.json.');
process.exitCode = drift ? 1 : 0;
