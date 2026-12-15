#!/usr/bin/env node
// Lint a v2 batch: schema, claims, CTA honesty, creative diversity, mix targets and history.
//   node social/v2/tools/lint-v2.js <batch.json> [--history social/v2/history] [--json out.json]
// Errors block publishing (exit 3). Warnings are for the reviewer. Writes a per-post verdict list with --json.
'use strict';
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const batchPath = args[0];
if (!batchPath) { console.error('usage: lint-v2.js <batch.json> [--history dir] [--json out.json]'); process.exit(2); }
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const CFG = path.join(__dirname, '..', 'config');
const strategy = JSON.parse(fs.readFileSync(path.join(CFG, 'strategy.json'), 'utf8'));
const register = JSON.parse(fs.readFileSync(path.join(CFG, 'claims-register.json'), 'utf8'));
const claims = Object.fromEntries(register.claims.map(c => [c.id, c]));
const batch = JSON.parse(fs.readFileSync(batchPath, 'utf8'));
const histDir = opt('--history', path.join(__dirname, '..', 'history'));
const history = fs.existsSync(histDir) ? fs.readdirSync(histDir).filter(f => f.endsWith('.jsonl'))
  .flatMap(f => fs.readFileSync(path.join(histDir, f), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l))) : [];

const BLOCKED = ['guarantee', 'guaranteed', '#1', 'number one', 'namba moja', 'the best', 'bora zaidi', 'best gym', 'best app', 'uhakika 100%', 'summer body', 'lose weight fast', 'punguza uzito haraka'];
const PLACES_UNCONFIRMED = ['zanzibar', 'unguja', 'pemba', 'arusha', 'mwanza', 'mbeya', 'moshi', 'dodoma', 'tanga'];
const words = s => String(s || '').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(w => w.length > 2);
const jaccard = (a, b) => { const A = new Set(words(a)), B = new Set(words(b)); if (!A.size || !B.size) return 0; let i = 0; A.forEach(w => B.has(w) && i++); return i / (A.size + B.size - i); };
const allText = p => [p.hook, p.caption?.sw, p.caption?.en, ...(p.slides || []).flatMap(s => [s.sw, s.en, s.title, s.why, s.caption, ...(s.items || []).map(i => i.sw || i.label), ...(s.left || []), ...(s.right || []), ...(s.callouts || []).map(c => c.text), ...(s.messages || []).map(m => m.text)]),
  ...((p.reel?.scenes) || []).flatMap(sc => [sc.card?.sw, sc.card?.en, sc.backdrop?.sw]), ...((p.reel?.subtitles) || []).map(s => s.text)].filter(Boolean).join('\n');

const out = []; let errors = 0, warns = 0;
const posts = [...batch.posts].sort((a, b) => a.date.localeCompare(b.date));
const E = (p, m) => { out.push({ id: p.id, level: 'error', msg: m }); errors++; };
const Wn = (p, m) => { out.push({ id: p.id, level: 'warn', msg: m }); warns++; };

posts.forEach((p, idx) => {
  // schema
  for (const k of ['id', 'date', 'format', 'audience', 'pillar', 'template', 'hook', 'cta', 'claims', 'publish_language', 'caption', 'production_state']) if (p[k] == null) E(p, `missing field ${k}`);
  if (p.pillar && !strategy.pillars[p.pillar]) E(p, `unknown pillar ${p.pillar}`);
  if (p.template && !strategy.templates[p.template]) E(p, `unknown template ${p.template}`);
  if (p.cta && !strategy.cta_types[p.cta.type]) E(p, `unknown CTA type ${p.cta?.type}`);
  if (p.production_state && !strategy.production_states[p.production_state]) E(p, `unknown production_state ${p.production_state}`);
  const cap = p.caption?.[p.publish_language];
  if (!cap) E(p, `no caption in the publishing language (${p.publish_language})`);
  if (!p.caption?.sw || !p.caption?.en) Wn(p, 'keep both Swahili and English caption versions in the database');
  if (p.format === 'carousel') { const n = (p.slides || []).length; if (n < 4 || n > 7) Wn(p, `carousel has ${n} slides (guide 4–7)`); }
  if ((p.hashtags || []).length > strategy.hashtags.max) Wn(p, `${p.hashtags.length} hashtags (max ${strategy.hashtags.max})`);
  // claims
  const text = allText(p).toLowerCase();
  for (const id of p.claims || []) {
    const c = claims[id]; if (!c) { E(p, `claim ${id} is not in the register`); continue; }
    if (id === strategy.lead_cta_requires_claim) continue;
    if (!register.publishable_statuses.includes(c.status)) {
      const early = register.early_access_phrases.some(ph => text.includes(ph.toLowerCase()));
      if (register.early_access_statuses.includes(c.status) && early) Wn(p, `claim ${id} (${c.status}) used with early-access wording: check it reads honestly`);
      else E(p, `claim ${id} is ${c.status}: "${c.claim}". ${c.caveat}`);
    }
  }
  if (/m-pesa|airtel money|mobile money/i.test(text) && !(p.claims || []).includes('C04') && !/m-pesa',|"m-pesa"/i.test(text)) {
    const onlyAsProblem = (p.slides || []).some(s => s.type === 'scatter' && (s.items || []).some(i => /m-pesa/i.test(i.label)));
    if (!onlyAsProblem) E(p, 'mentions in-app mobile-money payment without claim C04 (payments are sandbox in production)');
  }
  if (/app store|iphone/i.test(text)) E(p, 'mentions the App Store / iPhone: claim C33 is closed testing (TestFlight)');
  if (/delivery|tunaleta|tunakuletea/i.test(text)) E(p, 'mentions delivery: say "collect at a partner gym" (claim C35)');
  for (const place of PLACES_UNCONFIRMED) if (new RegExp(`\\b${place}\\b`, 'i').test(text)) E(p, `names ${place}: coverage there is not confirmed (claims C05/C06)`);
  for (const t of BLOCKED) if (text.includes(t)) E(p, `blocked phrase "${t}"`);
  if (/\btzs\b|\btsh\b|shilingi/i.test(text) && !(p.claims || []).includes('C02')) E(p, 'shows a price without claim C02');
  // lead CTA honesty
  if (p.cta?.type === 'lead') {
    const kw = strategy.lead_keywords[p.audience]?.keyword;
    if (p.cta.keyword !== kw) E(p, `lead keyword ${p.cta.keyword} does not match audience ${p.audience} (${kw})`);
    if (!(p.claims || []).includes(strategy.lead_cta_requires_claim)) E(p, 'lead CTA promises a DM: cite claim C34 and confirm who answers');
    else if (claims.C34.status !== 'LIVE_AND_VERIFIED') Wn(p, 'lead CTA depends on C34 (no comment-to-DM automation): someone must reply by hand');
    if (cap && !cap.includes(p.cta.keyword)) E(p, 'caption does not repeat the keyword');
  }
  if (p.cta?.type !== 'lead' && /andika (pass|partner|trainer|vendor|team)\b|comment (pass|partner|trainer|vendor|team)\b/i.test(cap || '')) Wn(p, 'caption asks for a keyword but the CTA type is not lead');
  // production honesty
  if (p.format === 'reel' && p.production_state === 'ready' && !p.reel_audio_verified) E(p, 'a reel cannot be "ready" until its exported file is checked for audio (use motion_ready or set reel_audio_verified)');
  if (p.template === 'G_story' && /testimonial|"[^"]+" —/i.test(text)) E(p, 'human story looks like a testimonial: real, consented quotes only');
  for (const s of [...(p.slides || []), ...((p.reel?.scenes) || []).map(x => x.card || x.backdrop).filter(Boolean), p.reel?.cover].filter(Boolean))
    for (const k of ['sw', 'en', 'note', 'why', 'footer', 'kicker']) if (/\bvideo:|follows this|\btodo\b|\[(?!SW\?)[A-Z]|founder to|timu ijaze|mwanzilishi ajaze/i.test(s[k] || '')) E(p, `production note visible on a slide (${k}): "${s[k]}"`);
  for (const s of p.slides || []) if (s.type === 'chart' && !/illustrative|mfano/i.test((s.source || 'illustrative') + (s.kicker || ''))) E(p, 'chart without an "illustrative" label or a real source');
  // diversity against the previous posts
  const prev = posts.slice(Math.max(0, idx - strategy.template_no_repeat_window), idx);
  if (prev.some(q => q.template === p.template && q.format !== 'story_post' && p.format !== 'story_post')) Wn(p, `template ${p.template} also used in one of the previous ${strategy.template_no_repeat_window} posts`);
  const runCta = posts.slice(Math.max(0, idx - strategy.diversity_rules.same_cta_type_consecutive_max), idx);
  if (runCta.length === strategy.diversity_rules.same_cta_type_consecutive_max && runCta.every(q => q.cta?.type === p.cta?.type)) Wn(p, `${runCta.length + 1} ${p.cta.type} CTAs in a row`);
  if (idx > 0 && posts[idx - 1].audience === p.audience) Wn(p, `same audience (${p.audience}) as the previous post`);
  const open3 = words(p.hook).slice(0, strategy.diversity_rules.same_opening_words).join(' ');
  for (const q of [...posts.slice(0, idx), ...history]) {
    if (!q.hook || q.id === p.id) continue;
    const sim = jaccard(p.hook, q.hook);
    if (sim >= strategy.diversity_rules.hook_similarity_max) Wn(p, `hook is ${Math.round(sim * 100)}% similar to ${q.id}${q.batch ? ' (' + q.batch + ')' : ''}: "${q.hook}"`);
    else if (open3 && words(q.hook).slice(0, strategy.diversity_rules.same_opening_words).join(' ') === open3) Wn(p, `hook opens like ${q.id}: "${q.hook}"`);
  }
  const recent = posts.filter(q => q !== p && Math.abs(new Date(q.date) - new Date(p.date)) <= 14 * 864e5);
  for (const id of p.claims || []) { if (id === 'C34') continue; const n = recent.filter(q => (q.claims || []).includes(id)).length; if (n >= strategy.diversity_rules.same_claim_per_14_days_max) Wn(p, `claim ${id} also features in ${n} other posts within 14 days`); }
  const photos = (p.slides || []).map(s => s.photo).concat(p.reel?.cover?.photo || []).filter(Boolean).map(x => path.basename(x));
  for (const ph of photos) for (const q of [...posts, ...history]) { if (q === p || q.id === p.id) continue;
    const qp = (q.photos || (q.slides || []).map(s => s.photo).concat(q.reel?.cover?.photo || []).filter(Boolean)).map(x => path.basename(x));
    if (qp.includes(ph) && Math.abs(new Date(q.date) - new Date(p.date)) < strategy.diversity_rules.same_photo_reuse_days * 864e5) Wn(p, `photo ${ph} also used by ${q.id} within ${strategy.diversity_rules.same_photo_reuse_days} days`); }
});

// batch-level mix (only meaningful for a full month or more)
const n = posts.length;
const mix = (key, targets) => {
  const counts = {}; posts.forEach(p => { const k = key(p); counts[k] = (counts[k] || 0) + 1; });
  const rows = Object.entries(targets).map(([k, t]) => ({ k, share: (counts[k] || 0) / n, target: t.target ?? t }));
  return rows;
};
const summary = { posts: n, errors, warnings: warns, pillar: mix(p => p.pillar, strategy.pillars), cta: mix(p => p.cta?.type, strategy.cta_types) };
if (n >= 12) {
  for (const r of summary.pillar) if (Math.abs(r.share - r.target) > strategy.pillar_tolerance) { out.push({ id: 'BATCH', level: 'warn', msg: `pillar ${r.k}: ${Math.round(r.share * 100)}% vs target ${Math.round(r.target * 100)}%` }); warns++; }
  for (const r of summary.cta) if (Math.abs(r.share - r.target) > strategy.pillar_tolerance) { out.push({ id: 'BATCH', level: 'warn', msg: `CTA ${r.k}: ${Math.round(r.share * 100)}% vs target ${Math.round(r.target * 100)}%` }); warns++; }
  const promo = posts.filter(p => p.pillar === 'promo').length / n;
  if (promo > strategy.diversity_rules.promo_share_max) { out.push({ id: 'BATCH', level: 'warn', msg: `promotional share ${Math.round(promo * 100)}%` }); warns++; }
}
for (const o of out) console.log(`${o.level === 'error' ? 'E' : 'W'} ${o.id}: ${o.msg}`);
console.log(`\n${n} posts · ${errors} errors · ${warns} warnings`);
if (opt('--json')) fs.writeFileSync(opt('--json'), JSON.stringify({ summary, findings: out }, null, 2));
process.exit(errors ? 3 : 0);
