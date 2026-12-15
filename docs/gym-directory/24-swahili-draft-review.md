# Gym directory: Swahili first drafts for review

15 December 2026. **These are drafts, not approved translations.** The portal still shows "[SW pending review]" with the English for every one of these strings; nothing below is in the app. A native speaker reviews each row, writes a comment, and sets the status to Approved or Changed. Only approved rows go into `src/lib/i18n-gym-directory.ts`, in a separate pull request.

The same table as a spreadsheet: `24-swahili-draft-review.csv` (open it in Excel or Google Sheets; it has the reviewer columns).

- 213 strings: 204 from the Phase 2 corrections and 9 from national coverage (`gd.f.ward`, `gd.f.shehia`, …).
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
