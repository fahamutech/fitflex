// FitFlex Social v2 — slide template families.
// Each family turns one slide spec into an HTML body. layout() wraps it with brand chrome,
// fonts and a self-check script that flags overflow or text outside the safe area.
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');           // social/
const FONT_DIR = path.join(ROOT, 'brand', 'fonts');
const LOGO = path.join(ROOT, 'brand', 'assets', 'logo-mark.svg');

// Approved palette only (brand-tokens.json: slate, v2 volt/fuel/calm, primary green, onDark green).
const C = {
  ink: '#020617', ink2: '#0F172A', card: '#16203A', line: '#334155',
  text: '#F1F5F9', sub: '#CBD5E1', muted: '#94A3B8',
  volt: '#C8F04A', onVolt: '#020617',
  fuel: '#B8452C', fuelOnDark: '#FF8A6B', fuel50: '#FFF4EE',
  calm: '#F7F5F0', calmBorder: '#EBE7DE', navy: '#0B192C',
  green: '#1F7A3A', greenOnDark: '#00B67A', green50: '#E7F4EC',
};

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// *word* → highlight span; line breaks with \n
// [SW?] marks a line for the Swahili reviewer: kept in the data, never rendered
const rich = s => esc(String(s ?? '').replace(/\s*\[SW\?\]/g, '')).replace(/\*([^*]+)\*/g, '<em>$1</em>').replace(/\n/g, '<br>');
const fileUrl = p => 'file://' + path.resolve(p).split(path.sep).map(encodeURIComponent).join('/').replace(/^%2F|^\/?/, '/');

function fontCss() {
  const f = (file, fam, w) => `@font-face{font-family:'${fam}';src:url('${fileUrl(path.join(FONT_DIR, file))}');font-weight:${w};}`;
  return f('Inter-700.ttf', 'Inter', 700) + f('Inter-800.ttf', 'Inter', 800) + f('Inter-900.ttf', 'Inter', 900)
    + f('JetBrainsMono-500.ttf', 'Mono', 500) + f('JetBrainsMono-700.ttf', 'Mono', 700);
}

// Generic line icons (no third-party logos).
const ICON = {
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  chat: '<path d="M4 5h16v11H8l-4 4z"/>',
  card: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/>',
  doc: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/><path d="M9 13h6M9 17h6"/>',
  bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 016 0"/>',
  pin: '<path d="M12 21s-7-7-7-12a7 7 0 0114 0c0 5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  run: '<circle cx="14" cy="4.5" r="2"/><path d="M9 21l2.5-6 3 2.5V21M7 12l3-4h4l2 4 3 1"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  bell: '<path d="M6 16V11a6 6 0 0112 0v5l2 2H4z"/><path d="M10 21h4"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.5a5 5 0 016 5"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  chart: '<path d="M4 20V4M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>',
  qr: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM18 18h3v3h-3z"/>',
  dumbbell: '<path d="M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12"/>',
  heart: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 9c0 6-8 11-8 11z"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>',
  cash: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>',
  bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
  water: '<path d="M12 3s6 7 6 11a6 6 0 01-12 0c0-4 6-11 6-11z"/>',
  moon: '<path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/>',
};
const icon = (name, size = 56, color = 'currentColor', sw = 2) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${ICON[name] || ICON.check}</svg>`;

const THEMES = {
  ink: { bg: C.ink, fg: C.text, sub: C.sub, hl: C.volt, chrome: C.muted },
  volt: { bg: C.volt, fg: C.onVolt, sub: '#1E293B', hl: C.onVolt, chrome: '#1E293B' },
  calm: { bg: C.calm, fg: C.navy, sub: '#334155', hl: C.green, chrome: '#64748B' },
  fuel: { bg: C.fuel, fg: '#FFFFFF', sub: C.fuel50, hl: C.volt, chrome: C.fuel50 },
  green: { bg: C.green, fg: '#FFFFFF', sub: C.green50, hl: C.volt, chrome: C.green50 },
};

// ---------- families ----------
const F = {};

// H — bold statement (also the default cover)
F.statement = (s, t) => `
  <div class="pad center-v">
    ${s.kicker ? `<div class="kicker">${esc(s.kicker)}</div>` : ''}
    <h1 class="mega" data-fit>${rich(s.sw)}</h1>
    ${s.en ? `<p class="en big" data-fit>${rich(s.en)}</p>` : ''}
    ${s.note ? `<p class="note">${rich(s.note)}</p>` : ''}
  </div>`;

// A — lifestyle photo, full bleed with dark fade
F.photo = (s, t) => `
  <div class="photo" style="background-image:url('${fileUrl(s.photo)}');background-position:${s.focus || 'center'}"></div>
  <div class="fade"></div>
  <div class="pad bottom">
    ${s.kicker ? `<div class="kicker">${esc(s.kicker)}</div>` : ''}
    <h1 class="h1 light" data-fit>${rich(s.sw)}</h1>
    ${s.en ? `<p class="en light" data-fit>${rich(s.en)}</p>` : ''}
  </div>`;

// Flagship chain: one fragment per slide with an icon chip + "where" tag
F.fragment = (s, t) => `
  <div class="pad center-v">
    <div class="chip-row"><span class="ichip">${icon(s.icon, 64, t.hl)}</span>${s.tag ? `<span class="tag">${esc(s.tag)}</span>` : ''}</div>
    <h1 class="h1" data-fit>${rich(s.sw)}</h1>
    ${s.en ? `<p class="en big" data-fit>${rich(s.en)}</p>` : ''}
  </div>`;

// Scatter: many small fragment chips around a question (flagship cover / recap)
F.scatter = (s, t) => {
  const pos = [[7, 15], [40, 13], [70, 17], [10, 72], [52, 70], [18, 81], [60, 80]];  // top and bottom bands only, clear of the headline
  const chips = (s.items || []).map((it, i) => `<div class="float" style="left:${pos[i % pos.length][0]}%;top:${pos[i % pos.length][1]}%">${icon(it.icon, 40, C.volt)}<span>${esc(it.label)}</span></div>`).join('');
  return `${chips}<div class="pad center-v center-x"><h1 class="mega" data-fit style="text-align:center">${rich(s.sw)}</h1>${s.en ? `<p class="en big" style="text-align:center" data-fit>${rich(s.en)}</p>` : ''}</div>`;
};

// B — versus: two rows (problem / FitFlex) or split columns
F.versus = (s, t) => `
  <div class="pad center-v">
    ${s.title ? `<h2 class="h2" data-fit>${rich(s.title)}</h2>` : ''}
    <div class="vs">
      <div class="vs-col bad"><div class="vs-head">${icon('x', 40, C.fuelOnDark, 3)}<span>${esc(s.left_label || 'Leo')}</span></div>
        ${(s.left || []).map(x => `<p>${rich(x)}</p>`).join('')}</div>
      <div class="vs-col good"><div class="vs-head">${icon('check', 40, C.volt, 3)}<span>${esc(s.right_label || 'Na FitFlex')}</span></div>
        ${(s.right || []).map(x => `<p>${rich(x)}</p>`).join('')}</div>
    </div>
    ${s.en ? `<p class="en mt" data-fit>${rich(s.en)}</p>` : ''}
  </div>`;

// C — phone mockup with a real app screen
F.phone = (s, t) => `
  <div class="phone-wrap ${s.side === 'left' ? 'left' : ''}">
    <div class="pad-text">
      ${s.kicker ? `<div class="kicker">${esc(s.kicker)}</div>` : ''}
      <h2 class="h2" data-fit>${rich(s.sw)}</h2>
      ${s.en ? `<p class="en" data-fit>${rich(s.en)}</p>` : ''}
      ${(s.callouts || []).map(c => `<div class="callout">${icon(c.icon || 'check', 34, t.hl, 2.5)}<span>${rich(c.text)}</span></div>`).join('')}
    </div>
    <div class="phone"><img src="${fileUrl(s.screen)}" style="object-position:${s.crop || 'top'}"></div>
  </div>
  <div class="sample">${esc(s.sample || 'Data ya mfano · Sample data')}</div>`;

// D — educational tips (compact numbered rows, no giant numerals)
F.tips = (s, t) => `
  <div class="pad center-v">
    <h2 class="h2" data-fit>${rich(s.title)}</h2>
    ${s.title_en ? `<p class="en" data-fit>${rich(s.title_en)}</p>` : ''}
    <div class="tips">
      ${(s.items || []).map((it, i) => `<div class="tip"><span class="tip-ic">${icon(it.icon || 'check', 44, t.bg === C.calm ? C.green : C.volt)}</span>
        <div><div class="tip-h">${rich(it.sw)}</div>${it.en ? `<div class="tip-en">${rich(it.en)}</div>` : ''}</div></div>`).join('')}
    </div>
  </div>`;

// D — single tip card (one idea per slide, saveable)
F.tipcard = (s, t) => `
  <div class="pad center-v">
    <div class="step">${esc(s.step || '')}</div>
    <div class="ichip big">${icon(s.icon || 'check', 88, t.hl)}</div>
    <h1 class="h1" data-fit>${rich(s.sw)}</h1>
    ${s.en ? `<p class="en big" data-fit>${rich(s.en)}</p>` : ''}
    ${s.why ? `<p class="why" data-fit>${rich(s.why)}</p>` : ''}
  </div>`;

// E — insight chart (always labelled illustrative unless source given)
F.chart = (s, t) => {
  const max = Math.max(...s.bars.map(b => b.value));
  const bars = s.bars.map(b => `<div class="bar-col"><div class="bar-val">${esc(b.show ?? b.value)}</div>
     <div class="bar" style="height:${Math.round((b.value / max) * 420)}px;background:${b.color === 'fuel' ? C.fuelOnDark : b.color === 'muted' ? C.line : C.volt}"></div>
     <div class="bar-lab">${esc(b.label)}</div></div>`).join('');
  return `<div class="pad">
    ${s.kicker ? `<div class="kicker">${esc(s.kicker)}</div>` : ''}
    <h2 class="h2" data-fit>${rich(s.sw)}</h2>
    ${s.en ? `<p class="en" data-fit>${rich(s.en)}</p>` : ''}
    <div class="bars">${bars}</div>
    <div class="illus">${esc(s.source || 'Mfano tu, si takwimu za FitFlex · Illustrative example, not FitFlex data')}</div>
  </div>`;
};

// F — chat conversation (generic messenger look, no third-party branding)
F.chat = (s, t) => `
  <div class="chat">
    <div class="chat-top"><div class="ava">${esc((s.name || '?').slice(0, 1))}</div><div><div class="cn">${esc(s.name)}</div><div class="cs">${esc(s.status || 'online')}</div></div></div>
    <div class="chat-body">
      ${(s.messages || []).map(m => m.kind === 'note' ? `<div class="sysnote">${rich(m.text)}</div>`
        : `<div class="msg ${m.from === 'me' ? 'me' : 'them'}"><span>${rich(m.text)}</span><i>${esc(m.time || '')}${m.from === 'me' ? ' ✓✓' : ''}</i></div>`).join('')}
    </div>
    ${s.caption ? `<div class="chat-cap" data-fit><b>${rich(s.caption)}</b>${s.caption_en ? `<span>${rich(s.caption_en)}</span>` : ''}</div>` : ''}
  </div>
  <div class="sample">${esc(s.sample || 'Mazungumzo ya kubuni · Fictional conversation')}</div>`;

// G — human story / quote (real people with consent only: lint enforces "consent" field)
F.story = (s, t) => `
  <div class="pad center-v">
    <div class="qmark">“</div>
    <h2 class="h2 quote" data-fit>${rich(s.sw)}</h2>
    ${s.en ? `<p class="en big" data-fit>${rich(s.en)}</p>` : ''}
    <div class="byline">${esc(s.byline || '')}</div>
  </div>`;

// Banner: headline pinned to the top (reel backdrop above a real app clip)
F.banner = (s, t) => `
  <div class="pad" style="top:170px;bottom:auto">
    ${s.kicker ? `<div class="kicker">${esc(s.kicker)}</div>` : ''}
    <h2 class="h2" data-fit>${rich(s.sw)}</h2>
    ${s.en ? `<p class="en" data-fit>${rich(s.en)}</p>` : ''}
  </div>`;

// CTA variants: lead / save / share / conversation / follow
F.cta = (s, t) => {
  const ic = { lead: 'chat', save: 'bookmark', share: 'share', conversation: 'chat', follow: 'users' }[s.cta || 'lead'];
  return `<div class="pad center-v">
    <div class="ichip big">${icon(ic, 80, t.hl)}</div>
    <h1 class="h1" data-fit>${rich(s.sw)}</h1>
    ${s.keyword ? `<div class="kw">${esc(s.keyword)}</div>` : ''}
    ${s.en ? `<p class="en big" data-fit>${rich(s.en)}</p>` : ''}
    ${s.note ? `<p class="note">${rich(s.note)}</p>` : ''}
  </div>`;
};

// I — poster (single image post): statement + optional small brand line
F.poster = (s, t) => `
  <div class="pad center-v">
    ${s.kicker ? `<div class="kicker">${esc(s.kicker)}</div>` : ''}
    <h1 class="poster" data-fit>${rich(s.sw)}</h1>
    ${s.en ? `<p class="en big" data-fit>${rich(s.en)}</p>` : ''}
    ${s.footer ? `<div class="poster-foot">${rich(s.footer)}</div>` : ''}
  </div>`;

const CSS = (W, H, t) => `
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px;overflow:hidden}
body{background:${t.bg};color:${t.fg};font-family:Inter,sans-serif;position:relative;-webkit-font-smoothing:antialiased}
.frame{position:absolute;inset:0}
em{font-style:normal;color:${t.hl}}
.volt-bg em{text-decoration:underline;text-decoration-thickness:10px;text-underline-offset:14px}
.pad{position:absolute;left:84px;right:84px;top:170px;bottom:150px;display:flex;flex-direction:column;gap:28px}
.center-v{justify-content:center}.center-x{align-items:center}.bottom{justify-content:flex-end;top:auto;bottom:150px}
.kicker{font-family:Mono;font-weight:700;font-size:26px;letter-spacing:.14em;text-transform:uppercase;color:${t.hl}}
.mega{font-weight:900;font-size:104px;line-height:1.02;letter-spacing:-.025em}
.h1{font-weight:900;font-size:82px;line-height:1.05;letter-spacing:-.02em}
.h2{font-weight:800;font-size:60px;line-height:1.1;letter-spacing:-.015em}
.poster{font-weight:900;font-size:120px;line-height:.98;letter-spacing:-.03em}
.en{font-weight:700;font-size:34px;line-height:1.3;color:${t.sub}}
.en.big{font-size:40px}
.note,.why{font-weight:700;font-size:30px;line-height:1.35;color:${t.sub};opacity:.9}
.light{color:#fff}.en.light{color:#E2E8F0}
.mt{margin-top:8px}
.photo-chrome .top .series,.photo-chrome .foot{color:#E2E8F0}
.photo{position:absolute;inset:0;background-size:cover;filter:saturate(.9) contrast(1.05)}
.fade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(2,6,23,.6) 0%,rgba(2,6,23,.12) 20%,rgba(2,6,23,.22) 42%,rgba(2,6,23,.92) 78%,#020617 100%)}
.top{position:absolute;left:84px;right:84px;top:64px;display:flex;justify-content:space-between;align-items:center;z-index:5}
.top .series{font-family:Mono;font-weight:700;font-size:22px;letter-spacing:.14em;text-transform:uppercase;color:${t.chrome}}
.top img{width:64px;height:64px;border-radius:14px}
.foot{position:absolute;left:84px;right:84px;bottom:64px;display:flex;justify-content:space-between;align-items:center;z-index:5;font-family:Mono;font-weight:500;font-size:22px;color:${t.chrome}}
.dots{display:flex;gap:10px}.dots i{width:12px;height:12px;border-radius:6px;background:${t.chrome};opacity:.35}.dots i.on{opacity:1;width:36px;background:${t.hl}}
.chip-row{display:flex;align-items:center;gap:20px}
.ichip{width:112px;height:112px;border-radius:28px;display:flex;align-items:center;justify-content:center;background:${t.bg === C.volt ? 'rgba(2,6,23,.08)' : 'rgba(200,240,74,.10)'};border:2px solid ${t.bg === C.volt ? 'rgba(2,6,23,.2)' : 'rgba(200,240,74,.35)'}}
.ichip.big{width:150px;height:150px;border-radius:36px}
.tag{font-family:Mono;font-weight:700;font-size:26px;letter-spacing:.1em;text-transform:uppercase;padding:12px 20px;border-radius:999px;border:2px solid ${t.chrome};color:${t.chrome}}
.float{position:absolute;display:flex;gap:12px;align-items:center;padding:16px 22px;border-radius:999px;background:${C.card};border:2px solid ${C.line};font-weight:800;font-size:28px;color:${C.text};transform:rotate(-3deg)}
.float:nth-child(even){transform:rotate(3deg)}
.vs{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:10px}
.vs-col{border-radius:28px;padding:34px 30px;display:flex;flex-direction:column;gap:20px}
.vs-col p{font-weight:800;font-size:40px;line-height:1.2}
.vs-col.bad{background:rgba(255,138,107,.10);border:2px solid rgba(255,138,107,.45)}
.vs-col.good{background:rgba(200,240,74,.10);border:2px solid rgba(200,240,74,.5)}
.vs-head{display:flex;align-items:center;gap:12px;font-family:Mono;font-weight:700;font-size:24px;letter-spacing:.1em;text-transform:uppercase}
.bad .vs-head{color:${C.fuelOnDark}}.good .vs-head{color:${C.volt}}
.phone-wrap{position:absolute;left:84px;right:60px;top:150px;bottom:130px;display:grid;grid-template-columns:1fr 430px;gap:40px;align-items:center}
.phone-wrap.left{grid-template-columns:430px 1fr}.phone-wrap.left .phone{order:-1}
.pad-text{display:flex;flex-direction:column;gap:22px}
.pad-text .h2{font-size:54px}
.callout{display:flex;gap:14px;align-items:flex-start;font-weight:800;font-size:30px;line-height:1.25}
.callout svg{flex:none;margin-top:2px}
.phone{height:900px;border-radius:56px;border:12px solid #1E293B;background:#000;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.55),0 0 0 2px #334155}
.phone img{width:100%;height:100%;object-fit:cover}
.sample{position:absolute;right:84px;bottom:110px;font-family:Mono;font-weight:500;font-size:20px;color:${t.chrome};opacity:.85;z-index:6}
.tips{display:flex;flex-direction:column;gap:22px;margin-top:14px}
.tip{display:flex;gap:26px;align-items:flex-start;padding:30px 30px;border-radius:24px;background:${t.bg === C.calm ? '#fff' : C.card};border:2px solid ${t.bg === C.calm ? C.calmBorder : C.line}}
.tip-ic{flex:none;margin-top:4px}
.tip-h{font-weight:800;font-size:42px;line-height:1.15}
.tip-en{font-weight:700;font-size:30px;line-height:1.3;color:${t.sub};margin-top:6px}
.step{font-family:Mono;font-weight:700;font-size:30px;letter-spacing:.14em;color:${t.hl}}
.bars{display:flex;align-items:flex-end;gap:34px;height:520px;margin-top:20px;padding:0 6px;border-bottom:3px solid ${C.line}}
.bar-col{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:12px;height:100%}
.bar{width:100%;border-radius:16px 16px 0 0}
.bar-val{font-weight:900;font-size:44px}
.bar-lab{font-weight:700;font-size:26px;color:${t.sub};text-align:center;position:relative;top:56px;height:0}
.illus{margin-top:84px;font-family:Mono;font-weight:500;font-size:22px;color:${t.chrome}}
.chat{position:absolute;left:70px;right:70px;top:140px;bottom:160px;border-radius:40px;background:#0B141A;overflow:hidden;display:flex;flex-direction:column;border:2px solid #1F2C33}
.chat-top{display:flex;gap:20px;align-items:center;padding:26px 32px;background:#1F2C33}
.ava{width:76px;height:76px;border-radius:38px;background:${C.green};display:flex;align-items:center;justify-content:center;font-weight:900;font-size:36px;color:#fff}
.cn{font-weight:800;font-size:34px;color:#E9EDEF}.cs{font-weight:700;font-size:24px;color:#8696A0}
.chat-body{flex:1;min-height:0;overflow:hidden;padding:26px 30px;display:flex;flex-direction:column;gap:12px;justify-content:flex-end}
.chat-cap{flex:none}
.reel .chat{top:50%;bottom:auto;transform:translateY(-50%);max-height:1500px}
.reel .chat-body{flex:none;justify-content:flex-start;padding:30px 30px 36px}
.reel .msg{font-size:46px;max-width:82%}.reel .msg i{font-size:24px}.reel .sysnote{font-size:26px}
.reel .cn{font-size:40px}.reel .chat-cap b{font-size:50px}.reel .chat-cap span{font-size:34px}
.reel .mega{font-size:124px}.reel .h1{font-size:100px}.reel .h2{font-size:72px}.reel .en{font-size:42px}.reel .en.big{font-size:48px}
.reel .kicker{font-size:30px}.reel .ichip.big{width:170px;height:170px}
.reel .pad{top:220px;bottom:220px}
.reel .tips{gap:28px}.reel .tip{padding:36px 34px}.reel .tip-h{font-size:56px}.reel .tip-en{font-size:38px}.reel .tip-ic svg{width:60px;height:60px}
.msg{max-width:78%;padding:20px 24px 14px;border-radius:24px;font-weight:700;font-size:36px;line-height:1.25;color:#E9EDEF;display:flex;flex-direction:column}
.msg i{font-style:normal;font-family:Mono;font-size:20px;color:#8696A0;align-self:flex-end;margin-top:6px}
.msg.them{background:#202C33;align-self:flex-start;border-top-left-radius:6px}
.msg.me{background:#005C4B;align-self:flex-end;border-top-right-radius:6px}
.sysnote{align-self:center;font-family:Mono;font-weight:500;font-size:22px;color:#8696A0;background:#182229;padding:10px 18px;border-radius:12px}
.chat-cap{padding:26px 32px 30px;background:${C.volt};color:${C.onVolt};display:flex;flex-direction:column;gap:6px}
.chat-cap b{font-weight:900;font-size:40px;line-height:1.15}.chat-cap span{font-weight:700;font-size:28px}
.qmark{font-weight:900;font-size:220px;line-height:.6;color:${t.hl};height:110px}
.quote{font-size:62px;line-height:1.15}
.byline{font-family:Mono;font-weight:700;font-size:26px;letter-spacing:.08em;color:${t.chrome};text-transform:uppercase}
.kw{display:inline-block;align-self:flex-start;font-weight:900;font-size:120px;letter-spacing:-.02em;color:${t.bg === C.volt ? C.onVolt : C.volt};border:6px solid currentColor;border-radius:28px;padding:6px 36px 14px}
.poster-foot{font-family:Mono;font-weight:700;font-size:26px;letter-spacing:.1em;text-transform:uppercase;color:${t.chrome}}
.qa-bad{outline:6px solid #FF0000 !important}
`;

// Self-check: flags [data-fit] elements that overflow, and any text box leaving the safe area.
const CHECK = (W, H) => `<script>
document.fonts.ready.then(()=>{
  const bad=[]; const SAFE=40;
  document.querySelectorAll('[data-fit],.pad,.pad-text,.chat,.chat-cap,.tips,.vs').forEach(el=>{
    const r=el.getBoundingClientRect();
    const dh=el.scrollHeight-el.clientHeight, dw=el.scrollWidth-el.clientWidth;
    const fsz=parseFloat(getComputedStyle(el).fontSize)||16;
    const tol=el.matches('[data-fit]')?Math.max(2,fsz*0.22):2;   // glyph overshoot of tight headlines is not overflow
    if(dh>tol||dw>2) bad.push('overflow:'+(el.className||el.tagName)+':'+dh+'x'+dw);
    if(r.left<SAFE-1||r.top<SAFE-1||r.right>${W}-SAFE+1||r.bottom>${H}-SAFE+1) bad.push('unsafe:'+(el.className||el.tagName));
  });
  document.querySelectorAll('img').forEach(i=>{ if(!i.complete||!i.naturalWidth) bad.push('img-missing:'+i.src.slice(-40)); });
  document.fonts.forEach(f=>{ if(f.status==='error') bad.push('font-error:'+f.family+' '+f.weight); });
  document.body.setAttribute('data-qa', bad.length?bad.join('|'):'ok');
});
</script>`;

function layout(slide, post, i, n, size) {
  const [W, H] = size;
  const themeName = slide.theme || (slide.type === 'photo' ? 'ink' : i === 0 ? 'volt' : 'ink');
  const t = THEMES[themeName] || THEMES.ink;
  const fam = F[slide.type];
  if (!fam) throw new Error(`unknown slide type ${slide.type} in ${post.id}`);
  const body = fam(slide, t);
  const logo = fs.existsSync(LOGO) ? fileUrl(LOGO) : '';
  const dots = n > 1 ? `<div class="dots">${Array.from({ length: n }, (_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>` : '<span></span>';
  const series = slide.series ?? post.series ?? '';
  const chrome = slide.chrome === false ? '' : `
    <div class="top"><span class="series">${esc(series)}</span>${logo ? `<img src="${logo}">` : ''}</div>
    <div class="foot">${dots}<span>@fitflex.africa</span></div>`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>${fontCss()}${CSS(W, H, t)}</style></head>
<body class="${themeName === 'volt' ? 'volt-bg' : ''} ${slide.type === 'photo' ? 'photo-chrome' : ''} ${H > 1600 ? 'reel' : ''}"><div class="frame">${body}</div>${chrome}${CHECK(W, H)}</body></html>`;
}

module.exports = { layout, C, THEMES, icon, esc, fileUrl, FAMILIES: Object.keys(F) };
