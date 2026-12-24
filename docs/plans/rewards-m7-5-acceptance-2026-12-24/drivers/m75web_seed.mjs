// Synthetic people and one gym for the M7-5 Flutter web simulation. Isolated local fitflex_e2e_* database only.
import path from 'node:path'; import fs from 'node:fs'; import { pathToFileURL } from 'node:url'; import { randomUUID } from 'node:crypto';
const dir = process.env.FITFLEX_FUNCTIONS_DIR; const url = new URL(process.env.DATABASE_URL || '');
if (!/^fitflex_e2e_/.test(url.pathname.slice(1)) || !['localhost', '127.0.0.1'].includes(url.hostname)) throw new Error('refusing: not an isolated local database');
const load = rel => import(pathToFileURL(path.join(dir, rel)).href);
const real = console.log; console.log = () => {};
const { ensureInit } = await load('functions/index.mjs'); await ensureInit();
const { db } = await load('src/infra/knex-store.mjs');
if ((await db.raw('select current_database() as n')).rows[0].n !== url.pathname.slice(1)) throw new Error('refusing: other database');
const R = await load('src/shared/loyalty-rules.mjs'); const { sign } = await load('src/auth/jwt.mjs');
const uid = p => `${p}_web_${randomUUID().replace(/-/g, '').slice(0, 8)}`; const DAY = 86_400_000;
const user = async (userType, extra = {}) => { const id = uid(`usr_${userType.slice(0, 3)}`); await db('User').insert({ id, userType, accountStatus: 'active', updatedAt: new Date(), ...extra }); return { id, userType, ...extra }; };
if (!(await db('LoyaltyEvent').where({ entityType: 'availability', entityId: R.PROGRAMME_ACTIVATION_ID, toState: 'activated' }).first()))
  await db('LoyaltyEvent').insert({ id: uid('lev'), entityType: 'availability', entityId: R.PROGRAMME_ACTIVATION_ID, toState: 'activated', actorId: 'web_seed', actorRole: 'admin', reason: 'simulation', data: JSON.stringify({ synthetic: true }), at: new Date('2024-01-01T00:00:00Z') });
const g = uid('gym');
await db('Gym').insert({ id: g, name: 'Demo Gym Mikocheni', tier: 'standard', location: 'Dar es Salaam', updatedAt: new Date() });
await db('Gym').where({ id: g }).update({ commercialStatus: 'active', ownershipStatus: 'claimed', listingOrigin: 'admin_partner', commissionRate: 12, perVisitRate: 5000, ratePerDay: 5000, ratePerWeek: 25000, ratePerMonth: 80000 });
await db('LoyaltyGymEnablement').insert({ gymId: g, enabled: true, stampsEnabled: true, allowedCategories: ['direct', 'platform_pass'], version: 1, updatedBy: 'web_seed', reason: 'simulation (synthetic)' });
await db('LoyaltyEvent').insert({ id: uid('lev'), entityType: 'enablement', entityId: g, gymId: g, toState: 'enabled', actorId: 'web_seed', actorRole: 'admin', data: JSON.stringify({ stampsEnabled: true, allowedCategories: ['direct', 'platform_pass'] }), at: new Date('2024-01-01T00:00:00Z') });
const g2 = uid('gym');
await db('Gym').insert({ id: g2, name: 'Demo Gym Masaki', tier: 'standard', location: 'Dar es Salaam', updatedAt: new Date() });
await db('Gym').where({ id: g2 }).update({ commercialStatus: 'active', ownershipStatus: 'claimed', listingOrigin: 'admin_partner', commissionRate: 12, perVisitRate: 5000, ratePerDay: 5000, ratePerWeek: 25000, ratePerMonth: 80000 });
await db('LoyaltyGymEnablement').insert({ gymId: g2, enabled: true, stampsEnabled: true, allowedCategories: ['direct', 'platform_pass'], version: 1, updatedBy: 'web_seed', reason: 'simulation (synthetic)' });
await db('LoyaltyEvent').insert({ id: uid('lev'), entityType: 'enablement', entityId: g2, gymId: g2, toState: 'enabled', actorId: 'web_seed', actorRole: 'admin', data: JSON.stringify({ stampsEnabled: true, allowedCategories: ['direct', 'platform_pass'] }), at: new Date('2024-01-01T00:00:00Z') });
const people = {
  owner: await user('gym_operator', { gymIds: [g, g2], displayName: 'Demo Asha (owner)' }),
  manager: await user('gym_staff', { gymId: g, gymIds: [g, g2], aclPermissions: ['checkins', 'loyalty_manage'], displayName: 'Demo Baraka (manager)' }),
  desk: await user('gym_staff', { gymId: g, gymIds: [g, g2], aclPermissions: ['checkins', 'loyalty_redeem'], displayName: 'Demo Chausiku (desk)' }),
  adminA: await user('admin', { portalUser: true, aclPermissions: ['loyalty'], displayName: 'Demo Reviewer A' }),
  adminB: await user('admin', { portalUser: true, aclPermissions: ['loyalty'], displayName: 'Demo Reviewer B' }),
  member: await user('member', { displayName: 'Demo Esther' }),
  late: await user('member', { displayName: 'Demo Faraji' }),
};
for (const k of ['member', 'late']) { const t = Date.now();
  await db('Subscription').insert({ id: uid('sub'), memberId: people[k].id, type: 'direct_sub', tier: 'standard', status: 'active', startedAt: new Date(t - 40 * DAY), cycleStartedAt: new Date(t - 40 * DAY), renewsAt: new Date(t + 90 * DAY), expiresAt: new Date(t + 90 * DAY), homeGymId: g2, createdAt: new Date(t - 40 * DAY) }); }
await db('User').whereIn('id', [people.member.id, people.late.id]).update({ onboardingCompleted: true });
const session = u => ({ user: { id: u.id, userType: u.userType, displayName: u.displayName, ...(u.gymIds ? { gymIds: u.gymIds } : {}), ...(u.gymId ? { gymId: u.gymId } : {}), ...(u.aclPermissions ? { aclPermissions: u.aclPermissions } : {}) },
  token: sign({ sub: u.id, userType: u.userType, ...(u.gymIds ? { gymIds: u.gymIds } : {}), ...(u.gymId ? { gymId: u.gymId } : {}), ...(u.aclPermissions ? { aclPermissions: u.aclPermissions } : {}), ...(u.portalUser ? { portalUser: true } : {}) }) });
const out = { gym: g, gym2: g2, sessions: Object.fromEntries(Object.entries(people).map(([k, u]) => [k, session(u)])) };
fs.writeFileSync(process.argv[2], JSON.stringify(out), { mode: 0o600 });
console.log = real; console.log('seeded', Object.keys(out.sessions).join(', ')); await db.destroy(); process.exit(0);
