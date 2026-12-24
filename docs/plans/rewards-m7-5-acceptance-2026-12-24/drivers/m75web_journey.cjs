// M7-5 FLUTTER WEB SIMULATION: the app's web build in a desktop browser at phone size, against the real backend on an
// isolated database with synthetic people. NOT a phone, NOT the iOS Simulator. FitFlex reviewer decisions and the clock
// jump are made through the real admin API (the reviewer screens are portal-only and are covered by the portal's own tests).
const L = require('./m75web_lib.cjs'); const fs = require('fs');
const G = L.d.gym, C = `/owner/loyalty/gyms/${G}/campaigns`, AC = '/admin/loyalty/campaigns';
const results = []; const shots = [];
const check = (id, title, ok, detail = '') => { results.push({ id, title, ok: !!ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'} ${id} ${title}${detail ? ' — ' + detail : ''}`); };
const shot = async (p, n, caption) => { shots.push({ file: await L.shot(p, n), caption }); };
const fail = async (p, n) => { console.log('   CTRL', (await L.controls(p)).replace(/Go to step\s*/g, '').slice(0, 900)); console.log('   TEXT', (await L.text(p)).slice(0, 900)); console.log('   ERR', p.errors.filter(e => !/\/me\//.test(e)).slice(-4).join('; ')); await L.shot(p, 'zz-fail-' + n); };
const only = (process.argv[2] || 'all').split(',');
const run = n => only.includes('all') || only.includes(n);
const state = fs.existsSync(L.OUT + '/../m75web_state.json') ? JSON.parse(fs.readFileSync(L.OUT + '/../m75web_state.json')) : {};
const save = () => fs.writeFileSync(L.OUT + '/../m75web_state.json', JSON.stringify(state));
const camp = async id => (await L.api('owner', 'GET', `${C}/${id}`)).b.campaign;
const BI = (en, sw) => ({ en, sw });

(async () => {
  if (run('A')) { // ── manager creates a campaign in the app and hands it to the owner
    const p = await L.open('manager', `/owner/rewards/${G}/campaigns`);
    await shot(p, 'A01-manager-dashboard-empty-en-390', 'Manager: campaign area, nothing yet');
    await L.tap(p, /Create a campaign/); await L.tap(p, /Welcome back\. 4 visits/); await shot(p, 'A02-wizard-step1-start-en-390', 'Wizard step 1: objective and template');
    await L.tap(p, /^Continue$/);
    await L.fillAll(p, ['Welcome back card', 'Kadi ya karibu tena', 'Four visits in two months earn a smoothie.', 'Ziara nne ndani ya miezi miwili zinakupa smoothie.']); await shot(p, 'A03-wizard-step2-basics-en-390', 'Wizard step 2: name and description, English and Swahili');
    await L.tap(p, /^Continue$/); await L.tap(p, /^Both\./); await shot(p, 'A04-wizard-step3-audience-en-390', 'Wizard step 3: who can join, welcome stamps');
    await L.tap(p, /^Continue$/);
    await L.fillAll(p, ['4', 'Free smoothie', 'Smoothie ya bure', 'One 300 ml fruit smoothie.', 'Smoothie moja ya matunda ya ml 300.', '30']);
    await L.fillLast(p, ['One reward per member. No cash value.', 'Zawadi moja kwa kila mwanachama. Haina thamani ya fedha.']);
    await p.waitForTimeout(900); await shot(p, 'A05b-wizard-step4-conditions-en-390', 'Wizard step 4: conditions, English and Swahili'); await L.scroll(p, -900); await shot(p, 'A05-wizard-step4-reward-en-390', 'Wizard step 4: stamps and reward'); await L.scroll(p, 900);
    await L.tap(p, /^Continue$/); await L.fillAll(p, ['20', '4000']); await shot(p, 'A06-wizard-step5-stock-dates-en-390', 'Wizard step 5: stock, dates, cost');
    await L.scroll(p, 600); await shot(p, 'A07-wizard-step5-cost-plan-en-390', 'Wizard step 5: cost planning aid');
    await L.tap(p, /^Continue$/, 3500);
    const ready = await L.waitText(p, /Ready to send\?/); await shot(p, 'A08-wizard-step6-preview-en-390', 'Wizard step 6: server check and member preview');
    await L.tap(p, /^Swahili$/); await shot(p, 'A09-wizard-step6-preview-sw-390', 'Wizard step 6: member preview in Swahili'); await L.tap(p, /^English$/);
    await L.tap(p, /Continue to review and send/, 3500);
    const list = (await L.api('manager', 'GET', C)).b; const mine = (list.campaigns || list.items || []).find(c => /Welcome back card/.test(JSON.stringify(c)));
    state.c1 = mine?.id; save();
    check('FW-1', 'Manager creates campaign on mobile (wizard, 6 steps, saved as draft)', ready && mine?.status === 'draft', `server status ${mine?.status}`);
    const noSubmit = !(await L.has(p, /Send to FitFlex/)); await shot(p, 'A10-manager-draft-handover-en-390', 'Manager: draft, can only send to the owner');
    await L.fillAll(p, ['Ready for you to check and send.']); await L.tap(p, /Send to the owner/, 3000);
    const ho = (await L.api('owner', 'GET', `${C}/${state.c1}/handover`)).b.handover?.current;
    check('FW-2a', 'Manager hands over to the owner; manager has no submit control', ho?.status === 'ready' && noSubmit, `handover ${ho?.status}`);
    if (ho?.status !== 'ready') await fail(p, 'A'); else await shot(p, 'A11-manager-handover-sent-en-390', 'Manager: waiting for the owner');
    await p.context().close();
  }
  if (run('B')) { // ── owner returns it, manager sees why and sends again, owner submits
    let p = await L.open('owner', `/owner/rewards/${G}/campaigns`);
    await shot(p, 'B01-owner-dashboard-handover-waiting-en-390', 'Owner: dashboard with a campaign waiting for them');
    await L.go(p, `/owner/rewards/${G}/campaigns/c/${state.c1}`); await L.waitText(p, /Welcome back card/);
    const sees = await L.has(p, /Ready for you to check and send/);
    await shot(p, 'B02-owner-campaign-handover-en-390', 'Owner: handover from the manager, with the note');
    await L.fillAll(p, ['Please say the smoothie size on the card.']); await L.tap(p, /Send back to the manager/, 3000);
    let ho = (await L.api('owner', 'GET', `${C}/${state.c1}/handover`)).b.handover;
    const returned = (ho?.current?.status ?? ho?.history?.[0]?.status) === 'returned';
    check('FW-2', 'Owner receives it (shown here in the app; the portal view is covered by the portal tests)', sees);
    check('FW-3', 'Owner returns it with a reason', returned, `handover ${ho?.current?.status ?? ho?.history?.[0]?.status}`);
    if (!returned) await fail(p, 'B3'); else await shot(p, 'B03-owner-returned-en-390', 'Owner: sent back to the manager');
    await p.context().close();
    p = await L.open('manager', `/owner/rewards/${G}/campaigns/c/${state.c1}`); await L.waitText(p, /Welcome back card/);
    const why = await L.has(p, /smoothie size on the card/); await shot(p, 'B04-manager-sees-return-reason-en-390', 'Manager: the owner sent it back, with the reason');
    await L.tap(p, /Edit draft/, 3500); const inEdit = await L.waitText(p, /Step \d of 6/);
    await shot(p, 'B05-manager-edit-draft-en-390', 'Manager: correcting the draft');
    await L.tap(p, /Save and exit/, 3500);
    await L.go(p, `/owner/rewards/${G}/campaigns/c/${state.c1}`); await L.waitText(p, /Welcome back card/);
    await L.fillAll(p, ['Size added to the reward details.']); await L.tap(p, /Send to the owner/, 3000);
    ho = (await L.api('owner', 'GET', `${C}/${state.c1}/handover`)).b.handover;
    check('FW-4', 'Manager sees the reason, corrects on mobile and hands over again', why && inEdit && ho?.current?.status === 'ready', `reason shown ${why}, editor opened ${inEdit}, handover ${ho?.current?.status}`);
    if (ho?.current?.status !== 'ready') await fail(p, 'B4');
    await p.context().close();
    p = await L.open('owner', `/owner/rewards/${G}/campaigns/c/${state.c1}`); await L.waitText(p, /Welcome back card/);
    await L.tap(p, /Send to FitFlex for review/, 2500); await shot(p, 'B06-owner-submit-confirm-en-390', 'Owner: confirm sending to FitFlex');
    console.log('   CTRL-submit', (await L.controls(p)).slice(0, 600));
    if (!(await L.tap(p, /^(Yes, send|Send to FitFlex|Send|Confirm)/, 3500))) await L.tap(p, /Send to FitFlex/, 3500);
    let c = await camp(state.c1);
    check('FW-5', 'Owner submits on mobile', c?.status === 'pending_approval', `server status ${c?.status}`);
    if (c?.status !== 'pending_approval') await fail(p, 'B5'); else await shot(p, 'B07-owner-with-fitflex-en-390', 'Owner: campaign is with FitFlex');
    await p.context().close();
  }
  if (run('C')) { // ── FitFlex rejects (admin API); owner sees why, corrects and resubmits in the app; the same reviewer approves (admin API)
    let c = await camp(state.c1);
    const rj = await L.api('adminA', 'POST', `${AC}/${state.c1}/reject`, { version: c.version, reason: 'Conditions need one more detail.', requiredChanges: [{ field: 'terms', message: 'Say how many smoothies are available each day.' }], internalNote: 'INTERNAL-ONLY reviewer note' });
    let p = await L.open('owner', `/owner/rewards/${G}/campaigns/c/${state.c1}`); await L.waitText(p, /Welcome back card/);
    const sees = await L.has(p, /how many smoothies are available each day/i);
    check('FW-6', 'FitFlex rejects (decision made through the admin API); the owner reads the reason in the app', rj.s < 300 && sees && !(await L.has(p, /INTERNAL-ONLY/)), `reject ${rj.s}, required change shown ${sees}, internal note hidden ${!(await L.has(p, /INTERNAL-ONLY/))}`);
    await shot(p, 'C01-owner-rejected-with-reason-en-390', 'Owner: FitFlex sent it back, with the reason'); if (!sees) await fail(p, 'C6');
    await L.tap(p, /Edit draft/, 3500); await L.waitText(p, /Step \d of 6/); await L.tap(p, /Save and exit/, 3500);
    await L.go(p, `/owner/rewards/${G}/campaigns/c/${state.c1}`); await L.waitText(p, /Welcome back card/);
    await L.tap(p, /Send to FitFlex for review/, 2500); console.log('   CTRL-resubmit', (await L.controls(p)).slice(0, 500));
    if (!(await L.tap(p, /^(Yes, send|Send|Confirm)/, 3500))) await L.tap(p, /Send to FitFlex/, 3500);
    c = await camp(state.c1);
    check('FW-7', 'Owner corrects and resubmits on mobile', c?.status === 'pending_approval', `server status ${c?.status}`); if (c?.status !== 'pending_approval') await fail(p, 'C7');
    const ap = await L.api('adminA', 'POST', `${AC}/${state.c1}/approve`, { version: c.version, passExposureAcknowledged: true, passExposureNote: 'simulation: Pass reach reviewed' });
    await L.go(p, `/owner/rewards/${G}/campaigns`); await L.waitText(p, /Welcome back card/); await p.waitForTimeout(1500);
    await shot(p, 'C02-owner-dashboard-approved-scheduled-en-390', 'Owner: approved, waiting for its first day');
    const ok8 = ap.s < 300 && (await L.has(p, /Scheduled|Approved|Starts|Starting/i)); check('FW-8', 'Same eligible reviewer approves (admin API); the owner sees it approved in the app', ok8, `approve ${ap.s} ${ap.b.error ?? ''}`); if (!ok8) await fail(p, 'C8');
    await p.context().close();
  }
  const G2 = L.d.gym2, C2 = `/owner/loyalty/gyms/${G2}/campaigns`;
  const camp2 = async id => (await L.api('owner', 'GET', `${C2}/${id}`)).b.campaign;
  if (run('D')) { // ── a campaign at the owner's second gym that starts within seconds (owner + reviewer through the API), so the rest can run on a live campaign
    const startAt = new Date(Date.now() + 9000);
    let r = await L.api('owner', 'POST', C2, { name: BI('Smoothie stamps', 'Mihuri ya smoothie'), description: BI('A stamp for every visit.', 'Muhuri kwa kila ziara.'), rewardName: BI('Free smoothie', 'Smoothie ya bure'),
      rewardDescription: BI('One 300 ml fruit smoothie.', 'Smoothie moja ya matunda ya ml 300.'), terms: BI('One reward per member. No cash value.', 'Zawadi moja kwa kila mwanachama. Haina thamani ya fedha.'),
      stampsRequired: 3, rewardValidityDays: 30, inventoryTotal: 5, estimatedCostTzs: 4000, startsAt: startAt.toISOString(), endsAt: new Date(Date.now() + 40 * 86400000).toISOString().slice(0, 10),
      eligibleCategories: ['direct', 'platform_pass'], passVisitsRequired: 2, passWindowDays: 30, welcomeCredits: 1, objective: 'retention' });
    state.c2 = r.b.campaign?.id; save();
    r = await L.api('owner', 'POST', `${C2}/${state.c2}/submit`, { version: r.b.campaign?.version }); const sub = r.s + ' ' + (r.b.error ?? '');
    r = await L.api('adminA', 'POST', `${AC}/${state.c2}/approve`, { version: r.b.campaign?.version, passExposureAcknowledged: true, passExposureNote: 'simulation: Pass reach reviewed' }); const apr = r.s + ' ' + (r.b.error ?? '');
    await L.sleep(Math.max(0, +startAt - Date.now()) + 1500);
    const lr = await L.api('adminA', 'POST', '/admin/loyalty/lifecycle/run', {});
    const c = await camp2(state.c2);
    const p = await L.open('owner', `/owner/rewards/${G2}/campaigns`); const seen = await L.waitText(p, /Smoothie stamps/);
    check('FW-9', 'Campaign activates (lifecycle job through the admin API); the owner sees it running in the app', c?.status === 'active' && seen && (await L.has(p, /Running|Active|Live/i)), `server status ${c?.status}; submit ${sub}; approve ${apr}; lifecycle ${lr.s}`);
    await shot(p, 'D01-owner-dashboard-running-en-390', 'Owner: a running campaign on the dashboard');
    await p.context().close();
  }
  if (run('E')) { // ── member joins in the app
    const p = await L.open('member', '/member/rewards'); await L.waitText(p, /Smoothie stamps|Rewards/);
    await shot(p, 'E01-member-rewards-home-en-390', 'Member: Rewards, a campaign they can join');
    console.log('   CTRL-E1', (await L.controls(p)).slice(0, 600));
    await L.go(p, `/member/rewards/campaigns/${state.c2}`); await L.waitText(p, /Smoothie stamps/);
    await shot(p, 'E02-member-campaign-before-joining-en-390', 'Member: campaign page before joining');
    console.log('   CTRL-E2', (await L.controls(p)).slice(0, 700)); await L.scroll(p, 900); console.log('   CTRL-E2b', (await L.controls(p)).slice(0, 700)); console.log('   TEXT-E2b', (await L.text(p)).slice(0, 900));
    await shot(p, 'E02b-member-campaign-terms-en-390', 'Member: rules and the join control');
    await L.tap(p, /I agree|I accept|agree to|I have read/i, 800); await L.tap(p, /^Join/, 3500); await L.tap(p, /^(Join|Yes|Confirm)/, 3000);
    const cards = (await L.api('member', 'GET', '/me/loyalty/cards')).b.cards || [];
    check('FW-10', 'Direct member joins through the app', cards.length === 1, `cards on the server ${cards.length}`);
    if (cards.length !== 1) await fail(p, 'E10'); else { state.card = cards[0].enrolmentId ?? cards[0].id; save(); await p.waitForTimeout(1500); await shot(p, 'E03-member-after-joining-en-390', 'Member: straight after joining'); await L.go(p, `/member/rewards/cards/${state.card}`); await L.waitText(p, /Smoothie stamps/); await shot(p, 'E04-member-card-en-390', 'Member: stamp card'); console.log('   TEXT-E4', (await L.text(p)).slice(0, 500)); }
    await p.context().close();
  }
  if (run('F')) { // ── manager pauses in the app; the owner sees the action item and resumes
    let p = await L.open('manager', `/owner/rewards/${G2}/campaigns/c/${state.c2}`); await L.waitText(p, /Smoothie stamps/);
    await shot(p, 'F01-manager-running-campaign-en-390', 'Manager: running campaign');
    await L.tap(p, /^Stock and actions/, 2500); await shot(p, 'F02-manager-stock-and-actions-en-390', 'Manager: reward stock counted once; only the owner can add stock');
    await L.scroll(p, 500); await L.tap(p, /Why are you pausing/, 1500); await L.tap(p, /^Equipment failure/, 1200);
    await L.type(p, /Explain in a few words/, 'The blender is broken today.'); await p.waitForTimeout(900); await shot(p, 'F03-manager-pause-form-en-390', 'Manager: pause with a reason');
    await L.tap(p, /^Pause the campaign/, 3500); await L.tap(p, /^(Pause|Yes|Confirm)/, 2500);
    let c = await camp2(state.c2);
    check('FW-19', 'Manager pauses campaign on mobile', c?.status === 'paused', `server status ${c?.status}`); if (c?.status !== 'paused') await fail(p, 'F19'); else { await L.go(p, `/owner/rewards/${G2}/campaigns/c/${state.c2}`); await L.waitText(p, /Paused/); await shot(p, 'F04-manager-paused-en-390', 'Manager: paused; the owner is told'); }
    await p.context().close();
    p = await L.open('member', `/member/rewards/cards/${state.card}`); await L.waitText(p, /Free smoothie/); await shot(p, 'F05-member-card-while-paused-en-390', 'Member: card while the gym has paused'); console.log('   TEXT-F5', (await L.text(p)).slice(0, 420)); await p.context().close();
    p = await L.open('owner', `/owner/rewards/${G2}/campaigns`); await L.waitText(p, /Smoothie stamps/);
    await shot(p, 'F06-owner-dashboard-action-needed-en-390', 'Owner: dashboard after the manager paused');
    await L.go(p, `/owner/rewards/${G2}/campaigns/notices`); const sawNotice = await L.waitText(p, /paused/i);
    await shot(p, 'F07-owner-notices-en-390', 'Owner: notices, the manager paused the campaign');
    check('FW-20', 'Owner receives the action item in the app', sawNotice && (await L.has(p, /1 need(s)? action/i)), (await L.text(p)).match(/\d+ unread \d+ need action/)?.[0] ?? ''); if (!sawNotice) await fail(p, 'F20');
    await L.go(p, `/owner/rewards/${G2}/campaigns/c/${state.c2}`); await L.waitText(p, /Smoothie stamps/); await L.tap(p, /^Stock and actions/, 2500); await L.scroll(p, 500);
    console.log('   CTRL-F8', (await L.controls(p)).slice(0, 900));
    await shot(p, 'F08-owner-paused-actions-en-390', 'Owner: resume control');
    await L.tap(p, /^Resume/, 3500); await L.tap(p, /^(Resume|Yes|Confirm)/, 2500);
    c = await camp2(state.c2);
    check('FW-21', 'Owner resumes on mobile', c?.status === 'active', `server status ${c?.status}`); if (c?.status !== 'active') await fail(p, 'F21'); else { await L.go(p, `/owner/rewards/${G2}/campaigns/c/${state.c2}`); await L.waitText(p, /Running/); await shot(p, 'F09-owner-resumed-en-390', 'Owner: running again'); }
    await p.context().close();
  }
  if (run('G')) { // ── owner closes enrolment in the app; the member keeps the card; a new member is refused
    let p = await L.open('owner', `/owner/rewards/${G2}/campaigns/c/${state.c2}`); await L.waitText(p, /Smoothie stamps/);
    await L.tap(p, /^Stock and actions/, 2500); await L.scroll(p, 2000); await L.tap(p, /See what closing would do/, 3500);
    await shot(p, 'G01-owner-close-impact-en-390', 'Owner: what closing would do, before confirming'); await L.scroll(p, 2000);
    await L.tap(p, /Why are you closing it/, 1500); const opts = await L.controls(p); console.log('   CTRL-G1', opts.slice(0, 500)); const first = opts.split(' ¦ ').filter(x => x.startsWith('menuitem:') && !/Choose/.test(x))[0]?.slice(9);
    await L.tap(p, new RegExp('^' + first.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), 1200);
    await L.type(p, /Explain in a few words/, 'We are not taking new members on this card.'); await p.waitForTimeout(900);
    await L.tap(p, /I understand that closing/, 900); await shot(p, 'G01b-owner-close-confirm-en-390', 'Owner: reason and the permanent-change acknowledgement');
    await L.tap(p, /^Close to new members/, 3500); await L.tap(p, /^(Close|Yes|Confirm)/, 2500);
    let c = await camp2(state.c2); const closed = !!(c?.enrolmentClosedAt || c?.enrolmentClosed || /clos/.test(c?.displayStatus || ''));
    const lv = await L.api('late', 'GET', `/me/loyalty/campaigns/${state.c2}`); const lateJoin = await L.api('late', 'POST', `/me/loyalty/campaigns/${state.c2}/enrol`, { termsId: lv.b.campaign?.termsId ?? lv.b.campaign?.terms?.id, acceptTerms: true, consentVersion: 'loyalty-consent-draft-1', idempotencyKey: 'web-late-1' });
    check('FW-22', 'Enrolment closes (owner, on mobile)', closed || lateJoin.b.error === 'enrolment_closed', `server displayStatus ${c?.displayStatus}; a new join now answers ${lateJoin.s} ${lateJoin.b.error ?? ''}`);
    if (!(closed || lateJoin.b.error === 'enrolment_closed')) await fail(p, 'G22'); else { await L.go(p, `/owner/rewards/${G2}/campaigns/c/${state.c2}`); await L.waitText(p, /Smoothie stamps/); await shot(p, 'G02-owner-closed-to-new-members-en-390', 'Owner: closed to new members'); }
    await p.context().close();
    for (const lang of ['en', 'sw']) { p = await L.open('member', `/member/rewards/cards/${state.card}`, { lang }); await L.waitText(p, /smoothie/i); await shot(p, `G03-member-card-enrolment-closed-${lang}-390`, `Member (${lang}): card after enrolment closed, still collecting`); if (lang === 'en') { state.memberClosedText = (await L.text(p)).slice(0, 600); console.log('   TEXT-G3', state.memberClosedText); } await p.context().close(); }
    check('FW-23s', 'Existing member keeps the card after closure (on-screen state only; completing the card is covered by the service test)', /closed|no longer|new members/i.test(state.memberClosedText || ''), '');
    p = await L.open('late', `/member/rewards/campaigns/${state.c2}`); await p.waitForTimeout(3000); const lt = await L.text(p);
    await shot(p, 'G04-new-member-refused-en-390', 'A member who had not joined: no way to join'); console.log('   TEXT-G4', lt.slice(0, 600)); console.log('   CTRL-G4', (await L.controls(p)).slice(0, 400));
    check('FW-24', 'New enrolment is refused (no join control in the app; the server refuses too)', !/Join programme/.test(await L.controls(p)) && lateJoin.s >= 400, `server ${lateJoin.s} ${lateJoin.b.error ?? ''}`);
    await L.go(p, '/member/rewards'); await p.waitForTimeout(2500); await shot(p, 'G05-new-member-rewards-home-en-390', 'A member who had not joined: Rewards home after closure'); await p.context().close();
  }
  if (run('H')) { // ── separate staff permissions in the app
    let p = await L.open('desk', `/owner/rewards/${G2}/campaigns`); await p.waitForTimeout(3500); const dt = await L.text(p); console.log('   TEXT-H1', dt.slice(0, 500));
    await shot(p, 'H01-desk-staff-campaigns-refused-en-390', 'Redeem-only staff opening the campaign area');
    const deskApi = await L.api('desk', 'GET', C2);
    await L.go(p, `/owner/rewards?gym=${G2}`); await p.waitForTimeout(3000); console.log('   TEXT-H2', (await L.text(p)).slice(0, 500)); console.log('   CTRL-H2', (await L.controls(p)).slice(0, 500));
    await shot(p, 'H02-desk-staff-rewards-home-en-390', 'Redeem-only staff: Rewards home (give a reward, no campaign entry)');
    const deskHome = await L.controls(p);
    check('FW-28a', 'Redeem-only staff: no campaign management in the app, and the server refuses', deskApi.s === 403 && !/Create a campaign/.test(dt) && !/Campaigns/.test(deskHome), `server ${deskApi.s} ${deskApi.b.error ?? ''}`);
    await p.context().close();
    p = await L.open('manager', `/owner/rewards?gym=${G2}`); await p.waitForTimeout(3500); const mh = await L.controls(p); console.log('   CTRL-H3', mh.slice(0, 500));
    await shot(p, 'H03-manager-rewards-home-en-390', 'Manage-only staff: Rewards home (campaigns, no give-a-reward)');
    await L.go(p, `/owner/rewards/${G2}/redeem`); await p.waitForTimeout(3000); console.log('   TEXT-H4', (await L.text(p)).slice(0, 400));
    await shot(p, 'H04-manager-redeem-refused-en-390', 'Manage-only staff opening the redeem screen');
    const mgrApi = await L.api('manager', 'POST', `/owner/loyalty/gyms/${G2}/redemptions/validate`, { code: '000000' });
    check('FW-28b', 'Manage-only staff: no redeeming in the app, and the server refuses', mgrApi.s === 403, `server ${mgrApi.s} ${mgrApi.b.error ?? ''}`);
    await p.context().close();
  }
  if (run('I')) { // ── emergency termination: what the member and the gym see (decisions through the admin API, two administrators)
    let c = await camp2(state.c2);
    const prop = await L.api('adminA', 'POST', `${AC}/${state.c2}/termination`, { version: c.version, reasonCategory: 'partner_breach', reason: 'Rewards refused', explanation: 'Simulation: the gym refused rewards at the desk twice.' });
    let p = await L.open('member', `/member/rewards/cards/${state.card}`); await L.waitText(p, /smoothie/i); console.log('   TEXT-I1', (await L.text(p)).slice(0, 500));
    await shot(p, 'I01-member-card-under-review-en-390', 'Member: card while FitFlex reviews the campaign'); const under = await L.text(p); await p.context().close();
    p = await L.open('owner', `/owner/rewards/${G2}/campaigns/c/${state.c2}`); await L.waitText(p, /Smoothie stamps/); await shot(p, 'I02-owner-campaign-under-review-en-390', 'Owner: campaign while FitFlex reviews it'); console.log('   TEXT-I2', (await L.text(p)).slice(0, 500)); await p.context().close();
    const tv = (await L.api('adminA', 'GET', `${AC}/${state.c2}/termination`)).b.termination?.current; c = await camp2(state.c2);
    const body = () => ({ version: c.version, terminationId: tv?.id, impactFingerprint: tv?.impactFingerprint });
    const self = await L.api('adminA', 'POST', `${AC}/${state.c2}/termination/approve`, body()); c = await camp2(state.c2);
    const second = await L.api('adminB', 'POST', `${AC}/${state.c2}/termination/approve`, body());
    for (const lang of ['en', 'sw']) { p = await L.open('member', `/member/rewards/cards/${state.card}`, { lang }); await L.waitText(p, /smoothie/i); await shot(p, `I03-member-card-terminated-${lang}-390`, `Member (${lang}): card after FitFlex ended the campaign`); if (lang === 'en') { state.termText = (await L.text(p)).slice(0, 600); console.log('   TEXT-I3', state.termText); } await p.context().close(); }
    p = await L.open('owner', `/owner/rewards/${G2}/campaigns/c/${state.c2}`); await L.waitText(p, /Smoothie stamps/); await shot(p, 'I04-owner-campaign-terminated-en-390', 'Owner: campaign ended by FitFlex'); console.log('   TEXT-I4', (await L.text(p)).slice(0, 500)); await p.context().close();
    check('FW-26s', 'Emergency termination shown in the app: member sees "under review", then "ended" (two administrators through the admin API)', prop.s < 300 && self.s >= 400 && second.s < 300 && under !== state.termText, `propose ${prop.s}; proposer approves ${self.s} ${self.b.error ?? ''}; second administrator ${second.s} ${second.b.error ?? ''}`);
  }
  if (run('X')) { // ── sizes, dark mode and Swahili on the main partner and member screens (first gym: campaign c1; second gym: c2)
    const views = [['owner', `/owner/rewards/${G2}/campaigns`, 'owner-dashboard'], ['owner', `/owner/rewards/${G2}/campaigns/c/${state.c2}`, 'owner-campaign'], ['manager', `/owner/rewards/${G}/campaigns/new`, 'manager-wizard'], ['owner', `/owner/rewards/${G2}/campaigns/notices`, 'owner-notices'], ['member', `/member/rewards/cards/${state.card}`, 'member-card'], ['member', '/member/rewards', 'member-rewards-home']];
    const modes = [{ w: 320, h: 640, lang: 'en', scheme: 'light', tag: 'en-320' }, { w: 390, h: 844, lang: 'sw', scheme: 'light', tag: 'sw-390' }, { w: 390, h: 844, lang: 'en', scheme: 'dark', tag: 'en-390-dark' }, { w: 320, h: 640, lang: 'sw', scheme: 'dark', tag: 'sw-320-dark' }, { w: 820, h: 1180, lang: 'en', scheme: 'light', tag: 'en-tablet-820' }, { w: 430, h: 932, lang: 'sw', scheme: 'light', tag: 'sw-430' }];
    let n = 0, bad = [];
    for (const [who, to, name] of views) for (const m of modes) { const p = await L.open(who, to, m); await p.waitForTimeout(3500); const t = await L.text(p); if (t.replace(/[\s|]/g, '').length < 40) bad.push(`${name}-${m.tag}`); await shot(p, `X-${name}-${m.tag}`, `${name.replace(/-/g, ' ')} (${m.tag})`); n++; await p.context().close(); }
    check('FW-X', 'Main partner and member screens render at 320, 390, 430 and tablet widths, light and dark, English and Swahili (screenshots for review, not a judgement of layout quality)', bad.length === 0, `${n} screenshots; empty: ${bad.join(', ') || 'none'}`);
  }
  await L.close();
  fs.writeFileSync(L.OUT + '/../m75web_results_' + only.join('_') + '.json', JSON.stringify({ results, shots }));
})().catch(async e => { console.error(e); await L.close(); process.exit(1); });
