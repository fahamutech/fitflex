#!/usr/bin/env node
// Assemble a v2 batch: per-post production folders, alt text, QA report and readiness.
//   node social/v2/tools/pack-v2.js <batch.json> <render-dir> <out-dir> [--lint lint.json]
// <render-dir> holds render-v2/reel-v2 output. Writes <out>/posts/<id>/{README.md, captions.md, alt.txt,
// storyboard.md?, ai-video-prompts.txt?, voiceover.md?, *.png, *.mp4, *.srt}, <out>/qa-report.md, <out>/batch.json.
'use strict';
const fs = require('fs');
const path = require('path');

const [batchPath, renderDir, outDir, ...rest] = process.argv.slice(2);
if (!batchPath || !renderDir || !outDir) { console.error('usage: pack-v2.js <batch.json> <render-dir> <out-dir> [--lint lint.json]'); process.exit(2); }
const lintPath = rest.includes('--lint') ? rest[rest.indexOf('--lint') + 1] : null;
const CFG = path.join(__dirname, '..', 'config');
const strategy = JSON.parse(fs.readFileSync(path.join(CFG, 'strategy.json'), 'utf8'));
const register = JSON.parse(fs.readFileSync(path.join(CFG, 'claims-register.json'), 'utf8'));
const claims = Object.fromEntries(register.claims.map(c => [c.id, c]));
const batch = JSON.parse(fs.readFileSync(batchPath, 'utf8'));
const lint = lintPath && fs.existsSync(lintPath) ? JSON.parse(fs.readFileSync(lintPath, 'utf8')).findings : [];
const plain = s => String(s || '').replace(/\s*\[SW\?\]/g, '').replace(/\*/g, '').replace(/\n/g, ' ').trim().replace(/\.$/, '');

function altFor(s) {
  const t = s.type;
  const both = `${plain(s.sw)}${s.en ? ' / ' + plain(s.en) : ''}`;
  if (t === 'photo') return `Photo (stock, not a FitFlex member) with text: ${both}`;
  if (t === 'phone') return `FitFlex app screen with sample data, beside the text: ${both}. ${(s.callouts || []).map(c => plain(c.text)).join('; ')}`;
  if (t === 'chat') return `Fictional chat with "${s.name}": ${(s.messages || []).map(m => (m.from === 'me' ? 'reply: ' : m.kind === 'note' ? 'note: ' : 'message: ') + plain(m.text)).join(' · ')}${s.caption ? '. Caption: ' + plain(s.caption) : ''}`;
  if (t === 'chart') return `Illustrative bar chart: ${both}. Bars: ${s.bars.map(b => `${b.label} ${b.show ?? b.value}`).join(', ')}. Not real data.`;
  if (t === 'versus') return `Comparison. ${s.left_label}: ${(s.left || []).map(plain).join('; ')}. ${s.right_label}: ${(s.right || []).map(plain).join('; ')}`;
  if (t === 'tips') return `List: ${plain(s.title)}. ${(s.items || []).map(i => plain(i.sw) + (i.en ? ` (${plain(i.en)})` : '')).join('; ')}`;
  if (t === 'tipcard') return `Tip ${s.step || ''}: ${both}. ${plain(s.why)}`;
  if (t === 'scatter') return `Question surrounded by app names (${(s.items || []).map(i => i.label).join(', ')}): ${both}`;
  if (t === 'cta') return `Call to action: ${both}${s.keyword ? ' Keyword ' + s.keyword : ''}`;
  return `${t[0].toUpperCase() + t.slice(1)} slide: ${both}`;
}

const QA_KEYS = strategy.qa.criteria;
function readiness(p, renderQa, reelQa) {
  const block = [];
  const f = lint.filter(x => x.id === p.id);
  f.filter(x => x.level === 'error').forEach(x => block.push(`lint: ${x.msg}`));
  for (const id of p.claims || []) {
    const c = claims[id]; if (!c || id === 'C34' || c.status === 'LIVE_AND_VERIFIED') continue;
    // early-access claims are fine when lint confirmed early-access wording for them (a warning, not an error)
    const earlyOk = register.early_access_statuses.includes(c.status) && f.some(x => x.level === 'warn' && x.msg.startsWith(`claim ${id} (`) && /early-access wording/.test(x.msg));
    block.push(earlyOk ? `Swahili native review` : `claim ${id} is ${c.status}`);
  }
  if (p.cta?.type === 'lead' && claims.C34.status !== 'LIVE_AND_VERIFIED') block.push('owner must name who answers keyword comments (C34)');
  (renderQa?.slides || []).filter(s => s.problems.length).forEach(s => block.push(`slide ${s.slide}: ${s.problems.join(', ')}`));
  if (reelQa?.problems?.length) block.push(`reel: ${reelQa.problems.join(', ')}`);
  (p.assets_required || []).forEach(a => block.push(`asset: ${a}`));
  if (['animatic', 'storyboard', 'needs_photo'].includes(p.production_state)) block.push(`production: ${strategy.production_states[p.production_state]}`);
  if (p.publish_language === 'sw') block.push('Swahili native review');
  const scores = p.qa?.scores || {};
  const vals = QA_KEYS.map(k => scores[k]).filter(v => typeof v === 'number');
  const overall = vals.length ? +(vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1) : null;
  if (overall != null && overall < strategy.qa.target_overall) block.push(`QA ${overall} below ${strategy.qa.target_overall}: revise`);
  const hard = block.filter(b => !/^Swahili native review|^owner must name/.test(b));
  const status = !hard.length && !block.length ? 'ready' : !hard.length ? 'ready after review' : 'not ready';
  return { overall, status, block, lint: f };
}

fs.mkdirSync(path.join(outDir, 'posts'), { recursive: true });
const report = ['# QA report', '', `Batch: ${batch.batch} · generated ${new Date().toISOString().slice(0, 10)} · scores are editorial judgements (1–10), not engagement predictions. Target overall ${strategy.qa.target_overall}.`, '',
  '| Post | Date | Audience | Format | Template | Overall | Status |', '|---|---|---|---|---|---|---|'];
const detail = [];
for (const p of batch.posts) {
  const src = path.join(renderDir, p.id), dst = path.join(outDir, 'posts', p.id);
  fs.mkdirSync(dst, { recursive: true });
  if (fs.existsSync(src)) for (const f of fs.readdirSync(src)) fs.copyFileSync(path.join(src, f), path.join(dst, f));
  const rq = fs.existsSync(path.join(src, 'qa.json')) ? JSON.parse(fs.readFileSync(path.join(src, 'qa.json'), 'utf8')) : null;
  const vq = fs.existsSync(path.join(src, 'reel-qa.json')) ? JSON.parse(fs.readFileSync(path.join(src, 'reel-qa.json'), 'utf8')) : null;
  const r = readiness(p, rq, vq);
  p.readiness = { status: r.status, overall: r.overall, blockers: r.block };
  p.media = fs.existsSync(dst) ? fs.readdirSync(dst).filter(f => /\.(png|mp4)$/.test(f) && f !== 'contact.png').sort() : [];
  const alts = (p.slides || []).map(altFor);
  if (p.reel?.cover) alts.unshift('Reel cover. ' + altFor(p.reel.cover));
  fs.writeFileSync(path.join(dst, 'alt.txt'), alts.map((a, i) => `${i + 1}. ${a}`).join('\n') + '\n');
  p.alt_text = alts;
  const claimLines = (p.claims || []).map(id => `- ${id} · **${claims[id]?.status}** · ${claims[id]?.claim}${claims[id]?.caveat ? ` — ${claims[id].caveat}` : ''}`);
  fs.writeFileSync(path.join(dst, 'README.md'), [
    `# ${p.id} · ${p.date.slice(0, 10)} · ${p.audience} · ${p.format}${p.reel_type ? ' (' + p.reel_type + ')' : ''}`, '',
    `**Hook:** ${p.hook}`, '', `Campaign ${p.campaign}, week ${p.week} · pillar ${p.pillar} · objective ${p.objective} · stage ${p.journey_stage} · template ${p.template}`, '',
    `**Readiness:** ${r.status}${r.overall != null ? ` · QA ${r.overall}` : ''}`, ...r.block.map(b => `- ${b}`), '',
    '## Why this post exists', ...Object.entries(p.preflight || {}).map(([k, v]) => `- **${k}:** ${v}`), '',
    `## CTA\n${p.cta.type}${p.cta.keyword ? ' · keyword ' + p.cta.keyword : ''}`, '',
    '## Claims', ...claimLines, '',
    `## Hashtags\n${(p.hashtags || []).join(' ')}`, '',
    (p.assets_optional || []).length ? `## Optional extras\n${p.assets_optional.map(a => '- ' + a).join('\n')}\n` : '',
    p.original ? `## Before\n${p.original.v1_hook ? `v1 hook: "${p.original.v1_hook}"` : ''} ${p.original.note || ''}` : '', ''].join('\n'));
  fs.writeFileSync(path.join(dst, 'captions.md'), [`# Captions · ${p.id}`, '', `Publish in: **${p.publish_language}**`, '', '## Swahili', '', p.caption.sw || '', '', '## English', '', p.caption.en || '', '', `Hashtags: ${(p.hashtags || []).join(' ')}`, ''].join('\n'));
  const pr = p.production;
  if (pr) {
    const sb = [`# Production pack · ${p.id}`, '', `State: **${p.production_state}** — ${strategy.production_states[p.production_state]}`, ''];
    if (pr.versions) sb.push('## Versions', ...Object.entries(pr.versions).map(([k, v]) => `- **${k}:** ${v}`), '');
    if (pr.character) sb.push('## Character (keep identical in every shot)', pr.character, '');
    if (pr.locations) sb.push('## Locations', pr.locations, '');
    if (pr.storyboard) sb.push('## Storyboard', '', '| Time | Shot | On-screen text | Voice / dialogue | Sound |', '|---|---|---|---|---|',
      ...pr.storyboard.map(s => `| ${s.t} | ${s.shot} | ${s.onscreen || ''} | ${s.vo || s.dialogue || ''} | ${s.sfx || ''} |`), '');
    if (pr.script) sb.push('## Script', '', '| Time | Beat | Swahili | English |', '|---|---|---|---|', ...pr.script.map(s => `| ${s.t} | ${s.beat} | ${s.line} | ${s.en} |`), '');
    if (pr.shot_list) sb.push('## Shot list', ...pr.shot_list.map(s => `- ${s}`), '');
    if (pr.format) sb.push('## Format', pr.format, '');
    if (pr.rules) sb.push('## Rules', pr.rules, '');
    if (pr.music) sb.push('## Music', pr.music, '');
    fs.writeFileSync(path.join(dst, 'storyboard.md'), sb.join('\n'));
    if (pr.ai_video_prompts) fs.writeFileSync(path.join(dst, 'ai-video-prompts.txt'), pr.ai_video_prompts.map((x, i) => `SHOT ${i + 1}\n${x}\n`).join('\n') + `\nNOTES\n${pr.ai_video_notes || ''}\n`);
    if (pr.voiceover || p.reel?.subtitles) fs.writeFileSync(path.join(dst, 'voiceover.md'), [`# Voiceover · ${p.id}`, '', pr.voiceover ? Object.entries(pr.voiceover).map(([k, v]) => `- **${k}:** ${v}`).join('\n') : '', '',
      ...(p.reel?.subtitles || []).map(s => `- ${s.t0.toFixed(1)}–${s.t1.toFixed(1)} s · ${s.text}`), ''].join('\n'));
  }
  const ov = r.overall == null ? 'n/a' : r.overall;
  report.push(`| ${p.id} | ${p.date.slice(0, 10)} | ${p.audience} | ${p.format} | ${p.template} | ${ov} | ${r.status} |`);
  detail.push(`### ${p.id} · ${p.hook}`, '', QA_KEYS.map(k => `${k} ${p.qa?.scores?.[k] ?? '–'}`).join(' · '), '', p.qa?.notes ? `Notes: ${p.qa.notes}` : '', ...r.block.map(b => `- ${b}`), '');
}
report.push('', '## Detail', '', ...detail);
fs.writeFileSync(path.join(outDir, 'qa-report.md'), report.join('\n'));
fs.writeFileSync(path.join(outDir, 'batch.json'), JSON.stringify(batch, null, 2));
console.log(`packed ${batch.posts.length} posts → ${outDir}`);
