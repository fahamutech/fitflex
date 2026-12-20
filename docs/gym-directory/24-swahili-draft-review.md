# Gym directory: Swahili first drafts for review

15 December 2026. **These are drafts, not approved translations.** The portal still shows "[SW pending review]" with the English for every one of these strings; nothing below is in the app. A native speaker reviews each row, writes a comment, and sets the status to Approved or Changed. Only approved rows go into `src/lib/i18n-gym-directory.ts`, in a separate pull request.

The same table as a spreadsheet: `24-swahili-draft-review.csv` (open it in Excel or Google Sheets; it has the reviewer columns).

- **Coverage gap (found 16 December 2026):** the app has 580 gym-directory strings; 224 of them, from the first Phase 2 build, have no draft in this file. The complete list, with those marked "no draft yet", is in doc 34's Swahili workbook.
- 361 strings (213 before 15 December 2026 plus 148 added that day, listed in the last section):
- Before: 213 strings: 204 from the Phase 2 corrections and 9 from national coverage (`gd.f.ward`, `gd.f.shehia`, …).
- 44 are about the owner's permission or what FitFlex shows, marked **Legal / consent**. They must also be checked against the wording Tanzanian counsel approves (Q-01).
- 16 touch personal data, location or photos, marked **Privacy**.
- `{name}`, `{n}` and the other words in braces are filled in by the system and must stay exactly as they are.
- Written by a non-native speaker, following the FitFlex glossary (`docs/localization/fitflex-terminology-glossary.md`): gym stays "gym", Draft = Rasimu, Publish = Chapisha, Archive = Weka kando, Preview = Hakiki, Restore = Rudisha, Region = Mkoa, District = Wilaya, Opening hours = Saa za kufungua, Not set = Haijawekwa, optional = "(si lazima)".

## Word choices to settle first

These words appear in many rows. Settling them first makes the rest quicker.

| English | Draft | Why |
|---|---|---|
| directory | saraka | "Saraka ya gym" |
| listing (a gym in the directory) | gym iliyoorodheshwa | No glossary word yet |
| check (the details) | kagua | "Hakiki" is already Preview |
| unpublish | ondoa kwenye chapisho | |
| map pin | pini ya ramani | "alama" is already Rating |
| active partner | mshirika hai | glossary "hai" |
| changed their mind (withdrew) | amebadili msimamo | or "ameondoa ruhusa" |
| unclaimed | bila mmiliki | |

## All strings

| Key | English | Proposed Swahili | Screen or module | Review | Notes |
|---|---|---|---|---|---|
| `gd.scope` | Gym directory: add and edit drafts | Saraka ya gym: kuongeza na kuhariri rasimu | Staff permissions (Users page) |  | "Saraka" for directory: confirm. |
| `gd.scope.manage` | Gym directory: publish, merge and archive | Saraka ya gym: kuchapisha, kuunganisha na kuweka kando | Staff permissions (Users page) |  |  |
| `gd.add` | Add full listing | Ongeza gym kwa maelezo kamili | Listing list and navigation |  | "Listing" is written as "gym iliyoorodheshwa" (listed gym) throughout: confirm or choose another word. |
| `gd.search` | Search by name, area, phone or listing ID | Tafuta kwa jina, eneo, simu au namba ya gym | Listing list and navigation |  |  |
| `gd.view.due` | Needs checking | Inahitaji kukaguliwa | Needs-checking queue |  | "Check" is "kagua" throughout, because "Hakiki" already means Preview. |
| `gd.empty.body` | Add the first one. It stays a draft until a supervisor publishes it. | Ongeza ya kwanza. Itabaki rasimu hadi msimamizi aichapishe. | Listing list and navigation |  |  |
| `gd.new.subtitle` | It stays a draft until a supervisor publishes it. | Itabaki rasimu hadi msimamizi aichapishe. | Listing list and navigation |  |  |
| `gd.photo.file.hint` | A JPEG or PNG photo is best. Large photos are made smaller for you. | Picha ya JPEG au PNG ni bora zaidi. Picha kubwa zinapunguzwa ukubwa kwa ajili yako. | Photos | Privacy |  |
| `gd.photo.take` | Take a photo | Piga picha | Photos | Privacy |  |
| `gd.photo.preparing` | Preparing the picture… | Inaandaa picha… | Photos | Privacy |  |
| `gd.h.all` | Everything | Yote | History |  |  |
| `gd.h.checks` | Checks only | Ukaguzi pekee | History |  |  |
| `gd.sections` | Gym directory sections | Sehemu za saraka ya gym | Listing list and navigation |  |  |
| `gd.section.overview` | Overview | Muhtasari | Listing list and navigation |  |  |
| `gd.section.list` | All listings | Gym zote zilizoorodheshwa | Listing list and navigation |  |  |
| `gd.section.map` | Map | Ramani | Listing list and navigation |  |  |
| `gd.section.check` | Needs checking | Inahitaji kukaguliwa | Needs-checking queue |  |  |
| `gd.view.mine` | My drafts | Rasimu zangu | Listing list and navigation |  |  |
| `gd.view.unclaimed` | Unclaimed | Bila mmiliki | Listing list and navigation |  |  |
| `gd.view.claimed` | Claimed | Ina mmiliki | Listing list and navigation |  |  |
| `gd.view.permission_missing` | Owner not asked | Mmiliki hajaulizwa | Listing list and navigation | Legal / consent |  |
| `gd.view.permission_granted` | Owner agreed | Mmiliki amekubali | Listing list and navigation | Legal / consent |  |
| `gd.view.permission_refused` | Owner said no | Mmiliki amekataa | Listing list and navigation | Legal / consent |  |
| `gd.view.archived` | Archived | Zilizowekwa kando | Listing list and navigation |  |  |
| `gd.status.archived` | Archived | Imewekwa kando | Listing list and navigation |  |  |
| `gd.area.region` | {name} region | Mkoa wa {name} | Listing list and navigation |  |  |
| `gd.col.status` | Status | Hali | Listing list and navigation |  |  |
| `gd.col.next` | Next check | Ukaguzi ujao | Needs-checking queue |  |  |
| `gd.col.checkedBy` | Checked by | Imekaguliwa na | Needs-checking queue |  |  |
| `gd.choose` | Choose | Chagua | Listing list and navigation |  |  |
| `gd.yes` | Yes | Ndiyo | Listing list and navigation |  |  |
| `gd.no` | No | Hapana | Listing list and navigation |  |  |
| `gd.id` | Listing ID | Namba ya gym | Listing list and navigation |  |  |
| `gd.f.region` | Region | Mkoa | Listing editor (areas) |  |  |
| `gd.ov.unique` | Gyms on record | Gym zilizo kwenye rekodi | Directory overview |  |  |
| `gd.ov.unique.sub` | Partners and listings together. Merged and archived records are left out. | Washirika na gym zilizoorodheshwa kwa pamoja. Zilizounganishwa na zilizowekwa kando hazihesabiwi. | Directory overview |  |  |
| `gd.ov.listings` | Directory listings | Gym zilizoorodheshwa kwenye saraka | Directory overview |  |  |
| `gd.ov.listings.about` | Information only. These gyms cannot sell plans or take check-ins. | Kwa taarifa tu. Gym hizi haziwezi kuuza vifurushi wala kupokea wanaoingia. | Directory overview | Legal / consent |  |
| `gd.ov.total` | All listings | Gym zote zilizoorodheshwa | Directory overview |  |  |
| `gd.ov.unclaimed.note` | No owner account | Hakuna akaunti ya mmiliki | Directory overview |  | "Unclaimed" is "Bila mmiliki" in short labels. |
| `gd.ov.claimed` | Claimed, not trading | Ina mmiliki, haifanyi biashara | Directory overview |  |  |
| `gd.ov.claimed.note` | Has an owner account, not a partner | Ina akaunti ya mmiliki, si mshirika | Directory overview |  |  |
| `gd.ov.todo` | Needs attention | Zinahitaji kushughulikiwa | Directory overview |  |  |
| `gd.ov.due.note` | {never} never checked, {overdue} overdue, {soon} due soon | {never} hazijawahi kukaguliwa, {overdue} zimechelewa, {soon} zinakaribia | Directory overview |  |  |
| `gd.ov.permission.note` | {yes} agreed, {no} said no | {yes} wamekubali, {no} wamekataa | Directory overview | Legal / consent |  |
| `gd.ov.partnersTitle` | FitFlex partner gyms | Gym washirika wa FitFlex | Directory overview |  |  |
| `gd.ov.partners.about` | Counted apart from the listings above. Managed on the Gyms page. | Zinahesabiwa tofauti na gym zilizoorodheshwa hapo juu. Zinasimamiwa kwenye ukurasa wa Gym. | Directory overview |  |  |
| `gd.ov.partners` | Active partners | Washirika hai | Directory overview |  | "Active partner" as "Mshirika hai", following the glossary use of "hai": confirm. |
| `gd.ov.partnersNoPin` | Partners without a map pin | Washirika wasio na pini ya ramani | Directory overview |  | "Map pin" is "pini ya ramani"; "alama" is already used for Rating. |
| `gd.ov.coverage` | Coverage | Maeneo yanayofikiwa | Directory overview |  |  |
| `gd.ov.regions` | By region | Kwa mkoa | Directory overview |  |  |
| `gd.ov.districts` | By district | Kwa wilaya | Directory overview |  |  |
| `gd.ov.without` | Listings with no area filled in, not counted here: {n} | Gym zilizoorodheshwa bila eneo, hazijahesabiwa hapa: {n} | Directory overview |  |  |
| `gd.ov.partnersWithout` | Active partners with no area filled in, not counted here: {n} | Washirika hai bila eneo, hawajahesabiwa hapa: {n} | Directory overview |  |  |
| `gd.kind.active_partner` | Active partner | Mshirika hai | Map |  |  |
| `gd.kind.unclaimed` | Unclaimed listing | Gym isiyo na mmiliki | Map |  |  |
| `gd.kind.claimed_inactive` | Claimed, not trading | Ina mmiliki, haifanyi biashara | Map |  |  |
| `gd.kind.draft` | Draft listing | Rasimu | Map |  |  |
| `gd.kind.temporarily_closed` | Temporarily closed | Imefungwa kwa muda | Map |  |  |
| `gd.kind.onboarding` | Joining as a partner | Inajiunga kama mshirika | Map |  |  |
| `gd.kind.suspended_partner` | Suspended partner | Mshirika aliyesimamishwa | Map |  |  |
| `gd.map.allRegions` | All regions | Mikoa yote | Map |  |  |
| `gd.map.cityDistrict` | City or district | Jiji au wilaya | Map |  |  |
| `gd.map.commercial` | Partner status | Hali ya ushirikiano | Map |  |  |
| `gd.map.any` | Any | Yoyote | Map |  |  |
| `gd.map.commercial.active` | Active partner | Mshirika hai | Map |  |  |
| `gd.map.commercial.onboarding` | Joining | Inajiunga | Map |  |  |
| `gd.map.commercial.suspended` | Suspended | Imesimamishwa | Map |  |  |
| `gd.map.commercial.none` | Not a partner | Si mshirika | Map |  |  |
| `gd.map.kind` | Type | Aina | Map |  |  |
| `gd.map.key` | What the letters mean | Maana ya herufi | Map |  |  |
| `gd.map.group` | {n} gyms here. Zoom in | Gym {n} hapa. Kuza ramani | Map |  | "Kuza ramani" = zoom in: check. |
| `gd.map.count` | {n} gyms on the map | Gym {n} kwenye ramani | Map |  |  |
| `gd.map.none` | No gym matches. Change the filters. | Hakuna gym inayolingana. Badilisha vichujio. | Map |  |  |
| `gd.map.missing` | {n} gyms without a map pin | Gym {n} bila pini ya ramani | Map |  |  |
| `gd.map.missing.about` | They cannot be drawn until someone adds a pin. | Haziwezi kuonyeshwa hadi mtu aweke pini. | Map |  |  |
| `gd.check.about` | Details are due another check {n} months after the last one. Nothing is unpublished or deleted when a check is late. | Maelezo yanapaswa kukaguliwa tena miezi {n} baada ya ukaguzi uliopita. Hakuna kinachoondolewa wala kufutwa ukaguzi ukichelewa. | Needs-checking queue |  |  |
| `gd.check.never` | Never checked | Haijawahi kukaguliwa | Needs-checking queue |  |  |
| `gd.check.overdue` | Overdue | Imechelewa | Needs-checking queue |  |  |
| `gd.check.due_soon` | Due soon | Inakaribia | Needs-checking queue |  |  |
| `gd.check.ok` | Up to date | Iko sawa | Needs-checking queue |  |  |
| `gd.check.now` | Now | Sasa | Needs-checking queue |  |  |
| `gd.check.nobody` | Nobody yet | Bado hakuna | Needs-checking queue |  |  |
| `gd.check.none` | Nothing needs checking | Hakuna kinachohitaji kukaguliwa | Needs-checking queue |  |  |
| `gd.check.next` | Next check by {date} | Ukaguzi ujao kabla ya {date} | Needs-checking queue |  |  |
| `gd.check.by` | Checked by {who} | Imekaguliwa na {who} | Needs-checking queue |  |  |
| `gd.checked.title` | Did you check {name} today? | Je, umekagua {name} leo? | Needs-checking queue |  |  |
| `gd.checked.body` | Say yes only if the name, place, contact and opening hours are right. Save any corrections first. | Jibu ndiyo tu kama jina, mahali, mawasiliano na saa za kufungua ni sahihi. Hifadhi marekebisho yoyote kwanza. | Needs-checking queue |  |  |
| `gd.checked.note` | How you checked | Ulikaguaje | Needs-checking queue |  |  |
| `gd.checked.note.hint` | For example: called the front desk | Kwa mfano: nilipiga simu mapokezi | Needs-checking queue |  | First person ("nilipiga simu") because the representative is describing what they did. |
| `gd.checked.named` | Mark {name} as checked today | Weka {name} kuwa imekaguliwa leo | Needs-checking queue |  |  |
| `gd.own` | Owner permission | Ruhusa ya mmiliki | Owner permission | Legal / consent |  |
| `gd.own.about` | FitFlex shows a gym only when its owner has agreed. Photos need their own permission. | FitFlex huonyesha gym pale tu mmiliki wake amekubali. Picha zinahitaji ruhusa yake tofauti. | Owner permission | Legal / consent |  |
| `gd.own.record` | Record an answer | Andika jibu | Owner permission | Legal / consent |  |
| `gd.own.title` | What did the owner of {name} say? | Mmiliki wa {name} alisema nini? | Owner permission | Legal / consent |  |
| `gd.own.body` | This is kept on the record. It does not publish the listing. | Hili linahifadhiwa kwenye rekodi. Halichapishi gym. | Owner permission | Legal / consent |  |
| `gd.own.said` | Answer | Jibu | Owner permission | Legal / consent |  |
| `gd.own.granted` | The owner agreed | Mmiliki amekubali | Owner permission | Legal / consent |  |
| `gd.own.granted.hint` | FitFlex may show the name, place, contact and opening hours | FitFlex inaweza kuonyesha jina, mahali, mawasiliano na saa za kufungua | Owner permission | Legal / consent |  |
| `gd.own.declined` | The owner said no | Mmiliki amekataa | Owner permission | Legal / consent |  |
| `gd.own.declined.hint` | The listing cannot be published | Gym hii haiwezi kuchapishwa | Owner permission | Legal / consent |  |
| `gd.own.withdrawn` | The owner changed their mind | Mmiliki amebadili msimamo | Owner permission | Legal / consent | "Changed their mind" as "amebadili msimamo": a native speaker may prefer "ameondoa ruhusa" (withdrew permission). |
| `gd.own.withdrawn.hint` | The listing is unpublished at once | Gym inaondolewa kwenye chapisho mara moja | Owner permission | Legal / consent | "Unpublish" is "ondoa kwenye chapisho" throughout: confirm. |
| `gd.own.who` | Who said so | Nani alisema | Owner permission | Legal / consent |  |
| `gd.own.who.hint` | Their name and role at the gym | Jina lake na nafasi yake kwenye gym | Owner permission | Legal / consent |  |
| `gd.own.how` | How | Kwa njia gani | Owner permission | Legal / consent |  |
| `gd.own.how.visit` | In person | Ana kwa ana | Owner permission | Legal / consent |  |
| `gd.own.how.phone` | By phone | Kwa simu | Owner permission | Legal / consent |  |
| `gd.own.how.message` | By message | Kwa ujumbe | Owner permission | Legal / consent |  |
| `gd.own.how.email` | By email | Kwa barua pepe | Owner permission | Legal / consent |  |
| `gd.own.how.letter` | In writing | Kwa maandishi | Owner permission | Legal / consent |  |
| `gd.own.when` | When | Lini | Owner permission | Legal / consent |  |
| `gd.own.note` | Anything else (optional) | Jambo lingine (si lazima) | Owner permission | Legal / consent |  |
| `gd.own.unpublishes` | This listing is published. Saving this unpublishes it at once. | Gym hii imechapishwa. Ukihifadhi hili, itaondolewa kwenye chapisho mara moja. | Owner permission | Legal / consent |  |
| `gd.own.status.none` | Not asked yet | Bado hajaulizwa | Owner permission | Legal / consent |  |
| `gd.own.status.granted` | Agreed | Amekubali | Owner permission | Legal / consent |  |
| `gd.own.status.declined` | Said no | Amekataa | Owner permission | Legal / consent |  |
| `gd.own.status.withdrawn` | Changed their mind | Amebadili msimamo | Owner permission | Legal / consent |  |
| `gd.own.recordedBy` | recorded by {who} | imeandikwa na {who} | Owner permission | Legal / consent |  |
| `gd.pub.agreed` | The owner agreed: {who}, {how}, {when}. | Mmiliki amekubali: {who}, {how}, {when}. | Publishing | Legal / consent |  |
| `gd.notYet` | It cannot be published yet. | Bado haiwezi kuchapishwa. | Publishing | Legal / consent |  |
| `gd.canPublish` | It can be published. | Inaweza kuchapishwa. | Publishing | Legal / consent |  |
| `gd.canPublish.supervisor` | It is ready for a directory supervisor to publish. | Iko tayari kuchapishwa na msimamizi wa saraka. | Publishing | Legal / consent |  |
| `gd.problem.owner_permission_missing` | The owner has not been asked, or their answer is not recorded. | Mmiliki hajaulizwa, au jibu lake halijaandikwa. | Publishing | Legal / consent |  |
| `gd.problem.owner_declined` | The owner said no. | Mmiliki amekataa. | Publishing | Legal / consent |  |
| `gd.problem.owner_withdrew` | The owner changed their mind. | Mmiliki amebadili msimamo. | Publishing | Legal / consent |  |
| `gd.problem.closed_for_good` | The gym has closed for good. | Gym imefungwa kabisa. | Publishing |  |  |
| `gd.problem.merged` | It was merged into another gym. | Imeunganishwa na gym nyingine. | Publishing |  |  |
| `gd.problem.archived` | It is archived. | Imewekwa kando. | Publishing |  |  |
| `gd.locked` | This listing is no longer a draft, so only a directory supervisor can change it. You can still mark it as checked and record what the owner says. | Gym hii si rasimu tena, kwa hiyo msimamizi wa saraka pekee ndiye anaweza kuibadilisha. Bado unaweza kuiweka kuwa imekaguliwa na kuandika jibu la mmiliki. | Listing editor |  |  |
| `gd.missing` | Still to fill in | Bado kujazwa | Listing editor |  |  |
| `gd.missing.city` | city | jiji | Listing editor |  |  |
| `gd.missing.pin` | map pin | pini ya ramani | Listing editor |  |  |
| `gd.missing.contact` | a public contact | mawasiliano ya umma | Listing editor |  |  |
| `gd.missing.hours` | opening hours | saa za kufungua | Listing editor |  |  |
| `gd.missing.description` | description | maelezo | Listing editor |  |  |
| `gd.missing.photos` | photos | picha | Listing editor |  |  |
| `gd.missing.checked` | a check of the details | ukaguzi wa maelezo | Listing editor |  |  |
| `gd.missing.permission` | the owner's answer | jibu la mmiliki | Listing editor |  |  |
| `gd.social` | Social media | Mitandao ya kijamii | Listing editor |  |  |
| `gd.social.hint` | The gym's own pages. A full link, or @name. | Kurasa za gym yenyewe. Kiungo kamili, au @jina. | Listing editor |  |  |
| `gd.social.instagram` | Instagram | Instagram | Listing editor |  |  |
| `gd.social.facebook` | Facebook | Facebook | Listing editor |  |  |
| `gd.social.tiktok` | TikTok | TikTok | Listing editor |  |  |
| `gd.social.whatsapp` | WhatsApp | WhatsApp | Listing editor |  |  |
| `gd.social.youtube` | YouTube | YouTube | Listing editor |  |  |
| `gd.notes` | Internal notes | Maelezo ya ndani | Listing editor | Privacy |  |
| `gd.notes.hint` | Only directory staff see these. Do not write private details about people. | Wafanyakazi wa saraka pekee ndio wanaoyaona. Usiandike taarifa binafsi za watu. | Listing editor | Privacy |  |
| `gd.archive` | Archive | Weka kando | Archive and restore |  | Glossary: Archive = "Weka kando". |
| `gd.archive.title` | Archive {name}? | Weka {name} kando? | Archive and restore |  |  |
| `gd.archive.body` | It leaves the lists, the map and the counts, and is unpublished. Nothing is deleted, and it can be restored. | Itaondoka kwenye orodha, ramani na hesabu, na itaondolewa kwenye chapisho. Hakuna kinachofutwa, na inaweza kurudishwa. | Archive and restore |  |  |
| `gd.restore` | Restore | Rudisha | Archive and restore |  | Same word as moderation Restore ("Rudisha"). |
| `gd.restore.title` | Restore {name}? | Rudisha {name}? | Archive and restore |  |  |
| `gd.restore.body` | It comes back to the directory, unpublished. | Inarudi kwenye saraka, bila kuchapishwa. | Archive and restore |  |  |
| `gd.state.archived` | Archived: {reason} | Imewekwa kando: {reason} | Archive and restore |  |  |
| `gd.preview` | Preview | Hakiki | Listing preview |  | Glossary: Preview = "Hakiki". |
| `gd.preview.body` | What people would see if this listing were shown. It is not shown now. | Kile watu wangeona kama gym hii ingeonyeshwa. Haionyeshwi sasa. | Listing preview | Privacy |  |
| `gd.preview.info` | Information only | Kwa taarifa tu | Listing preview | Legal / consent |  |
| `gd.preview.closed` | Closed | Imefungwa | Listing preview |  |  |
| `gd.preview.ask` | Opening hours not known | Saa za kufungua hazijulikani | Listing preview |  |  |
| `gd.dup.reason.same_name_same_region` | same name in the same region | jina moja katika mkoa mmoja | Duplicate review |  |  |
| `gd.quick` | Quick add | Ongeza haraka | Quick Add |  |  |
| `gd.quick.subtitle` | Four facts are enough. It is saved as a draft and shown to nobody. | Taarifa nne zinatosha. Inahifadhiwa kama rasimu na haionyeshwi kwa mtu yeyote. | Quick Add | Privacy |  |
| `gd.quick.area` | Area or neighbourhood | Eneo au mtaa | Quick Add |  |  |
| `gd.quick.source.visit` | I visited the gym | Nilitembelea gym | Quick Add |  |  |
| `gd.quick.source.phone` | I called the gym | Nilipiga simu gym | Quick Add |  |  |
| `gd.quick.source.own_page` | The gym's own website or page | Tovuti au ukurasa wa gym yenyewe | Quick Add |  |  |
| `gd.quick.source.sign` | A sign or advert | Bango au tangazo | Quick Add |  |  |
| `gd.quick.source.other` | Something else | Kitu kingine | Quick Add |  |  |
| `gd.quick.source.say` | Where from? | Kutoka wapi? | Quick Add |  |  |
| `gd.quick.where` | Where it is | Mahali ilipo | Quick Add |  |  |
| `gd.quick.where.hint` | Use your location if you are standing at the gym. | Tumia mahali ulipo kama umesimama kwenye gym. | Quick Add |  |  |
| `gd.quick.more` | If you have it now | Kama unazo sasa | Quick Add |  |  |
| `gd.quick.phone` | Public phone | Simu ya umma | Quick Add |  |  |
| `gd.quick.asked` | I asked the owner if FitFlex may show the gym | Nilimuuliza mmiliki kama FitFlex inaweza kuonyesha gym | Quick Add | Legal / consent |  |
| `gd.quick.save` | Save draft | Hifadhi rasimu | Quick Add |  | Same as existing "Hifadhi rasimu". |
| `gd.quick.done` | {name} is saved | {name} imehifadhiwa | Quick Add |  |  |
| `gd.quick.done.body` | It is a draft. Nobody outside the directory team can see it. | Ni rasimu. Hakuna mtu nje ya timu ya saraka anayeweza kuiona. | Quick Add | Privacy |  |
| `gd.quick.another` | Add another gym | Ongeza gym nyingine | Quick Add |  |  |
| `gd.quick.complete` | Complete the details | Kamilisha maelezo | Quick Add |  |  |
| `gd.quick.list` | Back to the directory | Rudi kwenye saraka | Quick Add |  |  |
| `gd.quick.photo.sending` | Sending the photo… | Inatuma picha… | Quick Add |  |  |
| `gd.quick.photo.done` | The photo is saved too. | Picha nayo imehifadhiwa. | Quick Add |  |  |
| `gd.quick.photo.failed` | The gym is saved, but the photo is not. | Gym imehifadhiwa, lakini picha haijahifadhiwa. | Quick Add |  |  |
| `gd.quick.photo.retry` | Send the photo again | Tuma picha tena | Quick Add |  |  |
| `gd.gps.use` | Use my location | Tumia mahali nilipo | Quick Add (location) | Privacy |  |
| `gd.gps.found` | Location added, accurate to about {m} m. | Mahali pameongezwa, kwa usahihi wa takriban mita {m}. | Quick Add (location) | Privacy |  |
| `gd.gps.rough` | That is not very exact. Check the pin on the map. | Si sahihi sana. Kagua pini kwenye ramani. | Quick Add (location) | Privacy |  |
| `gd.gps.placed` | Map pin added. | Pini ya ramani imeongezwa. | Quick Add (location) | Privacy |  |
| `gd.gps.denied` | This browser is not allowed to use your location. Place the pin on the map, or write the address. | Kivinjari hiki hakiruhusiwi kutumia mahali ulipo. Weka pini kwenye ramani, au andika anwani. | Quick Add (location) | Privacy |  |
| `gd.gps.slow` | Your location took too long. Try again outside, place the pin on the map, or write the address. | Kupata mahali ulipo kumechukua muda mrefu. Jaribu tena ukiwa nje, weka pini kwenye ramani, au andika anwani. | Quick Add (location) | Privacy |  |
| `gd.gps.unavailable` | Your location could not be found. Place the pin on the map, or write the address. | Mahali ulipo hapajapatikana. Weka pini kwenye ramani, au andika anwani. | Quick Add (location) | Privacy |  |
| `gd.h.gym_directory_permission_recorded` | Owner's answer recorded | Jibu la mmiliki limeandikwa | History | Legal / consent |  |
| `gd.h.gym_directory_archived` | Archived | Imewekwa kando | History |  |  |
| `gd.h.gym_directory_restored` | Restored | Imerudishwa | History |  |  |
| `gd.h.gym_state_changed` | State changed on another page | Hali imebadilishwa kwenye ukurasa mwingine | History |  |  |
| `gd.err.offline` | No connection. Nothing you typed is lost. Try again when you have a signal. | Hakuna intaneti. Ulichoandika hakijapotea. Jaribu tena ukipata mtandao. | Error messages |  | Glossary: no connection = "Hakuna intaneti"; "mtandao" is used for signal here: check. |
| `gd.err.heic_not_supported` | This is an iPhone HEIC photo, which cannot be used here. On the iPhone choose Settings, Camera, Formats, Most Compatible and take it again, or send a screenshot of it. | Hii ni picha ya iPhone ya HEIC, ambayo haiwezi kutumika hapa. Kwenye iPhone chagua Settings, Camera, Formats, Most Compatible kisha upige tena, au tuma picha ya skrini yake. | Error messages | Privacy | iPhone menu names stay in English because most phones show them in English. |
| `gd.err.not_eligible_to_publish` | This listing cannot be published. Open it again to see why. | Gym hii haiwezi kuchapishwa. Ifungue tena uone sababu. | Error messages |  |  |
| `gd.err.listing_archived` | This listing is archived. Restore it first. | Gym hii imewekwa kando. Irudishe kwanza. | Error messages |  |  |
| `gd.err.listing_not_archived` | This listing is not archived. | Gym hii haijawekwa kando. | Error messages |  |  |
| `gd.err.nothing_to_withdraw` | The owner has not agreed yet, so there is nothing to take back. | Mmiliki bado hajakubali, kwa hiyo hakuna cha kuondoa. | Error messages | Legal / consent |  |
| `gd.err.acl_forbidden` | You do not have permission to do this. | Huna ruhusa ya kufanya hili. | Error messages |  |  |
| `gd.err.field.socialLinks` | Use a link to the gym's own page on that site, or @name. | Tumia kiungo cha ukurasa wa gym yenyewe kwenye tovuti hiyo, au @jina. | Error messages |  |  |
| `gd.f.regionFirst` | Choose a region first | Chagua mkoa kwanza | Listing editor (areas) |  |  |
| `gd.f.ward` | Ward | Kata | Listing editor (areas) |  | "Kata" is the official word for a mainland ward. |
| `gd.f.shehia` | Shehia | Shehia | Listing editor (areas) |  |  |
| `gd.zone.mainland` | Mainland Tanzania | Tanzania Bara | Listing editor (areas) |  | Official: "Tanzania Bara". |
| `gd.zone.zanzibar` | Zanzibar | Zanzibar | Listing editor (areas) |  |  |
| `gd.missing.district` | district | wilaya | Listing editor |  |  |
| `gd.ov.districts.only` | Only districts with at least one gym are shown. | Zinaonyeshwa wilaya zenye angalau gym moja tu. | Directory overview |  |  |
| `gd.map.district` | District | Wilaya | Map |  |  |
| `gd.dup.reason.same_name_same_district` | same name in the same district | jina moja katika wilaya moja | Duplicate review |  |  |

## Added 15 December 2026 (Scopes A, B, C and Quick Add draft recovery)

148 strings: 36 consent and merge safety (Scope B), 3 Zanzibar areas (C1), 100 reporting, completeness and exports (A), 4 Quick Add draft recovery, 5 environment banner (C2, file `src/lib/i18n-environment.ts`). The same rules apply: drafts only, the portal shows "[SW pending review]" until a row is approved.

| Key | English | Proposed Swahili | Screen or module | Review | Notes |
|---|---|---|---|---|---|
| `gd.view.permission_conflict` | Answers conflict | Majibu yanapingana | Owner permission and merges (Scope B) | Legal / consent |  |
| `gd.own.status.conflict` | Answers conflict | Majibu yanapingana | Owner permission and merges (Scope B) | Legal / consent |  |
| `gd.own.conflict.title` | The answers on this gym and a record merged into it do not agree | Majibu ya gym hii na rekodi iliyounganishwa nayo hayaendani | Owner permission and merges (Scope B) | Legal / consent |  |
| `gd.own.conflict.body` | It cannot be published until a new answer is recorded here. Ask the owner again and record what they say now. | Haiwezi kuchapishwa hadi jibu jipya lirekodiwe hapa. Muulize mmiliki tena na urekodi anachosema sasa. | Owner permission and merges (Scope B) | Legal / consent |  |
| `gd.own.thisRecord` | This record | Rekodi hii | Owner permission and merges (Scope B) | Legal / consent |  |
| `gd.own.settles` | This new answer settles the conflict. The earlier answers stay in the history. | Jibu hili jipya linamaliza mgongano. Majibu ya awali yanabaki kwenye historia. | Owner permission and merges (Scope B) | Legal / consent |  |
| `gd.own.fromMerged` | On merged record {name} | Kwenye rekodi iliyounganishwa {name} | Owner permission and merges (Scope B) | Legal / consent |  |
| `gd.own.correction` | Correction | Marekebisho | Owner permission and merges (Scope B) | Legal / consent |  |
| `gd.own.corrects` | Does this correct an earlier entry? | Je, hili linarekebisha ingizo la awali? | Owner permission and merges (Scope B) | Legal / consent |  |
| `gd.own.corrects.hint` | The earlier entry stays as it was. Say in the note what was wrong. | Ingizo la awali linabaki kama lilivyo. Eleza kwenye maelezo kilichokuwa si sahihi. | Owner permission and merges (Scope B) | Legal / consent |  |
| `gd.own.corrects.none` | No, this is a new answer | Hapana, hili ni jibu jipya | Owner permission and merges (Scope B) | Legal / consent |  |
| `gd.own.note.why` | What was wrong with the earlier entry | Kilichokuwa si sahihi kwenye ingizo la awali | Owner permission and merges (Scope B) | Legal / consent |  |
| `gd.own.recordNo` | Record a no | Rekodi "hapana" | Owner permission and merges (Scope B) | Legal / consent |  |
| `gd.problem.consent_conflict` | The answers on this gym and a record merged into it do not agree. | Majibu ya gym hii na rekodi iliyounganishwa nayo hayaendani. | Owner permission and merges (Scope B) | Legal / consent |  |
| `gd.problem.owner_permission_missing.merge` | The yes came from a record that is no longer merged into this gym. | "Ndiyo" ilitoka kwenye rekodi ambayo haijaunganishwa tena na gym hii. | Owner permission and merges (Scope B) | Legal / consent |  |
| `gd.ov.permission.note2` | {yes} agreed, {no} said no, {conflict} conflicting | {yes} wamekubali, {no} wamekataa, {conflict} yanapingana | Owner permission and merges (Scope B) | Legal / consent |  |
| `gd.mergedRecords` | Records merged into this gym | Rekodi zilizounganishwa na gym hii | Owner permission and merges (Scope B) | Legal / consent |  |
| `gd.mergedRecords.about` | Their owner answers and checks are kept and count for this gym. | Majibu ya wamiliki na ukaguzi wake yanahifadhiwa na yanahesabiwa kwa gym hii. | Owner permission and merges (Scope B) | Legal / consent |  |
| `gd.mergedRecords.line` | merged {when}. Owner: {answer}. Checked: {checked}. | imeunganishwa {when}. Mmiliki: {answer}. Imekaguliwa: {checked}. | Owner permission and merges (Scope B) | Legal / consent |  |
| `gd.mergedRecords.openNamed` | Open {name} | Fungua {name} | Owner permission and merges (Scope B) | Legal / consent |  |
| `gd.photo.withdraw` | Permission withdrawn | Ruhusa imeondolewa | Owner permission and merges (Scope B) | Legal / consent; Privacy |  |
| `gd.photo.withdrawNamed` | Permission withdrawn for {name} | Ruhusa imeondolewa kwa {name} | Owner permission and merges (Scope B) | Legal / consent; Privacy |  |
| `gd.photo.withdraw.title` | Record that this photo may no longer be used? | Rekodi kwamba picha hii haiwezi kutumika tena? | Owner permission and merges (Scope B) | Legal / consent; Privacy |  |
| `gd.photo.withdraw.body` | The photo is hidden at once and never shown again. It stays on record with who asked and why. | Picha inafichwa mara moja na haitaonyeshwa tena. Inabaki kwenye kumbukumbu pamoja na aliyeomba na sababu. | Owner permission and merges (Scope B) | Legal / consent; Privacy |  |
| `gd.photo.withdrawn` | Permission withdrawn. This photo is not shown. | Ruhusa imeondolewa. Picha hii haionyeshwi. | Owner permission and merges (Scope B) | Legal / consent; Privacy |  |
| `gd.photo.withdrawn.badge` | Permission withdrawn | Ruhusa imeondolewa | Owner permission and merges (Scope B) | Legal / consent; Privacy |  |
| `gd.photo.withdrawn.line` | {who} withdrew permission on {when}: {reason} | {who} aliondoa ruhusa tarehe {when}: {reason} | Owner permission and merges (Scope B) | Legal / consent; Privacy |  |
| `gd.photo.reinstate` | Put back | Rudisha | Owner permission and merges (Scope B) | Legal / consent; Privacy |  |
| `gd.photo.reinstateNamed` | Put back {name} | Rudisha {name} | Owner permission and merges (Scope B) | Legal / consent; Privacy |  |
| `gd.photo.reinstate.title` | Put this photo back? | Rudisha picha hii? | Owner permission and merges (Scope B) | Legal / consent; Privacy |  |
| `gd.photo.reinstate.body` | Only if permission has been given again. Say who allowed it now. The withdrawal stays in the history. | Ikiwa tu ruhusa imetolewa tena. Taja aliyeruhusu sasa. Uondoaji unabaki kwenye historia. | Owner permission and merges (Scope B) | Legal / consent; Privacy |  |
| `gd.h.gym_directory_photo_withdrawn` | Photo permission withdrawn | Ruhusa ya picha imeondolewa | Owner permission and merges (Scope B) | Legal / consent |  |
| `gd.h.gym_directory_photo_reinstated` | Photo put back | Picha imerudishwa | Owner permission and merges (Scope B) | Legal / consent |  |
| `gd.reason.consent_conflict` | The owner answers conflict after a merge | Majibu ya wamiliki yanapingana baada ya kuunganisha | Owner permission and merges (Scope B) | Legal / consent |  |
| `gd.err.photo_withdrawn` | Permission for this photo was withdrawn. | Ruhusa ya picha hii iliondolewa. | Owner permission and merges (Scope B) | Legal / consent |  |
| `gd.err.photo_not_withdrawn` | This photo has not been withdrawn. | Picha hii haijaondolewa ruhusa. | Owner permission and merges (Scope B) | Legal / consent |  |
| `gd.area.retired` | {name} (no longer used) | {name} (haitumiki tena) | Area fields (Scope C1) |  |  |
| `gd.area.retired.hint` | This district is no longer used: since the 2022 census it is two districts. Choose the one this gym is in. | Wilaya hii haitumiki tena: tangu sensa ya 2022 ni wilaya mbili. Chagua ile ambayo gym hii iko. | Area fields (Scope C1) |  |  |
| `gd.err.field.retired_area` | That area is no longer used. Choose one of the current ones. | Eneo hilo halitumiki tena. Chagua mojawapo ya yaliyopo sasa. | Area fields (Scope C1) |  |  |
| `gd.section.reports` | Team report | Ripoti ya timu | Reports, completeness and exports (Scope A) |  |  |
| `gd.view.incomplete` | Incomplete | Hazijakamilika | Reports, completeness and exports (Scope A) |  |  |
| `gd.prev` | Newer | Mpya zaidi | Reports, completeness and exports (Scope A) |  |  |
| `gd.next` | Older | Za zamani zaidi | Reports, completeness and exports (Scope A) |  |  |
| `gd.addedBy` | Added by | Imeongezwa na | Reports, completeness and exports (Scope A) |  |  |
| `gd.addedBy.anyone` | Anyone | Yeyote | Reports, completeness and exports (Scope A) |  |  |
| `gd.addedBy.me` | Me | Mimi | Reports, completeness and exports (Scope A) |  |  |
| `gd.addedFrom` | Added from | Imeongezwa kuanzia | Reports, completeness and exports (Scope A) |  |  |
| `gd.addedTo` | Added to | Imeongezwa hadi | Reports, completeness and exports (Scope A) |  |  |
| `gd.cp.title` | Profile completeness | Ukamilifu wa wasifu | Reports, completeness and exports (Scope A) |  |  |
| `gd.cp.about` | For staff only. It does not decide publishing, and the owner's answer is not part of it. | Kwa wafanyakazi tu. Haiamui kuchapisha, na jibu la mmiliki si sehemu yake. | Reports, completeness and exports (Scope A) | Legal / consent |  |
| `gd.cp.col` | Complete | Ukamilifu | Reports, completeness and exports (Scope A) |  |  |
| `gd.cp.avg` | Average complete | Wastani wa ukamilifu | Reports, completeness and exports (Scope A) |  |  |
| `gd.cp.avg.tile` | Average completeness (%) | Wastani wa ukamilifu (%) | Reports, completeness and exports (Scope A) |  |  |
| `gd.cp.avg.note` | Across all listings. Open the incomplete ones. | Kwa gym zote zilizoorodheshwa. Fungua ambazo hazijakamilika. | Reports, completeness and exports (Scope A) |  |  |
| `gd.cp.filter` | Completeness | Ukamilifu | Reports, completeness and exports (Scope A) |  |  |
| `gd.cp.filter.all` | Any | Yoyote | Reports, completeness and exports (Scope A) |  |  |
| `gd.cp.missingFilter` | Missing | Kinachokosekana | Reports, completeness and exports (Scope A) |  |  |
| `gd.cp.missing` | Missing: {list} | Kinachokosekana: {list} | Reports, completeness and exports (Scope A) |  |  |
| `gd.cp.item` | {part} ({weight}%) | {part} ({weight}%) | Reports, completeness and exports (Scope A) |  |  |
| `gd.cp.class.complete` | Complete | Kamili | Reports, completeness and exports (Scope A) |  |  |
| `gd.cp.class.nearly` | Nearly complete | Karibu kamili | Reports, completeness and exports (Scope A) |  |  |
| `gd.cp.class.partial` | Partly complete | Kamili kwa sehemu | Reports, completeness and exports (Scope A) |  |  |
| `gd.cp.class.minimal` | Little information | Taarifa chache | Reports, completeness and exports (Scope A) |  |  |
| `gd.cp.class.nearly.range` | 80 to 99% | 80 hadi 99% | Reports, completeness and exports (Scope A) |  |  |
| `gd.cp.class.partial.range` | 50 to 79% | 50 hadi 79% | Reports, completeness and exports (Scope A) |  |  |
| `gd.cp.class.minimal.range` | Below 50% | Chini ya 50% | Reports, completeness and exports (Scope A) |  |  |
| `gd.cp.part.name` | Gym name | Jina la gym | Reports, completeness and exports (Scope A) |  |  |
| `gd.cp.part.area` | Region and district | Mkoa na wilaya | Reports, completeness and exports (Scope A) |  |  |
| `gd.cp.part.place` | Address or local area | Anwani au eneo | Reports, completeness and exports (Scope A) |  |  |
| `gd.cp.part.gps` | Map pin | Pini ya ramani | Reports, completeness and exports (Scope A) |  |  |
| `gd.cp.part.contact` | Public contact | Mawasiliano ya umma | Reports, completeness and exports (Scope A) |  |  |
| `gd.cp.part.hours` | Opening hours | Saa za kufungua | Reports, completeness and exports (Scope A) |  |  |
| `gd.cp.part.amenities` | Facilities | Huduma | Reports, completeness and exports (Scope A) |  | "Huduma" for facilities: confirm (also used for services). |
| `gd.cp.part.description` | Description | Maelezo | Reports, completeness and exports (Scope A) |  |  |
| `gd.cp.part.photos` | Photo with permission | Picha yenye ruhusa | Reports, completeness and exports (Scope A) |  |  |
| `gd.cp.part.verified` | Checked and not overdue | Imekaguliwa na haijapitwa na muda | Reports, completeness and exports (Scope A) |  |  |
| `gd.dup.tab.open` | To review | Za kukagua | Reports, completeness and exports (Scope A) |  |  |
| `gd.dup.tab.resolved` | Resolved | Zilizomalizwa | Reports, completeness and exports (Scope A) |  | "nakala" = duplicate, as in the Phase 2 rows. |
| `gd.dup.resolved.none` | No duplicates have been settled yet. | Hakuna nakala zilizomalizwa bado. | Reports, completeness and exports (Scope A) |  |  |
| `gd.dup.resolved.merged` | Merged | Zimeunganishwa | Reports, completeness and exports (Scope A) |  |  |
| `gd.dup.resolved.separated` | Merge undone | Uunganishaji umetenguliwa | Reports, completeness and exports (Scope A) |  |  |
| `gd.dup.resolved.not_duplicate` | Not the same gym | Si gym moja | Reports, completeness and exports (Scope A) |  |  |
| `gd.dup.resolved.by` | {who}, {when} | {who}, {when} | Reports, completeness and exports (Scope A) |  |  |
| `gd.export.list` | Export this list (CSV) | Pakua orodha hii (CSV) | Reports, completeness and exports (Scope A) |  | "Pakua" (download) for export: confirm. |
| `gd.export.team` | Export team report (CSV) | Pakua ripoti ya timu (CSV) | Reports, completeness and exports (Scope A) |  | "Pakua" (download) for export: confirm. |
| `gd.export.incomplete` | Export incomplete profiles (CSV) | Pakua wasifu ambao haujakamilika (CSV) | Reports, completeness and exports (Scope A) |  | "Pakua" (download) for export: confirm. |
| `gd.export.saved` | Saved {name} | Imehifadhiwa {name} | Reports, completeness and exports (Scope A) |  | "Pakua" (download) for export: confirm. |
| `gd.team.title` | Team report | Ripoti ya timu | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.from` | From | Kuanzia | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.to` | To | Hadi | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.show` | Show | Onyesha | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.range` | {from} to {to} ({days} days, Tanzania time) | {from} hadi {to} (siku {days}, saa za Tanzania) | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.range.default` | The last 30 days, Tanzania time. | Siku 30 zilizopita, saa za Tanzania. | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.range.tooLong` | Choose at most 366 days. | Chagua siku 366 au chache. | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.range.order` | The start date is after the end date. | Tarehe ya kuanza iko baada ya tarehe ya mwisho. | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.range.bad` | Check the dates. | Angalia tarehe. | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.none` | No directory work in these dates. | Hakuna kazi ya saraka katika tarehe hizi. | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.about` | Each person is counted for their own part: adding, checking, recording the owner's answer and publishing. A record a supervisor publishes still counts for the person who added it. | Kila mtu anahesabiwa kwa sehemu yake: kuongeza, kukagua, kurekodi jibu la mmiliki na kuchapisha. Rekodi inayochapishwa na msimamizi bado inahesabiwa kwa aliyeiongeza. | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.now` | * As things stand now, whatever the dates. | * Kama ilivyo sasa, bila kujali tarehe. | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.person` | Person | Mtu | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.unknown` | Not recorded | Haijarekodiwa | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.total` | All staff (unique records) | Wafanyakazi wote (rekodi za kipekee) | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.defs` | How each figure is counted | Jinsi kila takwimu inavyohesabiwa | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.col.added` | Added | Zilizoongezwa | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.col.checks` | Checks | Ukaguzi | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.col.gymsChecked` | Gyms checked | Gym zilizokaguliwa | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.col.published` | Published | Zilizochapishwa | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.col.ofTheirsPublished` | Of theirs published | Zake zilizochapishwa | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.col.addedWithGps` | Added with map pin | Zilizoongezwa na pini ya ramani | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.col.duplicatesCreated` | Later found duplicate | Baadaye zilionekana nakala | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.col.consentGranted` | Owner yes recorded | "Ndiyo" za wamiliki zilizorekodiwa | Reports, completeness and exports (Scope A) | Legal / consent |  |
| `gd.team.col.consentDeclined` | Owner no recorded | "Hapana" za wamiliki zilizorekodiwa | Reports, completeness and exports (Scope A) | Legal / consent |  |
| `gd.team.col.consentWithdrawn` | Owner withdrawal recorded | Uondoaji wa wamiliki uliorekodiwa | Reports, completeness and exports (Scope A) | Legal / consent |  |
| `gd.team.col.draftsOpen` | Drafts open | Rasimu zilizo wazi | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.col.consentPending` | Owner not yet answered | Mmiliki bado hajajibu | Reports, completeness and exports (Scope A) | Legal / consent |  |
| `gd.team.col.overdue` | Checks overdue | Ukaguzi uliopitwa na muda | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.col.avgDaysToPublish` | Days to publish (average) | Siku hadi kuchapishwa (wastani) | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.col.avgCompleteness` | Completeness (average) | Ukamilifu (wastani) | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.col.lastActivityAt` | Last activity | Shughuli ya mwisho | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.col.archivedOfAdded` | Archived | Zilizowekwa kando | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.col.publishEvents` | Publish actions | Vitendo vya kuchapisha | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.def.added` | Records this person added in the dates, whatever happened to them after. | Rekodi alizoongeza mtu huyu katika tarehe hizi, bila kujali kilichotokea baadaye. | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.def.checks` | Every time this person marked a record checked in the dates. Checking the same gym twice counts twice. | Kila mara mtu huyu alipoweka rekodi kuwa imekaguliwa katika tarehe hizi. Kukagua gym moja mara mbili kunahesabiwa mara mbili. | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.def.gymsChecked` | Different gyms this person checked in the dates. A gym checked twice counts once. | Gym tofauti alizokagua mtu huyu katika tarehe hizi. Gym iliyokaguliwa mara mbili inahesabiwa mara moja. | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.def.published` | Different gyms this person published in the dates. | Gym tofauti alizochapisha mtu huyu katika tarehe hizi. | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.def.ofTheirsPublished` | Different gyms this person added that anyone published in the dates. | Gym tofauti alizoongeza mtu huyu ambazo mtu yeyote alizichapisha katika tarehe hizi. | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.def.addedWithGps` | Records added in the dates that have a map pin now. | Rekodi zilizoongezwa katika tarehe hizi ambazo sasa zina pini ya ramani. | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.def.duplicatesCreated` | Records added in the dates that were later merged into another gym. | Rekodi zilizoongezwa katika tarehe hizi ambazo baadaye ziliunganishwa na gym nyingine. | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.def.consentGranted` | Owner yes answers this person recorded in the dates. | Majibu ya "ndiyo" ya wamiliki aliyorekodi mtu huyu katika tarehe hizi. | Reports, completeness and exports (Scope A) | Legal / consent |  |
| `gd.team.def.consentDeclined` | Owner no answers this person recorded in the dates. | Majibu ya "hapana" ya wamiliki aliyorekodi mtu huyu katika tarehe hizi. | Reports, completeness and exports (Scope A) | Legal / consent |  |
| `gd.team.def.consentWithdrawn` | Owner withdrawals this person recorded in the dates. | Uondoaji wa wamiliki aliorekodi mtu huyu katika tarehe hizi. | Reports, completeness and exports (Scope A) | Legal / consent |  |
| `gd.team.def.draftsOpen` | Drafts this person added that are still drafts now. Merged and archived records are left out. | Rasimu alizoongeza mtu huyu ambazo bado ni rasimu sasa. Rekodi zilizounganishwa na zilizowekwa kando haziingizwi. | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.def.consentPending` | Records this person added with no owner answer now. Merged and archived records are left out. | Rekodi alizoongeza mtu huyu ambazo sasa hazina jibu la mmiliki. Rekodi zilizounganishwa na zilizowekwa kando haziingizwi. | Reports, completeness and exports (Scope A) | Legal / consent |  |
| `gd.team.def.overdue` | Records this person added whose check is overdue now. | Rekodi alizoongeza mtu huyu ambazo ukaguzi wake sasa umepitwa na muda. | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.def.avgDaysToPublish` | For records added in the dates and since published: days from adding to first publishing. | Kwa rekodi zilizoongezwa katika tarehe hizi na kuchapishwa tangu hapo: siku kutoka kuongezwa hadi kuchapishwa mara ya kwanza. | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.def.avgCompleteness` | Average completeness of the records added in the dates, as they are now. Merged and archived records are left out. | Wastani wa ukamilifu wa rekodi zilizoongezwa katika tarehe hizi, kama zilivyo sasa. Rekodi zilizounganishwa na zilizowekwa kando haziingizwi. | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.def.lastActivityAt` | The last time this person did anything in the gym directory, whatever the dates. | Mara ya mwisho mtu huyu alifanya chochote kwenye saraka ya gym, bila kujali tarehe. | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.def.rules.title` | Dates and records | Tarehe na rekodi | Reports, completeness and exports (Scope A) |  |  |
| `gd.team.def.rules` | Dates are Tanzania days (East Africa Time), from the start of the first day to the end of the last. Merged and archived records still count for the work done on them. Partner gyms are not counted. | Tarehe ni siku za Tanzania (Saa za Afrika Mashariki), kuanzia mwanzo wa siku ya kwanza hadi mwisho wa siku ya mwisho. Rekodi zilizounganishwa na zilizowekwa kando bado zinahesabiwa kwa kazi iliyofanywa juu yake. Gym washirika hazihesabiwi. | Reports, completeness and exports (Scope A) |  |  |
| `gd.quick.draft.restored` | Your unsent gym from {when} was brought back. Check it and save. | Gym yako ambayo haikutumwa ya {when} imerudishwa. Iangalie na uhifadhi. | Quick add draft recovery | Privacy |  |
| `gd.quick.draft.notKept` | For privacy, the phone number, photo, notes and owner's answer are not kept on this device. Add them again if you have them. | Kwa faragha, namba ya simu, picha, maelezo na jibu la mmiliki havihifadhiwi kwenye kifaa hiki. Viongeze tena ukiwa navyo. | Quick add draft recovery | Privacy |  |
| `gd.quick.draft.discard` | Discard draft | Futa rasimu | Quick add draft recovery | Privacy |  |
| `gd.quick.draft.discard.confirm` | Discard this draft? What you typed will be cleared. | Futa rasimu hii? Ulichoandika kitafutwa. | Quick add draft recovery | Privacy |  |
| `env.banner` | {env} environment. Not the live FitFlex service. Backend: {api} | Mazingira ya {env}. Si huduma halisi ya FitFlex. Seva: {api} | Environment banner (Scope C2) |  |  |
| `env.name.staging` | Staging | Majaribio ya mwisho (staging) | Environment banner (Scope C2) |  | "Staging" kept in brackets: technical term, staff only. |
| `env.name.uat` | UAT | UAT | Environment banner (Scope C2) |  |  |
| `env.name.test` | Test | Majaribio | Environment banner (Scope C2) |  |  |
| `env.name.development` | Development | Uundaji | Environment banner (Scope C2) |  |  |
