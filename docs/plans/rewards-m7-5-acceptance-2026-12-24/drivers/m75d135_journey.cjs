// D-R135: the 16 member-lifecycle journeys and the full eight-visit demonstration, THROUGH THE APP'S OWN SCREENS.
// FLUTTER WEB SIMULATION: the app's web build in a desktop browser at phone size, against the real backend on an isolated
// local database with synthetic people. NOT a phone, NOT the iOS Simulator. Where a step cannot be done by a person in
// the app (a visit on another day, a FitFlex reviewer's decision, a permission change), the helper m75d135_world.mjs does
// it through the backend's own services and the step is labelled "helper" in the result.
const L = require('./m75web_lib.cjs'); const fs = require('fs'); const { execFileSync } = require('child_process');
const S = '/private/tmp/claude-501/s/441663584169/scratchpad'; const d = L.d;
const results = []; const shots = [];
const check = (id, title, ok, detail = '') => { results.push({ id, title, ok: !!ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'} ${id} ${title}${detail ? ' — ' + detail : ''}`); };
const shot = async (p, n, caption) => { shots.push({ file: await L.shot(p, n), caption }); };
const world = (cmd, arg) => JSON.parse(execFileSync(`${S}/w.sh`, arg ? [cmd, JSON.stringify(arg)] : [cmd], { encoding: 'utf8' }).trim().split('\n').pop());
const T = async p => (await L.text(p)).replace(/\s+/g, ' ');
const dump = async (p, n) => { console.log('   TEXT', (await T(p)).slice(0, 1100)); console.log('   ERR', p.errors.filter(e => !/\/me\/(inv|ident|recov|personas)/.test(e)).slice(-4).join('; ')); await L.shot(p, 'zz-fail-' + n); };
const only = (process.argv[2] || 'all').split(','); const run = n => only.includes('all') || only.includes(n);
const C = k => `/member/rewards/campaigns/${d.c[k]}`; const OC = k => `/owner/rewards/${d.gyms[k]}/campaigns/c/${d.c[k]}`;
const cardsOf = async who => (await L.api(who, 'GET', '/me/loyalty/cards')).b.cards || [];
const cardPage = id => `/member/rewards/cards/${id}`;
const joinInApp = async (who, k) => { const p = await L.open(who, C(k)); await L.waitText(p, /You can join|terms and conditions/i); await L.scroll(p, 1200);
  await L.tap(p, /I have read and accept/i, 900); await L.tap(p, /^Join/, 3500); await L.tap(p, /^(Join|Yes|Confirm)/, 2500); return p; };
const both = async (who, to, name, caption, wait) => { const out = {}; for (const lang of ['en', 'sw']) { const p = await L.open(who, to, { lang }); if (wait) await L.waitText(p, wait, 8000); await p.waitForTimeout(1200); await shot(p, `${name}-${lang}-390`, `${caption} (${lang === 'en' ? 'English' : 'Swahili, draft'})`); out[lang] = await T(p); await p.context().close(); } return out; };

(async () => {
  // ── Journey 3: not enough past visits → the requirement is explained ───────────────────────────────────────────
  if (run('3')) {
    const t = await both('passOne', C('demo'), 'K03-member-not-enough-visits', 'Journey 3. Pass visitor with one past visit: the requirement is explained, no join control');
    const el = (await L.api('passOne', 'GET', `/me/loyalty/campaigns/${d.c.demo}/eligibility`)).b;
    check('J3', 'Insufficient historical visits are explained with the requirement', /Visit with your FitFlex Pass to join/.test(t.en) && /after 2 visits .* in the last 30 days/.test(t.en) && !/I have read and accept/.test(t.en) && el.eligible === false, `server reason ${el.eligibility}; Swahili screen has text: ${t.sw.length > 200}`);
  }
  // ── Journey 1: a current Pass visitor with enough past visits joins; no direct membership ──────────────────────
  if (run('1')) {
    let p = await L.open('passActive', C('demo')); await L.waitText(p, /You can join/); await shot(p, 'K01a-member-pass-visitor-can-join-en-390', 'Journey 1. Pass visitor (two past visits, no gym membership): can join');
    await p.context().close(); p = await joinInApp('passActive', 'demo');
    const cards = await cardsOf('passActive'); const w = world('card', { c: 'demo', who: 'passActive' });
    check('J1', 'Historical Pass visitor joins in the app without a direct membership', cards.length === 1 && w?.joinedVia === 'pass_visits' && w.target === 8, `joined via ${w?.joinedVia}; card ${w?.total}/${w?.target} (her visits were before the campaign began, so no welcome stamps)`);
    if (cards.length !== 1) await dump(p, 'J1'); await p.context().close();
    if (cards.length === 1) await both('passActive', cardPage(w.enrolmentId), 'K01b-member-pass-visitor-card', 'Journey 1. Pass visitor: stamp card after joining', /qualifying visits/);
  }
  // ── Journeys 2, 4 and the full demonstration (target 8, direct + Pass, 2 visits in 30 days, 2 welcome stamps) ──
  if (run('2')) {
    const before = await both('passExpired', C('demo'), 'K02a-demo-before-joining', 'Demonstration. Neema: Pass ended 3 days ago, two verified visits after the campaign began, no gym membership', /You can join|FitFlex Pass/);
    const subs = (await L.api('passExpired', 'GET', '/me/loyalty/campaigns/' + d.c.demo + '/eligibility')).b;
    check('J2', 'Expired Pass visitor qualifies from historical verified attendance', /You can join/.test(before.en) && subs.eligible === true, `server: eligible ${subs.eligible} (${subs.eligibility})`);
    const p = await joinInApp('passExpired', 'demo'); const cards = await cardsOf('passExpired'); const w = world('card', { c: 'demo', who: 'passExpired' });
    if (cards.length !== 1) await dump(p, 'J2'); await p.context().close();
    const after = cards.length === 1 ? await both('passExpired', cardPage(w.enrolmentId), 'K02b-demo-card-2-of-8', 'Demonstration. Card straight after joining: 2 of 8, six to go', /qualifying visits/) : { en: '', sw: '' };
    check('J4', 'Welcome credits appear on the stamp card', w?.total === 2 && /2 of 8 qualifying visits completed/.test(after.en), `ledger ${w?.total}/${w?.target}; joined via ${w?.joinedVia}`);
    check('DEMO-1', 'Demonstration: qualifies, joins, card shows 2 of 8, six remain, future attendance explained', cards.length === 1 && w?.joinedVia === 'pass_visits' && /2 of 8/.test(after.en) && /6 more qualifying visits to complete your card/.test(after.en), `Swahili card rendered: ${/8/.test(after.sw)}`);
    // transition to a direct membership at the gym (helper), progress preserved, nothing awarded twice
    const w2 = world('direct', { who: 'passExpired', gym: 'demo', c: 'demo' });
    const kept = await both('passExpired', cardPage(w.enrolmentId), 'K02c-demo-after-direct-membership', 'Demonstration. After Neema takes a direct membership: same card, still 2 of 8', /qualifying visits/);
    const cnt = world('counts', { who: 'passExpired', c: 'demo' });
    check('DEMO-2', 'Demonstration: moving to a direct membership keeps the card and its progress; no duplicate credits', w2.enrolmentId === w.enrolmentId && w2.total === 2 && /2 of 8/.test(kept.en) && cnt.periods.length === 1 && cnt.entries.length === 2, `[helper adds the membership] same card ${w2.enrolmentId === w.enrolmentId}; ledger entries ${cnt.entries.length}; enrolment periods ${cnt.periods.length}`);
    // six qualifying visits on six later days (helper, clock moved forward one day at a time), then the reward
    const w3 = world('visits', { who: 'passExpired', gym: 'demo', c: 'demo', days: [-1, -2, -3, -4, -5, -6], issue: true });
    const done = await both('passExpired', cardPage(w.enrolmentId), 'K02d-demo-card-complete', 'Demonstration. After six more qualifying visits (helper, later days): card complete', /qualifying visits|Reward/);
    check('DEMO-3', 'Demonstration: six further qualifying visits complete the card (8 of 8) and the reward is earned once', w3.card.total === 8 && w3.rewards.length === 1 && /8 of 8/.test(done.en), `[helper records the visits with the clock moved forward] ledger ${w3.card.total}/8; rewards ${JSON.stringify(w3.rewards.map(r => r.status))}; issue ${w3.issue}`);
  }
  // ── Journey 5: leave and rejoin; no duplicate credits ─────────────────────────────────────────────────────────
  if (run('5')) {
    const first = world('card', { c: 'demo', who: 'rejoin' });
    let p = await L.open('rejoin', cardPage(first.enrolmentId)); await L.waitText(p, /2 of 8/); await shot(p, 'K05a-member-before-leaving-en-390', 'Journey 5. Rehema: card with her 2 welcome stamps, before leaving');
    await L.scroll(p, 900); await L.tap(p, /^Leave programme/, 2000); await shot(p, 'K05b-member-leave-confirm-en-390', 'Journey 5. Leaving: what she keeps and loses');
    const tl = await T(p); await L.tap(p, /^(Leave|Leave programme|Yes, leave|Confirm)/, 3000); await p.context().close();
    const left = world('counts', { who: 'rejoin', c: 'demo' });
    p = await joinInApp('rejoin', 'demo'); await p.context().close();
    const again = world('card', { c: 'demo', who: 'rejoin' }); const cnt = world('counts', { who: 'rejoin', c: 'demo' });
    const t = again.enrolmentId ? await both('rejoin', cardPage(again.enrolmentId), 'K05c-member-rejoined-card', 'Journey 5. Rejoined: a new card that starts at zero, no welcome stamps a second time', /qualifying visits/) : { en: '' };
    check('J5', 'Leave and rejoin in the app: no duplicate welcome credits', left.periods[0]?.status !== 'active' && cnt.periods.length === 2 && again.periodNo === 2 && again.total === 0 && /0 of 8/.test(t.en), `first period ${left.periods[0]?.status}; periods ${cnt.periods.length}; new card ${again.total}/${again.target}; leave dialog shown: ${/rejoin|progress/i.test(tl)}`);
  }
  // ── Journeys 6 and 7: an approved revision changes the target for new members only ────────────────────────────
  if (run('6')) {
    const old = world('card', { c: 'rev', who: 'revOld' });
    const b = await both('revOld', cardPage(old.enrolmentId), 'K06a-existing-member-before-revision', 'Journey 6. Esther joined when the target was 5', /qualifying visits/);
    const rv = world('revise', { stampsRequired: 4 });
    const a = await both('revOld', cardPage(old.enrolmentId), 'K06b-existing-member-after-revision', 'Journey 6. After FitFlex approved a new target of 4: Esther keeps 5', /qualifying visits/);
    const old2 = world('card', { c: 'rev', who: 'revOld' });
    check('J6', 'Existing member keeps the original target after a revision', /2 of 5/.test(b.en) && /2 of 5/.test(a.en) && old2.target === 5, `[helper: owner revises, Reviewer A approves] terms ${JSON.stringify(rv.terms)}; her card still ${old2.total}/${old2.target}`);
    const p = await joinInApp('revNew', 'rev'); await p.context().close();
    const nw = world('card', { c: 'rev', who: 'revNew' });
    const n = nw ? await both('revNew', cardPage(nw.enrolmentId), 'K07-new-member-new-target', 'Journey 7. Faraji joins after the revision: target 4', /qualifying visits/) : { en: '' };
    check('J7', 'New member gets the new target', nw?.target === 4 && /of 4 qualifying visits/.test(n.en), `new card ${nw?.total}/${nw?.target}`);
  }
  // ── Journeys 8 and 9: stock warnings at 80, 95 and 100 %; adding stock on a Pass campaign needs a new review ───
  if (run('8')) {
    const seen = {};
    for (const [n, pct] of [[16, 80], [3, 95], [1, 100]]) {
      const f = world('fill', { n });
      for (const who of ['owner', 'manager']) { const p = await L.open(who, OC('stock')); await L.waitText(p, /Three visits/); await L.tap(p, /^Stock and actions/, 2500);
        const t = await T(p); seen[`${who}${pct}`] = t; await shot(p, `K08-${who}-stock-${pct}-en-390`, `Journey 8. ${who === 'owner' ? 'Owner' : 'Manager'}: stock screen at ${pct} % committed (${f.committed} of ${f.total})`);
        if (who === 'owner' && pct === 100) { await L.scroll(p, 500); await shot(p, 'K08-owner-stock-100-lower-en-390', 'Journey 8. Owner: stock screen at 100 %, lower part'); }
        await p.context().close(); }
      seen[`w${pct}`] = f;
    }
    const lvl = pct => seen[`w${pct}`].warnings.map(w => w.level).join(',');
    const says = (t, n) => new RegExp(`Committed to members: ${n}`).test(t);
    check('J8', 'Inventory warning at 80 / 95 / 100 %, the same for owner and manager', says(seen.owner80, 16) && says(seen.manager80, 16) && says(seen.owner95, 19) && says(seen.owner100, 20) && says(seen.manager100, 20) && /low|almost|nearly|full|no reward|running/i.test(seen.owner80 + seen.owner100),
      `[helper: members join] server warning level at 80 %: ${lvl(80)}; 95 %: ${lvl(95)}; 100 %: ${lvl(100)}`);
    console.log('   TEXT-80', seen.owner80.slice(0, 700)); console.log('   TEXT-100', seen.owner100.slice(0, 900));
    const sw = await L.open('owner', OC('stock'), { lang: 'sw' }); await sw.waitForTimeout(2500); await L.tap(sw, /akiba|Akiba|hatua/i, 2500); await shot(sw, 'K08-owner-stock-100-sw-390', 'Journey 8. Owner: stock screen at 100 % (Swahili, draft)'); await sw.context().close();
    const nb = await L.open('owner', `/owner/rewards/${d.gyms.stock}/campaigns/notices`); await nb.waitForTimeout(2500); const tn = await T(nb); await shot(nb, 'K08-owner-stock-notices-en-390', 'Journey 8. Owner: notices about stock'); await nb.context().close();
    console.log('   NOTICES', tn.slice(0, 500));
    // Journey 9: the owner asks for more stock in the app
    const p = await L.open('owner', OC('stock')); await L.waitText(p, /Three visits/); await L.tap(p, /^Stock and actions/, 2500); await L.scroll(p, 300);
    await L.fillAll(p, ['30']); await L.tap(p, /^Check the cost/, 3000); await L.scroll(p, 400); const t9 = await T(p); await shot(p, 'K09a-owner-add-stock-cost-en-390', 'Journey 9. Owner asks to raise stock from 20 to 30 on a campaign that reaches Pass visitors');
    await L.tap(p, /^(Add stock|Add this stock|Confirm|Yes)/, 3000); await L.scroll(p, 300); const t9b = await T(p); await shot(p, 'K09b-owner-add-stock-needs-review-en-390', 'Journey 9. The app explains FitFlex must review again first');
    const c = (await L.api('owner', 'GET', `/owner/loyalty/gyms/${d.gyms.stock}/campaigns/${d.c.stock}`)).b.campaign;
    const direct = await L.api('owner', 'POST', `/owner/loyalty/gyms/${d.gyms.stock}/campaigns/${d.c.stock}/inventory`, { version: c.version, inventoryTotal: 30 });
    check('J9', 'Inventory expansion on a Pass campaign needs a renewed commercial review', c.inventoryTotal === 20 && /review/i.test(t9 + t9b) && direct.s !== 200, `stock still ${c.inventoryTotal}; server answer to a direct request ${direct.s} ${direct.b.error ?? ''}`);
    console.log('   TEXT-9', (t9b || t9).slice(0, 900)); await p.context().close();
  }
  // ── Journeys 10 and 11: enrolment closes; the member finishes her card; the reward is collected at the desk ───
  if (run('10')) {
    const e = d.e.closeM;
    const b = await both('closeM', cardPage(e), 'K10a-member-before-closure', 'Journey 10. Gloria: 1 of 3 before the gym closes enrolment', /qualifying visits/);
    const cl = world('close', { daysAgo: 6 });
    const a = await both('closeM', cardPage(e), 'K10b-member-after-closure', 'Journey 10. After enrolment closed: she keeps her card and can continue', /qualifying visits/);
    const late = await L.api('revNew', 'GET', `/me/loyalty/campaigns/${d.c.close}/eligibility`);
    const v = world('visits', { who: 'closeM', gym: 'close', c: 'close', days: [5, 4], issue: true });
    const done = await both('closeM', cardPage(e), 'K10c-member-completes-after-closure', 'Journey 10. Two more visits after closure: card complete, reward ready', /qualifying visits|Reward/);
    check('J10', 'Member completes remaining stamps after enrolment closure', cl.closed && /1 of 3/.test(b.en) && /1 of 3/.test(a.en) && v.card.total === 3 && /3 of 3/.test(done.en) && /Reward ready/i.test(done.en), `[helper: owner closes; visits on two later days] new member can join: ${late.b.eligible} (${late.b.eligibility ?? late.b.error}); ledger ${v.card.total}/3; reward ${v.rewards.map(r => r.status)}`);
    console.log('   TEXT-10b', a.en.slice(0, 600));
    // Journey 11: redemption after closure, member and reception screens
    const rid = v.rewards[0]?.id;
    let m = await L.open('closeM', `/member/rewards/items/${rid}`); await m.waitForTimeout(2500); await shot(m, 'K11a-member-reward-after-closure-en-390', 'Journey 11. Gloria: her reward, after the campaign closed to new members');
    await L.go(m, `/member/rewards/items/${rid}/code`); await m.waitForTimeout(4000); const tc = await T(m); await shot(m, 'K11b-member-reward-code-en-390', 'Journey 11. Gloria shows her code');
    let code = (tc.match(/\b(\d{3})\s?(\d{3})\b/) || []).slice(1).join('');
    if (!code) { console.log('   TEXT-code', tc.slice(0, 500)); }
    const desk = await L.open('desk', `/owner/rewards/${d.gyms.close}/redeem`); await L.waitText(desk, /Redeem a reward/); await L.tap(desk, /^Type the code/, 1500);
    await shot(desk, 'K11c-reception-type-code-en-390', 'Journey 11. Reception: type the member\'s code');
    let viaApp = false;
    if (code) { await L.fillAll(desk, [code]); await L.tap(desk, /^(Check|Check code|Check the code|Validate|Continue|Find)/, 3500); const tv = await T(desk); await shot(desk, 'K11d-reception-reward-found-en-390', 'Journey 11. Reception: the reward and the member, before handing it over'); console.log('   TEXT-11d', tv.slice(0, 700));
      await L.scroll(desk, 600); await L.tap(desk, /^(Confirm|Give|Hand over|Reward given|Mark as|Redeem)/i, 3500); await L.tap(desk, /^(Confirm|Yes)/i, 3000); const td = await T(desk); await shot(desk, 'K11e-reception-redeemed-en-390', 'Journey 11. Reception: reward handed over'); console.log('   TEXT-11e', td.slice(0, 500)); }
    let rw = world('rewards', { who: 'closeM', c: 'close' }); viaApp = rw[0]?.status === 'redeemed';
    if (!viaApp) { await dump(desk, 'J11'); }
    await desk.context().close(); await m.context().close();
    const after = await both('closeM', `/member/rewards/items/${rid}`, 'K11f-member-reward-used', 'Journey 11. Gloria: the reward now shows as used', /./);
    check('J11', 'Redemption after closure through the member and reception screens', viaApp, `reward ${rw[0]?.status}; code read from the member screen: ${Boolean(code)}`);
  }
  // ── Journey 12: FitFlex ends a campaign; an earned reward stays protected and can still be collected ───────────
  if (run('12')) {
    const e = d.e.termM; const rid = world('rewards', { who: 'termM', c: 'term' })[0]?.id;
    await both('termM', cardPage(e), 'K12a-member-before-termination', 'Journey 12. Hamisi: reward ready, campaign running', /Reward ready|qualifying/);
    world('terminate', { proposeOnly: true });
    const rv = await both('owner', OC('term'), 'K12b-owner-under-review', 'Journey 12 / D-R132. Owner while FitFlex reviews the campaign: neutral note only', /Two visits/);
    const mrv = await L.open('manager', OC('term')); await L.waitText(mrv, /Two visits/); const tmr = await T(mrv); await shot(mrv, 'K12b-manager-under-review-en-390', 'D-R132. Manager sees the same neutral note'); await mrv.context().close();
    const tr = world('approveTermination');
    const a = await both('termM', cardPage(e), 'K12c-member-after-termination', 'Journey 12. After FitFlex ended the campaign: the earned reward is still his', /Reward|qualifying|ended/);
    const ow = await both('owner', OC('term'), 'K12d-owner-terminated', 'D-R133. Owner: campaign ended by FitFlex, what is still owed', /Two visits/);
    const list = await L.open('owner', `/owner/rewards/${d.gyms.term}/campaigns`); await list.waitForTimeout(3000); const tl = await T(list); await shot(list, 'K12e-owner-list-terminated-en-390', 'D-R133. Owner list: the ended campaign is not under current campaigns'); await list.context().close();
    const code = await L.api('termM', 'POST', `/me/loyalty/rewards/${rid}/code`, {});
    const m = await L.open('termM', `/member/rewards/items/${rid}/code`); await m.waitForTimeout(4000); const tc = await T(m); await shot(m, 'K12f-member-code-after-termination-en-390', 'Journey 12. Hamisi can still open his code'); await m.context().close();
    check('J12', 'Earned reward is protected after termination', tr.terminated && /Reward ready|ready until/i.test(a.en) && code.s < 300 && /\d{3}\s?\d{3}/.test(tc), `[helper: Reviewer A proposes, Reviewer B approves] campaign ${tr.status}; code request ${code.s}`);
    const leak = /partner_breach|Rewards refused|refused rewards|Reviewer|fraud/i;
    check('D-R132', 'Owner and manager see only the neutral review note while a termination is proposed', /FitFlex is reviewing this campaign/i.test(rv.en) && /FitFlex is reviewing this campaign/i.test(tmr) && !leak.test(rv.en) && !leak.test(tmr), `note on owner screen: ${/FitFlex is reviewing this campaign/i.test(rv.en)}; on manager screen: ${/FitFlex is reviewing this campaign/i.test(tmr)} (this backend is release-candidate; the flag comes with functions#504)`);
    check('D-R133', 'Terminated campaign: one status, no "Ending", owed rewards visible', /Ended by FitFlex/.test(ow.en) && !/\bEnding\b/.test(ow.en) && /still owed|Rewards still/i.test(ow.en), `list text: ${tl.slice(0, 160)}`);
    console.log('   TEXT-12c', a.en.slice(0, 700)); console.log('   TEXT-12b', rv.en.slice(0, 700)); console.log('   TEXT-12d', ow.en.slice(0, 900));
  }
  // ── Journey 14: a notice's read mark belongs to the person ─────────────────────────────────────────────────────
  if (run('14')) {
    const N = `/owner/rewards/${d.gyms.stock}/campaigns/notices`;
    let o = await L.open('owner', N); await o.waitForTimeout(3000); const o1 = await T(o); await shot(o, 'K14a-owner-notices-unread-en-390', 'Journey 14. Owner: unread notices');
    const api0 = (await L.api('manager', 'GET', `/owner/loyalty/gyms/${d.gyms.stock}/campaign-notices`)).b.notices || [];
    await L.tap(o, /stock|reward|Three visits/i, 3000); await o.waitForTimeout(1500); await L.go(o, N); await o.waitForTimeout(2500); const o2 = await T(o); await shot(o, 'K14b-owner-notices-after-reading-en-390', 'Journey 14. Owner after opening one'); await o.context().close();
    const m = await L.open('manager', N); await m.waitForTimeout(3000); const m1 = await T(m); await shot(m, 'K14c-manager-notices-still-unread-en-390', 'Journey 14. Manager: the same notices are still unread for him'); await m.context().close();
    const un = t => Number((t.match(/(\d+) unread/) || [])[1]);
    const apiO = (await L.api('owner', 'GET', `/owner/loyalty/gyms/${d.gyms.stock}/campaign-notices`)).b.notices || []; const apiM = (await L.api('manager', 'GET', `/owner/loyalty/gyms/${d.gyms.stock}/campaign-notices`)).b.notices || [];
    check('J14', 'Notice read status is independent for owner and manager', un(o1) > 0 && un(o2) < un(o1) && un(m1) === apiM.filter(n => !n.readAt && !n.read).length && un(m1) > 0, `owner unread ${un(o1)} → ${un(o2)}; manager unread ${un(m1)}; server: owner read ${apiO.filter(n => n.readAt || n.read).length}, manager read ${apiM.filter(n => n.readAt || n.read).length} of ${api0.length}`);
    console.log('   TEXT-14', o1.slice(0, 500));
  }
  // ── Journey 15: a stale edit, and two people acting at once ───────────────────────────────────────────────────
  if (run('15')) {
    const base = `/owner/loyalty/gyms/${d.gyms.draft}/campaigns/${d.c.draft}`;
    const p = await L.open('owner', `/owner/rewards/${d.gyms.draft}/campaigns/c/${d.c.draft}/edit`); await L.waitText(p, /Basics|Edit campaign/i); await p.waitForTimeout(1500);
    const c = (await L.api('manager', 'GET', base)).b.campaign;
    const other = await L.api('manager', 'PUT', `${base}/draft`, { version: c.version, name: { en: 'Weekend warm-up (changed by the manager)', sw: 'Mazoezi ya wikendi (imebadilishwa)' } });
    await L.fillAll(p, ['Weekend warm-up (my edit)']); await L.tap(p, /^Save/, 3500); const t = await T(p); await shot(p, 'K15a-owner-stale-edit-en-390', 'Journey 15. Owner saves over a draft the manager changed: nothing is overwritten');
    const now = (await L.api('owner', 'GET', base)).b.campaign;
    check('J15a', 'A stale edit in the app is refused and the newer version is kept', other.s === 200 && /changed|newer|latest|someone/i.test(t) && /changed by the manager/.test(now.openTerms?.name?.en ?? now.termsVersions?.at(-1)?.name?.en ?? ''), `manager save ${other.s}; server name now "${now.openTerms?.name?.en ?? ''}"`);
    console.log('   TEXT-15', t.slice(0, 600)); await p.context().close();
    const s = (await L.api('owner', 'GET', `/owner/loyalty/gyms/${d.gyms.rev}/campaigns/${d.c.rev}`)).b.campaign; const body = { version: s.version, reasonCategory: 'staffing_issue', reason: 'Short of staff today' };
    const [a, b] = await Promise.all([L.api('owner', 'POST', `/owner/loyalty/gyms/${d.gyms.rev}/campaigns/${d.c.rev}/pause`, body), L.api('manager', 'POST', `/owner/loyalty/gyms/${d.gyms.rev}/campaigns/${d.c.rev}/pause`, body)]);
    const q = await L.open('manager', OC('rev')); await L.waitText(q, /Five visits/); const tq = await T(q); await shot(q, 'K15b-manager-after-concurrent-pause-en-390', 'Journey 15. Two people paused at the same moment: one pause, shown once'); await q.context().close();
    check('J15b', 'Concurrent operations: one succeeds, one is refused, the screen shows one state', [a.s, b.s].sort().join() === '200,409' && /Paused by your gym/.test(tq), `answers ${a.s} and ${b.s} ${a.b.error ?? b.b.error ?? ''}`);
  }
  // ── Journey 13: a permission is removed while the person is signed in ─────────────────────────────────────────
  if (run('13')) {
    const p = await L.open('manager', `/owner/rewards/${d.gyms.demo}/campaigns`); await L.waitText(p, /Eight visits/); await shot(p, 'K13a-manager-before-revocation-en-390', 'Journey 13. Manager signed in, campaigns open');
    const r = await L.open('desk', `/owner/rewards/${d.gyms.demo}/redeem`); await L.waitText(r, /Redeem a reward/); await shot(r, 'K13b-reception-before-revocation-en-390', 'Journey 13. Reception signed in, redeem screen open');
    world('acl', { who: 'manager', permissions: ['checkins'] }); world('acl', { who: 'desk', permissions: ['checkins'] });
    await L.go(p, OC('demo')); await p.waitForTimeout(3500); const t1 = await T(p); await shot(p, 'K13c-manager-after-revocation-en-390', 'Journey 13. Same session after the owner removed campaign management');
    const apiM = await L.api('manager', 'GET', `/owner/loyalty/gyms/${d.gyms.demo}/campaigns`);
    await L.tap(r, /^Type the code/, 1200); await L.fillAll(r, ['123456']); await L.tap(r, /^(Check|Check code|Check the code|Validate|Continue|Find)/, 3500); const t2 = await T(r); await shot(r, 'K13d-reception-after-revocation-en-390', 'Journey 13. Reception, same session, after redeeming was removed');
    const apiD = await L.api('desk', 'GET', `/owner/loyalty/gyms/${d.gyms.demo}/redemptions?limit=1`);
    const r2 = await L.open('desk', `/owner/rewards/${d.gyms.demo}/redeem`); await r2.waitForTimeout(3500); const t3 = await T(r2); await shot(r2, 'K13e-reception-direct-link-refused-en-390', 'Journey 13 / D-R130. Opening the redeem screen by its address: no-permission screen, no camera, no code box');
    check('J13', 'Permission revocation takes effect on an existing session', apiM.s === 403 && apiD.s === 403 && !/Eight visits, one free massage Free 30-minute/.test(t1) && /permission|not allowed|access|cannot/i.test(t1) && /permission|access/i.test(t2 + t3), `[helper removes the permissions] server: manager ${apiM.s}, reception ${apiD.s}`);
    check('D-R130', 'Unauthorised user cannot open the working redeem screen by direct navigation', /permission|access/i.test(t3) && !/Type the code|Scan QR/.test(t3), `screen: ${t3.slice(0, 140)}`);
    console.log('   TEXT-13c', t1.slice(0, 400)); console.log('   TEXT-13d', t2.slice(0, 400)); console.log('   TEXT-13e', t3.slice(0, 400));
    await p.context().close(); await r.context().close(); await r2.context().close();
    world('acl', { who: 'manager', permissions: ['checkins', 'loyalty_manage'] }); world('acl', { who: 'desk', permissions: ['checkins', 'loyalty_redeem'] });
  }
  fs.writeFileSync(`${S}/m75-evidence/m75d135_results_${only.join('_')}.json`, JSON.stringify({ at: new Date().toISOString(), results, shots }, null, 1));
  console.log(`\n${results.filter(r => r.ok).length} passed, ${results.filter(r => !r.ok).length} failed`);
  await L.close();
})().catch(async e => { console.log('DRIVER ERROR', e.stack?.slice(0, 600)); fs.writeFileSync(`${S}/m75-evidence/m75d135_results_${only.join('_')}_partial.json`, JSON.stringify({ results, shots }, null, 1)); await L.close(); process.exit(1); });
