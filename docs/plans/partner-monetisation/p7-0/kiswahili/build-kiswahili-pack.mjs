#!/usr/bin/env node
// P7.0 §10 Kiswahili preparation pack for the Partner Commercial Centre (owner authorisation 24 Dec 2026).
//
// Reads the P6.1 review workbook (419 mobile + 448 portal rows) and, optionally, the working terminology glossary and
// the app sources, and writes:
//   10-unique-inventory.csv        one row per distinct English text, with every platform key and context kept
//   11-commercial-glossary.csv     commercial terms, where they occur, and any EXISTING glossary candidate (never new)
//   12-financial-legal-subset.csv  strings about money, invoices, credit, tax, terms or disputes
//   13-priority-strings.csv        payment and warning strings a reviewer should see first (P1), then the rest
//   14-consistency-report.csv      same key with different English on mobile and portal; term variants
//   15-placeholder-check.csv       placeholders and formatting, English vs the Swahili placeholders in the code
//   p7-0-kiswahili-reviewer-workbook.xlsx   all of the above as sheets (no dependency: plain OOXML + the zip tool)
//
// It never writes a Kiswahili proposal. Every row stays "Not reviewed" / pending native approval.
//
// Usage: node build-kiswahili-pack.mjs <workbook.csv> [--glossary=<md>] [--mobile-i18n=<i18n.dart>] [--portal-i18n=<ts>]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const OUT = path.dirname(fileURLToPath(import.meta.url));
const args = Object.fromEntries(process.argv.slice(3).map(a => a.replace(/^--/, '').split(/=(.*)/s).slice(0, 2)));
const src = process.argv[2];
if (!src) { console.error('Usage: node build-kiswahili-pack.mjs <workbook.csv> [--glossary=..] [--mobile-i18n=..] [--portal-i18n=..]'); process.exit(2); }

// ── CSV ──────────────────────────────────────────────────────────────────────
function parseCsv(s) {
  const rows = []; let r = []; let f = ''; let q = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '"') { if (s[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { r.push(f); f = ''; }
    else if (c === '\n') { r.push(f); rows.push(r); r = []; f = ''; }
    else if (c !== '\r') f += c;
  }
  if (f || r.length) { r.push(f); rows.push(r); }
  return rows;
}
const cell = v => { const s = String(v ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const sheets = [];
function write(name, title, header, rows) {
  fs.writeFileSync(path.join(OUT, name), [header, ...rows].map(r => r.map(cell).join(',')).join('\n') + '\n');
  sheets.push({ title, header, rows });
  console.log(`${name}: ${rows.length} rows`);
}

const raw = parseCsv(fs.readFileSync(src, 'utf8'));
const head = raw.shift();
const col = n => head.indexOf(n);
// The mobile column was exported from Dart source, so quotes can arrive escaped (\" or \'). Compare the text people see.
const unescape = s => String(s).replace(/\\(["'$])/g, '$1');
const rows = raw.filter(r => r.length >= head.length && r[col('key')]).map(r => ({
  key: r[col('key')], platform: r[col('platform')], en: unescape(r[col('English')]), context: r[col('Screen / context')], constraints: r[col('Constraints')],
}));
const PENDING = '[PROPOSAL NEEDED — native reviewer]';
const STATUS = 'Not reviewed — pending native approval';

// ── 1. Unique inventory (dedupe on the English text; keep every key and context) ──
const byText = new Map();
for (const r of rows) {
  if (!byText.has(r.en)) byText.set(r.en, []);
  byText.get(r.en).push(r);
}
const limitOf = c => { const m = /at most (\d+) characters/.exec(c || ''); return m ? Number(m[1]) : null; };
const uid = new Map(); let n = 0;
for (const t of byText.keys()) uid.set(t, `SW-PCC-${String(++n).padStart(3, '0')}`);
write('10-unique-inventory.csv', 'Unique inventory',
  ['unique_id', 'English', 'occurrences', 'mobile_keys', 'portal_keys', 'contexts', 'tightest_length_limit', 'other_constraints', 'Proposed Kiswahili', 'Reviewer comments', 'Approval status'],
  [...byText].map(([en, list]) => {
    const limits = list.map(r => limitOf(r.constraints)).filter(x => x != null);
    const other = [...new Set(list.map(r => (r.constraints || '').replace(/;?\s*aim for at most \d+ characters \(layout\)/, '').trim()).filter(Boolean))];
    return [uid.get(en), en, list.length,
      list.filter(r => r.platform === 'mobile').map(r => r.key).join(' | '), list.filter(r => r.platform === 'portal').map(r => r.key).join(' | '),
      [...new Set(list.map(r => r.context))].join(' | '), limits.length ? Math.min(...limits) : '', other.join(' | '), PENDING, '', STATUS];
  }));

// ── 2. Commercial glossary ───────────────────────────────────────────────────
const TERMS = [
  ['Plan', /\bplans?\b/i], ['Subscription', /\bsubscri(be|ption|ptions|bed)\b/i], ['Trial', /\btrial\b/i], ['Upgrade', /\bupgrad/i], ['Downgrade', /\bdowngrad/i],
  ['Cancel / cancellation', /\bcancel/i], ['Renewal / renew', /\brenew/i], ['Billing period', /\bperiod\b/i], ['Add-on', /\badd-?ons?\b/i],
  ['Prepaid pack', /\bpacks?\b/i], ['Allowance', /\ballowance/i], ['Overage', /\boverage\b/i], ['Usage', /\busage\b/i], ['Entitlement / what your plan includes', /\bentitle|\bincludes?\b/i],
  ['Protected benefit', /\bprotected\b/i], ['Billing owner', /\bbilling owner\b/i], ['Billing account', /\bbilling account\b/i], ['Billing details', /\bbilling details\b/i],
  ['Invoice', /\binvoices?\b/i], ['Credit note', /\bcredit note/i], ['Account credit', /\b(account )?credit\b/i], ['Payment', /\bpa(y|id|yment|yments)\b/i],
  ['Manual payment / "I have paid"', /\bI have paid\b|\bmanual/i], ['Payment notice', /\bnotice\b/i], ['Mobile money', /\bmobile money\b/i], ['Checkout', /\bcheckout\b/i],
  ['Refund', /\brefund/i], ['Receipt', /\breceipt/i], ['Reference', /\breference\b/i], ['Amount', /\bamount\b/i], ['Balance / outstanding', /\bbalance|\boutstanding\b/i],
  ['Tax / VAT', /\btax\b|\bVAT\b/i], ['Discount', /\bdiscount/i], ['Price', /\bprice|\bpricing/i], ['Enquiry', /\benquir/i], ['Dispute', /\bdisput/i],
  ['Finance (FitFlex team)', /\bfinance\b/i], ['Terms', /\bterms\b/i], ['TEST marker', /\bTEST\b/],
];
const glossary = new Map();
if (args.glossary && fs.existsSync(args.glossary)) {
  for (const line of fs.readFileSync(args.glossary, 'utf8').split('\n')) {
    if (!line.startsWith('|') || /^\|\s*-/.test(line)) continue;
    const c = line.split('|').slice(1, -1).map(s => s.trim());
    if (c.length >= 2 && c[0] && !/^English/i.test(c[0])) glossary.set(c[0].toLowerCase(), { sw: c[1], status: c.find(x => /Recommended|Decided|Provisional|draft/i.test(x)) || '' });
  }
}
// Whole-term match only ("Payment notice" must not borrow "Payment"): the glossary entry, or one of its / or ( parts,
// equals the term or one of the term's / parts.
const parts = s => s.toLowerCase().replace(/[()"]/g, '/').split('/').map(x => x.trim().replace(/-/g, '')).filter(Boolean);
const glossaryFor = term => {
  const want = new Set(parts(term));
  for (const [en, v] of glossary) if (parts(en).some(x => want.has(x))) return { en, ...v };
  return null;
};
write('11-commercial-glossary.csv', 'Commercial glossary',
  ['term', 'occurrences', 'unique_strings', 'example_keys', 'existing_glossary_entry', 'existing_candidate_Kiswahili', 'existing_candidate_status', 'Proposed Kiswahili', 'Reviewer comments', 'Approval status'],
  TERMS.map(([term, re]) => {
    const hits = rows.filter(r => re.test(r.en));
    const g = glossaryFor(term);
    return [term, hits.length, new Set(hits.map(r => r.en)).size, [...new Set(hits.map(r => r.key))].slice(0, 4).join(' | '),
      g?.en ?? '', g?.sw ?? '', g ? `${g.status || 'status not recorded'} — candidate only, not native-approved` : 'none', PENDING, '', STATUS];
  }).filter(r => r[1] > 0));

// ── 3. Financial and legal subset ────────────────────────────────────────────
const FIN = /\bpa(y|id|yment|yments)\b|invoice|credit|refund|tax\b|\bVAT\b|charge|amount|\bTZS\b|price|pricing|\bbill|discount|overage|receipt|disput|\bterms\b|legal|counsel|withdraw|\bcash\b|balance|outstanding|finance|checkout|mobile money|\bfee\b|obligation/i;
const LEGAL = /\bterms\b|legal|counsel|agree|accept|withdraw|\bcash\b|refund|obligation|tax\b|\bVAT\b|dispute/i;
const fin = rows.filter(r => FIN.test(r.en) || /\.(invoice|payment|credit|tax|billing|terms|enquir)/i.test(r.key));
write('12-financial-legal-subset.csv', 'Financial & legal subset',
  ['unique_id', 'key', 'platform', 'English', 'context', 'constraints', 'legal_wording', 'Proposed Kiswahili', 'Reviewer comments', 'Approval status'],
  fin.map(r => [uid.get(r.en), r.key, r.platform, r.en, r.context, r.constraints, LEGAL.test(r.en) ? 'yes — counsel text pending; review with counsel' : '', PENDING, '', STATUS]));

// ── 4. Priority strings ──────────────────────────────────────────────────────
const WARN_KEY = /\.(err|error|warn|warning|confirm|unknown|blocked|held|notice|hint)\b|\.err\./i;
const WARN_TEXT = /\bnot\b|\bnever\b|cannot|can't|\bbefore\b|\buntil\b|unknown|\bTEST\b|check|warning|only|no money|no charge/i;
const prio = r => {
  const isFin = fin.includes(r);
  if (isFin && (WARN_KEY.test(r.key) || WARN_TEXT.test(r.en))) return 'P1 payment / warning';
  if (isFin) return 'P2 financial';
  if (WARN_KEY.test(r.key)) return 'P2 warning';
  return 'P3 other';
};
const ranked = rows.map(r => ({ ...r, p: prio(r) })).sort((a, b) => a.p.localeCompare(b.p) || a.key.localeCompare(b.key) || a.platform.localeCompare(b.platform));
write('13-priority-strings.csv', 'Priority order',
  ['priority', 'unique_id', 'key', 'platform', 'English', 'context', 'constraints', 'Proposed Kiswahili', 'Reviewer comments', 'Approval status'],
  ranked.map(r => [r.p, uid.get(r.en), r.key, r.platform, r.en, r.context, r.constraints, PENDING, '', STATUS]));

// ── 5. Mobile / portal consistency ───────────────────────────────────────────
const byKey = new Map();
for (const r of rows) { if (!byKey.has(r.key)) byKey.set(r.key, {}); byKey.get(r.key)[r.platform] = r.en; }
const cons = [];
for (const [k, v] of byKey) {
  if (v.mobile != null && v.portal != null && v.mobile !== v.portal) cons.push(['same key, different English', k, v.mobile, v.portal, 'Decide one English source text (or confirm the difference is intended) before translating']);
  if ((v.mobile == null) !== (v.portal == null)) cons.push(['key on one platform only', k, v.mobile ?? '', v.portal ?? '', 'Usually intended (platform-specific screen); translate in the same terms']);
}
const VARIANTS = [['add-on', /\badd-on/i, /\baddon\b|\badd on\b/i], ['enquiry', /\benquir/i, /\binquir/i], ['cancelled', /cancelled/i, /canceled/i], ['e-mail', /\bemail\b/i, /\be-mail\b/i]];
for (const [name, a, b] of VARIANTS) {
  const A = rows.filter(r => a.test(r.en)); const B = rows.filter(r => b.test(r.en));
  if (A.length && B.length) cons.push(['term variant', name, `${A.length} use the first form (e.g. ${A[0].key})`, `${B.length} use another form (e.g. ${B[0].key})`, 'Align the English, then one Kiswahili term']);
}
write('14-consistency-report.csv', 'Mobile-portal consistency', ['check', 'key_or_term', 'mobile_or_first', 'portal_or_second', 'action'], cons);

// ── 6. Placeholders and formatting ───────────────────────────────────────────
const ph = s => [...String(s).matchAll(/\{[a-zA-Z0-9_]+\}|\$\{?[a-zA-Z_]+\}?|%[sd]/g)].map(m => m[0]).sort();
function swFromSource(file, kind) {
  const out = new Map();
  if (!file || !fs.existsSync(file)) return out;
  const t = fs.readFileSync(file, 'utf8');
  if (kind === 'mobile') {
    // The Swahili map follows the English one in i18n.dart, so a key's LAST entry is its Swahili slot: either an English
    // placeholder ([SW-PENDING] …) or, since the 28 Dec 2026 drafts on release-candidate, a draft marked TODO(sw-review)
    // that still awaits native review. Neither is approved.
    const re = /'(pcc\.[^']+)':\s*"((?:[^"\\]|\\.)*)"/g; let m;
    while ((m = re.exec(t))) out.set(m[1], m[2]);
  } else if (/sw:\s*en\b/.test(t)) out.set('*', 'sw = en (placeholder table)');
  return out;
}
const mobSw = swFromSource(args['mobile-i18n'], 'mobile');
const porSw = swFromSource(args['portal-i18n'], 'portal');
const fmt = [];
for (const r of rows) {
  const p = ph(r.en);
  const issues = [];
  if (/\s{2,}/.test(r.en)) issues.push('double space');
  if (r.en !== r.en.trim()) issues.push('leading/trailing space');
  if ((r.en.match(/\{/g) || []).length !== (r.en.match(/\}/g) || []).length) issues.push('unbalanced braces');
  if (/TEST/.test(r.constraints || '') && !/\bTEST\b/.test(r.en)) issues.push('constraint says keep TEST but English lacks it');
  let swCheck = 'source not given';
  if (r.platform === 'mobile' && mobSw.size) {
    const sw = mobSw.get(r.key);
    // Language-neutral text (a dash, only placeholders, the brand name) is rightly the same in both languages.
    const neutral = !/[a-z]{2,}/i.test(r.en.replace(/\{[^}]+\}/g, '').replace(/FitFlex/g, ''));
    const kind = sw == null ? null : sw.startsWith('[SW-PENDING] ') ? 'placeholder' : sw === r.en ? (neutral ? 'neutral' : 'english') : 'draft';
    swCheck = sw == null ? 'no Swahili entry found'
      : kind === 'english' ? 'Swahili slot holds the English text unmarked'
        : kind === 'neutral' ? 'language-neutral: same text in both languages'
        : `${kind === 'draft' ? 'draft pending native review' : '[SW-PENDING] placeholder'}: ${JSON.stringify(ph(sw)) === JSON.stringify(p) ? 'placeholders match' : `MISMATCH: ${ph(sw).join(' ')}`}`;
    if (kind === 'english') issues.push('Swahili slot is English without a [SW-PENDING] marker');
  } else if (r.platform === 'portal' && porSw.size) swCheck = 'portal sw table = English (placeholders identical by construction)';
  const limit = limitOf(r.constraints);
  if (p.length || issues.length || /MISMATCH|no Swahili|unmarked/.test(swCheck)) fmt.push([r.key, r.platform, r.en, p.join(' '), limit ?? '', r.en.length, swCheck, issues.join('; ') || 'ok']);
}
write('15-placeholder-check.csv', 'Placeholders & format', ['key', 'platform', 'English', 'placeholders', 'length_limit', 'english_length', 'swahili_slot_check', 'format_issues'], fmt);

// ── Reviewer workbook (.xlsx, plain OOXML) ───────────────────────────────────
const readme = [
  ['FitFlex Partner Commercial Centre — Kiswahili reviewer workbook (P7.0 §10, 24 Dec 2026)'],
  ['Nothing in this workbook is approved. Every Kiswahili cell is empty or "[PROPOSAL NEEDED — native reviewer]".'],
  ['Write your proposal in "Proposed Kiswahili" and any note in "Reviewer comments". Only FitFlex sets "Approval status".'],
  ['Start with sheet "Priority order" (P1 = payment and warning text), then "Financial & legal subset". Legal wording waits for counsel.'],
  ['Keep every placeholder such as {amount} or {max} exactly as written, and the word TEST in capitals where the constraint says so.'],
  ['"Unique inventory" lists each English text once with all its screens, so one translation can serve every key.'],
  ['"Commercial glossary" shows the project\'s EXISTING working glossary candidate where there is one. Candidates are not native-approved.'],
  [`Source: P6.1 review workbook (${rows.length} rows: ${rows.filter(r => r.platform === 'mobile').length} mobile, ${rows.filter(r => r.platform === 'portal').length} portal; ${byText.size} distinct English texts).`],
];
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
const colName = i => { let s = ''; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
const sheetXml = (hdr, data) => {
  const all = hdr ? [hdr, ...data] : data;
  const body = all.map((r, ri) => `<row r="${ri + 1}">${r.map((v, ci) => `<c r="${colName(ci)}${ri + 1}" t="inlineStr"${ri === 0 && hdr ? ' s="1"' : ''}><is><t xml:space="preserve">${esc(v)}</t></is></c>`).join('')}</row>`).join('');
  const widths = (hdr || all[0]).map((_, i) => `<col min="${i + 1}" max="${i + 1}" width="${hdr ? Math.min(60, Math.max(12, ...all.slice(0, 200).map(r => String(r[i] ?? '').length))) : 140}" customWidth="1"/>`).join('');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">${hdr ? '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' : ''}<cols>${widths}</cols><sheetData>${body}</sheetData>${hdr ? `<autoFilter ref="A1:${colName(hdr.length - 1)}${all.length}"/>` : ''}</worksheet>`;
};
const book = [{ title: 'Read me', header: null, rows: readme }, ...sheets.filter(s => s.title !== 'Unique inventory'), sheets.find(s => s.title === 'Unique inventory')];
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sw-xlsx-'));
const put = (p, s) => { fs.mkdirSync(path.dirname(path.join(tmp, p)), { recursive: true }); fs.writeFileSync(path.join(tmp, p), s); };
put('[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${book.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`);
put('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>');
put('xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${book.map((s, i) => `<sheet name="${esc(s.title)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets>${book.map((s, i) => s.header ? `<definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">'${esc(s.title)}'!$A$1:$${colName(s.header.length - 1)}$${s.rows.length + 1}</definedName></definedNames>` : '').find(Boolean) ?? ''}</workbook>`);
put('xl/_rels/workbook.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${book.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${book.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`);
put('xl/styles.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf/><xf fontId="1" applyFont="1"/></cellXfs></styleSheet>');
book.forEach((s, i) => put(`xl/worksheets/sheet${i + 1}.xml`, sheetXml(s.header, s.rows)));
const xlsx = path.join(OUT, 'p7-0-kiswahili-reviewer-workbook.xlsx');
fs.rmSync(xlsx, { force: true });
const z = spawnSync('zip', ['-X', '-q', '-r', xlsx, '[Content_Types].xml', '_rels', 'xl'], { cwd: tmp, stdio: 'inherit' });
fs.rmSync(tmp, { recursive: true, force: true });
if (z.status !== 0) { console.error('zip failed'); process.exit(1); }
console.log(`p7-0-kiswahili-reviewer-workbook.xlsx: ${book.length} sheets`);
