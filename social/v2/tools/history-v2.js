#!/usr/bin/env node
// Persistent content history for diversity checks across months.
//   node social/v2/tools/history-v2.js add <batch.json> [--name 2027-01..02-v2]   append a v1 or v2 batch
//   node social/v2/tools/history-v2.js records                                      append hooks from social/data/ideas.jsonl
// Writes social/v2/history/<name>.jsonl, one line per post: id, batch, date, audience, format, template, hook, photos, claims.
'use strict';
const fs = require('fs');
const path = require('path');
const HIST = path.join(__dirname, '..', 'history');
const [cmd, file, ...rest] = process.argv.slice(2);
const opt = (k, d) => (rest.includes(k) ? rest[rest.indexOf(k) + 1] : d);
fs.mkdirSync(HIST, { recursive: true });
const write = (name, rows) => { fs.writeFileSync(path.join(HIST, `${name}.jsonl`), rows.map(r => JSON.stringify(r)).join('\n') + '\n'); console.log(`history ${name}: ${rows.length} posts`); };

if (cmd === 'add') {
  const b = JSON.parse(fs.readFileSync(file, 'utf8'));
  const name = opt('--name', b.batch || path.basename(file, '.json'));
  write(name.replace(/[^\w.-]+/g, '_'), b.posts.map(p => ({
    id: p.id, batch: name, date: p.date, audience: p.audience, format: p.format,
    template: p.template || (p.slides?.[1]?.type === 'point' ? 'v1_point' : 'v1'),
    hook: p.hook || (p.slides?.[0]?.sw || '').replace(/\*/g, '').replace(/\n/g, ' '),
    angle: p.angle || p.preflight?.problem || null,
    photos: (p.slides || []).map(s => s.photo).concat(p.reel?.cover?.photo || []).filter(Boolean).map(x => path.basename(x)),
    claims: p.claims || [],
  })));
} else if (cmd === 'records') {
  const ideas = fs.readFileSync(path.join(__dirname, '..', '..', 'data', 'ideas.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l));
  write('studio-records', ideas.filter(i => ['scheduled', 'published', 'measured'].includes(i.state)).map(i => ({
    id: i.id, batch: 'studio-records', date: i.created_at, audience: i.audience, format: i.format, template: 'v1', hook: i.hook, angle: i.problem || null, photos: [], claims: [],
  })));
} else { console.error('usage: history-v2.js add <batch.json> [--name n] | records'); process.exit(2); }
