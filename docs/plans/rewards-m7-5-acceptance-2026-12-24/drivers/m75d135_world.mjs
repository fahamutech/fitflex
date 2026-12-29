// D-R135 helper for the Flutter web simulation: synthetic gyms, people, visits and campaign states on an ISOLATED LOCAL
// fitflex_e2e_* database only. It calls the backend's own services with a chosen clock (campaigns start ten days ago so
// that visits on different days can exist before today). It never touches a payment, payout or settlement table.
// usage: node m75d135_world.mjs <command> [json]
import path from 'node:path'; import fs from 'node:fs'; import { pathToFileURL } from 'node:url'; import { randomUUID } from 'node:crypto';
const S = '/private/tmp/claude-501/s/441663584169/scratchpad';
const dir = process.env.FITFLEX_FUNCTIONS_DIR; const url = new URL(process.env.DATABASE_URL || '');
if (!/^fitflex_e2e_/.test(url.pathname.slice(1)) || !['localhost', '127.0.0.1'].includes(url.hostname)) throw new Error('refusing: not an isolated local database');
const load = rel => import(pathToFileURL(path.join(dir, rel)).href);
const real = console.log; console.log = () => {};
const { ensureInit } = await load('functions/index.mjs'); await ensureInit();
const { db } = await load('src/infra/knex-store.mjs');
if ((await db.raw('select current_database() as n')).rows[0].n !== url.pathname.slice(1)) throw new Error('refusing: other database');
const R = await load('src/shared/loyalty-rules.mjs'); const { sign } = await load('src/auth/jwt.mjs');
const { loyaltyFlags } = await load('src/shared/feature-flags.mjs');
const { gymGate } = await load('src/bootstrap/services.mjs');
const mk = async (file, name, extra = {}) => (await load(`src/services/${file}`))[name]({ db, gymGate, flags: loyaltyFlags, now: () => now, log: { warn() {}, error() {}, info() {} }, ...extra });
let now = new Date();
const svc = await mk('loyalty-campaign-service.mjs', 'createLoyaltyCampaignService');
const enrol = await mk('loyalty-enrolment-service.mjs', 'createLoyaltyEnrolmentService');
const stamps = await mk('loyalty-stamp-service.mjs', 'createLoyaltyStampService');
const rec = await mk('loyalty-reconcile-service.mjs', 'createLoyaltyReconcileService', { stamps });
const life = await mk('loyalty-lifecycle-service.mjs', 'createLoyaltyLifecycleService', { reconciler: rec });
const red = await mk('loyalty-redemption-service.mjs', 'createLoyaltyRedemptionService');

const DAY = 86_400_000, HOUR = 3_600_000;
const uid = p => `${p}_d135_${randomUUID().replace(/-/g, '').slice(0, 8)}`;
const must = (r, what) => { if (!r || r.error) throw new Error(`world: ${what} failed: ${JSON.stringify(r).slice(0, 300)}`); return r; };
const bi = (en, sw) => ({ en, sw });
const stateFile = `${S}/m75d135_state.json`;
const st = fs.existsSync(stateFile) ? JSON.parse(fs.readFileSync(stateFile)) : {};
const save = () => fs.writeFileSync(stateFile, JSON.stringify(st), { mode: 0o600 });
const ago = (days, h = 9) => new Date(Date.now() - days * DAY + (h - 9) * HOUR);
const row = id => db('LoyaltyCampaign').where({ id }).first();
const O = () => ({ id: st.people.owner.id, role: 'owner', gymIds: Object.values(st.gyms) });
const A = k => ({ id: st.people[k].id, role: 'admin' });

async function user(userType, extra = {}) { const id = uid(`usr_${userType.slice(0, 3)}`); await db('User').insert({ id, userType, accountStatus: 'active', updatedAt: new Date(), onboardingCompleted: userType === 'member' ? true : undefined, ...extra }); return { id, userType, ...extra }; }
async function gym(name) {
  const g = uid('gym');
  await db('Gym').insert({ id: g, name, tier: 'standard', location: 'Dar es Salaam', updatedAt: new Date() });
  await db('Gym').where({ id: g }).update({ commercialStatus: 'active', ownershipStatus: 'claimed', listingOrigin: 'admin_partner', commissionRate: 12, perVisitRate: 5000, ratePerDay: 5000, ratePerWeek: 25000, ratePerMonth: 80000 });
  await db('LoyaltyGymEnablement').insert({ gymId: g, enabled: true, stampsEnabled: true, allowedCategories: ['direct', 'platform_pass'], version: 1, updatedBy: 'd135', reason: 'simulation (synthetic)' });
  await db('LoyaltyEvent').insert({ id: uid('lev'), entityType: 'enablement', entityId: g, gymId: g, toState: 'enabled', actorId: 'd135', actorRole: 'admin', data: JSON.stringify({ stampsEnabled: true, allowedCategories: ['direct', 'platform_pass'] }), at: new Date('2024-01-01T00:00:00Z') });
  return g;
}
const sub = (memberId, type, { g = null, from = 40, to = -90, status = 'active' } = {}) => db('Subscription').insert({ id: uid('sub'), memberId, type, tier: 'standard', status,
  startedAt: ago(from), cycleStartedAt: ago(from), renewsAt: ago(to), expiresAt: ago(to), homeGymId: g, createdAt: ago(from) });
async function visit(memberId, g, at, type = 'direct_sub') {
  const id = uid('chk');
  await db('Checkin').insert({ id, memberId, gymId: g, timestamp: at, method: 'gym_scanned', subscriptionType: type, gymTier: 'standard', creditsDeductedTzs: 0, visitConsumed: true, status: 'valid', statusReason: null, source: 'member_qr_by_staff', businessDate: R.eatDay(at) });
  now = new Date(+at + 60_000); await stamps.syncCheckin(id); return id;
}
async function join(campaignId, u, at) {
  now = at; const termsId = (await db('LoyaltyCampaignTerms').where({ campaignId, status: 'approved' }).orderBy('version', 'desc').first()).id;
  return must(await enrol.enrol({ actor: { id: u, role: 'member' }, campaignId, body: { termsId, acceptTerms: true, consentVersion: R.LOYALTY_CONSENT_VERSION, idempotencyKey: uid('join') } }), 'join').enrolment.enrolmentId;
}
async function campaign(key, name, sw, { stampsRequired, inventoryTotal, categories = ['direct'], welcomeCredits = 0, reward = bi('Free smoothie', 'Smoothie ya bure'), status = 'active' }) {
  const B = ago(10); now = B;
  let c = must(await svc.createDraft({ actor: O(), gymId: st.gyms[key], body: { name: bi(name, sw), description: bi('A stamp for every visit.', 'Muhuri kwa kila ziara.'), rewardName: reward,
    rewardDescription: bi('One per member, collected at the front desk.', 'Moja kwa kila mwanachama, inachukuliwa mapokezi.'), terms: bi('One reward per member. No cash value.', 'Zawadi moja kwa kila mwanachama. Haina thamani ya fedha.'),
    stampsRequired, rewardValidityDays: 30, inventoryTotal, estimatedCostTzs: 4000, startsAt: new Date(+B + 5000).toISOString(), endsAt: R.eatDay(new Date(Date.now() + 40 * DAY)),
    eligibleCategories: categories, welcomeCredits, passWindowDays: 30, objective: 'retention', ...(categories.includes('platform_pass') ? { passVisitsRequired: 2 } : {}) } }), `create ${key}`).campaign;
  if (status === 'draft') return c.id;
  c = must(await svc.submit({ actor: O(), gymId: st.gyms[key], campaignId: c.id, body: { version: c.version } }), 'submit').campaign;
  c = must(await svc.approve({ actor: A('adminA'), campaignId: c.id, body: { version: c.version, ...(categories.includes('platform_pass') ? { passExposureAcknowledged: true, passExposureNote: 'simulation: Pass reach reviewed for this stock' } : {}) } }), 'approve').campaign;
  return c.id;
}
const startAll = async () => { now = new Date(+ago(10) + 60_000); process.env.LOYALTY_LIFECYCLE = 'true'; const r = await life.run(); delete process.env.LOYALTY_LIFECYCLE; return r; };
const card = async (campaignId, userId) => { const e = await db('LoyaltyEnrolment').where({ campaignId, userId }).orderBy('periodNo', 'desc').first(); if (!e) return null;
  const led = await db('LoyaltyStampEntry').where({ enrolmentId: e.id }); const welcome = await db('LoyaltyStampEntry').where({ campaignId, userId }).whereIn('entryType', ['welcome', 'welcome_credit']);
  const t = await db('LoyaltyCampaignTerms').where({ id: e.termsId }).first();
  return { enrolmentId: e.id, status: e.status, periodNo: e.periodNo, joinedVia: e.joinedVia, target: t?.stampsRequired, total: led.reduce((a, x) => a + Number(x.delta), 0), welcomeEntriesAllPeriods: welcome.length, entryTypes: [...new Set(led.map(x => x.entryType))] }; };

const cmd = process.argv[2]; const arg = process.argv[3] ? JSON.parse(process.argv[3]) : {};
let out = {};
if (cmd === 'seed') {
  if (!(await db('LoyaltyEvent').where({ entityType: 'availability', entityId: R.PROGRAMME_ACTIVATION_ID, toState: 'activated' }).first()))
    await db('LoyaltyEvent').insert({ id: uid('lev'), entityType: 'availability', entityId: R.PROGRAMME_ACTIVATION_ID, toState: 'activated', actorId: 'd135', actorRole: 'admin', reason: 'simulation', data: JSON.stringify({ synthetic: true }), at: new Date('2024-01-01T00:00:00Z') });
  st.gyms = {}; for (const [k, n] of [['demo', 'Demo Gym Mikocheni'], ['rev', 'Demo Gym Masaki'], ['stock', 'Demo Gym Kinondoni'], ['close', 'Demo Gym Sinza'], ['term', 'Demo Gym Mbezi'], ['draft', 'Demo Gym Kariakoo']]) st.gyms[k] = await gym(n);
  const all = Object.values(st.gyms); const g0 = st.gyms.demo;
  st.people = {
    owner: await user('gym_operator', { gymIds: all, displayName: 'Demo Asha (owner)' }),
    manager: await user('gym_staff', { gymId: g0, gymIds: all, aclPermissions: ['checkins', 'loyalty_manage'], displayName: 'Demo Baraka (manager)' }),
    desk: await user('gym_staff', { gymId: g0, gymIds: all, aclPermissions: ['checkins', 'loyalty_redeem'], displayName: 'Demo Chausiku (reception)' }),
    adminA: await user('admin', { portalUser: true, aclPermissions: ['loyalty'], displayName: 'Demo Reviewer A' }),
    adminB: await user('admin', { portalUser: true, aclPermissions: ['loyalty'], displayName: 'Demo Reviewer B' }),
  };
  for (const [k, n] of [['passExpired', 'Demo Neema'], ['passActive', 'Demo Juma'], ['passOne', 'Demo Halima'], ['rejoin', 'Demo Rehema'], ['revOld', 'Demo Esther'], ['revNew', 'Demo Faraji'], ['closeM', 'Demo Gloria'], ['termM', 'Demo Hamisi']]) st.people[k] = await user('member', { displayName: n });
  save();
  const P = st.people;
  // FitFlex Pass holders (no direct membership anywhere). Neema's Pass ended three days ago.
  await sub(P.passExpired.id, 'platform_pass', { from: 33, to: 3 }); await db('Subscription').where({ memberId: P.passExpired.id }).update({ status: 'expired' });
  await sub(P.passActive.id, 'platform_pass', { from: 12, to: -18 }); await sub(P.passOne.id, 'platform_pass', { from: 12, to: -18 });
  for (const [k, g] of [['rejoin', st.gyms.demo], ['revOld', st.gyms.rev], ['revNew', st.gyms.rev], ['closeM', st.gyms.close], ['termM', st.gyms.term]]) await sub(P[k].id, 'direct_sub', { g });
  // verified Pass visits at the demo gym BEFORE the campaign starts (ten days ago), inside the 30-day window
  // Neema's two verified Pass visits fall AFTER the campaign started (they are what the welcome stamps credit) and before her Pass ended.
  for (const d of [18, 12]) await visit(P.passActive.id, g0, ago(d), 'platform_pass');
  await visit(P.passOne.id, g0, ago(15), 'platform_pass');
  st.c = {};
  st.c.demo = await campaign('demo', 'Eight visits, one free massage', 'Ziara nane, masaji moja ya bure', { stampsRequired: 8, inventoryTotal: 30, categories: ['direct', 'platform_pass'], welcomeCredits: 2, reward: bi('Free 30-minute massage', 'Masaji ya bure ya dakika 30') });
  st.c.rev = await campaign('rev', 'Five visits, one smoothie', 'Ziara tano, smoothie moja', { stampsRequired: 5, inventoryTotal: 20 });
  st.c.stock = await campaign('stock', 'Three visits, one towel', 'Ziara tatu, taulo moja', { stampsRequired: 3, inventoryTotal: 20, categories: ['direct', 'platform_pass'], reward: bi('Gym towel', 'Taulo ya gym') });
  st.c.close = await campaign('close', 'Three visits, one protein shake', 'Ziara tatu, protein shake moja', { stampsRequired: 3, inventoryTotal: 10, reward: bi('Protein shake', 'Protein shake') });
  st.c.term = await campaign('term', 'Two visits, one water bottle', 'Ziara mbili, chupa moja ya maji', { stampsRequired: 2, inventoryTotal: 10, reward: bi('Water bottle', 'Chupa ya maji') });
  out.lifecycle = await startAll();
  st.c.draft = await campaign('draft', 'Weekend warm-up', 'Mazoezi ya wikendi', { stampsRequired: 4, inventoryTotal: 10, status: 'draft' });
  save();
  // baseline members
  st.e = {};
  for (const d of [8, 6]) await visit(P.passExpired.id, g0, ago(d), 'platform_pass');
  for (const d of [8, 7]) await visit(P.rejoin.id, g0, ago(d));
  st.e.rejoin = await join(st.c.demo, P.rejoin.id, ago(5));
  st.e.revOld = await join(st.c.rev, P.revOld.id, ago(9)); for (const d of [8, 7]) await visit(P.revOld.id, st.gyms.rev, ago(d));
  st.e.closeM = await join(st.c.close, P.closeM.id, ago(9)); await visit(P.closeM.id, st.gyms.close, ago(8));
  st.e.termM = await join(st.c.term, P.termM.id, ago(9)); for (const d of [8, 7]) await visit(P.termM.id, st.gyms.term, ago(d));
  now = ago(7, 12); out.issueTerm = (await red.issueEnrolment(st.e.termM))?.error ?? 'issued';
  save();
  const session = u => ({ user: { id: u.id, userType: u.userType, displayName: u.displayName, ...(u.gymIds ? { gymIds: u.gymIds } : {}), ...(u.gymId ? { gymId: u.gymId } : {}), ...(u.aclPermissions ? { aclPermissions: u.aclPermissions } : {}) },
    token: sign({ sub: u.id, userType: u.userType, ...(u.gymIds ? { gymIds: u.gymIds } : {}), ...(u.gymId ? { gymId: u.gymId } : {}), ...(u.aclPermissions ? { aclPermissions: u.aclPermissions } : {}), ...(u.portalUser ? { portalUser: true } : {}) }) });
  fs.writeFileSync(`${S}/m75web_demo.json`, JSON.stringify({ gym: st.gyms.demo, gym2: st.gyms.rev, gyms: st.gyms, c: st.c, e: st.e, sessions: Object.fromEntries(Object.entries(P).map(([k, u]) => [k, session(u)])) }), { mode: 0o600 });
  out.statuses = Object.fromEntries(await Promise.all(Object.entries(st.c).map(async ([k, id]) => [k, (await row(id)).status])));
} else if (cmd === 'card') { out = await card(st.c[arg.c], st.people[arg.who].id);
} else if (cmd === 'direct') { await sub(st.people[arg.who].id, 'direct_sub', { g: st.gyms[arg.gym], from: 0 }); out = await card(st.c[arg.c], st.people[arg.who].id);
} else if (cmd === 'visits') { // arg.days: days ago (negative = clock moved forward, labelled in the report)
  for (const d of arg.days) await visit(st.people[arg.who].id, st.gyms[arg.gym], ago(d, arg.hour ?? 10), arg.type ?? 'direct_sub');
  if (arg.issue) { const e = await db('LoyaltyEnrolment').where({ campaignId: st.c[arg.c], userId: st.people[arg.who].id, status: 'active' }).first(); const r = e ? await red.issueEnrolment(e.id) : { error: 'no_enrolment' }; out.issue = r?.error ?? 'issued'; }
  out.card = await card(st.c[arg.c], st.people[arg.who].id);
  out.rewards = (await db('LoyaltyReward').where({ campaignId: st.c[arg.c], userId: st.people[arg.who].id })).map(r => ({ id: r.id, status: r.status }));
} else if (cmd === 'revise') { // owner proposes a new target; Reviewer A approves; new joiners get it
  now = ago(3); const c = await row(st.c.rev);
  const r = must(await svc.createRevision({ actor: O(), gymId: st.gyms.rev, campaignId: c.id, body: { version: c.version, stampsRequired: arg.stampsRequired } }), 'revision');
  const s = must(await svc.submit({ actor: O(), gymId: st.gyms.rev, campaignId: c.id, body: { version: r.campaign.version } }), 'submit revision');
  now = ago(2); must(await svc.approve({ actor: A('adminA'), campaignId: c.id, body: { version: s.campaign.version } }), 'approve revision');
  out.terms = (await db('LoyaltyCampaignTerms').where({ campaignId: c.id }).orderBy('version')).map(t => ({ version: t.version, status: t.status, stampsRequired: t.stampsRequired }));
} else if (cmd === 'fill') { // n more direct members join the stock campaign, then the warning scan runs
  const g = st.gyms.stock; st.stockMembers = st.stockMembers || [];
  for (let i = 0; i < arg.n; i += 1) { const u = await user('member', { displayName: `Demo member ${st.stockMembers.length + 1}` }); await sub(u.id, 'direct_sub', { g }); await join(st.c.stock, u.id, ago(6 - Math.min(5, st.stockMembers.length / 5), 9 + (i % 8))); st.stockMembers.push(u.id); }
  save(); now = new Date(); out.scan = await svc.scanInventoryWarnings({ gymId: g });
  const c = await row(st.c.stock); out.committed = c.committedCount; out.total = c.inventoryTotal;
  out.warnings = (await db('LoyaltyInventoryWarning').where({ campaignId: c.id })).map(w => ({ level: w.level }));
} else if (cmd === 'close') { now = ago(arg.daysAgo ?? 6); const c = await row(st.c.close);
  must(await svc.closeEnrolment({ actor: O(), gymId: st.gyms.close, campaignId: c.id, body: { version: c.version, previewCommitted: c.committedCount, confirm: true, reasonCategory: 'reward_supply_ending', reason: 'The supplier stops next month' } }), 'close');
  out.closed = Boolean((await row(c.id)).enrolmentClosedAt);
} else if (cmd === 'terminate') { now = ago(2); const c0 = await row(st.c.term);
  must(await svc.proposeTermination({ actor: A('adminA'), campaignId: c0.id, body: { version: c0.version, reasonCategory: 'partner_breach', reason: 'Rewards refused', explanation: 'Simulation: the gym refused rewards at the desk twice.' } }), 'propose');
  if (arg.proposeOnly) { out.proposed = true; } else {
    const tv = must(await svc.terminationDetail({ actor: A('adminB'), campaignId: c0.id }), 'termination detail').termination;
    now = ago(1); must(await svc.approveTermination({ actor: A('adminB'), campaignId: c0.id, body: { version: (await row(c0.id)).version, terminationId: tv.id, impactFingerprint: tv.impactFingerprint } }), 'approve termination');
    const c = await row(c0.id); out = { status: c.status, terminated: Boolean(c.terminatedAt) }; }
} else if (cmd === 'approveTermination') { const c0 = await row(st.c.term); const tv = must(await svc.terminationDetail({ actor: A('adminB'), campaignId: c0.id }), 'termination detail').termination;
  now = ago(1); must(await svc.approveTermination({ actor: A('adminB'), campaignId: c0.id, body: { version: c0.version, terminationId: tv.id, impactFingerprint: tv.impactFingerprint } }), 'approve termination');
  const c = await row(c0.id); out = { status: c.status, terminated: Boolean(c.terminatedAt) };
} else if (cmd === 'acl') { await db('User').where({ id: st.people[arg.who].id }).update({ aclPermissions: arg.permissions, updatedAt: new Date() }); out.permissions = (await db('User').where({ id: st.people[arg.who].id }).first()).aclPermissions;
} else if (cmd === 'rewards') { out = (await db('LoyaltyReward').where({ campaignId: st.c[arg.c], userId: st.people[arg.who].id })).map(r => ({ id: r.id, status: r.status }));
} else if (cmd === 'counts') { // welcome credits ever awarded to one member on one campaign, and enrolment periods
  const u = st.people[arg.who].id; const c = st.c[arg.c];
  out.periods = (await db('LoyaltyEnrolment').where({ campaignId: c, userId: u }).orderBy('periodNo')).map(e => ({ periodNo: e.periodNo, status: e.status, joinedVia: e.joinedVia }));
  out.entries = (await db('LoyaltyStampEntry').where({ campaignId: c, userId: u }).orderBy('occurredAt')).map(x => ({ type: x.entryType, delta: Number(x.delta), day: x.businessDate }));
} else throw new Error('unknown command');
console.log = real; console.log(JSON.stringify(out)); await db.destroy(); process.exit(0);
