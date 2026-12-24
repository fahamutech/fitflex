// Helpers for the M7-5 Flutter web simulation (a browser running the app's web build; NOT a phone).
const M = '/Users/chollo/FitFlex/.wt-portal-env-safety-1215/node_modules/';
const { chromium } = require(M + '@playwright/test'); const fs = require('fs');
const S = '/private/tmp/claude-501/s/441663584169/scratchpad', OUT = S + '/m75-evidence/mobile';
const d = JSON.parse(fs.readFileSync(S + '/m75web_demo.json'));
const API = 'http://localhost:4475', WEB = 'http://localhost:7475';
const api = async (who, m, p, b) => { const r = await fetch(API + p, { method: m, headers: { 'content-type': 'application/json', authorization: 'Bearer ' + d.sessions[who].token }, body: b && JSON.stringify(b) }); let j = {}; try { j = await r.json(); } catch {} return { s: r.status, b: j }; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
let browser;
const open = async (who, to, { w = 390, h = 844, lang = 'en', scheme = 'light' } = {}) => {
  browser = browser || await chromium.launch();
  const c = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, colorScheme: scheme }); const p = await c.newPage();
  p.outside = new Set();
  await p.route('**/*', r => { const u = r.request().url(); const hst = u.startsWith('http') ? new URL(u).host : ''; if (/^localhost:(4475|7475)$/.test(hst) || u.startsWith('blob:') || u.startsWith('data:')) return r.continue(); if (hst === 'www.gstatic.com' && /firebasejs/.test(u)) return r.continue(); p.outside.add(hst); return r.abort(); });
  p.on('pageerror', e => console.log('  pageerror', who, String(e).slice(0, 160)));
  p.errors = []; p.on('response', async r => { if (r.url().startsWith(API) && r.status() >= 400) { let e = ''; try { const j = await r.json(); e = j.error + (j.fields ? ' ' + JSON.stringify(j.fields) : ''); } catch {} p.errors.push(`${r.status()} ${r.request().method()} ${r.url().replace(API, '').replace(/\?.*/, '')} ${e}`); } });
  await p.goto(`${WEB}/__demo/${who}?lang=${lang}&theme=${scheme}&to=${encodeURIComponent('/#' + to)}`);
  await p.waitForSelector('flt-semantics-placeholder', { state: 'attached', timeout: 60000 }); await p.waitForTimeout(5000);
  await p.evaluate(() => document.querySelector('flt-semantics-placeholder')?.click()); await p.waitForTimeout(900);
  await p.waitForFunction(() => [...document.querySelectorAll('flt-semantics')].some(e => (e.getAttribute('aria-label') || e.textContent || '').trim().length > 3), null, { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(1500);
  return p;
};
const go = async (p, to) => { await p.evaluate(h => { location.hash = h; }, to); await p.waitForTimeout(2500); };
const shot = async (p, n) => { await p.waitForTimeout(500); await p.screenshot({ path: `${OUT}/${n}.png` }); return n + '.png'; };
const text = async p => p.evaluate(() => [...document.querySelectorAll('flt-semantics,flt-semantics *')].map(e => (e.getAttribute('aria-label') || '') + ' ' + (e.value || '') + ' ' + ([...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(' '))).join(' | ').replace(/\s+/g, ' '));
const has = async (p, re) => re.test(await text(p));
const waitText = async (p, re, ms = 12000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await has(p, re)) return true; await sleep(400); } return false; };
const visible = async loc => { const n = await loc.count(); for (let i = 0; i < n; i++) { const c = loc.nth(i); if (await c.isVisible().catch(() => false)) { const bb = await c.boundingBox(); if (bb && bb.width > 0) return c; } } return null; };
const tap = async (p, name, wait = 1800) => { for (const role of ['button', 'link', 'radio', 'checkbox', 'tab', 'menuitem']) { const l = await visible(p.getByRole(role, { name })); if (l) { await l.scrollIntoViewIfNeeded().catch(() => {}); await l.click({ force: true, timeout: 8000 }); await p.waitForTimeout(wait); return true; } }
  const t = await visible(p.getByText(name)); if (t) { await t.click({ force: true }); await p.waitForTimeout(wait); return true; } return false; };
const type = async (p, label, value) => { const f = await visible(p.getByRole('textbox', { name: label })); if (!f) return false; await f.scrollIntoViewIfNeeded().catch(() => {}); await f.click({ force: true }); await p.keyboard.press('ControlOrMeta+a'); await p.keyboard.type(String(value), { delay: 4 }); await p.waitForTimeout(250); return true; };
const scroll = async (p, dy = 600) => { await p.mouse.move(195, 500); await p.mouse.wheel(0, dy); await p.waitForTimeout(700); };
const controls = async p => p.evaluate(() => [...document.querySelectorAll('flt-semantics[role],flt-semantics input,flt-semantics textarea')].map(e => `${e.getAttribute('role') || e.tagName.toLowerCase()}:${(e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 50)}`).filter(x => !/^(group|text|img|heading):?$/.test(x)).join(' ¦ '));
module.exports = { d, api, open, go, shot, text, has, waitText, tap, type, scroll, controls, sleep, OUT, close: async () => browser && browser.close() };
// Fill text fields in screen order, scrolling the app's own list to reach each one (Flutter web gives several fields the same label).
module.exports.fillAll = async (p, values) => {
  const vh = p.viewportSize().height;
  for (let k = 0; k < values.length; k++) {
    if (values[k] == null) continue;
    for (let tries = 0; tries < 10; tries++) {
      const all = p.locator('input:not([type=hidden]),textarea'); const c = (await all.count()) > k ? all.nth(k) : null;
      const bb = c ? await c.boundingBox().catch(() => null) : null;
      if (bb && bb.y > 110 && bb.y + bb.height < vh - 110) {
        await p.mouse.click(bb.x + Math.min(bb.width / 2, 120), bb.y + bb.height / 2); await p.waitForTimeout(250);
        await p.keyboard.press('ControlOrMeta+a'); await p.keyboard.press('Backspace');
        if (/^\d+$/.test(String(values[k]))) { await p.keyboard.press('End'); for (let b = 0; b < 8; b++) await p.keyboard.press('Backspace'); }
        await p.keyboard.type(String(values[k]), { delay: 3 }); await p.waitForTimeout(200); break;
      }
      await p.mouse.move(195, vh / 2); await p.mouse.wheel(0, !bb || bb.y >= vh - 110 - (bb ? bb.height : 0) ? 260 : -260); await p.waitForTimeout(500);
    }
  }
};
module.exports.boxes = async p => p.evaluate(() => [...document.querySelectorAll('input,textarea')].map(e => `${e.getAttribute('aria-label') || '?'}=${(e.value || '').slice(0, 24)}`).join(' ¦ '));
// Fill the LAST fields of a long form: scroll to the bottom first, then count from the end.
module.exports.fillLast = async (p, values) => {
  const vh = p.viewportSize().height; await p.mouse.move(195, vh / 2); for (let i = 0; i < 6; i++) { await p.mouse.wheel(0, 400); await p.waitForTimeout(250); }
  for (let i = 0; i < values.length; i++) {
    const all = p.locator('input:not([type=hidden]),textarea'); const n = await all.count(); const bb = await all.nth(n - values.length + i).boundingBox();
    await p.mouse.click(bb.x + Math.min(bb.width / 2, 120), bb.y + bb.height / 2); await p.waitForTimeout(250);
    await p.keyboard.press('ControlOrMeta+a'); await p.keyboard.press('Backspace'); await p.keyboard.type(String(values[i]), { delay: 3 }); await p.waitForTimeout(200);
  }
};
