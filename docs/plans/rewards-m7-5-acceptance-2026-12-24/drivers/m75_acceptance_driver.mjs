// FitFlex Rewards · M7-5 Part E cross-application acceptance — API-LEVEL run (real routes over real HTTP, real clock).
// The backend's own route table is mounted in this process on a random local port; every step below is an HTTP request
// with a signed synthetic session, exactly the requests the app and the portal send. Isolated fitflex_e2e_* database only.
// What this is NOT: it does not drive the app's or the portal's screens. Each result names its category.
import { createRequire } from 'node:module';
import { randomBytes, randomUUID } from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const dir = process.env.FITFLEX_FUNCTIONS_DIR;
const url = new URL(process.env.DATABASE_URL || '');
if (!dir || !/^fitflex_e2e_/.test(url.pathname.slice(1)) || !['localhost', '127.0.0.1'].includes(url.hostname)) throw new Error('refusing: needs an isolated local fitflex_e2e_* database');
Object.assign(process.env, { FITFLEX_USE_CI_DB: '1', DATABASE_URL_CI: url.href, KYC_ENFORCEMENT: 'off', NODE_ENV: 'development', ZEBRA_BASE_URL: 'http://127.0.0.1:9', FITFLEX_SKIP_LOYALTY_START_RECORD: '1' });
const FLAGS = ['LOYALTY', 'LOYALTY_CAMPAIGNS', 'LOYALTY_ENROLMENT', 'LOYALTY_STAMPS', 'LOYALTY_RECONCILIATION', 'LOYALTY_PLATFORM_MEMBERS', 'LOYALTY_WELCOME_CREDITS', 'LOYALTY_ISSUANCE', 'LOYALTY_REDEEM', 'LOYALTY_LIFECYCLE', 'LOYALTY_NOTIFICATIONS'];
for (const f of FLAGS) process.env[f] = 'true';
process.env.LOYALTY_CODE_HMAC_KEYS = `acc:${randomBytes(32).toString('hex')}`; // synthetic, this process only
const load = rel => import(pathToFileURL(path.join(dir, rel)).href);
const real = console.log; console.log = () => {}; console.info = () => {}; console.warn = () => {};

const { ensureInit } = await load('functions/index.mjs');
await ensureInit();
const { db } = await load('src/infra/knex-store.mjs');
if ((await db.raw('select current_database() as n')).rows[0].n !== url.pathname.slice(1)) throw new Error('refusing: connected to another database');
const R = await load('src/shared/loyalty-rules.mjs');
const { sign } = await load('src/auth/jwt.mjs');
const req = createRequire(path.join(dir, 'package.json'));
const express = req('express');
const { mountGuards, mountHttpRoutes } = await load('node_modules/bfast-function/src/controllers/index.mjs');
const functions = {};
for (const file of fs.readdirSync(path.join(dir, 'functions')).filter(f => f.endsWith('.mjs') && f !== 'index.mjs').sort()) {
  const mod = await import(pathToFileURL(path.join(dir, 'functions', file)).href);
  for (const [name, d] of Object.entries(mod)) if (d && typeof d === 'object' && (d.onRequest || d.onGuard)) functions[name] = d;
}
const app = express(); app.use(express.json());
mountGuards(Object.keys(functions).filter(k => functions[k].onGuard), functions, app);
mountHttpRoutes(Object.keys(functions).filter(k => functions[k].onRequest), functions, app);
const server = app.listen(0); const base = `http://127.0.0.1:${server.address().port}`;
const call = async (who, method, p, body) => {
  const r = await fetch(`${base}${p}`, { method, headers: { 'content-type': 'application/json', authorization: `Bearer ${sign(who)}` }, body: body ? JSON.stringify(body) : undefined });
  return { s: r.status, b: await r.json().catch(() => ({})) };
};
const G = (who, p) => call(who, 'GET', p); const P = (who, p, body = {}) => call(who, 'POST', p, body);

const run = randomUUID().slice(0, 6);
const uid = p => `${p}_m75${run}_${randomUUID().replace(/-/g, '').slice(0, 6)}`;
const DAY = 86_400_000;
const bi = (en, sw) => ({ en, sw });
const results = []; const trace = [];
const T = (n, title, category, ok, detail) => { results.push({ test: n, title, category, ok: Boolean(ok), detail }); };
const note = (k, v) => trace.push({ k, v });

async function moneySnapshot() {
  const tables = (await db.raw(`select table_name from information_schema.tables where table_schema='public' and table_type='BASE TABLE'
    and table_name ~* '(payment|payout|settle|invoice|refund|commission|wallet|ledger|statement|azampay|charge|transaction)' and table_name !~* '^loyalty' order by 1`)).rows.map(r => r.table_name);
  const snap = {};
  for (const t of tables) { const r = (await db.raw(`select count(*)::int as n, coalesce(md5(string_agg(md5(x::text), '' order by md5(x::text))), '') as h from "${t}" x`)).rows[0]; snap[t] = `${r.n}:${r.h}`; }
  return snap;
}
async function user(userType, extra = {}) { const id = uid(`usr_${userType.slice(0, 3)}`); await db('User').insert({ id, userType, accountStatus: 'active', updatedAt: new Date(), ...extra }); return id; }
async function gym(name) {
  const g = uid('gym');
  await db('Gym').insert({ id: g, name, tier: 'standard', location: 'Dar es Salaam', updatedAt: new Date() });
  await db('Gym').where({ id: g }).update({ commercialStatus: 'active', ownershipStatus: 'claimed', listingOrigin: 'admin_partner', commissionRate: 12, perVisitRate: 5000, ratePerDay: 5000, ratePerWeek: 25000, ratePerMonth: 80000 });
  await db('LoyaltyGymEnablement').insert({ gymId: g, enabled: true, stampsEnabled: true, allowedCategories: ['direct', 'platform_pass'], version: 1, updatedBy: 'm75_driver', reason: 'acceptance (synthetic)' });
  await db('LoyaltyEvent').insert({ id: uid('lev'), entityType: 'enablement', entityId: g, gymId: g, toState: 'enabled', actorId: 'm75_driver', actorRole: 'admin', data: JSON.stringify({ stampsEnabled: true, allowedCategories: ['direct', 'platform_pass'] }), at: new Date('2024-01-01T00:00:00Z') });
  return g;
}
if (!(await db('LoyaltyEvent').where({ entityType: 'availability', entityId: R.PROGRAMME_ACTIVATION_ID, toState: 'activated' }).first())) {
  await db('LoyaltyEvent').insert({ id: uid('lev'), entityType: 'availability', entityId: R.PROGRAMME_ACTIVATION_ID, toState: 'activated', actorId: 'm75_driver', actorRole: 'admin', reason: 'acceptance', data: JSON.stringify({ synthetic: true }), at: new Date('2024-01-01T00:00:00Z') });
}
const checkin = async (u, g, at, subscriptionType = 'direct_sub') => { const id = uid('chk'); await db('Checkin').insert({ id, memberId: u, gymId: g, timestamp: at, method: 'gym_scanned', subscriptionType, gymTier: 'standard', creditsDeductedTzs: 0, visitConsumed: true, status: 'valid', statusReason: null, source: 'member_qr_by_staff', businessDate: R.eatDay(at) }); return id; };
async function directMember(g, name) {
  const u = await user('member', { displayName: name });
  const t = Date.now();
  await db('Subscription').insert({ id: uid('sub'), memberId: u, type: 'direct_sub', tier: 'standard', status: 'active', startedAt: new Date(t - 40 * DAY), cycleStartedAt: new Date(t - 40 * DAY), renewsAt: new Date(t + 90 * DAY), expiresAt: new Date(t + 90 * DAY), homeGymId: g, createdAt: new Date(t - 40 * DAY) });
  return u;
}

const moneyBefore = await moneySnapshot();
const g = await gym(`M7-5 acceptance gym (${run})`);
const ownerId = await user('gym_operator', { gymIds: [g], displayName: 'Asha Owner (acc)' });
const mgrId = await user('gym_staff', { gymId: g, gymIds: [g], aclPermissions: ['checkins', 'loyalty_manage'], displayName: 'Baraka Manager (acc)' });
const deskId = await user('gym_staff', { gymId: g, gymIds: [g], aclPermissions: ['checkins', 'loyalty_redeem'], displayName: 'Chausiku Desk (acc)' });
const revA = await user('admin', { portalUser: true, aclPermissions: ['loyalty'], displayName: 'Reviewer A (acc)' });
const revB = await user('admin', { portalUser: true, aclPermissions: ['loyalty'], displayName: 'Reviewer B (acc)' });
const owner2Id = await user('gym_operator', { gymIds: [g], displayName: 'Zawadi Co-owner (acc)' });
const OWNER2 = { sub: owner2Id, userType: 'gym_operator', gymIds: [g] };
const OWNER = { sub: ownerId, userType: 'gym_operator', gymIds: [g] };
const MGR = { sub: mgrId, userType: 'gym_staff', gymId: g, gymIds: [g], aclPermissions: ['checkins', 'loyalty_manage'] };
const DESK = { sub: deskId, userType: 'gym_staff', gymId: g, gymIds: [g], aclPermissions: ['checkins', 'loyalty_redeem'] };
const A = { sub: revA, userType: 'admin', portalUser: true, aclPermissions: ['loyalty'] };
const B = { sub: revB, userType: 'admin', portalUser: true, aclPermissions: ['loyalty'] };
const mem = id => ({ sub: id, userType: 'member' });
const C = `/owner/loyalty/gyms/${g}/campaigns`;
const AC = '/admin/loyalty/campaigns';
const startAt = new Date(Date.now() + 12_000); const today = startAt.toISOString(); // an instant a few seconds ahead: a start in the past is refused
const one = async (who = OWNER) => (await G(who, `${C}/${cid}`)).b.campaign;
let cid;

try {
// 1 ── manager creates the campaign (the request the app's wizard sends)
let r = await P(MGR, C, { name: bi('Acceptance loyalty card', 'Kadi ya uaminifu ya majaribio'), description: bi('A stamp for every visit', 'Muhuri kwa kila ziara'),
  rewardName: bi('Free smoothie', 'Smoothie ya bure'), rewardDescription: bi('One smoothie', 'Smoothie moja'), terms: bi('One reward per member. No cash value.', 'Zawadi moja kwa kila mwanachama.'),
  stampsRequired: 3, rewardValidityDays: 30, inventoryTotal: 5, estimatedCostTzs: 4000, startsAt: today, endsAt: R.eatDay(new Date(Date.now() + 40 * DAY)),
  eligibleCategories: ['direct', 'platform_pass'], passVisitsRequired: 2, passWindowDays: 30, welcomeCredits: 1, objective: 'pass_conversion' });
cid = r.b.campaign?.id; note('create', r);
const mgrSubmit = await P(MGR, `${C}/${cid}/submit`, { version: r.b.campaign?.version });
T(1, 'Manager creates campaign on mobile', 'API test', r.s < 300 && cid && r.b.campaign.status === 'draft' && mgrSubmit.s === 403,
  { create: r.s, status: r.b.campaign?.status, managerCannotSubmit: `${mgrSubmit.s} ${mgrSubmit.b.error}` });

// 2 ── manager hands over; the owner sees it (campaign list, handover, notice)
let c = r.b.campaign;
r = await P(MGR, `${C}/${cid}/handover`, { version: c.version, note: 'Ready for you to check and send.' }); note('handover', r);
const ho = await G(OWNER, `${C}/${cid}/handover`); const ownerList = await G(OWNER, C); const ownerNotices = await G(OWNER, `/owner/loyalty/gyms/${g}/campaign-notices`);
note('handoverView', ho); note('notices', ownerNotices);
T(2, 'Owner receives it on the portal', 'API test', r.s < 300 && ho.s === 200 && (ownerList.b.campaigns || ownerList.b.items || []).some(x => x.id === cid),
  { handover: r.s, ownerSeesHandover: ho.s, handoverState: ho.b.handover?.current?.status ?? null, preparedBy: ho.b.handover?.current?.preparedBy?.name ?? null, ownerNotices: (ownerNotices.b.notices?.items || []).map(n => n.kind) });

// 3 ── owner returns it with a reason
c = await one();
r = await P(OWNER, `${C}/${cid}/handover/return`, { version: c.version, handoverId: ho.b.handover?.current?.id, reason: 'Please make the reward clearer.' }); note('return', r);
const hoM = await G(MGR, `${C}/${cid}/handover`);
T(3, 'Owner returns it', 'API test', r.s < 300, { return: `${r.s} ${r.b.error ?? ''}`.trim(), managerSees: hoM.b.handover?.current?.status ?? hoM.b.handover?.history?.[0]?.status ?? null, reasonShown: JSON.stringify(hoM.b).includes('reward clearer') });

// 4 ── manager corrects and hands over again
c = await one(MGR);
r = await call(MGR, 'PUT', `${C}/${cid}/draft`, { version: c.version, rewardDescription: bi('One 300 ml fruit smoothie', 'Smoothie moja ya matunda ya ml 300') }); note('edit', r);
const r4b = await P(MGR, `${C}/${cid}/handover`, { version: r.b.campaign?.version, note: 'Reward made clearer.' });
T(4, 'Manager corrects on mobile', 'API test', r.s < 300 && r4b.s < 300, { edit: `${r.s} ${r.b.error ?? ''}`.trim(), handoverAgain: `${r4b.s} ${r4b.b.error ?? ''}`.trim() });

// 5 ── owner submits
c = await one();
r = await P(OWNER, `${C}/${cid}/submit`, { version: c.version }); note('submit', r);
T(5, 'Owner submits on mobile', 'API test', r.s < 300 && r.b.campaign?.status === 'pending_approval', { submit: `${r.s} ${r.b.error ?? ''}`.trim(), status: r.b.campaign?.status });

// 6 ── FitFlex (reviewer A) rejects with reasons
c = r.b.campaign;
r = await P(A, `${AC}/${cid}/reject`, { version: c.version, reason: 'Say how many smoothies are available per day.', reasonCategory: 'terms_unclear' }); note('reject', r);
const afterReject = await one();
T(6, 'FitFlex rejects', 'API test', r.s < 300, { reject: `${r.s} ${r.b.error ?? ''}`.trim(), status: afterReject?.status, reasonVisibleToOwner: JSON.stringify(afterReject).includes('smoothies are available') });

// 7 ── owner corrects and resubmits
r = await call(OWNER, 'PUT', `${C}/${cid}/draft`, { version: afterReject.version, terms: bi('One reward per member. No cash value. Ten smoothies a day.', 'Zawadi moja kwa kila mwanachama. Smoothie kumi kwa siku.') }); note('correct', r);
const r7 = await P(OWNER, `${C}/${cid}/submit`, { version: r.b.campaign?.version ?? afterReject.version }); note('resubmit', r7);
T(7, 'Owner corrects and resubmits', 'API test', r.s < 300 && r7.b.campaign?.status === 'pending_approval', { correct: `${r.s} ${r.b.error ?? ''}`.trim(), resubmit: `${r7.s} ${r7.b.error ?? ''}`.trim(), status: r7.b.campaign?.status });

// 8 ── the same reviewer who rejected may approve the corrected campaign (D-R112: only self-initiated proposals are barred)
c = r7.b.campaign;
r = await P(A, `${AC}/${cid}/approve`, { version: c.version, passExposureAcknowledged: true, passExposureNote: 'acceptance: Pass reach reviewed' }); note('approve', r);
T(8, 'Same eligible reviewer approves', 'API test', r.s < 300, { approve: `${r.s} ${r.b.error ?? ''}`.trim(), status: r.b.campaign?.status });

// 9 ── activation by the lifecycle job (real route)
await new Promise(ok => setTimeout(ok, Math.max(0, +startAt - Date.now()) + 1500));
const before9 = (await one()).status;
r = await P(A, '/admin/loyalty/lifecycle/run', {}); note('lifecycle', r);
const after9 = (await one()).status;
T(9, 'Campaign activates', 'API test', after9 === 'active', { before: before9, lifecycleRun: r.s, after: after9 });

// 10 ── direct member joins through the member routes the app uses
const mDirect = await directMember(g, 'Member Direct (acc)');
const list10 = await G(mem(mDirect), '/me/loyalty/campaigns'); note('memberList', list10);
const view10 = await G(mem(mDirect), `/me/loyalty/campaigns/${cid}`); note('memberView', view10);
const termsId = view10.b.campaign?.termsId ?? view10.b.campaign?.terms?.id ?? (await db('LoyaltyCampaignTerms').where({ campaignId: cid, status: 'approved' }).first()).id;
const enrolBody = () => ({ termsId, acceptTerms: true, consentVersion: R.LOYALTY_CONSENT_VERSION, idempotencyKey: uid('join') });
r = await P(mem(mDirect), `/me/loyalty/campaigns/${cid}/enrol`, enrolBody()); note('join', r);
const cards10 = await G(mem(mDirect), '/me/loyalty/cards');
T(10, 'Direct member joins through the app', 'API test', r.s < 300 && (cards10.b.cards || []).length === 1, { listed: (list10.b.campaigns || []).some(x => x.id === cid), join: `${r.s} ${r.b.error ?? ''}`.trim(), joinedVia: r.b.enrolment?.joinedVia, cards: (cards10.b.cards || []).length });

// 11 ── Pass visitor with enough recent Pass visits joins
const mPass = await user('member', { displayName: 'Member Pass (acc)' });
await db('Subscription').insert({ id: uid('sub'), memberId: mPass, type: 'platform_pass', tier: 'standard', status: 'active', startedAt: new Date(Date.now() - 20 * DAY), cycleStartedAt: new Date(Date.now() - 20 * DAY), renewsAt: new Date(Date.now() + 10 * DAY), expiresAt: new Date(Date.now() + 10 * DAY), createdAt: new Date(Date.now() - 20 * DAY) }).catch(e => note('passSubInsert', String(e.message).slice(0, 200)));
await checkin(mPass, g, new Date(Date.now() - 10 * DAY), 'platform_pass'); await checkin(mPass, g, new Date(Date.now() - 5 * DAY), 'platform_pass');
const el11 = await G(mem(mPass), `/me/loyalty/campaigns/${cid}/eligibility`);
r = await P(mem(mPass), `/me/loyalty/campaigns/${cid}/enrol`, enrolBody()); note('joinPass', r);
T(11, 'Historical Pass visitor joins', 'API test', r.s < 300, { eligibility: el11.b.eligibility ?? el11.b, join: `${r.s} ${r.b.error ?? ''}`.trim(), joinedVia: r.b.enrolment?.joinedVia });

// 12 ── visitor whose Pass has ended qualifies from historical visits (no subscription row at all)
const mExpired = await user('member', { displayName: 'Member Expired Pass (acc)' });
await checkin(mExpired, g, new Date(Date.now() - 12 * DAY), 'platform_pass'); await checkin(mExpired, g, new Date(Date.now() - 6 * DAY), 'platform_pass');
r = await P(mem(mExpired), `/me/loyalty/campaigns/${cid}/enrol`, enrolBody()); note('joinExpired', r);
T(12, 'Expired Pass visitor qualifies from historical visits', 'API test', r.s < 300, { join: `${r.s} ${r.b.error ?? ''}`.trim(), joinedVia: r.b.enrolment?.joinedVia, activeSubscription: false });

// 13 ── one Pass visit is not enough: a clear explanation
const mFew = await user('member', { displayName: 'Member One Visit (acc)' });
await checkin(mFew, g, new Date(Date.now() - 4 * DAY), 'platform_pass');
const el13 = await G(mem(mFew), `/me/loyalty/campaigns/${cid}/eligibility`); note('elFew', el13);
r = await P(mem(mFew), `/me/loyalty/campaigns/${cid}/enrol`, enrolBody());
T(13, 'Insufficient visits produce a clear explanation', 'API test', r.s >= 400 && Boolean(r.b.error), { join: `${r.s} ${r.b.error}`, eligibility: el13.b.eligibility ?? el13.b });

// 14 ── welcome credits: a visit after the campaign started and before joining is credited at joining (cap 1 here)
const mWelcome = await directMember(g, 'Member Welcome (acc)');
await new Promise(ok => setTimeout(ok, 2500));
const wChk = await checkin(mWelcome, g, new Date(Date.now() - 500)); // a visit after the campaign went live, before joining
await new Promise(ok => setTimeout(ok, 300));
r = await P(mem(mWelcome), `/me/loyalty/campaigns/${cid}/enrol`, enrolBody()); note('joinWelcome', r);
const cardsW = await G(mem(mWelcome), '/me/loyalty/cards'); note('cardsW', cardsW);
const cardW = (cardsW.b.cards || [])[0];
const stampsOf = async u => Number((await db('LoyaltyStampEntry').whereIn('enrolmentId', db('LoyaltyEnrolment').where({ campaignId: cid, userId: u }).select('id')).sum({ n: 'delta' }))[0].n || 0);
const w14 = await stampsOf(mWelcome); const d14 = await stampsOf(mDirect);
T(14, 'Welcome credits appear correctly', 'API test', w14 === 1 && d14 === 0, { memberWithOneEarlierVisit: w14, memberWithNoEarlierVisit: d14, cardShows: cardW?.stamps ?? cardW?.stampCount ?? cardW?.progress ?? null, approvedCap: 1 });

// 15 ── leaving and rejoining awards no second welcome credit
const wd = await P(mem(mWelcome), `/me/loyalty/campaigns/${cid}/withdraw`, { acknowledged: true }); note('withdraw', wd);
const rj = await P(mem(mWelcome), `/me/loyalty/campaigns/${cid}/enrol`, enrolBody()); note('rejoin', rj);
const credits15 = Number((await db('LoyaltyStampEntry').whereIn('enrolmentId', db('LoyaltyEnrolment').where({ campaignId: cid, userId: mWelcome }).select('id')).where('delta', '>', 0).count({ n: '*' }))[0].n);
T(15, 'Rejoining awards no duplicate credits', 'API test', wd.s < 300 && credits15 === 1, { withdraw: `${wd.s} ${wd.b.error ?? ''}`.trim(), rejoin: `${rj.s} ${rj.b.error ?? ''}`.trim(), welcomeCreditEntriesEver: credits15 });

// 17 ── stock warning: 4 of 5 places committed = 80 %; owner and manager read the same server level
const ov = await G(OWNER, `/owner/loyalty/gyms/${g}/campaign-overview`); const ovM = await G(MGR, `/owner/loyalty/gyms/${g}/campaign-overview`); note('overview', ov);
const rowO = JSON.stringify(ov.b).match(/"inventoryWarning":"?(\w+)"?/)?.[1]; const rowM = JSON.stringify(ovM.b).match(/"inventoryWarning":"?(\w+)"?/)?.[1];
const committed = (await db('LoyaltyCampaign').where({ id: cid }).first()).committedCount;
T(17, 'Inventory warnings appear consistently', 'API test', rowO && rowO !== 'null' && rowO === rowM, { committed, total: 5, ownerSees: rowO, managerSees: rowM });

// 18 ── a stock increase is owner-only, is costed first, and a large one needs commercial review
c = await one();
const prevSmall = await G(OWNER, `${C}/${cid}/inventory-preview?inventoryTotal=6`); const prevBig = await G(OWNER, `${C}/${cid}/inventory-preview?inventoryTotal=500`); note('invPrev', { prevSmall, prevBig });
const mgrInv = await P(MGR, `${C}/${cid}/inventory`, { version: c.version, inventoryTotal: 6 });
const big = await P(OWNER, `${C}/${cid}/inventory`, { version: c.version, inventoryTotal: 500, previewCommitted: prevBig.b.preview?.committed, confirm: true }); note('invBig', big);
T(18, 'Inventory increase requires commercial review', 'API test', mgrInv.s === 403 && big.s >= 400, { managerTries: `${mgrInv.s} ${mgrInv.b.error}`, ownerLargeIncrease: `${big.s} ${big.b.error}`, previewSaysReview: JSON.stringify(prevBig.b).includes('review') });

// 16 ── an approved revision leaves existing members on their original terms
c = await one();
let rv = await P(OWNER, `${C}/${cid}/revisions`, { version: c.version, stampsRequired: 4 }); note('revise', rv);
let rs = await P(OWNER, `${C}/${cid}/submit`, { version: rv.b.campaign?.version }); note('reviseSubmit', rs);
let ra = await P(B, `${AC}/${cid}/approve`, { version: rs.b.campaign?.version, passExposureAcknowledged: true, passExposureNote: 'acceptance: revision reviewed' }); note('reviseApprove', ra);
const tOld = await db('LoyaltyCampaignTerms').where({ id: (await db('LoyaltyEnrolment').where({ campaignId: cid, userId: mDirect }).first()).termsId }).first();
const tNow = await db('LoyaltyCampaignTerms').where({ campaignId: cid, status: 'approved' }).orderBy('version', 'desc').first();
const card16 = (await G(mem(mDirect), '/me/loyalty/cards')).b.cards?.[0];
T(16, 'Existing members retain original terms after revision', 'API test', ra.s < 300 && tOld.stampsRequired === 3 && tNow.stampsRequired === 4,
  { revise: rv.s, submit: rs.s, approve: `${ra.s} ${ra.b.error ?? ''}`.trim(), existingMemberTarget: tOld.stampsRequired, currentTarget: tNow.stampsRequired, memberCardTarget: card16?.stampsRequired ?? card16?.target ?? null });

// 19 ── manager pauses (emergency pause with a structured reason)
c = await one(MGR);
r = await P(MGR, `${C}/${cid}/pause`, { version: c.version, reasonCategory: 'equipment_failure', reason: 'Blender is broken' }); note('pause', r);
T(19, 'Manager pauses campaign', 'API test', r.s < 300 && (await one()).status === 'paused', { pause: `${r.s} ${r.b.error ?? ''}`.trim(), status: (await one()).status });

// 31 ── two people act on the same version at once: exactly one succeeds
c = await one();
const [x1, x2] = await Promise.all([P(OWNER, `${C}/${cid}/resume`, { version: c.version }), P(MGR, `${C}/${cid}/resume`, { version: c.version })]); note('race', { x1, x2 });
const wins = [x1, x2].filter(x => x.s < 300).length;
// put it back to paused by the manager for steps 20/21 if the race resumed it
if ((await one()).status === 'active') { c = await one(MGR); await P(MGR, `${C}/${cid}/pause`, { version: c.version, reasonCategory: 'equipment_failure', reason: 'Blender is broken' }); }
T(31, 'Concurrent operations are handled correctly', 'API test', wins === 1, { owner: `${x1.s} ${x1.b.error ?? 'ok'}`, manager: `${x2.s} ${x2.b.error ?? 'ok'}`, succeeded: wins });

// 20 + 30 ── the owner has an action item; reading is per recipient
const nO = (await G(OWNER, `/owner/loyalty/gyms/${g}/campaign-notices`)).b.notices; const nM = (await G(MGR, `/owner/loyalty/gyms/${g}/campaign-notices`)).b.notices; note('noticesAfterPause', { nO, nM });
const pauseNotice = (nO?.items || []).find(n => /paus/i.test(n.kind));
T(20, 'Owner receives the action item', 'API test', Boolean(pauseNotice), { ownerNoticeKinds: (nO?.items || []).map(n => n.kind), pauseNotice: pauseNotice ? { kind: pauseNotice.kind, read: pauseNotice.read, actionRequired: pauseNotice.actionRequired ?? pauseNotice.action ?? null } : null });
const NP = `/owner/loyalty/gyms/${g}/campaign-notices`;
const n2 = (await G(OWNER2, NP)).b.notices;
const shared = (nO?.items || []).find(n => !n.read && (n2?.items || []).some(o => o.id === n.id && !o.read));
let reader = null; let other = null; let otherUnread = null;
if (shared) {
  const rd = await P(OWNER, `${NP}/${shared.id}/read`, {});
  const a1 = (await G(OWNER, NP)).b.notices; const a2 = (await G(OWNER2, NP)).b.notices;
  reader = a1.items.find(n => n.id === shared.id)?.read; other = a2.items.find(n => n.id === shared.id)?.read; otherUnread = `${n2.unread} -> ${a2.unread}`;
  note('read', rd);
}
T(30, 'Notice read status remains recipient-specific', 'API test', Boolean(shared) && reader === true && other === false,
  { sharedNotice: shared?.kind ?? null, ownerAfterReading: reader, coOwnerAfterOwnerRead: other, coOwnerUnreadCount: otherUnread, managerNoticeCount: (nM?.items || []).length });

// 21 ── owner resumes
c = await one();
r = await P(OWNER, `${C}/${cid}/resume`, { version: c.version }); note('resume', r);
T(21, 'Owner resumes', 'API test', r.s < 300 && (await one()).status === 'active', { resume: `${r.s} ${r.b.error ?? ''}`.trim(), status: (await one()).status });

// 28 ── the two staff permissions are separate
const pm = `/owner/loyalty/gyms/${g}/redemptions`;
const mgrRedeem = await P(MGR, `${pm}/validate`, { code: '000000' }); const deskRedeem = await P(DESK, `${pm}/validate`, { code: '000000' });
const deskManage = await G(DESK, C); const mgrManage = await G(MGR, C);
T(28, 'Separate staff permissions are enforced', 'API test', mgrRedeem.s === 403 && deskManage.s === 403 && mgrManage.s === 200 && deskRedeem.s !== 403,
  { manageOnlyRedeems: `${mgrRedeem.s} ${mgrRedeem.b.error}`, redeemOnlyManages: `${deskManage.s} ${deskManage.b.error}`, manageOnlyManages: mgrManage.s, redeemOnlyRedeems: `${deskRedeem.s} ${deskRedeem.b.error ?? ''}`.trim() });

// 29 ── the owner removes a permission; the staff member's still-valid session is refused on the next request
const tmpId = await user('gym_staff', { gymId: g, gymIds: [g], aclPermissions: ['checkins', 'loyalty_manage'], displayName: 'Daudi Temp (acc)' });
const TMP = { sub: tmpId, userType: 'gym_staff', gymId: g, gymIds: [g], aclPermissions: ['checkins', 'loyalty_manage'] };
const before29 = await G(TMP, C);
const rev = await call(OWNER, 'PUT', `/owner/staff/${tmpId}`, { aclPermissions: ['checkins'] }); note('revoke', rev);
const after29 = await G(TMP, C);
T(29, 'Permission revocation takes effect immediately', 'API test', before29.s === 200 && rev.s < 300 && after29.s === 403, { before: before29.s, ownerRevokes: `${rev.s} ${rev.b.error ?? ''}`.trim(), sameSessionAfter: `${after29.s} ${after29.b.error}` });

// 22 ── owner closes enrolment (manager is refused)
c = await one();
const cp = await G(OWNER, `${C}/${cid}/closure-preview`); note('closurePreview', cp);
const mgrClose = await P(MGR, `${C}/${cid}/close-enrolment`, { version: c.version, previewCommitted: c.committedCount, confirm: true, reasonCategory: 'campaign_objective_achieved', reason: 'Enough members joined' });
const pc = cp.b.preview?.committed ?? cp.b.preview?.committedCount ?? cp.b.committed ?? (await db('LoyaltyCampaign').where({ id: cid }).first()).committedCount;
r = await P(OWNER, `${C}/${cid}/close-enrolment`, { version: c.version, previewCommitted: pc, confirm: true, reasonCategory: 'campaign_objective_achieved', reason: 'Enough members joined' }); note('close', r);
const memberAfterClose = await G(mem(mDirect), '/me/loyalty/cards'); note('cardsAfterClose', memberAfterClose);
T(22, 'Enrolment closes', 'API test', r.s < 300 && mgrClose.s === 403, { managerTries: `${mgrClose.s} ${mgrClose.b.error}`, ownerCloses: `${r.s} ${r.b.error ?? ''}`.trim(), memberCardSituation: memberAfterClose.b.cards?.[0]?.situation?.code ?? null });

// 24 ── a new member is refused; the campaign page tells them
const mNew = await directMember(g, 'Member Late (acc)');
r = await P(mem(mNew), `/me/loyalty/campaigns/${cid}/enrol`, enrolBody());
const view24 = await G(mem(mNew), `/me/loyalty/campaigns/${cid}`);
T(24, 'New enrolment is refused', 'API test', r.s >= 400, { join: `${r.s} ${r.b.error}`, campaignPage: { status: view24.s, enrolmentClosed: view24.b.campaign?.enrolmentClosed ?? null, situation: view24.b.campaign?.situation?.code ?? null } });

// 26 ── emergency termination needs a second administrator
c = (await G(A, `${AC}?gymId=${g}`)).b; const av = (await db('LoyaltyCampaign').where({ id: cid }).first()).version;
const prop = await P(A, `${AC}/${cid}/termination`, { version: av, reasonCategory: 'partner_breach', reason: 'Rewards refused', explanation: 'Acceptance: the gym refused rewards at the desk twice.' }); note('propose', prop);
const tv = (await G(A, `${AC}/${cid}/termination`)).b.termination?.current; note('termination', tv);
const underReview = (await G(mem(mDirect), '/me/loyalty/cards')).b.cards?.[0]?.situation?.code ?? null;
const self = await P(A, `${AC}/${cid}/termination/approve`, { version: (await db('LoyaltyCampaign').where({ id: cid }).first()).version, terminationId: tv?.id, impactFingerprint: tv?.impactFingerprint });
const second = await P(B, `${AC}/${cid}/termination/approve`, { version: (await db('LoyaltyCampaign').where({ id: cid }).first()).version, terminationId: tv?.id, impactFingerprint: tv?.impactFingerprint }); note('terminate', { self, second });
const ended = (await G(mem(mDirect), '/me/loyalty/cards')).b.cards?.[0]?.situation?.code ?? null;
T(26, 'Independent emergency termination', 'API test', prop.s < 300 && self.s >= 400 && second.s < 300, { propose: `${prop.s} ${prop.b.error ?? ''}`.trim(), proposerApproves: `${self.s} ${self.b.error}`, secondAdministrator: `${second.s} ${second.b.error ?? ''}`.trim(), memberSawWhileUnderReview: underReview, memberSeesAfter: ended });

// 32 ── every relevant switch off closes its routes (read per request; restored straight after)
const saved = Object.fromEntries(FLAGS.map(f => [f, process.env[f]]));
const off = {};
for (const [flag, who, p] of [['LOYALTY_CAMPAIGNS', OWNER, C], ['LOYALTY_CAMPAIGNS', A, `${AC}?queue=true`], ['LOYALTY_ENROLMENT', mem(mDirect), '/me/loyalty/campaigns'], ['LOYALTY_REDEEM', DESK, `${pm}/validate`], ['LOYALTY', mem(mDirect), '/me/loyalty/cards'], ['LOYALTY', OWNER, C], ['LOYALTY_LIFECYCLE', A, '/admin/loyalty/lifecycle/run']]) {
  const post = p.endsWith('/run') || p.endsWith('/validate');
  const onAns = p.endsWith('/run') ? { s: 'not called' } : post ? await P(who, p, { code: '000000' }) : await G(who, p);
  delete process.env[flag];
  const offAns = post ? await P(who, p, { code: '000000' }) : await G(who, p);
  process.env[flag] = saved[flag];
  off[`${flag} ${p.replace(g, ':gym').replace(/\?.*/, '')}`] = { on: onAns.s, off: `${offAns.s} ${offAns.b.error ?? ''}`.trim() };
}
T(32, 'All relevant feature switches can be disabled safely', 'API test', Object.values(off).every(v => v.off === '404 feature_disabled' || v.off === '409 lifecycle_disabled'), off);
} catch (e) { note('CRASH', String(e.stack).slice(0, 1500)); }

// 33 ── no money table changed
const moneyAfter = await moneySnapshot();
const changed = Object.keys({ ...moneyBefore, ...moneyAfter }).filter(t => moneyBefore[t] !== moneyAfter[t]);
T(33, 'Financial records remain unchanged', 'Service test (database fingerprint around the API run)', changed.length === 0, { tablesChecked: Object.keys(moneyAfter).length, changed });

server.close();
console.log = real;
console.log(JSON.stringify({ run, gym: g, campaign: cid, results: results.sort((a, b) => a.test - b.test), trace: process.env.TRACE ? trace : trace.filter(t => t.k === 'CRASH') }));
await db.destroy();
process.exit(0);
