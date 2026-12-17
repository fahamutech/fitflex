#!/usr/bin/env node
// Builds social/v2/batch/2027-01..02.json: the eight approved pilot posts + the other 23 posts of the
// January–February 2027 calendar. Swahili is a Claude draft for native review.
'use strict';
const fs = require('fs');
const path = require('path');
const here = __dirname;
const pilot = JSON.parse(fs.readFileSync(path.join(here, '..', 'pilot', 'batch-pilot.json'), 'utf8'));
const cal = JSON.parse(fs.readFileSync(path.join(here, '..', 'plan', '2027-01..02-calendar.json'), 'utf8'));
const v1 = JSON.parse(fs.readFileSync('/Users/chollo/FitFlex/social-batches/2026-12-30_2027-02-28/batch.json', 'utf8')).posts;
const CAL = Object.fromEntries(cal.posts.map(p => [p.id, p]));
const SCR = n => `../assets/screens/${n}.png`;
const PH = n => `../../brand/photos/pexels-${n}.jpg`;
const DEMO = n => `/Users/chollo/FitFlex/AppDemo/${n}`;
const st = (sw, en, o = {}) => ({ type: 'statement', sw, en, ...o });
const frag = (icon, sw, en, o = {}) => ({ type: 'fragment', icon, sw, en, ...o });
const tip = (step, icon, sw, en, why, o = {}) => ({ type: 'tipcard', step, icon, sw, en, why, ...o });
const chat = (name, messages, o = {}) => ({ type: 'chat', name, status: 'online', messages, ...o });
const m = (from, text, time) => ({ from, text, time });
const note = text => ({ kind: 'note', text });
const cta = (kind, sw, en, o = {}) => ({ type: 'cta', cta: kind, theme: 'volt', sw, en, ...o });
const HT = { member: ['#FitFlexAfrica', '#MazoeziDar', '#FitnessTanzania'], gym: ['#FitFlexAfrica', '#GymOwnerTZ', '#BiasharaYaGym'], trainer: ['#FitFlexAfrica', '#PersonalTrainerTZ', '#CoachDar'], vendor: ['#FitFlexAfrica', '#BiasharaMtandaoni', '#FitnessGearTZ'], corporate: ['#FitFlexAfrica', '#WorkplaceWellness', '#HRTanzania'], all: ['#FitFlexAfrica', '#StartupTanzania', '#MazoeziDar'] };
const SERIES = { member: 'Tafuta · Find & train', gym: 'Gym bora · Run a better gym', trainer: 'Kuza biashara · Coach life', vendor: 'Duka · Marketplace', corporate: 'Team wellness', all: 'FitFlex Africa' };

// Reel helper: scenes as [seconds, card-or-clip]; sound cues and subtitles derive from the scenes.
function reel(list, cover, extra = {}) {
  let t = 0; const scenes = [], events = [], subs = [];
  for (const [dur, s] of list) {
    const t0 = +t.toFixed(2), t1 = +(t + dur).toFixed(2);
    const sc = s.clip ? { t0, t1, clip: s.clip, backdrop: s.backdrop } : { t0, t1, card: s, ...(s.zoom ? { zoom: true } : {}) };
    scenes.push(sc);
    if (t0 > 0) events.push({ type: 'whoosh', at: Math.max(0, t0 - 0.1) });
    const c = s.clip ? s.backdrop : s;
    if (c.type === 'chat') { (c.messages || []).filter(x => !x.kind).slice(-1).forEach(() => events.push({ type: 'ping', at: t0 + 0.3 })); if (c.caption) events.push({ type: 'thud', at: t0 + 1.2 }); }
    if (s.clip) events.push({ type: 'tap', at: t0 + 1.5 }, { type: 'tap', at: t0 + 3.5 });
    const text = c.type === 'chat' ? [...(c.messages || []).filter(x => !x.kind).slice(-1).map(x => x.text), c.caption].filter(Boolean).join(' ') : (c.sw || '');
    if (text) subs.push({ t0: +(t0 + 0.15).toFixed(2), t1: +(t1 - 0.15).toFixed(2), text: text.replace(/\*/g, '').replace(/\n/g, ' ') });
    t += dur;
  }
  return { cover, sound: { bpm: extra.bpm || 104, events }, scenes, subtitles: subs };
}

const NEW = {
  P01: {
    format: 'reel', reel_type: 'comedy', template: 'F_chat', objective: 'awareness', journey_stage: 'discover', publish_language: 'sw', production_state: 'motion_ready',
    preflight: { problem: 'Month-end means evenings of phoning members who say "nitakuja kesho"', feel: 'Tired recognition, then relief', value: 'Seeing that the real question is who is still coming', fitflex: 'QR check-ins and the dashboard show who came and when', action: 'Answer: how do you remind members?', save_share: 'share' },
    claims: ['C07', 'C14'],
    caption: { sw: 'Saa 3 usiku. Umeshika daftari, unampigia mwanachama wa 12… “Nitakuja kesho boss.” 😅\n\nKukumbusha kila mtu kwa simu kunachosha, na bado hujui nani anakuja kweli.\n\nKwenye FitFlex kila ziara inaingia kwa QR, na dashboard inakuonyesha nani amekuja na lini.\n\nWewe huwakumbushaje wanachama wako? Tuambie 👇',
      en: '9 pm. Notebook in hand, calling member number 12… “I’ll come tomorrow, boss.” 😅\n\nReminding everyone by phone is exhausting, and you still don’t know who is really coming.\n\nOn FitFlex every visit comes in by QR, and the dashboard shows who came and when.\n\nHow do you remind your members? Tell us 👇' },
    reel: reel([
      [2.6, st('Mwenye gym, bado unapiga simu kuwakumbusha wanachama *kulipa?*', 'Gym owners: still phoning members to remind them to pay?', { theme: 'ink', kicker: 'POV · Saa 3 usiku' })],
      [3.6, chat('Juma (mwanachama)', [m('me', 'Habari Juma, membership yako imeisha jana 🙏', '21:04'), m('them', 'Nitakuja kesho boss 👍', '21:30')])],
      [3.8, chat('Rehema (mwanachama)', [m('me', 'Rehema, tunakukumbuka gym 💪', '21:12'), m('them', 'Mwezi ujao nitarudi! 🙏', '21:41')], { caption: 'Simu 40 kila mwisho wa mwezi.', caption_en: '40 calls at every month-end.' })],
      [6.5, { clip: { src: DEMO('FitFlex_Owner_Demo_9x16.mp4'), from: 12.8, width: 520, y: 640 }, backdrop: { type: 'banner', theme: 'ink', sw: 'Angalau *jua* nani bado anakuja.', en: 'At least know who is still coming. (Sample data)' } }],
      [3.8, st('Kwenye FitFlex kila ziara inaingia kwa *QR*, na unaona nani amekuja.', 'On FitFlex every visit comes in by QR, and you see who came.', { theme: 'green' })],
      [3.4, cta('conversation', 'Wewe huwakumbushaje wanachama *wako?*', 'How do you remind your members? Tell us 👇')],
    ], chat('Juma (mwanachama)', [m('me', 'Membership yako imeisha jana 🙏', '21:04'), m('them', 'Nitakuja kesho boss 👍', '21:30')], { caption: '“Nitakuja kesho.” 😅', caption_en: 'Every gym owner has heard it.' })),
    production: { versions: { motion_ready: 'Rendered: chat scenes, real owner-app recording (sample data), original sound.' }, voiceover: { language: 'sw', lines: 'On-screen text only; optional owner voice for the last line.' }, music: 'Optional licensed track inside Instagram.' },
  },
  P06: {
    format: 'reel', reel_type: 'problem_solution', template: 'H_statement', objective: 'partner_leads', journey_stage: 'consider', publish_language: 'en', production_state: 'motion_ready',
    preflight: { problem: 'Office wellness fades by mid-January; nobody trains alone for long', feel: 'Team energy', value: 'An idea HR can run this month', fitflex: 'Company challenges with groups and a first-name leaderboard; company-covered gym access', action: 'Comment TEAM', save_share: 'share' },
    claims: ['C25', 'C27', 'C29', 'C34'], cta: { type: 'lead', keyword: 'TEAM' },
    caption: { en: 'January resolutions fade faster when you train alone. They last longer when the whole office is in it. 🏃🏾‍♀️🏃🏽\n\nWith a FitFlex company programme you can run a team challenge with groups and a leaderboard that shows first names only, and cover gym access for the staff you choose.\n\nRun a team in Dar es Salaam? Comment TEAM and we’ll send you how company programmes work.',
      sw: 'Maazimio ya Januari yanafifia haraka ukifanya mazoezi peke yako. Yanadumu ofisi nzima ikiwa ndani. 🏃🏾‍♀️🏃🏽\n\nKwa programu ya kampuni ya FitFlex mnaendesha challenge ya timu yenye vikundi na leaderboard ya majina ya kwanza tu, na kampuni inalipia gym ya wafanyakazi mnaowachagua.\n\nUna timu Dar es Salaam? Andika TEAM tukutumie jinsi programu ya kampuni inavyofanya kazi.' },
    reel: reel([
      [2.8, st('What if your next team challenge started *outside* the office?', '', { theme: 'volt' })],
      [3.6, chat('Team Ops (24)', [m('them', 'Who’s in for the January step challenge?', '08:02'), m('them', 'Me 🙋🏾‍♀️', '08:03'), m('them', 'Finance is going down 😤', '08:05')], { caption: 'Friendly rivalry beats a memo.', caption_en: 'Nobody skips when the team is watching.', sample: 'Fictional conversation' })],
      [3, frag('users', 'Groups for *every team.*', 'Sales vs finance vs operations.', { theme: 'ink' })],
      [3, frag('chart', 'A leaderboard with *first names* only.', 'Last initial, nothing more. Anyone can opt out.', { theme: 'ink' })],
      [3, frag('card', 'The company covers *gym access.*', 'You choose who is eligible and how much.', { theme: 'ink' })],
      [4, cta('lead', 'Run a team in Dar es Salaam? Comment', 'We’ll send you how company programmes work.', { keyword: 'TEAM' })],
    ], st('What if your next team challenge started *outside* the office?', 'Team wellness, January 2027', { theme: 'volt' })),
    production: { versions: { motion_ready: 'Rendered motion-graphics reel with original sound.' }, voiceover: { language: 'en', lines: 'Optional: read the five on-screen lines; professional tone.' } },
  },
  P07: {
    format: 'single', template: 'I_poster', objective: 'reach', journey_stage: 'discover', publish_language: 'sw', production_state: 'ready',
    preflight: { problem: 'Everyone has the friend who promised to start the gym together in January', feel: 'A laugh and a nudge', value: 'A reason to message that friend today', fitflex: 'None needed; the brand is the voice', action: 'Tag the friend', save_share: 'share' },
    claims: [], cta: { type: 'share' },
    caption: { sw: 'Kila mtu ana rafiki huyu. 😂\n“Januari tunaanza gym pamoja.” Leo ni tarehe 11.\n\nMtag, mpangeni siku moja wiki hii. Siku moja kwa wiki ni mwanzo.\n\nMtag hapa chini 👇', en: 'Everyone has this friend. 😂\n“We’re starting the gym together in January.” It’s the 11th today.\n\nTag them and pick one day this week. One day a week is a start.\n\nTag them below 👇' },
    slides: [{ type: 'poster', theme: 'volt', kicker: 'Januari 11', sw: 'Mtag yule rafiki aliyesema “tutaanza gym *Januari.*”', en: 'Tag the friend who said “we’ll start the gym in January.”', footer: 'Bado mnaweza. 😄', chrome: true }],
  },
  P08: {
    format: 'reel', reel_type: 'demo', template: 'C_demo', objective: 'partner_leads', journey_stage: 'consider', publish_language: 'sw', production_state: 'motion_ready',
    preflight: { problem: 'Plans sent as phone photos get lost or are unreadable', feel: 'Mild embarrassment, then pride', value: 'A cleaner way to deliver plans', fitflex: 'Plan builder with exercise library; client accepts; edits notify', action: 'Comment TRAINER', save_share: 'share' },
    claims: ['C18', 'C34'], cta: { type: 'lead', keyword: 'TRAINER' },
    caption: { sw: 'Coach, bado unatuma workout plan kwa picha? 📸\nMteja anaipoteza kwenye gallery, au haioni vizuri.\n\nKwenye FitFlex unajenga plan kutoka maktaba ya mazoezi au yako mwenyewe, mteja anaikubali kwanza, na ukibadilisha anajulishwa.\n\nWewe ni coach? Andika TRAINER tukutumie hatua za kujiunga kama trainer.',
      en: 'Coach, still sending workout plans as photos? 📸\nClients lose them in the gallery, or can’t read them.\n\nOn FitFlex you build the plan from the exercise library or your own, the client accepts it first, and edits notify them.\n\nAre you a coach? Comment TRAINER and we’ll send you the steps to join as a trainer.' },
    reel: reel([
      [3, chat('Mteja · Asha', [m('me', '📷 Plan ya wiki 1', '07:10'), m('them', 'Coach sioni vizuri, iko blurry 😅', '07:32')], { caption: 'Coach, bado unatuma plan kwa picha?', caption_en: 'Coach, still sending plans as photos?' })],
      [2.6, st('Picha inapotea kwenye *gallery.*', 'Photos get lost in the gallery.', { theme: 'fuel' })],
      [7, { clip: { src: DEMO('FitFlex_Trainer_Demo_9x16.mp4'), from: 13.5, width: 520, y: 640 }, backdrop: { type: 'banner', theme: 'ink', sw: 'Jenga plan kutoka *maktaba ya mazoezi.*', en: 'Build it from the exercise library. (Sample data)' } }],
      [3.6, frag('check', 'Mteja anaikubali kwanza.\nUkibadilisha, *anajulishwa.*', 'The client accepts it first. Edit it and they’re notified.', { theme: 'ink' })],
      [3.6, cta('lead', 'Wewe ni coach? Andika', 'We’ll send you the steps to join as a trainer.', { keyword: 'TRAINER' })],
    ], chat('Mteja · Asha', [m('me', '📷 Plan ya wiki 1', '07:10'), m('them', 'Coach sioni vizuri, iko blurry 😅', '07:32')], { caption: 'Coach, bado unatuma plan kwa picha?', caption_en: 'Still sending plans as photos?' })),
    production: { versions: { motion_ready: 'Rendered with the real trainer-app recording (sample data).' } },
  },
  P09: {
    format: 'carousel', template: 'B_versus', objective: 'partner_leads', journey_stage: 'consider', publish_language: 'sw', production_state: 'ready',
    preflight: { problem: 'Buyers who find a seller on Instagram can’t tell if they are real', feel: 'Seen; the seller knows this hesitation', value: 'Three questions every listing should answer', fitflex: 'Verified vendors; listings with photos, category, price and stock', action: 'Save it', save_share: 'save' },
    claims: ['C24'], cta: { type: 'save' },
    caption: { sw: 'Kwenye Instagram, mteja hakujui. Anaona picha, anatuma “bei?”, kisha anaondoka kwa sababu hana uhakika. 🤔\n\nKwenye FitFlex wauzaji wanathibitishwa kabla ya kuuza, na kila bidhaa ina picha, aina, bei na stoki iliyo wazi.\n\n📌 Hifadhi hii kabla ya kuorodhesha bidhaa yako ijayo.',
      en: 'On Instagram the buyer doesn’t know you. They see a photo, send “price?”, then leave because they aren’t sure. 🤔\n\nOn FitFlex vendors are verified before they sell, and every product shows its photos, category, price and stock.\n\n📌 Save this before you list your next product.' },
    slides: [
      st('Mteja akikupata Instagram, atajuaje anaweza *kukuamini?*', 'A buyer finds you on Instagram. How do they know they can trust you?', { theme: 'ink' }),
      { type: 'tips', theme: 'calm', title: 'Mnunuzi anajiuliza haya *3*', title_en: 'Every buyer silently asks three things', items: [{ icon: 'shield', sw: 'Huyu muuzaji ni wa kweli?', en: 'Is this seller real?' }, { icon: 'bag', sw: 'Bidhaa ni kama kwenye picha?', en: 'Is the product like the photo?' }, { icon: 'cash', sw: 'Bei ni ipi hasa?', en: 'What is the actual price?' }] },
      { type: 'versus', theme: 'ink', title: 'DM pekee vs *FitFlex*', left_label: 'DM pekee', left: ['Akaunti haijulikani', 'Picha bila maelezo', 'Bei: “DM”'], right_label: 'Kwenye FitFlex', right: ['Muuzaji amethibitishwa', 'Picha, aina na stoki', 'Bei imeandikwa'] },
      { type: 'phone', theme: 'ink', screen: SCR('vendor-a'), sw: 'Weka bidhaa mara moja, *wazi.*', en: 'List a product once, clearly.', callouts: [{ icon: 'bag', text: 'Picha za bidhaa' }, { icon: 'doc', text: 'Aina na maelezo' }, { icon: 'check', text: 'Bei na stoki' }] },
      cta('save', 'Hifadhi hii kabla ya kuorodhesha *bidhaa yako ijayo.*', 'Save this before you list your next product.'),
    ],
  },
  P10: {
    format: 'carousel', template: 'D_educational', objective: 'partner_leads', journey_stage: 'consider', publish_language: 'sw', production_state: 'ready',
    preflight: { problem: 'Owners don’t know what joining involves, so they don’t ask', feel: 'Clarity; it’s simpler than they thought', value: 'The four steps in one place', fitflex: 'Apply in the app, visit, KYC once, live on the map; members check in by QR', action: 'Comment PARTNER', save_share: 'save' },
    claims: ['C15', 'C09', 'C07', 'C34'], cta: { type: 'lead', keyword: 'PARTNER' },
    caption: { sw: '“Gym yangu inaingiaje FitFlex?” Jibu ni hatua 4. 👇\n\n1. Omba ndani ya app\n2. Tunatembelea gym yako\n3. Nyaraka za KYC, mara moja\n4. Gym yako inaonekana kwenye ramani, na wanachama wanaingia kwa QR\n\nUna gym Dar es Salaam? Andika PARTNER tukutumie maelezo ya kujiunga kama gym mshirika.',
      en: '“How does my gym join FitFlex?” Four steps. 👇\n\n1. Apply in the app\n2. We visit your gym\n3. KYC documents, once\n4. Your gym goes live on the map and members check in by QR\n\nOwn a gym in Dar es Salaam? Comment PARTNER and we’ll send you how partner gyms join.' },
    slides: [
      { type: 'photo', photo: PH('9545909'), kicker: 'Hatua 4 · 4 steps', sw: 'Unadhani kujiunga na FitFlex ni *makaratasi mengi?*', en: 'Think joining FitFlex means a pile of paperwork? Four steps.' },
      tip('1 / 4', 'phone', 'Omba ndani ya *app.*', 'Apply in the app.', 'Taarifa za gym yako, picha na masaa ya kazi.', { theme: 'ink' }),
      tip('2 / 4', 'pin', 'Tunatembelea *gym yako.*', 'We visit your gym.', 'Tunaangalia vifaa, huduma, jengo na wafanyakazi.', { theme: 'calm' }),
      tip('3 / 4', 'shield', 'Nyaraka za KYC, *mara moja.*', 'KYC documents, just once.', 'Baada ya hapo unapata beji ya uthibitisho.', { theme: 'ink' }),
      tip('4 / 4', 'qr', 'Gym yako inaonekana *kwenye ramani.*', 'Your gym goes live on the map.', 'Wanachama wanakuona na kuingia kwa QR mapokezi.', { theme: 'calm' }),
      cta('lead', 'Una gym Dar es Salaam? Andika', 'We’ll send you how partner gyms join FitFlex.', { keyword: 'PARTNER' }),
    ],
  },
  P11: {
    format: 'reel', reel_type: 'interview', template: 'G_story', objective: 'engagement', journey_stage: 'discover', publish_language: 'sw', production_state: 'storyboard',
    preflight: { problem: 'Mid-January honesty: most people have been less than they planned', feel: 'Laughing at themselves with everyone else', value: 'Permission to restart without guilt', fitflex: 'None in the edit; the brand asks the question', action: 'Comment how many times they went', save_share: 'share' },
    claims: [], cta: { type: 'conversation' },
    caption: { sw: 'Januari bado haijaisha. Gym inaendaje? 🎤\nTumeuliza mtaani. Majibu ni ya kweli kabisa 😂\n\nNa wewe je, umeenda mara ngapi mwezi huu? 👇', en: 'January isn’t over. How’s the gym going? 🎤\nWe asked on the street. The answers are very honest 😂\n\nAnd you: how many times have you been this month? 👇' },
    assets_required: ['Film 6–8 short street interviews in Dar es Salaam with signed consent', 'Caption is true only after filming'],
    slides: [st('Januari bado haijaisha. *Gym unaendaje?*', 'January isn’t over. How’s the gym going?', { theme: 'volt', kicker: 'Swali la mtaani · Street question' })],
    production: {
      format: 'Vox pop, 1080x1920, 25–35 s. Two people with a phone gimbal and a lapel mic in public places (Posta, Mlimani City walkway, a beach road). Everyone signs a short consent form before filming; no minors; blur anyone who didn’t consent.',
      script: [
        { t: '0–2', beat: 'Hook', line: 'Januari bado haijaisha. Gym inaendaje?', en: 'January isn’t over. How’s the gym going?' },
        { t: '2–25', beat: 'Answers', line: 'Swali 1: Ulisema utaanza gym Januari. Umeenda mara ngapi? · Swali 2: Kitu gani kinakuzuia zaidi? · Swali 3: Ungeenda mara ngapi kama gym iko karibu na kazini?', en: 'Q1: You said you’d start in January. How many times have you been? · Q2: What stops you most? · Q3: How often would you go if the gym were near work?' },
        { t: '25–30', beat: 'End', line: 'Na wewe je? Tuambie kwenye comments.', en: 'And you? Tell us in the comments.' },
      ],
      shot_list: ['Medium close-ups, eye level, natural light', 'Lower-third text: first name only, with consent', 'Cut on the funniest honest line; never script answers'],
      rules: 'Only real, unscripted answers from people who consented. No FitFlex claims in the edit. Do not show anyone in a negative way.',
    },
  },
  P12: {
    format: 'reel', reel_type: 'comedy', template: 'F_chat', objective: 'engagement', journey_stage: 'discover', publish_language: 'sw', production_state: 'motion_ready',
    preflight: { problem: 'Clients message trainers at all hours on their personal number', feel: 'Laugh of recognition', value: 'A shareable joke coaches send to clients', fitflex: 'In-app messaging keeps the trainer’s number private', action: 'Send it to your coach', save_share: 'share' },
    claims: ['C20'], cta: { type: 'share' },
    caption: { sw: 'Saa 5 usiku. “Coach naweza kula chipsi leo?” 🍟😂\nKila coach anaijua hii.\n\nKwenye FitFlex unaongea na wateja ndani ya app, na namba yako ya simu inabaki yako.\n\nMtumie coach wako hii 😂', en: '11 pm. “Coach, can I have chips today?” 🍟😂\nEvery coach knows this one.\n\nOn FitFlex you message clients inside the app, and your phone number stays yours.\n\nSend this to your coach 😂' },
    reel: reel([
      [2.6, st('Ni saa 5 usiku. Simu ya coach *bado inalia.*', '11 pm. The coach’s phone is still buzzing.', { theme: 'ink', kicker: 'POV' })],
      [3.4, chat('Mteja · Neema', [m('them', 'Coach naweza kula chipsi leo? 🍟', '22:58')])],
      [3.4, chat('Mteja · Neema', [m('them', 'Coach naweza kula chipsi leo? 🍟', '22:58'), m('them', 'Na soda moja tu? 🥤', '22:59')])],
      [3.8, chat('Mteja · Neema', [m('them', 'Coach naweza kula chipsi leo? 🍟', '22:58'), m('them', 'Na soda moja tu? 🥤', '22:59'), m('them', 'Coach umelala? 😅', '23:15'), m('me', 'Neema… ni saa 5 usiku 😴', '23:16')], { caption: 'Simu ya coach haina masaa ya kazi.', caption_en: 'A coach’s phone has no office hours.' })],
      [4, st('Kwenye FitFlex unaongea na wateja *ndani ya app.* Namba yako inabaki yako.', 'On FitFlex you message clients in the app. Your number stays yours.', { theme: 'green' })],
      [3.6, cta('share', 'Mtumie coach wako *hii* 😂', 'Send this to your coach.')],
    ], chat('Mteja · Neema', [m('them', 'Coach naweza kula chipsi leo? 🍟', '22:58'), m('them', 'Coach umelala? 😅', '23:15')], { caption: 'Saa 5 usiku. 😂', caption_en: '11 pm.' })),
    production: { versions: { motion_ready: 'Rendered chat animation with original sound.', skit: 'Optional: a trainer acting the 11 pm reactions (see P31 pack for the character style).' } },
  },
  P13: {
    format: 'carousel', template: 'C_demo', objective: 'partner_leads', journey_stage: 'consider', publish_language: 'sw', production_state: 'ready',
    preflight: { problem: 'Owners don’t see how members choose between gyms', feel: 'Curiosity about their own profile', value: 'What makes a profile get chosen', fitflex: 'Members see every partner gym in their tier, save favourites, read reviews', action: 'Answer: how many photos does your profile have?', save_share: 'save' },
    claims: ['C01', 'C10', 'C11'], cta: { type: 'conversation' },
    caption: { sw: 'Mwanachama mwenye FitFlex pass hatafuti gym Google. Anafungua daraja lake, anaangalia picha, anasoma reviews, kisha anahifadhi anazopenda. 👀\n\nProfile yako ndipo anapoamua: picha za kweli, masaa sahihi, huduma zilizoorodheshwa, na reviews za waliofanya mazoezi kwako.\n\nGym yako ina picha ngapi kwenye profile? 👇', en: 'A FitFlex pass holder doesn’t search Google for a gym. They open their tier, look at photos, read reviews and save the ones they like. 👀\n\nYour profile is where they decide: real photos, correct hours, amenities listed, and reviews from people who trained with you.\n\nHow many photos does your gym profile have? 👇' },
    slides: [
      { type: 'photo', photo: PH('4716814'), kicker: 'Gym bora', sw: 'Gym yako inaonekana kwa watu *wanaoitafuta?*', en: 'Can the people looking for a gym see yours?' },
      { type: 'phone', theme: 'ink', screen: SCR('member-gyms'), sw: 'Mwanachama anafungua *daraja lake.*', en: 'A pass holder opens their tier and sees every partner gym in it.', callouts: [{ icon: 'pin', text: 'Gym zote za daraja lake' }, { icon: 'heart', text: 'Anahifadhi anazopenda' }, { icon: 'star', text: 'Anasoma reviews' }] },
      { type: 'tips', theme: 'calm', title: 'Kinachomfanya *akuchague*', items: [{ icon: 'search', sw: 'Picha za kweli za ndani', en: 'Real photos of the floor' }, { icon: 'clock', sw: 'Masaa ya kazi sahihi', en: 'Correct opening hours' }, { icon: 'check', sw: 'Huduma zilizoorodheshwa', en: 'Amenities listed: water, showers, parking' }, { icon: 'star', sw: 'Reviews za waliofanya mazoezi', en: 'Reviews from people who trained there' }] },
      { type: 'versus', theme: 'ink', title: 'Profile mbili, chaguo *moja*', left_label: 'Profile tupu', left: ['Picha moja ya nje', 'Masaa hayajajazwa', 'Hakuna reviews'], right_label: 'Profile kamili', right: ['Picha za ndani', 'Masaa sahihi', 'Reviews zinaonekana'] },
      cta('conversation', 'Gym yako ina picha ngapi kwenye *profile?*', 'How many photos does your gym profile have? Tell us 👇'),
    ],
  },
  P14: {
    format: 'single', template: 'I_poster', objective: 'awareness', journey_stage: 'discover', publish_language: 'sw', production_state: 'ready',
    preflight: { problem: 'Forgetting gear on the way to the gym', feel: 'A small, familiar annoyance', value: 'Advance notice of a convenience', fitflex: 'Early access: order gear in the app and collect at your gym', action: 'Follow to know when it opens', save_share: 'follow' },
    claims: ['C23'], cta: { type: 'follow' },
    caption: { sw: 'Umefika gym, umefungua begi… gloves hazipo. Tena. 🧤😩\n\nInakuja kwenye FitFlex: agiza vifaa vya mazoezi ndani ya app na uvichukue kwenye gym unayofanyia mazoezi. Tuko kwenye majaribio ya awali.\n\nFollow FitFlex Africa ujue ikianza.', en: 'You get to the gym, open your bag… no gloves. Again. 🧤😩\n\nComing soon to FitFlex: order gym gear in the app and collect it at the gym where you train. We’re in early testing.\n\nFollow FitFlex Africa to know when it opens.' },
    slides: [{ type: 'poster', theme: 'ink', kicker: 'Inakuja · Coming soon', sw: 'Umesahau gloves za gym *tena?* 🧤', en: 'Forgot your gym gloves again?', footer: 'Inakuja: agiza vifaa, chukua gym yako' }],
  },
  P16: {
    format: 'reel', reel_type: 'comedy', template: 'F_chat', objective: 'engagement', journey_stage: 'discover', publish_language: 'sw', production_state: 'motion_ready',
    preflight: { problem: 'Workout group chats are full of promises and empty at 6 am', feel: 'Laughing at their own group', value: 'Something to send to the group chat', fitflex: 'Groups and challenges with a leaderboard (opt-out)', action: 'Send it to the group', save_share: 'share' },
    claims: ['C29'], cta: { type: 'share' },
    caption: { sw: '“Kesho saa 12 asubuhi, nani yuko?” Watu 49: “Nipo! 💪”\nSaa 12 asubuhi: wewe peke yako gym. 😂\n\nKwenye FitFlex mnaunda group, mnajiunga na challenge, na leaderboard inaonyesha nani anafanya mazoezi kweli. Asiyetaka kuonekana anaweza kujiondoa.\n\nTuma hii kwenye group lenu la mazoezi 😂', en: '“Tomorrow 6 am, who’s in?” 49 people: “I’m in! 💪”\n6 am: just you at the gym. 😂\n\nOn FitFlex you make a group, join a challenge, and the leaderboard shows who is actually training. Anyone can opt out of being shown.\n\nSend this to your workout group 😂' },
    reel: reel([
      [2.6, st('Group la mazoezi lina *watu 50.*', 'The workout group has 50 people.', { theme: 'ink' })],
      [3.8, chat('Mazoezi Januari 💪 (50)', [m('them', 'Kesho saa 12 asubuhi gym, nani yuko?', '20:01'), m('them', 'Nipo! 💪', '20:02'), m('them', 'Nipo pia', '20:02'), m('them', 'Mimi 100% 🔥', '20:03')])],
      [4.2, chat('Mazoezi Januari 💪 (50)', [note('Saa 12:00 asubuhi'), m('me', 'Niko gym. Mko wapi? 👀', '06:02'), m('them', 'Mvua jamani 🌧️', '06:15'), m('them', 'Nimepitiwa na usingizi 😴', '06:20')], { caption: 'Waliokuja: 1.', caption_en: 'Who showed up: 1.' })],
      [3.8, st('Challenge yenye *leaderboard* inaonyesha nani anafanya mazoezi kweli.', 'A challenge with a leaderboard shows who is actually training.', { theme: 'green' })],
      [3.4, frag('users', 'Tengeneza group kwenye FitFlex, *jiungeni na challenge.*', 'Make a group and join a challenge. Anyone can opt out of the leaderboard.', { theme: 'ink' })],
      [3.4, cta('share', 'Tuma hii kwenye group lenu la *mazoezi* 😂', 'Send this to your workout group chat.')],
    ], chat('Mazoezi Januari 💪 (50)', [m('them', 'Nipo! 💪', '20:02'), m('them', 'Mimi 100% 🔥', '20:03')], { caption: 'Waliokuja: 1. 😂', caption_en: 'Who showed up: 1.' })),
    production: { versions: { motion_ready: 'Rendered chat animation with original sound.' } },
  },
  P17: {
    format: 'carousel', template: 'C_demo', objective: 'engagement', journey_stage: 'consider', publish_language: 'sw', production_state: 'ready',
    preflight: { problem: 'Month-end session counts don’t match between notebook, WhatsApp and memory', feel: 'A wry smile', value: 'A weekly check routine', fitflex: 'Weekly statement lists every session delivered', action: 'Answer: how do you keep count?', save_share: 'save' },
    claims: ['C21', 'C37'], cta: { type: 'conversation' },
    caption: { sw: 'Mwisho wa mwezi: daftari linasema 34, WhatsApp inasema 31, kumbukumbu yako inasema 40. 😅\n\nKwenye FitFlex, taarifa yako ya wiki inaonyesha kila session uliyofundisha, mteja gani na lini.\n\nWewe unahesabu sessions zako vipi? 👇', en: 'Month-end: the notebook says 34, WhatsApp says 31, your memory says 40. 😅\n\nOn FitFlex your weekly statement shows every session you taught, with which client and when.\n\nHow do you keep count of your sessions? 👇' },
    slides: [
      { type: 'photo', photo: PH('36510739'), focus: 'center 35%', kicker: 'Mwisho wa mwezi', sw: 'Coach, mwezi huu umefundisha *sessions ngapi?*', en: 'Coach, how many sessions did you teach this month?' },
      st('Daftari linasema 34.\nWhatsApp inasema 31.\nKumbukumbu yako *inasema 40.*', 'The notebook says 34, WhatsApp says 31, your memory says 40.', { theme: 'ink', kicker: 'Mfano · Example' }),
      { type: 'phone', theme: 'ink', screen: SCR('trainer-dashboard'), sw: 'Taarifa ya wiki inahesabu *kwa ajili yako.*', en: 'A weekly statement counts them for you.', callouts: [{ icon: 'calendar', text: 'Kila session uliyofundisha' }, { icon: 'users', text: 'Mteja gani, lini' }, { icon: 'doc', text: 'Taarifa kila wiki' }] },
      { type: 'tips', theme: 'calm', title: 'Mwisho wa wiki, angalia haya *3*', items: [{ icon: 'check', sw: 'Sessions ulizofundisha', en: 'Sessions delivered' }, { icon: 'x', sw: 'Wateja waliokosa', en: 'Clients who missed' }, { icon: 'calendar', sw: 'Nafasi za wiki ijayo', en: 'Next week’s open slots' }] },
      cta('conversation', 'Wewe unahesabu sessions zako *vipi?*', 'How do you keep count of your sessions? 👇'),
    ],
  },
  P18: {
    format: 'reel', reel_type: 'pov', template: 'A_lifestyle', objective: 'saves', journey_stage: 'consider', publish_language: 'sw', production_state: 'motion_ready',
    preflight: { problem: 'Gyms look better on Instagram than inside', feel: 'Knowing laugh, then savvy', value: 'Four checks before paying', fitflex: 'Reviews from people who trained there', action: 'Save it', save_share: 'save' },
    claims: ['C10'], cta: { type: 'save' },
    caption: { sw: 'Instagram: gym ya ndoto. ✨ Ukiingia ndani: treadmill 2 kati ya 6 zinafanya kazi. 😅\n\nKabla ya kulipa: angalia picha za ndani, omba kuzunguka gym, muulize mwanachama aliyepo, na soma reviews za waliofanya mazoezi pale. Kwenye FitFlex, reviews zinatoka kwa wanachama waliofanya mazoezi pale tu.\n\n📌 Hifadhi hii kabla ya ziara yako ijayo.', en: 'On Instagram: dream gym. ✨ Inside: 2 of 6 treadmills work. 😅\n\nBefore you pay: look for photos of the inside, ask for a walk-through, ask a member who’s there, and read reviews from people who trained there. On FitFlex, reviews come only from members who trained there.\n\n📌 Save this before your next gym visit.' },
    reel: reel([
      [2.6, { type: 'photo', photo: PH('9545914'), sw: 'Instagram: *gym ya ndoto.* ✨', en: 'On Instagram: dream gym.', zoom: true }],
      [3, st('Ukiingia ndani: treadmill 2 kati ya 6 *zinafanya kazi.* 😅', 'Inside: 2 of 6 treadmills work.', { theme: 'fuel' })],
      [3, tip('Angalia · Check', 'search', 'Picha za *ndani*, si za nje tu.', 'Photos of the inside, not just the outside.', '', { theme: 'ink' })],
      [3, tip('Uliza · Ask', 'pin', 'Omba kuzunguka gym *kabla ya kulipa.*', 'Ask for a walk-through before you pay.', '', { theme: 'calm' })],
      [3, tip('Sikiliza · Listen', 'users', 'Muulize mwanachama *aliyepo.*', 'Ask a member who’s there.', '', { theme: 'ink' })],
      [3.4, frag('star', 'Kwenye FitFlex, reviews zinatoka kwa *waliofanya mazoezi pale.*', 'On FitFlex, reviews come from people who trained there.', { theme: 'green' })],
      [3, cta('save', 'Hifadhi hii kabla ya ziara yako *ijayo.*', 'Save this before your next gym visit.')],
    ], { type: 'photo', photo: PH('9545914'), kicker: 'POV', sw: 'Instagram vs *ndani.* 😅' }),
    assets_optional: ['Filmed POV walk-through of a real partner gym (with the owner’s permission) to replace the cards'],
    production: { versions: { motion_ready: 'Rendered educational motion reel with original sound.', pov: 'Optional filmed version: phone at chest height walking into a gym, cut on each check.' } },
  },
  P19: {
    format: 'carousel', template: 'B_versus', objective: 'saves', journey_stage: 'retain', publish_language: 'sw', production_state: 'ready',
    preflight: { problem: 'February empties the floor and owners wait for renewal day to notice', feel: 'Urgency without panic', value: 'A three-step weekly routine that works with or without FitFlex', fitflex: 'Check-ins and each member’s visit history on the phone', action: 'Save it for Monday', save_share: 'save' },
    claims: ['C07', 'C14'], cta: { type: 'save' },
    caption: { sw: 'Januari: foleni ya treadmill. Februari: treadmill zinakusubiri. 🏃🏽‍♂️➡️🪑\n\nUsisubiri siku ya renewal. Kila Jumatatu: angalia ziara za wiki, mpigie aliyekosa wiki 2, na muulize muda gani unamfaa.\n\nKwenye FitFlex, historia ya ziara ya kila mwanachama iko kwenye simu yako.\n\n📌 Hifadhi hii kwa Jumatatu ijayo.', en: 'January: queues for the treadmill. February: the treadmills wait for you. 🏃🏽‍♂️➡️🪑\n\nDon’t wait for renewal day. Every Monday: check the week’s visits, call anyone who has missed two weeks, and ask what time works for them.\n\nOn FitFlex each member’s visit history is on your phone.\n\n📌 Save this for next Monday.' },
    slides: [
      st('Gym ilijaa Januari. *Februari* je?', 'The gym was full in January. What about February?', { theme: 'volt' }),
      { type: 'versus', theme: 'ink', title: 'Kusubiri au *kuchukua hatua?*', left_label: 'Kusubiri renewal', left: ['Unasubiri mwisho wa mwezi', 'Waliokosa wameshaondoka', 'Simu 40 siku moja'], right_label: 'Hatua kila wiki', right: ['Unaangalia ziara kila wiki', 'Unampigia aliyekosa wiki 2', 'Unampa muda unaomfaa'] },
      tip('Hatua 1', 'chart', 'Angalia ziara za kila wiki, *si za mwezi.*', 'Look at visits every week, not every month.', 'Kushuka kwa ziara ni dalili ya mapema.', { theme: 'ink' }),
      tip('Hatua 2', 'chat', 'Aliyekosa wiki 2, *mpigie mwenyewe.*', 'Missed two weeks? Call them yourself.', 'Simu ya mmiliki inakumbukwa kuliko tangazo.', { theme: 'calm' }),
      tip('Hatua 3', 'clock', 'Muulize muda *unaomfaa.*', 'Ask what time works for them.', 'Mara nyingi tatizo ni ratiba, si gym.', { theme: 'ink' }),
      { type: 'phone', theme: 'ink', screen: SCR('owner-checkins'), sw: 'Nani amekuja, saa ngapi, *kwenye simu.*', en: 'Who came in and when, on your phone.', callouts: [{ icon: 'qr', text: 'Kila ziara kwa QR' }, { icon: 'clock', text: 'Saa aliyoingia' }] },
      cta('save', 'Hifadhi hii kwa *Jumatatu* ijayo.', 'Save this for next Monday.'),
    ],
  },
  P21: {
    format: 'carousel', template: 'D_educational', objective: 'saves', journey_stage: 'retain', publish_language: 'sw', production_state: 'ready',
    preflight: { problem: 'People who fast don’t know when or how to keep training', feel: 'Respected, looked after', value: 'Simple, safe timing tips', fitflex: 'None needed; general guidance from a fitness brand', action: 'Save or share with someone fasting', save_share: 'save' },
    claims: [], cta: { type: 'save' },
    caption: { sw: 'Ramadhani Kareem 🌙\n\nUkiendelea na mazoezi wakati wa Ramadhani: chagua saa 1–2 baada ya futari, punguza uzito badala ya kuacha kabisa, kunywa maji kati ya futari na daku, na lala vya kutosha. Una ugonjwa au unatumia dawa? Ongea na daktari kwanza.\n\n📌 Hifadhi hii, au mtumie anayefunga.', en: 'Ramadan Kareem 🌙\n\nIf you keep training during Ramadan: pick 1–2 hours after iftar, lighten the load instead of stopping, drink water between iftar and suhoor, and get enough sleep. Health condition or medication? Talk to a doctor first.\n\n📌 Save this, or send it to someone who is fasting.' },
    note: 'Publish only once the start of Ramadan is confirmed; move the date if needed.',
    slides: [
      st('Mazoezi wakati wa Ramadhani: *lini na vipi?*', 'Training during Ramadan: when and how?', { theme: 'green', kicker: 'Ramadhani Kareem 🌙' }),
      tip('1', 'moon', 'Saa nzuri: *baada ya futari.*', 'A good time: after iftar.', 'Saa 1–2 baada ya kufuturu, chakula kikishashuka.', { theme: 'ink' }),
      tip('2', 'dumbbell', 'Punguza uzito, *si mazoea.*', 'Lighten the load, keep the habit.', 'Vipindi vifupi na vyepesi vinakuweka kwenye ratiba. [SW?]', { theme: 'calm' }),
      tip('3', 'water', 'Kunywa maji kati ya futari na *daku.*', 'Drink water between iftar and suhoor.', 'Usisubiri kiu ndipo unywe.', { theme: 'ink' }),
      tip('4', 'clock', 'Lala vya kutosha, *hata kwa awamu.*', 'Get enough sleep, even in parts.', 'Usingizi ni sehemu ya mazoezi.', { theme: 'calm' }),
      st('Una ugonjwa au unatumia dawa? *Ongea na daktari* kwanza.', 'Health condition or medication? Talk to a doctor first.', { theme: 'ink' }),
      cta('save', 'Hifadhi hii, au mtumie *anayefunga.*', 'Save this, or send it to someone who is fasting.'),
    ],
  },
  P22: {
    format: 'reel', reel_type: 'problem_solution', template: 'H_statement', objective: 'engagement', journey_stage: 'consider', publish_language: 'sw', production_state: 'motion_ready',
    preflight: { problem: 'Trainers answer price and availability twenty times a day', feel: 'Recognition, then relief', value: 'The idea of putting answers where clients look first', fitflex: 'Price and open slots on the profile; booking shows the cancellation rules', action: 'Answer: which question do you get most?', save_share: 'share' },
    claims: ['C17', 'C37'], cta: { type: 'conversation' },
    caption: { sw: '“Coach bei gani?” “Unapatikana saa ngapi?” Mara 20 kwa siku. 😮‍💨\n\nKwenye FitFlex bei yako na nafasi zako ziko kwenye profile. Mteja anachagua nafasi, anabook, na sheria za kughairi anaziona wakati wa booking.\n\nSwali gani unaulizwa mara nyingi zaidi? 👇', en: '“Coach, how much?” “When are you free?” Twenty times a day. 😮‍💨\n\nOn FitFlex your price and open slots are on your profile. The client picks a slot, books, and sees the cancellation rules at booking.\n\nWhich question do you get asked most? 👇' },
    reel: reel([
      [3.2, chat('DM · Instagram', [m('them', 'Coach bei gani?', '09:12'), m('them', 'Unapatikana saa ngapi?', '09:12')], { caption: 'Mara 20 kwa siku. 😮‍💨', caption_en: 'Twenty times a day.' })],
      [2.8, st('Jibu lile lile, *kila siku.*', 'Same answer, every day.', { theme: 'fuel' })],
      [5.2, { clip: { src: DEMO('FitFlex_Trainer_Demo_9x16.mp4'), from: 24.6, width: 520, y: 640 }, backdrop: { type: 'banner', theme: 'ink', sw: 'Bei yako na nafasi zako *ziko kwenye profile.*', en: 'Your price and slots are on your profile. (Sample data)' } }],
      [4, frag('calendar', 'Mteja anachagua nafasi, *anabook.*', 'The client picks a slot and books. Cancellation rules show at booking.', { theme: 'ink' })],
      [4, cta('conversation', 'Swali gani unaulizwa mara nyingi *zaidi?*', 'Which question do you get asked most? 👇')],
    ], chat('DM · Instagram', [m('them', 'Coach bei gani?', '09:12'), m('them', 'Unapatikana saa ngapi?', '09:12')], { caption: 'Mara 20 kwa siku. 😮‍💨', caption_en: 'Twenty times a day.' })),
    production: { versions: { motion_ready: 'Rendered with the real trainer-profile recording (sample data).' } },
  },
  P24: {
    format: 'single', template: 'I_poster', objective: 'engagement', journey_stage: 'discover', publish_language: 'sw', production_state: 'ready',
    preflight: { problem: 'Valentine’s plans; a light question everyone can answer', feel: 'Playful', value: 'A fun comment prompt', fitflex: 'Brand voice only', action: 'Comment 1 or 2', save_share: 'share' },
    claims: [], cta: { type: 'conversation' },
    caption: { sw: 'Swali la leo 😄 Valentine’s hii, mnaenda gym pamoja au mnaangalia movie?\n\nJibu kwenye comments 👇\n1️⃣ Gym date\n2️⃣ Movie date', en: 'Question of the day 😄 This Valentine’s, are you hitting the gym together or watching a movie?\n\nAnswer in the comments 👇\n1️⃣ Gym date\n2️⃣ Movie date' },
    note: 'Valentine’s Day falls inside Ramadan in 2027: kept light, no food or dinner framing.',
    slides: [{ type: 'poster', theme: 'volt', kicker: 'Valentine’s · 14.02', sw: '*Gym date* au movie date?', en: 'Gym date or movie date?', footer: 'Jibu 1 au 2 kwenye comments 👇' }],
  },
  P25: {
    format: 'reel', reel_type: 'day_in_life', template: 'A_lifestyle', objective: 'engagement', journey_stage: 'retain', publish_language: 'sw', production_state: 'animatic',
    preflight: { problem: 'Motivation drops in February; a partner keeps you going', feel: 'Friendly competition', value: 'A 7-day plan two people can do together', fitflex: 'Groups, challenges, leaderboard, weekly goals and streaks', action: 'Tag your challenge partner', save_share: 'share' },
    claims: ['C29', 'C30'], cta: { type: 'share' },
    caption: { sw: 'Challenge ya siku 7, watu wawili, leaderboard moja. Nani atamaliza? 😏\n\nTengenezeni group la wawili kwenye FitFlex, jiungeni na challenge moja, wekeni lengo la wiki, na mlinde streak pamoja.\n\nMtag utakayemaliza naye challenge 👇', en: 'A 7-day challenge, two people, one leaderboard. Who finishes? 😏\n\nMake a group of two on FitFlex, join one challenge, set a weekly goal and keep the streak together.\n\nTag the person you’ll finish it with 👇' },
    assets_required: ['Lifestyle footage of two friends (AI video or filmed, see storyboard)', 'Screen recording of a real challenge and leaderboard in the app (sample data)'],
    reel: reel([
      [2.6, { type: 'photo', photo: PH('6496099'), sw: 'Mnaweza kumaliza challenge ya *siku 7* pamoja?', en: 'Can you two finish a 7-day challenge?', zoom: true }],
      [3, frag('users', 'Tengenezeni group la *wawili.*', 'Make a group of two.', { theme: 'ink' })],
      [3, frag('run', 'Jiungeni na challenge *moja.*', 'Join one challenge together.', { theme: 'ink' })],
      [3.4, frag('chart', 'Leaderboard inaonyesha nani *anaongoza.*', 'The leaderboard shows who’s ahead. First name and last initial only.', { theme: 'ink' })],
      [3.4, frag('calendar', 'Lengo la wiki, *streak ya pamoja.*', 'A weekly goal and a streak you keep together.', { theme: 'green' })],
      [4.8, cta('share', 'Mtag utakayemaliza naye *challenge.*', 'Tag the one you’ll finish it with.')],
    ], { type: 'photo', photo: PH('6496099'), kicker: 'Challenge ya siku 7', sw: 'Nyinyi wawili, *siku 7.*' }),
    production: {
      versions: { animatic: 'Rendered cards for timing. Final needs lifestyle footage and a real challenge screen recording.' },
      character: 'ASHA and ZAINA (fictional friends): Tanzanian women about 26. Asha: short natural hair, mustard T-shirt, black leggings. Zaina: long braids in a ponytail, white T-shirt, navy joggers. Same outfits in every shot.',
      storyboard: [
        { t: '0–2.6', shot: 'Asha shows Zaina her phone at a bus stop; both grin.', onscreen: 'Mnaweza kumaliza challenge ya siku 7 pamoja?', vo: '', sfx: 'street ambience' },
        { t: '2.6–9', shot: 'Quick cuts: each taps "join" on her phone (insert the real challenge recording).', onscreen: 'Group la wawili · Challenge moja', vo: '', sfx: 'taps' },
        { t: '9–12.4', shot: 'Leaderboard screen; Zaina pulls ahead; Asha gasps, laughs.', onscreen: 'Leaderboard inaonyesha nani anaongoza', vo: '', sfx: 'ping' },
        { t: '12.4–15.8', shot: 'Montage: walking to work, a beach-road run, the gym; a calendar ticks to day 7.', onscreen: 'Lengo la wiki, streak ya pamoja', vo: '', sfx: 'beat' },
        { t: '15.8–19.2', shot: 'High five; end card.', onscreen: 'Mtag utakayemaliza naye challenge', vo: '', sfx: 'hit' },
      ],
      ai_video_prompts: [
        'Vertical 9:16, photorealistic, Dar es Salaam street at a bus stop, late afternoon. ASHA (Tanzanian woman about 26, short natural hair, mustard T-shirt, black leggings) shows her phone to ZAINA (Tanzanian woman about 26, long braids in a ponytail, white T-shirt, navy joggers); both grin. Handheld, warm light, 2.5 seconds. No readable brand names.',
        'Vertical 9:16, photorealistic montage. ASHA and ZAINA (same outfits) walk to work, jog on a beach road at sunrise, and laugh during a workout in a small gym. Each clip 1 second, natural light, energetic but realistic. No logos.',
      ],
      ai_video_notes: 'Keep the two descriptions word for word in every prompt. Turn on Meta’s AI label for AI video. The leaderboard must be a real recording, never generated.',
    },
  },
  P26: {
    format: 'reel', reel_type: 'demo', template: 'C_demo', objective: 'partner_leads', journey_stage: 'consider', publish_language: 'sw', production_state: 'motion_ready',
    preflight: { problem: 'Trainers rely on word of mouth that new clients can’t see', feel: 'Pride in their reputation', value: 'Seeing what a client sees before messaging', fitflex: 'Trainer profile with reviews from clients who booked', action: 'Comment TRAINER', save_share: 'share' },
    claims: ['C17', 'C34'], cta: { type: 'lead', keyword: 'TRAINER' },
    caption: { sw: 'Coach, wateja wako wanasemaje kuhusu wewe? 💬\nMteja mpya anataka kujua kabla ya kukutumia ujumbe.\n\nKwenye FitFlex, profile yako inaonyesha unamsaidia nani, picha, utaalamu wako, na reviews za wateja waliobook.\n\nWewe ni coach? Andika TRAINER tukutumie hatua za kujiunga kama trainer.', en: 'Coach, what do your clients say about you? 💬\nA new client wants to know before they message you.\n\nOn FitFlex your profile shows who you help, your photos, your specialties and reviews from clients who booked.\n\nAre you a coach? Comment TRAINER and we’ll send you the steps to join as a trainer.' },
    reel: reel([
      [2.6, st('Coach, wateja wako wanasemaje *kuhusu wewe?*', 'Coach, what do your clients say about you?', { theme: 'volt' })],
      [4.4, { clip: { src: DEMO('FitFlex_App_Demo_9x16_v3.mp4'), from: 20.5, width: 520, y: 640 }, backdrop: { type: 'banner', theme: 'ink', sw: 'Mteja anaona profile yako *kabla ya kukutumia ujumbe.*', en: 'Clients see your profile before they message you. (Sample data)' } }],
      [3.4, frag('star', 'Reviews kutoka kwa wateja *waliobook.*', 'Reviews from clients who booked you.', { theme: 'ink' })],
      [3.4, frag('users', 'Unamsaidia nani, picha, *utaalamu.*', 'Who you help, your photos, your specialties.', { theme: 'calm' })],
      [4, cta('lead', 'Wewe ni coach? Andika', 'We’ll send you the steps to join as a trainer.', { keyword: 'TRAINER' })],
    ], st('Wateja wako wanasemaje *kuhusu wewe?*', 'What do your clients say about you?', { theme: 'volt', kicker: 'Coach' })),
    production: { versions: { motion_ready: 'Rendered with the real member-app trainer list recording (sample data).' } },
  },
  F02: {
    format: 'story_post', reel_type: 'day_in_life', template: 'G_story', objective: 'trust', journey_stage: 'discover', publish_language: 'sw', production_state: 'needs_photo',
    preflight: { problem: 'People don’t know there is a real local team behind the app', feel: 'Warmth, proximity', value: 'A look behind the scenes', fitflex: 'A Dar es Salaam team building in the open', action: 'Follow', save_share: 'follow' },
    claims: [], cta: { type: 'follow' },
    caption: { sw: 'Tunajenga FitFlex hapa Dar es Salaam. 🛠️\n[TIMU IJAZE: sentensi 2 za kweli kuhusu wiki hii: tulichojenga, tulichojifunza, au tulichorekebisha.]\n\nFollow FitFlex Africa tukuonyeshe tunavyojenga, hatua kwa hatua.', en: 'We’re building FitFlex here in Dar es Salaam. 🛠️\n[TEAM TO FILL: two true sentences about this week: what we built, learned or fixed.]\n\nFollow FitFlex Africa to see how we build it, step by step.' },
    assets_required: ['5–8 real behind-the-scenes photos or clips (team at work, whiteboard, testing on phones) with consent from everyone shown', 'Team fills the two caption sentences with real events'],
    slides: [st('Tunajenga FitFlex hapa Dar. *Karibu nyuma ya pazia.*', 'We’re building FitFlex here in Dar. Come behind the scenes.', { theme: 'ink', kicker: 'Nyuma ya pazia · Behind the scenes'})],
    production: { format: 'Photo carousel (cover + 5–8 photos) or a 30 s clip montage.', shot_list: ['Team at work (faces only with consent)', 'Whiteboard or sticky notes of a real feature', 'Two phones testing the app (sample data on screen)', 'A visit to a partner gym only with the owner’s permission'], rules: 'Nothing staged as real if it isn’t; no metrics, no partner names without written permission.' },
  },
  P28: {
    format: 'reel', reel_type: 'educational', template: 'H_statement', objective: 'engagement', journey_stage: 'retain', publish_language: 'sw', production_state: 'motion_ready',
    preflight: { problem: 'People think fitness only counts in a gym', feel: 'Included, whichever they prefer', value: 'One practical tip for each way of moving', fitflex: 'Weekly goals; phone steps and GPS runs on Android', action: 'Answer 1, 2 or 3', save_share: 'share' },
    claims: ['C30', 'C31'], cta: { type: 'conversation' },
    caption: { sw: 'Kutembea, kukimbia au gym? Zote zinahesabika. 💪\n\n1️⃣ Tembea dakika 20 baada ya kazi\n2️⃣ Kimbia polepole kiasi cha kuongea\n3️⃣ Gym siku 2–3 kwa wiki zinatosha kuanza\n\nKwenye FitFlex weka lengo la wiki; kuhesabu hatua na mbio za GPS ni kwa Android kwa sasa.\n\nWewe ni timu ipi? 1, 2 au 3 👇', en: 'Walking, running or the gym? They all count. 💪\n\n1️⃣ Walk 20 minutes after work\n2️⃣ Run slowly enough to talk\n3️⃣ Two or three gym days a week is enough to start\n\nOn FitFlex set a weekly goal; step counting and GPS runs are Android only for now.\n\nWhich team are you? 1, 2 or 3 👇' },
    reel: reel([
      [2.6, st('Kutembea, kukimbia au gym. *Wewe ni yupi?*', 'Walking, running or the gym. Which are you?', { theme: 'volt' })],
      [3.6, tip('1 · Kutembea', 'run', 'Tembea dakika 20 *baada ya kazi.*', 'Walk 20 minutes after work.', '', { theme: 'ink' })],
      [3.6, tip('2 · Kukimbia', 'run', 'Kimbia polepole kiasi cha *kuongea.*', 'Run slowly enough to hold a conversation.', '', { theme: 'calm' })],
      [3.6, tip('3 · Gym', 'dumbbell', 'Siku 2–3 kwa wiki *zinatosha kuanza.*', 'Two or three days a week is enough to start.', '', { theme: 'ink' })],
      [3.4, frag('phone', 'Weka *lengo la wiki* kwenye FitFlex.', 'Set a weekly goal in FitFlex. Phone steps and GPS runs: Android only.', { theme: 'green' })],
      [3.4, cta('conversation', 'Wewe ni timu ipi? *1, 2 au 3* 👇', 'Which team are you? 1, 2 or 3 👇')],
    ], st('Kutembea, kukimbia au *gym?*', 'Walking, running or the gym?', { theme: 'volt' })),
    production: { versions: { motion_ready: 'Rendered educational motion reel with original sound.' }, voiceover: { language: 'sw', lines: 'Optional: read the three tips; friendly coach voice.' } },
  },
  P29: {
    format: 'carousel', template: 'D_educational', objective: 'engagement', journey_stage: 'retain', publish_language: 'sw', production_state: 'ready',
    preflight: { problem: 'Owners see a review and either ignore it or react emotionally', feel: 'Calm control', value: 'A four-step response timeline', fitflex: 'Reviews only from members who trained there; owners are notified', action: 'Answer: which review taught you most?', save_share: 'save' },
    claims: ['C10'], cta: { type: 'conversation' },
    caption: { sw: 'Review mpya imeingia. Sasa nini? 👀\n\nSaa ya kwanza: isome. Siku ya kwanza: waambie wafanyakazi. Wiki ya kwanza: rekebisha kitu kimoja. Mwezi wa kwanza: angalia kama malalamiko yale yale yamepungua.\n\nKwenye FitFlex, reviews zinatoka kwa wanachama waliofanya mazoezi kwako, na unajulishwa inapoingia.\n\nReview gani imekufundisha zaidi? 👇', en: 'A new review just landed. Now what? 👀\n\nHour one: read it. Day one: tell your staff. Week one: fix one thing. Month one: check whether the same complaint comes up less.\n\nOn FitFlex, reviews come from members who trained at your gym, and you’re notified when one lands.\n\nWhich review taught you the most? 👇' },
    slides: [
      st('Gym yako imepewa review. *Umeisoma?*', 'Your gym got a review. Have you read it?', { theme: 'ink' }),
      tip('Saa 1 · Hour 1', 'bell', 'Isome *siku hiyo hiyo.*', 'Read it the same day.', 'FitFlex inakujulisha review mpya inapoingia.', { theme: 'calm' }),
      tip('Siku 1 · Day 1', 'users', 'Waambie *wafanyakazi.*', 'Tell your staff.', 'Review mara nyingi inahusu mapokezi, usafi au vifaa.', { theme: 'ink' }),
      tip('Wiki 1 · Week 1', 'check', 'Rekebisha *kitu kimoja.*', 'Fix one thing.', 'Kimoja kilichorekebishwa kinaonekana kuliko ahadi kumi.', { theme: 'calm' }),
      tip('Mwezi 1 · Month 1', 'star', 'Angalia reviews *zinazofuata.*', 'Watch the next reviews.', 'Je, malalamiko yale yale yamepungua?', { theme: 'ink' }),
      cta('conversation', 'Review gani imekufundisha *zaidi?*', 'Which review taught you the most? 👇'),
    ],
  },
  P30: {
    format: 'single', template: 'C_demo', objective: 'downloads', journey_stage: 'convert', publish_language: 'sw', production_state: 'ready',
    preflight: { problem: 'People hesitate to pay for a pass without knowing which gyms it covers', feel: 'Confidence', value: 'Knowing they can check before paying', fitflex: 'Every partner gym in your tier, before you pay; save and read reviews', action: 'Comment PASS for the app link', save_share: 'save' },
    claims: ['C01', 'C11', 'C10', 'C34'], cta: { type: 'lead', keyword: 'PASS' },
    caption: { sw: 'Usilipie pass kabla ya kujua gym utakazotumia. 👀\n\nKwenye app ya FitFlex unaona gym zote washirika za daraja lako kabla ya kulipa, unahifadhi unazopenda, na unasoma reviews za waliofanya mazoezi pale.\n\nAndika PASS tukutumie link ya kupakua app.', en: 'Don’t pay for a pass before you know which gyms you’ll use. 👀\n\nIn the FitFlex app you see every partner gym in your tier before you pay, save the ones you like, and read reviews from people who trained there.\n\nComment PASS and we’ll send you the app download link.' },
    note: 'The download link is Google Play only (the iPhone app is in TestFlight).',
    slides: [{ type: 'phone', theme: 'ink', screen: SCR('member-gyms'), kicker: 'FitFlex pass', sw: 'Kabla hujalipa, jua gym *unazoweza kutumia.*', en: 'Before you pay, see every partner gym your pass covers.', callouts: [{ icon: 'pin', text: 'Gym zote za daraja lako' }, { icon: 'heart', text: 'Hifadhi unazopenda' }, { icon: 'star', text: 'Soma reviews' }, { icon: 'chat', text: 'Andika PASS kwa link ya app' }] }],
  },
};


// ---- Revision 2 (2026-12-16): fixes for the eight posts below the QA target ----
NEW.P13.cta = { type: 'share' };
NEW.P13.slides[NEW.P13.slides.length - 1] = cta('share', 'Mtumie mwenye gym *anayehitaji kuona hii.*', 'Send this to a gym owner who needs to see it.');
NEW.P13.caption.sw = NEW.P13.caption.sw.replace('Gym yako ina picha ngapi kwenye profile? 👇', 'Mtumie mwenye gym anayehitaji kuona hii 👇');
NEW.P13.caption.en = NEW.P13.caption.en.replace('How many photos does your gym profile have? 👇', 'Send this to a gym owner who needs to see it 👇');
NEW.P13.preflight.action = 'Share with another gym owner';

NEW.P14 = {
  format: 'single', template: 'D_educational', objective: 'saves', journey_stage: 'discover', publish_language: 'sw', production_state: 'ready',
  preflight: { problem: 'Forgetting gear on the way to the gym', feel: 'A small laugh, then organised', value: 'A five-item gym-bag checklist anyone can use', fitflex: 'Phone for QR check-in; early-access note that gear ordering is coming', action: 'Follow for more tips', save_share: 'save' },
  claims: ['C07', 'C23'], cta: { type: 'follow' },
  caption: { sw: 'Umefika gym, umefungua begi… gloves hazipo. Tena. 🧤😩\n\nBegi la gym, vitu 5: maji, taulo, gloves na viatu, nguo za kubadilisha, na simu yako (QR ya kuingia iko humo).\n\nInakuja kwenye FitFlex: kuagiza vifaa vya mazoezi ndani ya app na kuvichukua kwenye gym yako. Tuko kwenye majaribio ya awali.\n\nFollow FitFlex Africa kwa tips zaidi 💪', en: 'You get to the gym, open your bag… no gloves. Again. 🧤😩\n\nThe gym bag, five things: water, a towel, gloves and trainers, a change of clothes, and your phone (your check-in QR is on it).\n\nComing soon to FitFlex: order gym gear in the app and collect it at your gym. We’re in early testing.\n\nFollow FitFlex Africa for more tips 💪' },
  slides: [{ type: 'tips', theme: 'calm', title: 'Umesahau gloves *tena?* 🧤', items: [{ icon: 'water', sw: 'Maji', en: 'A water bottle' }, { icon: 'check', sw: 'Taulo', en: 'A small towel' }, { icon: 'dumbbell', sw: 'Gloves na viatu', en: 'Gloves and trainers' }, { icon: 'bag', sw: 'Nguo za kubadilisha', en: 'A change of clothes' }, { icon: 'qr', sw: 'Simu yako, QR iko humo', en: 'Your phone: your check-in QR is on it' }] }],
};

NEW.P18 = {
  format: 'reel', reel_type: 'educational', template: 'H_statement', objective: 'saves', journey_stage: 'retain', publish_language: 'sw', production_state: 'motion_ready',
  preflight: { problem: 'After two missed weeks, going back feels harder than starting', feel: 'Permission to restart without guilt', value: 'A four-step comeback plan', fitflex: 'Weekly goal and streak restart in the app', action: 'Save it for the day they go back', save_share: 'save' },
  claims: ['C30'], cta: { type: 'save' },
  caption: { sw: 'Umeacha gym wiki mbili? Hutakiwi kuanza upya, unatakiwa kurudi tu. 💪\n\n1. Anza na siku mbili wiki hii\n2. Anza mwepesi kuliko ulivyoacha\n3. Chagua muda mmoja wa kudumu\n4. Mwambie rafiki akusubiri\n\nKwenye FitFlex weka lengo la wiki, na streak yako ianze upya.\n\n📌 Hifadhi hii kwa siku utakayorudi.', en: 'Skipped the gym for two weeks? You don’t need to start over, just come back. 💪\n\n1. Start with two days this week\n2. Start lighter than where you stopped\n3. Pick one fixed time\n4. Tell a friend to expect you\n\nOn FitFlex set a weekly goal and restart your streak.\n\n📌 Save this for the day you go back.' },
  reel: reel([
    [2.6, st('Umeacha gym wiki *mbili?*', 'Skipped the gym for two weeks?', { theme: 'ink', kicker: 'Februari' })],
    [3, tip('1', 'calendar', 'Anza na siku *mbili* tu wiki hii.', 'Start with just two days this week.', '', { theme: 'ink' })],
    [3, tip('2', 'dumbbell', 'Anza *mwepesi* kuliko ulivyoacha.', 'Start lighter than where you stopped.', '', { theme: 'calm' })],
    [3, tip('3', 'clock', 'Chagua muda *mmoja* wa kudumu.', 'Pick one fixed time and keep it.', '', { theme: 'ink' })],
    [3, tip('4', 'users', 'Mwambie *rafiki* akusubiri.', 'Tell a friend to expect you.', '', { theme: 'calm' })],
    [3.4, frag('calendar', 'Weka *lengo la wiki* kwenye FitFlex, streak ianze upya.', 'Set a weekly goal in FitFlex and restart your streak.', { theme: 'green' })],
    [3, cta('save', 'Hifadhi hii kwa siku *utakayorudi.*', 'Save this for the day you go back.')],
  ], st('Umeacha gym wiki *mbili?*', 'How to come back', { theme: 'volt', kicker: 'Februari' })),
  production: { versions: { motion_ready: 'Rendered educational motion reel with original sound.' } },
};

NEW.P22 = {
  ...NEW.P22, template: 'H_statement',
  caption: { sw: '“Coach bei gani?” “Unapatikana saa ngapi?” Mara 20 kwa siku. 😮‍💨\n\nTip: weka majibu matatu mahali mteja anaangalia kwanza: bei, muda, na unamsaidia nani.\n\nKwenye FitFlex bei yako na nafasi zako ziko kwenye profile, mteja anabook, na sheria za kughairi anaziona wakati wa booking.\n\nSwali gani unaulizwa mara nyingi zaidi? 👇', en: '“Coach, how much?” “When are you free?” Twenty times a day. 😮‍💨\n\nTip: put three answers where clients look first: price, times, and who you help.\n\nOn FitFlex your price and open slots are on your profile, the client books, and they see the cancellation rules at booking.\n\nWhich question do you get asked most? 👇' },
  reel: reel([
    [3.2, chat('DM · Instagram', [m('them', 'Coach bei gani?', '09:12'), m('them', 'Unapatikana saa ngapi?', '09:12')], { caption: 'Mara 20 kwa siku. 😮‍💨', caption_en: 'Twenty times a day.' })],
    [2.8, st('Jibu lile lile, *kila siku.*', 'Same answer, every day.', { theme: 'fuel' })],
    [4.4, { type: 'tips', theme: 'calm', title: 'Weka majibu *3* mahali wanapoangalia', items: [{ icon: 'cash', sw: 'Bei yako', en: 'Your price' }, { icon: 'calendar', sw: 'Muda unaopatikana', en: 'When you’re free' }, { icon: 'users', sw: 'Unamsaidia nani', en: 'Who you help' }] }],
    [4, frag('calendar', 'Kwenye FitFlex ziko kwenye *profile yako.* Mteja anabook.', 'On FitFlex they’re on your profile. The client books, and sees the cancellation rules.', { theme: 'ink' })],
    [4, cta('conversation', 'Swali gani unaulizwa mara nyingi *zaidi?*', 'Which question do you get asked most? 👇')],
  ], chat('DM · Instagram', [m('them', 'Coach bei gani?', '09:12'), m('them', 'Unapatikana saa ngapi?', '09:12')], { caption: 'Mara 20 kwa siku. 😮‍💨', caption_en: 'Twenty times a day.' })),
  production: { versions: { motion_ready: 'Rendered chat and tips reel with original sound; no app recording needed.' } },
};

NEW.P24.caption = { sw: 'Swali la leo 😄 Valentine’s hii, mnaenda gym pamoja au mnaangalia movie?\n\nMkichagua gym date, jaribuni hii ya dakika 20: squats 10 kwa zamu, plank ya pamoja, na high-five kila seti 🙌\n\nJibu kwenye comments 👇\n1️⃣ Gym date\n2️⃣ Movie date', en: 'Question of the day 😄 This Valentine’s, gym together or a movie?\n\nIf it’s a gym date, try this 20-minute one: 10 squats each in turns, a plank together, and a high five after every set 🙌\n\nAnswer below 👇\n1️⃣ Gym date\n2️⃣ Movie date' };
NEW.P24.slides[0].footer = 'Gym date: dakika 20 · plank pamoja 🙌';

NEW.P26.reel = reel([
  [2.6, st('Coach, wateja wako wanasemaje *kuhusu wewe?*', 'Coach, what do your clients say about you?', { theme: 'volt' })],
  [4.4, { clip: { src: DEMO('FitFlex_App_Demo_9x16_v3.mp4'), from: 20.5, width: 520, y: 640 }, backdrop: { type: 'banner', theme: 'ink', sw: 'Mteja anaona profile yako *kabla ya kukutumia ujumbe.*', en: 'Clients see your profile before they message you. (Sample data)' } }],
  [3.2, frag('star', 'Reviews kutoka kwa wateja *waliobook.*', 'Reviews from clients who booked you.', { theme: 'ink' })],
  [4.6, { type: 'tips', theme: 'calm', title: 'Review *3* za kwanza, hivi', items: [{ icon: 'calendar', sw: 'Omba baada ya session ya 3', en: 'Ask after the third session, not the first' }, { icon: 'chat', sw: 'Mkumbushe ndani ya app', en: 'Remind them in the app, not on WhatsApp' }, { icon: 'star', sw: 'Moja ya kweli > sifa kumi', en: 'One real review beats ten compliments' }] }],
  [4, cta('lead', 'Wewe ni coach? Andika', 'We’ll send you the steps to join as a trainer.', { keyword: 'TRAINER' })],
], st('Wateja wako wanasemaje *kuhusu wewe?*', 'What do your clients say about you?', { theme: 'volt', kicker: 'Coach' }));
NEW.P26.caption.sw = NEW.P26.caption.sw.replace('Wewe ni coach? Andika TRAINER', 'Tip: omba review baada ya session ya tatu, na umkumbushe mteja ndani ya app.\n\nWewe ni coach? Andika TRAINER');
NEW.P26.caption.en = NEW.P26.caption.en.replace('Are you a coach? Comment TRAINER', 'Tip: ask for a review after the third session, and remind the client in the app.\n\nAre you a coach? Comment TRAINER');

NEW.P28.caption.sw = NEW.P28.caption.sw.replace('1️⃣ Tembea dakika 20 baada ya kazi\n2️⃣ Kimbia polepole kiasi cha kuongea', '1️⃣ Shuka daladala kituo kimoja kabla, tembea kilichobaki\n2️⃣ Kimbia mapema, kabla ya jua kali, polepole kiasi cha kuongea');
NEW.P28.caption.en = NEW.P28.caption.en.replace('1️⃣ Walk 20 minutes after work\n2️⃣ Run slowly enough to talk', '1️⃣ Get off the daladala one stop early and walk the rest\n2️⃣ Run early, before the sun gets strong, slowly enough to talk');
NEW.P28.reel.scenes[1].card = tip('1 · Kutembea', 'run', 'Shuka daladala *kituo kimoja kabla.*', 'Get off the daladala one stop early and walk the rest.', '', { theme: 'ink' });
NEW.P28.reel.scenes[2].card = tip('2 · Kukimbia', 'clock', 'Kimbia mapema, *kabla ya jua kali.*', 'Run early, before the sun gets strong, slowly enough to talk.', '', { theme: 'calm' });
NEW.P28.reel.subtitles[1].text = 'Shuka daladala kituo kimoja kabla.'; NEW.P28.reel.subtitles[2].text = 'Kimbia mapema, kabla ya jua kali.';

NEW.P30.caption.sw = 'Ulishawahi kulipia gym ambayo hukuitumia? 😅 Mbali sana, au haikuwa unavyotarajia.\n\nKwenye app ya FitFlex unaona gym zote washirika za daraja lako kabla ya kulipa, unahifadhi zilizo karibu na nyumbani na kazini, na unasoma reviews za waliofanya mazoezi pale.\n\nAndika PASS tukutumie link ya kupakua app.';
NEW.P30.caption.en = 'Ever paid for a gym you never used? 😅 Too far, or not what you expected.\n\nIn the FitFlex app you see every partner gym in your tier before you pay, save the ones near home and work, and read reviews from people who trained there.\n\nComment PASS and we’ll send you the app download link.';
NEW.P30.slides[0] = { ...NEW.P30.slides[0], kicker: 'Kabla hujalipa', sw: 'Ulilipia gym ambayo *hukuitumia?*', en: 'Ever paid for a gym you never used? See every partner gym your pass covers first.' };

const posts = [];
for (const c of cal.posts) {
  const p = pilot.posts.find(x => x.id === c.id);
  if (p) { posts.push({ ...p, date: `${c.date}T17:00:00`, week: c.week, audience: c.audience, series: c.audience === 'all' ? SERIES.all : p.series, approved_pilot: true }); continue; }
  const n = NEW[c.id]; if (!n) throw new Error(`no post for ${c.id}`);
  const audience = c.audience;
  posts.push({
    id: c.id, date: `${c.date}T17:00:00`, format: n.format, ...(n.reel_type ? { reel_type: n.reel_type } : {}), audience,
    campaign: c.date < '2027-02-01' ? 'ANZA NA FITFLEX' : 'ENDELEA NA FITFLEX', week: c.week, pillar: c.pillar, objective: n.objective, journey_stage: n.journey_stage,
    template: n.template, series: SERIES[audience], hook: c.hook_sw, hook_en: c.hook_en, preflight: n.preflight,
    cta: n.cta || { type: c.cta_type, ...(c.keyword ? { keyword: c.keyword } : {}) }, claims: n.claims, publish_language: n.publish_language,
    caption: n.caption, hashtags: HT[audience], assets_required: n.assets_required || [], assets_optional: n.assets_optional || [], production_state: n.production_state,
    original: { v1_slot: c.slot_was, change: c.change || '', ...(fs.existsSync(`/Users/chollo/FitFlex/social-batches/2026-12-30_2027-02-28/${c.slot_was}/contact.png`) ? { v1_contact: `/Users/chollo/FitFlex/social-batches/2026-12-30_2027-02-28/${c.slot_was}/contact.png`, v1_hook: (v1.find(x => x.id === c.slot_was)?.slides?.[0]?.sw || '').replace(/\*/g, '').replace(/\n/g, ' ') } : {}) }, ...(n.note ? { note: n.note } : {}),
    ...(n.slides ? { slides: n.slides } : {}), ...(n.reel ? { reel: n.reel } : {}), ...(n.production ? { production: n.production } : {}),
  });
}
const out = { batch: '2026-12-30..2027-02-28-v2', schema: 'fitflex-social-v2', brand: pilot.brand, networks: pilot.networks, swahili_review: pilot.swahili_review, posts };
fs.writeFileSync(path.join(here, '2027-01..02.json'), JSON.stringify(out, null, 2));
console.log(`wrote ${posts.length} posts`);

// Editorial QA (Claude, 2026-12-16): 13 criteria, 1–10; not engagement predictions. null = not scorable yet.
const K = ['hook', 'relatability', 'storytelling', 'visual', 'readability', 'brand', 'swahili', 'audience_fit', 'value', 'shareability', 'cta_clarity', 'accuracy', 'originality'];
const QA = {
  P01: [[8, 9, 8, 8, 8, 9, 7, 9, 6, 7, 8, 9, 8], 'Owner pain is instantly recognisable; real owner-app clip carries the turn.'],
  P06: [[8, 8, 8, 8, 8, 9, 8, 9, 7, 7, 8, 9, 7], 'Revision 1 (7.6 → 8.0): added the team group-chat rivalry opener; was text-only.'],
  P07: [[9, 9, 6, 8, 9, 9, 8, 9, 6, 9, 9, 10, 8], 'Pure share post; no product claim on purpose.'],
  P08: [[8, 8, 8, 8, 8, 9, 7, 9, 8, 7, 8, 9, 7], 'Real plan-builder recording makes the demo credible.'],
  P09: [[8, 8, 7, 8, 9, 9, 8, 9, 8, 6, 8, 9, 7], 'CTA changed to save to break a run of three lead CTAs.'],
  P10: [[8, 8, 7, 8, 9, 9, 7, 9, 9, 6, 8, 9, 7], 'Revision 1 (7.8 → 8.0): myth-busting cover hook.'],
  P11: [[8, 9, 7, null, null, 9, 7, 9, 6, 8, 8, 10, 8], 'Concept only until filmed; visual and readability scored after the edit.'],
  P12: [[9, 9, 8, 8, 8, 9, 7, 9, 6, 9, 9, 9, 8], 'Strong comedy beat; chips joke may need a native check for tone.'],
  P13: [[8, 8, 7, 9, 8, 9, 7, 9, 8, 8, 8, 9, 7], 'Revision 2 (7.9 → 8.1): share CTA aimed at other gym owners.'],
  P14: [[8, 9, 7, 8, 9, 9, 8, 9, 8, 8, 8, 9, 7], 'Revision 2 (7.9 → 8.2): now an evergreen gym-bag checklist; the marketplace mention stays early-access in the caption.'],
  P16: [[9, 9, 8, 8, 8, 9, 7, 9, 6, 9, 9, 9, 8], 'Very shareable; leaderboard wording kept to what the product does.'],
  P17: [[8, 9, 8, 8, 8, 9, 7, 9, 7, 7, 8, 9, 7], 'The 34/31/40 line is the hook; labelled as an example.'],
  P18: [[8, 9, 8, 8, 8, 9, 7, 9, 9, 7, 8, 9, 8], 'Revision 2 (7.8 → 8.2): replaced with a February comeback plan; no longer overlaps P04.'],
  P19: [[8, 8, 8, 8, 8, 9, 7, 9, 9, 6, 8, 9, 7], 'Useful owner routine; check-ins screen chosen to avoid sample prices.'],
  P21: [[8, 8, 7, 8, 9, 9, 7, 9, 9, 8, 8, 9, 8], 'Publish only once Ramadan’s start is confirmed; tone kept respectful, no medical claims.'],
  P22: [[8, 9, 8, 8, 8, 9, 7, 9, 8, 7, 8, 9, 8], 'Revision 2 (7.9 → 8.2): dropped the unclear edit-profile clip; adds a practical three-answers tip.'],
  P24: [[8, 8, 6, 9, 9, 9, 8, 8, 7, 8, 9, 10, 7], 'Revision 2 (7.9 → 8.2): caption adds a 20-minute partner workout; still Ramadan-aware.'],
  P25: [[8, 8, 7, 6, 8, 9, 7, 8, 7, 8, 8, 9, 7], 'Animatic only; needs lifestyle footage and a real challenge recording.'],
  P26: [[8, 8, 8, 8, 8, 9, 7, 9, 8, 7, 8, 9, 8], 'Revision 2 (7.8 → 8.1): adds how to earn the first three reviews.'],
  F02: [[7, 8, 7, null, null, 9, 7, 8, 6, 6, 8, 10, 7], 'Needs real behind-the-scenes photos and the team’s two true sentences.'],
  P28: [[8, 9, 7, 8, 8, 9, 7, 8, 8, 7, 8, 9, 8], 'Revision 2 (7.8 → 8.0): local, practical tips (daladala stop, before the heat).'],
  P29: [[8, 8, 8, 8, 8, 9, 7, 9, 9, 6, 8, 9, 7], 'Practical owner timeline.'],
  P30: [[8, 9, 7, 8, 9, 9, 7, 9, 8, 7, 8, 9, 7], 'Revision 2 (7.7 → 8.1): opens with a relatable hook; same real app screen.'],
};
for (const p of out.posts) {
  const q = QA[p.id]; if (!q) continue;
  p.qa = { scores: Object.fromEntries(K.map((k, i) => [k, q[0][i]]).filter(([, v]) => v != null)), notes: q[1], scored_by: 'claude (editorial judgement, not an engagement prediction)' };
}
fs.writeFileSync(path.join(here, '2027-01..02.json'), JSON.stringify(out, null, 2));
console.log('qa scores added');
