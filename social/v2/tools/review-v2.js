#!/usr/bin/env node
// Build the v2 review dashboard (one self-contained HTML file next to the packed batch).
//   node social/v2/tools/review-v2.js <packed-dir> [--title "..."]
// Reads <packed-dir>/batch.json and posts/<id>/ media. Review decisions (approve / revise / reject,
// edited captions, notes) are saved in this browser (localStorage) and can be exported as JSON.
// They do NOT write social/data/approvals.jsonl: an owner approval line is still recorded with the studio tools.
'use strict';
const fs = require('fs');
const path = require('path');
const dir = process.argv[2];
if (!dir) { console.error('usage: review-v2.js <packed-dir> [--title t]'); process.exit(2); }
const title = process.argv.includes('--title') ? process.argv[process.argv.indexOf('--title') + 1] : 'FitFlex Social v2 review';
const batch = JSON.parse(fs.readFileSync(path.join(dir, 'batch.json'), 'utf8'));
const register = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'config', 'claims-register.json'), 'utf8'));
const claims = Object.fromEntries(register.claims.map(c => [c.id, { status: c.status, claim: c.claim, caveat: c.caveat }]));
// before images (v1) copied in so the dashboard is portable
for (const p of batch.posts) {
  const src = p.original?.v1_contact;
  if (src && fs.existsSync(src)) { fs.mkdirSync(path.join(dir, 'before'), { recursive: true }); fs.copyFileSync(src, path.join(dir, 'before', `${p.id}-v1.png`)); p.before = `before/${p.id}-v1.png`; }
}
const data = JSON.stringify({ batch: batch.batch, posts: batch.posts.map(p => ({
  id: p.id, date: p.date, format: p.format, reel_type: p.reel_type, audience: p.audience, campaign: p.campaign, week: p.week, pillar: p.pillar,
  objective: p.objective, template: p.template, hook: p.hook, cta: p.cta, hashtags: p.hashtags, claims: p.claims, publish_language: p.publish_language,
  caption: p.caption, assets_required: p.assets_required, production_state: p.production_state, readiness: p.readiness, qa: p.qa,
  media: p.media || [], before: p.before, alt_text: p.alt_text, preflight: p.preflight, original: p.original,
  has_storyboard: fs.existsSync(path.join(dir, 'posts', p.id, 'storyboard.md')) })), claims }).replace(/</g, '\\u003c');

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><style>
:root{--ink:#020617;--card:#0F172A;--line:#334155;--text:#F1F5F9;--sub:#94A3B8;--volt:#C8F04A;--fuel:#FF8A6B;--green:#00B67A}
*{box-sizing:border-box}body{margin:0;background:var(--ink);color:var(--text);font:15px/1.45 Inter,system-ui,-apple-system,sans-serif}
header{position:sticky;top:0;z-index:5;background:#020617ee;backdrop-filter:blur(6px);border-bottom:1px solid var(--line);padding:14px 22px;display:flex;flex-wrap:wrap;gap:12px;align-items:center}
h1{font-size:18px;margin:0 16px 0 0}select,button,input{font:inherit;background:var(--card);color:var(--text);border:1px solid var(--line);border-radius:8px;padding:6px 10px}
button{cursor:pointer}button.on{background:var(--volt);color:#020617;border-color:var(--volt)}
.stats{margin-left:auto;color:var(--sub);font-size:13px}main{padding:22px;display:grid;gap:22px}
.post{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:18px;display:grid;grid-template-columns:minmax(260px,380px) 1fr;gap:22px}
.post.mobile{grid-template-columns:1fr;max-width:420px}
.view{position:relative}.view img,.view video{width:100%;border-radius:12px;display:block;background:#000}
.nav{display:flex;justify-content:space-between;align-items:center;margin-top:8px;color:var(--sub);font-size:13px}
.meta{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}.pill{font-size:12px;padding:3px 9px;border-radius:999px;border:1px solid var(--line);color:var(--sub)}
.pill.ready{border-color:var(--green);color:var(--green)}.pill.not{border-color:var(--fuel);color:var(--fuel)}.pill.after{border-color:var(--volt);color:var(--volt)}
h2{margin:0;font-size:20px}.hook{font-size:17px;font-weight:700;margin:4px 0}
textarea{width:100%;min-height:170px;background:#020617;color:var(--text);border:1px solid var(--line);border-radius:10px;padding:10px;font:14px/1.5 Inter,system-ui,sans-serif}
.tabs button{padding:4px 10px;font-size:13px}.claims li{margin:3px 0}.st{font-size:11px;font-weight:700;padding:1px 6px;border-radius:5px}
.LIVE_AND_VERIFIED{background:#064e3b;color:#6ee7b7}.REQUIRES_CONFIRMATION{background:#7c2d12;color:#fed7aa}.AVAILABLE_IN_CLOSED_TESTING,.IMPLEMENTED_NOT_RELEASED{background:#713f12;color:#fde68a}.PLANNED,.IN_DEVELOPMENT{background:#1e293b;color:#cbd5e1}
.block li{color:#fecaca}.qa{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:4px;font-size:12px;color:var(--sub)}
.actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.actions .approve.on{background:var(--green);border-color:var(--green)}.actions .reject.on{background:var(--fuel);border-color:var(--fuel);color:#000}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:3px;max-width:640px;margin:0 auto}.grid img{width:100%;aspect-ratio:4/5;object-fit:cover;display:block}
.cmp{display:grid;grid-template-columns:1fr 1fr;gap:10px}.cmp img{width:100%;border-radius:8px}.cmp h4{margin:4px 0;color:var(--sub);font-size:12px}
details summary{cursor:pointer;color:var(--sub)}.note{width:100%;margin-top:6px}
@media (max-width:900px){.post{grid-template-columns:1fr}header{position:static}}
</style></head><body>
<header><h1>${title}</h1>
<select id="fAud"><option value="">All audiences</option></select><select id="fFmt"><option value="">All formats</option></select>
<select id="fCamp"><option value="">All campaigns</option></select><select id="fDec"><option value="">All decisions</option><option>approved</option><option>revise</option><option>rejected</option><option value="none">undecided</option></select>
<select id="fReady"><option value="">All readiness</option><option>ready</option><option>ready after review</option><option>not ready</option></select>
<button id="bGrid">Grid preview</button><button id="bMobile">Mobile width</button><button id="bExport">Export decisions</button><label style="font-size:13px;color:var(--sub)">Import <input type="file" id="iImport" accept=".json" style="width:170px"></label>
<span class="stats" id="stats"></span></header>
<main id="main"></main>
<script id="data" type="application/json">${data}</script>
<script>
document.addEventListener('DOMContentLoaded',()=>{});
const D=JSON.parse(document.getElementById('data').textContent);const KEY='ffv2-review:'+D.batch;
let STORE=null;try{localStorage.setItem('ffv2-probe','1');localStorage.removeItem('ffv2-probe');STORE=localStorage}catch(e){}let S=STORE?JSON.parse(STORE.getItem(KEY)||'{}'):{};const save=()=>{if(STORE)STORE.setItem(KEY,JSON.stringify(S))};if(!STORE)document.addEventListener('DOMContentLoaded',()=>{const w=document.createElement('div');w.style.cssText='background:#7c2d12;color:#fed7aa;padding:8px 22px;font-size:13px';w.textContent='This browser blocks local storage for this page: decisions last only until you close it. Use Export decisions before closing, or open the file in Chrome.';document.body.insertBefore(w,document.querySelector('main'))});
const $=id=>document.getElementById(id);let grid=false,mobile=false;
const uniq=k=>[...new Set(D.posts.map(p=>p[k]).filter(Boolean))];
uniq('audience').forEach(v=>$('fAud').add(new Option(v,v)));uniq('format').forEach(v=>$('fFmt').add(new Option(v,v)));uniq('campaign').forEach(v=>$('fCamp').add(new Option(v,v)));
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function media(p){const m=p.media.filter(m=>!/cover/.test(m)||p.format==='reel');m.sort((a,b)=>(b.endsWith('.mp4')-a.endsWith('.mp4')));return m.map(m=>'posts/'+p.id+'/'+m)}
function card(p){
  const st=S[p.id]||{};const m=media(p);const i=st.i||0;const cur=m[Math.min(i,m.length-1)];
  const view=cur?(cur.endsWith('.mp4')?'<video src="'+cur+'" controls playsinline></video>':'<img src="'+cur+'" alt="'+esc((p.alt_text||[])[i]||'')+'">'):'<div class="pill">No render: '+esc(p.production_state)+'</div>';
  const r=p.readiness||{};const rc=r.status==='ready'?'ready':r.status==='not ready'?'not':'after';
  const cap=st.caption??(p.caption[p.publish_language]||'');
  const qa=Object.entries((p.qa||{}).scores||{}).map(([k,v])=>'<span>'+k+' <b>'+v+'</b></span>').join('');
  const cl=(p.claims||[]).map(id=>{const c=D.claims[id]||{};return '<li><span class="st '+c.status+'">'+esc(c.status)+'</span> '+id+' · '+esc(c.claim)+'</li>'}).join('');
  const cmp=p.before?'<details><summary>Before / after</summary><div class="cmp"><div><h4>v1 (superseded)</h4><img src="'+p.before+'"></div><div><h4>v2</h4><img src="posts/'+p.id+'/contact.png" onerror="this.replaceWith(document.createTextNode(\\'(reel: see video)\\'))"></div></div></details>':'';
  return '<section class="post'+(mobile?' mobile':'')+'" id="'+p.id+'"><div><div class="view">'+view+'</div>'+
   (m.length>1?'<div class="nav"><button data-a="prev" data-id="'+p.id+'">‹</button><span>'+(i+1)+' / '+m.length+'</span><button data-a="next" data-id="'+p.id+'">›</button></div>':'')+'</div>'+
   '<div><h2>'+p.id+' · '+esc(p.date.slice(0,16).replace('T',' '))+'</h2><div class="hook">'+esc(p.hook)+'</div>'+
   '<div class="meta"><span class="pill">'+esc(p.audience)+'</span><span class="pill">'+esc(p.format)+(p.reel_type?' · '+esc(p.reel_type):'')+'</span><span class="pill">'+esc(p.campaign)+' · wk '+esc(p.week)+'</span><span class="pill">'+esc(p.pillar)+'</span><span class="pill">'+esc(p.objective)+'</span><span class="pill">'+esc(p.template)+'</span><span class="pill">CTA '+esc(p.cta.type)+(p.cta.keyword?' · '+esc(p.cta.keyword):'')+'</span><span class="pill">'+esc(p.production_state)+'</span><span class="pill '+rc+'">'+esc(r.status)+(r.overall!=null?' · QA '+r.overall:'')+'</span>'+(st.decision?'<span class="pill">'+st.decision+'</span>':'')+'</div>'+
   '<div class="tabs"><button class="'+((st.lang||p.publish_language)==='sw'?'on':'')+'" data-a="lang" data-l="sw" data-id="'+p.id+'">Swahili</button> <button class="'+((st.lang||p.publish_language)==='en'?'on':'')+'" data-a="lang" data-l="en" data-id="'+p.id+'">English</button> <span class="pill">publish in '+esc(p.publish_language)+'</span></div>'+
   '<textarea data-id="'+p.id+'" data-l="'+esc(st.lang||p.publish_language)+'">'+esc(st.lang&&st.lang!==p.publish_language?(st['caption_'+st.lang]??p.caption[st.lang]):cap)+'</textarea>'+
   '<div style="color:var(--sub);font-size:13px;margin:4px 0">'+esc((p.hashtags||[]).join(' '))+'</div>'+
   (r.blockers&&r.blockers.length?'<details open><summary>Blockers and dependencies ('+r.blockers.length+')</summary><ul class="block">'+r.blockers.map(b=>'<li>'+esc(b)+'</li>').join('')+'</ul></details>':'')+
   '<details><summary>Claims ('+(p.claims||[]).length+')</summary><ul class="claims">'+cl+'</ul></details>'+
   '<details><summary>Why it exists</summary><ul>'+Object.entries(p.preflight||{}).map(([k,v])=>'<li><b>'+k+':</b> '+esc(v)+'</li>').join('')+'</ul></details>'+
   (p.assets_required&&p.assets_required.length?'<details><summary>Assets required</summary><ul>'+p.assets_required.map(a=>'<li>'+esc(a)+'</li>').join('')+'</ul></details>':'')+
   (p.has_storyboard?'<details><summary>Production pack</summary><p><a style="color:var(--volt)" href="posts/'+p.id+'/storyboard.md">storyboard.md</a> · <a style="color:var(--volt)" href="posts/'+p.id+'/ai-video-prompts.txt">AI video prompts</a> · <a style="color:var(--volt)" href="posts/'+p.id+'/voiceover.md">voiceover</a></p></details>':'')+
   '<details><summary>QA scores</summary><div class="qa">'+qa+'</div><p style="font-size:13px;color:var(--sub)">'+esc((p.qa||{}).notes||'')+'</p></details>'+cmp+
   '<div class="actions"><button class="approve '+(st.decision==='approved'?'on':'')+'" data-a="dec" data-v="approved" data-id="'+p.id+'">Approve</button><button class="'+(st.decision==='revise'?'on':'')+'" data-a="dec" data-v="revise" data-id="'+p.id+'">Request revision</button><button class="reject '+(st.decision==='rejected'?'on':'')+'" data-a="dec" data-v="rejected" data-id="'+p.id+'">Reject</button></div>'+
   '<input class="note" placeholder="Note for the next revision" data-a="note" data-id="'+p.id+'" value="'+esc(st.note||'')+'"></div></section>';
}
function render(){
  const f={a:$('fAud').value,f:$('fFmt').value,c:$('fCamp').value,d:$('fDec').value,r:$('fReady').value};
  const ps=D.posts.filter(p=>(!f.a||p.audience===f.a)&&(!f.f||p.format===f.f)&&(!f.c||p.campaign===f.c)&&(!f.r||(p.readiness||{}).status===f.r)&&(!f.d||(f.d==='none'?!(S[p.id]||{}).decision:(S[p.id]||{}).decision===f.d)));
  const dec=D.posts.filter(p=>(S[p.id]||{}).decision==='approved').length;
  $('stats').textContent=ps.length+' shown · '+dec+'/'+D.posts.length+' approved'+(STORE?' (saved in this browser)':' (not saved: export)');
  if(grid){const g=[...ps].sort((a,b)=>b.date.localeCompare(a.date));$('main').innerHTML='<div class="grid">'+g.map(p=>{const c=p.media.find(m=>/cover|-01\\.png/.test(m));return c?'<a href="#'+p.id+'"><img src="posts/'+p.id+'/'+c+'" title="'+p.id+' '+esc(p.hook)+'"></a>':'<div class="pill" style="aspect-ratio:4/5">'+p.id+'</div>'}).join('')+'</div>';return}
  $('main').innerHTML=ps.map(card).join('');
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.tagName==='INPUT')return;const id=b.dataset.id;const st=S[id]=S[id]||{};const p=D.posts.find(x=>x.id===id);
  if(b.dataset.a==='next'||b.dataset.a==='prev'){const n=media(p).length;st.i=((st.i||0)+(b.dataset.a==='next'?1:-1)+n)%n}
  if(b.dataset.a==='dec'){st.decision=st.decision===b.dataset.v?undefined:b.dataset.v;st.decided_at=new Date().toISOString()}
  if(b.dataset.a==='lang'){st.lang=b.dataset.l}
  save();render()});
document.addEventListener('input',e=>{const t=e.target;const id=t.dataset.id;if(!id)return;const st=S[id]=S[id]||{};
  if(t.tagName==='TEXTAREA'){const p=D.posts.find(x=>x.id===id);if(t.dataset.l===p.publish_language)st.caption=t.value;else st['caption_'+t.dataset.l]=t.value}
  if(t.dataset.a==='note')st.note=t.value;save();$('stats').textContent='saved '+new Date().toLocaleTimeString()});
['fAud','fFmt','fCamp','fDec','fReady'].forEach(i=>$(i).onchange=render);
$('bGrid').onclick=()=>{grid=!grid;$('bGrid').classList.toggle('on',grid);render()};
$('bMobile').onclick=()=>{mobile=!mobile;$('bMobile').classList.toggle('on',mobile);render()};
$('bExport').onclick=()=>{const out={batch:D.batch,exported_at:new Date().toISOString(),note:'Review decisions from the v2 dashboard. Not an owner approval line: record approvals with the studio tools.',decisions:S};
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(out,null,2)],{type:'application/json'}));a.download='review-decisions-'+D.batch+'.json';a.click()};
$('iImport').onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{const j=JSON.parse(t);S=Object.assign(S,j.decisions||{});save();render()})};
render();
</script></body></html>`;
fs.writeFileSync(path.join(dir, 'review.html'), html);
console.log(`review.html → ${path.join(dir, 'review.html')}`);
