#!/usr/bin/env node
// Render v2 carousels, single posts and reel covers to PNG through local Chrome (no npm dependencies).
//   node social/v2/tools/render-v2.js <batch.json> <out-dir> [--only P01,P02]
// Writes <out>/<id>/<id>-NN.png, <out>/<id>/qa.json (self-check per slide), <out>/<id>/contact.png.
// CHROME_BIN overrides the Chrome path. Exit 0 ok · 2 bad input · 3 a slide failed its self-check.
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const { layout } = require('../templates/families');

const chrome = process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const [batchPath, outDir, ...rest] = process.argv.slice(2);
if (!batchPath || !outDir) { console.error('usage: render-v2.js <batch.json> <out-dir> [--only P01,P02]'); process.exit(2); }
const onlyArg = rest.includes('--only') ? rest[rest.indexOf('--only') + 1] : null;
const only = onlyArg ? new Set(onlyArg.split(',')) : null;
const batch = JSON.parse(fs.readFileSync(batchPath, 'utf8'));
const base = path.dirname(path.resolve(batchPath));
const abs = p => (p && !path.isAbsolute(p) ? path.resolve(base, p) : p);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ffv2-'));

function shoot(html, png, W, H) {
  const f = path.join(tmp, path.basename(png, '.png') + '.html');
  fs.writeFileSync(f, html);
  const args = ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--allow-file-access-from-files',
    '--force-device-scale-factor=1', `--window-size=${W},${H}`, '--virtual-time-budget=4000'];
  execFileSync(chrome, [...args, `--screenshot=${png}`, `file://${f}`], { stdio: 'ignore' });
  const dom = execFileSync(chrome, [...args, '--dump-dom', `file://${f}`], { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] });
  const m = dom.match(/<body[^>]*data-qa="([^"]*)"/);
  return m ? m[1] : 'qa-did-not-run';
}

function pngSize(file) {
  const b = fs.readFileSync(file);
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}

function contactSheet(files, out, cols = 4, tw = 360) {
  if (!files.length) return;
  const [w, h] = pngSize(files[0]); const th = Math.round(tw * h / w);
  const rows = Math.ceil(files.length / cols); const W = cols * tw + (cols + 1) * 12, H = rows * th + (rows + 1) * 12;
  let f = `color=c=0xE6E8EC:s=${W}x${H}:d=1[b0];` + files.map((_, i) => `[${i}:v]scale=${tw}:${th}[t${i}];`).join('');
  files.forEach((_, i) => { f += `[b${i}][t${i}]overlay=${12 + (i % cols) * (tw + 12)}:${12 + Math.floor(i / cols) * (th + 12)}[b${i + 1}];`; });
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...files.flatMap(x => ['-i', x]), '-filter_complex', f.replace(/;$/, ''), '-map', `[b${files.length}]`, '-frames:v', '1', out]);
}

let failed = 0, count = 0;
for (const post of batch.posts) {
  if (only && !only.has(post.id)) continue;
  const slides = post.slides || [];
  if (!slides.length) continue;
  const size = post.format === 'reel' ? [1080, 1920] : [1080, 1350];
  const dir = path.join(outDir, post.id); fs.mkdirSync(dir, { recursive: true });
  const files = [], qa = [];
  slides.forEach((s0, i) => {
    const s = { ...s0, photo: abs(s0.photo), screen: abs(s0.screen) };
    const png = path.join(dir, `${post.id}-${String(i + 1).padStart(2, '0')}.png`);
    const verdict = shoot(layout(s, post, i, slides.length, size), png, ...size);
    const [w, h] = pngSize(png);
    const problems = verdict === 'ok' ? [] : verdict.split('|');
    if (w !== size[0] || h !== size[1]) problems.push(`dimensions:${w}x${h}`);
    if (problems.length) failed++;
    qa.push({ slide: i + 1, type: s.type, problems });
    files.push(png); count++;
  });
  contactSheet(files, path.join(dir, 'contact.png'));
  fs.writeFileSync(path.join(dir, 'qa.json'), JSON.stringify({ post: post.id, size, slides: qa }, null, 2));
  const bad = qa.filter(q => q.problems.length);
  console.log(`${post.id}: ${slides.length} slides${bad.length ? ' · PROBLEMS ' + bad.map(b => `#${b.slide} ${b.problems.join(',')}`).join('; ') : ' · ok'}`);
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`rendered ${count} slides; ${failed} with problems`);
process.exit(failed ? 3 : 0);
