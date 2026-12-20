# Gym Directory & Ownership Claiming — 22 Phase 2 corrections

2026-12-14. Corrections the owner asked for after accepting Phase 2 conditionally. **Dormant: off in every environment. Nothing is on `main`.**

The Phase 2 pull requests (functions#418, portal#322, fitflex#173) were already merged into `release-candidate` on 2026-12-14, so the corrections are in new pull requests. They are not merged.

## 1. Who may do what

Two directory permissions. Neither opens partner gyms, and `gyms` no longer opens listings.

| Action | Field representative (`directory`) | Supervisor (`directory_manage`) | Partner gyms (`gyms`) | Super-admin |
|---|---|---|---|---|
| View listings and their history | yes | yes | no | yes |
| Create a draft, edit a draft, add photos to it | yes | yes | no | yes |
| Edit a listing that is no longer a draft | no | yes | no | yes |
| Mark as checked, record the owner's answer | yes | yes | no | yes |
| Publish, unpublish, merge, separate | no | yes | no | yes |
| Archive, restore | no | yes | no | yes |
| Change a partner gym | no | no | yes | yes |
| Change partner status, start trading | no | no | yes | yes |

Every change is in the audit log, a super-admin's too.

Older routes that let someone without a directory permission reach a listing, now closed:

| Route | Was | Now |
|---|---|---|
| `POST /admin/gyms/:id/state` | `gyms` could publish, unpublish or close a listing | listing fields need `directory_manage`; partner status needs `gyms` |
| `DELETE /admin/gyms/:id` | `gyms` could delete a listing | a listing needs `directory_manage` |
| `GET /admin/gyms?directory=include` | any `gyms` staff saw listings | needs a directory permission |
| `GET /gyms/:id` | any admin could open a listing | needs a directory permission |
| Linking an owner to a gym | `owners` could claim a listing | a listing also needs `directory_manage` |
| Moderation queue, promotion gym picker | showed listings | partner gyms only |

Left as they are: staff with the `audit` permission see listing changes in the audit log, and `GET /admin/gyms/:id/payout-owner` answers for a listing but shows nothing private.

## 2. Publishing

- A listing is published only when the newest recorded answer from its owner is yes: who said it, how, and when.
- No, or a change of mind, blocks publishing and unpublishes the listing at once. A database trigger enforces the same rule.
- Public information and an administrator's decision stay in the model but are not accepted. `GYM_DIRECTORY_PUBLICATION_BASES` is the only way to relax this. A spelling mistake in it leaves owner permission only.
- Photo permission is recorded per photo, separately.
- Publishing still shows nothing to the public. Active partner gyms work as before.

## 3. Requirements

No separate original Phase 2 prompt was found in the repository or the conversation. Phase 2 was built from the plan in 20, so this table uses the list in the corrections request. Tests E are in `specs/gym-directory-p2-corrections.specs.mjs`, D in `specs/gym-directory-p2-admin.specs.mjs`, C in the portal's `gym-directory-corrections.spec.ts`, M in `gym-directory-mobile.spec.ts`.

| Requirement | Before | Now | Main files | Tests | Left, or why different |
|---|---|---|---|---|---|
| Overview dashboard | missing | done | `overview.tsx`, `GET /overview` | E-13, C overview | |
| Total unique gym records | missing | done | same | E-13 | Partners and listings together, without merged and archived records |
| Active partner count | backend only | done | same | E-13 | Shown apart from listings |
| Unclaimed, claimed but inactive, onboarding counts | partly | done | same | E-13 | Onboarding is counted with partner gyms |
| Published and draft counts | done | done | same | E-13 | |
| Missing coordinates, duplicates, checks due | list filters only | done | same | E-13 | |
| Region and district coverage | missing | done | same | E-13 | Only five regions and one district exist in the area data. Partner gyms with no recorded area are counted under the table |
| Map overview | missing | done | `map-view.tsx`, `directory-map.tsx`, `GET /map` | E-14, C map | Free OpenStreetMap pictures; no new dependency |
| Six-month configurable checking | fixed at six | done | `queue.tsx`, `GYM_DIRECTORY_REVERIFY_MONTHS` | E-15, C queue | |
| Archive and restore | missing | done | `parts.tsx` | E-16, C archive | |
| Withdrawing permission | missing | done | `parts.tsx`, migration | E-08 to E-11, C withdrawal | |
| Preview | missing | done | `preview.tsx` | C preview | Not the future public page, which is not designed yet |
| Search by gym ID | missing | done | directory service | E-17, C preview | |
| Opening hours | done | done | `editor.tsx` | D, portal | |
| Social media contacts | missing | done | `editor.tsx` | E-17, C preview | |
| Data entry on a phone | responsive only | done | `quick-add.tsx` | E-18, E-19, M | Emulated phones only |

## 4. Quick Add

Four required facts: name, region, area, and where the information came from. Optional: location, address, phone, photo, notes, the owner's answer. It always makes a draft, unclaimed listing with nothing to sell. Likely duplicates are shown before anything is saved. Sending twice makes one listing. The photo goes after the listing, so a lost signal costs the photo at most, and trying again never adds it twice.

## 5. Photos from phones

The earlier report said HEIC was accepted. **That was wrong:** the server cannot read HEIC. Now:

- Photos are turned into JPEG and made smaller in the browser before they are sent.
- Where the browser can open HEIC, it is converted there. Safari should be able to; this was not tried.
- Elsewhere, the person is told at once how to set the iPhone to JPEG. The gym can still be saved.

## 6. Settings

| Setting | Meaning | If not set |
|---|---|---|
| `GYM_DIRECTORY` | the whole module | off |
| `GYM_DIRECTORY_PUBLICATION_BASES` | accepted grounds for publishing | owner permission only |
| `GYM_DIRECTORY_REVERIFY_MONTHS` | months until the next check, 1 to 36 | 6 |
| `NEXT_PUBLIC_GYM_DIRECTORY` | the portal pages | off |

Migration `20270302090000` adds columns and one table. It unpublishes any published listing with no recorded permission; production has no listings.

## 7. Results

Pull requests: functions#421, portal#329 and this document's. Open, not merged.

| Check | Where | Result |
|---|---|---|
| Full backend suite, isolated database | GitHub | 4537 of 4537 |
| Directory tests in the portal against the real backend | GitHub | 46 pass: 19 on a computer, 27 on phones (9 tests at 3 sizes) |
| The same with the module switched off | GitHub, build flags job | pass |
| Existing portal tests | GitHub | all jobs pass |
| Commercial centre tests | GitHub | 33 pass |
| Type check and production build | GitHub | pass |
| Migration down and up | local | partner gyms unchanged |

The GitHub tests use an empty database created for each run, made-up gyms and test accounts. They never touch production, and no workflow file changed: the step added in portal#325 picks up the new tests.

Phone tests ran in Chromium at 320 x 568, a Pixel 7 and an iPhone 14 size. They cover location allowed and refused, camera and gallery buttons, a 24-megapixel photo, HEIC, a lost connection, sending twice, missing fields, saving a draft and finishing it later. **No real phone was used, and Safari was not tested.** The location refusal was simulated.

Several local browser runs failed while the computer was asleep. The same tests pass on GitHub.

Two faults were found on the screenshots and fixed: the coverage table did not say that partner gyms without a recorded area are missing from it, and the checking queue could say "Nobody yet" for a gym that had been checked.

Screenshots with made-up gyms are in `docs/gym-directory/phase-2-corrections-screens/`.

## 8. Test it yourself

On a test system with the module on and made-up gyms. Use two staff accounts: one with "add and edit drafts", one with "publish, merge and archive".

1. As the representative, open Gym directory on a phone and choose Quick add. Fill in the four facts, use your location, take a photo, save. It should take under two minutes.
2. Refuse the location request and add another gym with the map or an address.
3. Add the first gym again. The existing one is shown before anything is saved.
4. Open All listings, My drafts, and complete the first gym.
5. Check that the representative has no Publish, Archive or merge buttons.
6. As the supervisor, open the gym. Publish is off until you record that the owner agreed. Record it, then publish.
7. Record that the owner changed their mind. The listing is unpublished at once.
8. Open the map, filter by region, and open a gym from its marker.
9. Open Needs checking, mark a gym as checked, and look at its history.
10. Archive a gym, find it under Archived, and restore it.

On a real Android phone and a real iPhone, also try the camera, a photo from the gallery, the location question, and losing the signal while saving.

## 9. Before any real listing

1. Tanzanian counsel answers Q-01 and reviews the photo permission wording. Legal texts are still drafts.
2. The module is promoted to `main` and its migrations run there. Both need the owner's approval.
3. Native review of the Swahili in section 10.
4. A test on real phones.
5. The owner decides whether to add the rest of Tanzania's regions. Representatives can pick only Dar es Salaam, Zanzibar, Arusha, Dodoma and Mwanza today. The same list is used to target promotions.
6. The owner gives the two permissions to named staff and turns on the settings. The portal switch must first be added to the deploy workflow.

Still open elsewhere: the seven gyms with no owner, trainer and vendor payouts made by hand, and AzamPay still in its sandbox.

## 10. New text, English and Swahili

197 new strings and 7 reworded ones. **None has been translated.** In Swahili every one shows the English with "[SW pending review]" in front, and a native speaker must fill in the last column. The 223 directory strings from Phase 2 are waiting for the same review. `{...}` is filled in by the system and must stay.

One set of words is stored in English only: the source a representative picks in Quick Add is saved on the record as, for example, "Visited the gym".

| Key | English | Swahili |
|---|---|---|
| `gd.scope` | Gym directory: add and edit drafts | |
| `gd.scope.manage` | Gym directory: publish, merge and archive | |
| `gd.add` | Add full listing | |
| `gd.search` | Search by name, area, phone or listing ID | |
| `gd.view.due` | Needs checking | |
| `gd.empty.body` | Add the first one. It stays a draft until a supervisor publishes it. | |
| `gd.new.subtitle` | It stays a draft until a supervisor publishes it. | |
| `gd.photo.file.hint` | A JPEG or PNG photo is best. Large photos are made smaller for you. | |
| `gd.photo.take` | Take a photo | |
| `gd.photo.preparing` | Preparing the picture… | |
| `gd.h.all` | Everything | |
| `gd.h.checks` | Checks only | |
| `gd.sections` | Gym directory sections | |
| `gd.section.overview` | Overview | |
| `gd.section.list` | All listings | |
| `gd.section.map` | Map | |
| `gd.section.check` | Needs checking | |
| `gd.view.mine` | My drafts | |
| `gd.view.unclaimed` | Unclaimed | |
| `gd.view.claimed` | Claimed | |
| `gd.view.permission_missing` | Owner not asked | |
| `gd.view.permission_granted` | Owner agreed | |
| `gd.view.permission_refused` | Owner said no | |
| `gd.view.archived` | Archived | |
| `gd.status.archived` | Archived | |
| `gd.area.region` | {name} region | |
| `gd.col.status` | Status | |
| `gd.col.next` | Next check | |
| `gd.col.checkedBy` | Checked by | |
| `gd.choose` | Choose | |
| `gd.yes` | Yes | |
| `gd.no` | No | |
| `gd.id` | Listing ID | |
| `gd.f.region` | Region | |
| `gd.ov.unique` | Gyms on record | |
| `gd.ov.unique.sub` | Partners and listings together. Merged and archived records are left out. | |
| `gd.ov.listings` | Directory listings | |
| `gd.ov.listings.about` | Information only. These gyms cannot sell plans or take check-ins. | |
| `gd.ov.total` | All listings | |
| `gd.ov.unclaimed.note` | No owner account | |
| `gd.ov.claimed` | Claimed, not trading | |
| `gd.ov.claimed.note` | Has an owner account, not a partner | |
| `gd.ov.todo` | Needs attention | |
| `gd.ov.due.note` | {never} never checked, {overdue} overdue, {soon} due soon | |
| `gd.ov.permission.note` | {yes} agreed, {no} said no | |
| `gd.ov.partnersTitle` | FitFlex partner gyms | |
| `gd.ov.partners.about` | Counted apart from the listings above. Managed on the Gyms page. | |
| `gd.ov.partners` | Active partners | |
| `gd.ov.partnersNoPin` | Partners without a map pin | |
| `gd.ov.coverage` | Coverage | |
| `gd.ov.regions` | By region | |
| `gd.ov.districts` | By district | |
| `gd.ov.without` | Listings with no area filled in, not counted here: {n} | |
| `gd.ov.partnersWithout` | Active partners with no area filled in, not counted here: {n} | |
| `gd.kind.active_partner` | Active partner | |
| `gd.kind.unclaimed` | Unclaimed listing | |
| `gd.kind.claimed_inactive` | Claimed, not trading | |
| `gd.kind.draft` | Draft listing | |
| `gd.kind.temporarily_closed` | Temporarily closed | |
| `gd.kind.onboarding` | Joining as a partner | |
| `gd.kind.suspended_partner` | Suspended partner | |
| `gd.map.allRegions` | All regions | |
| `gd.map.cityDistrict` | City or district | |
| `gd.map.commercial` | Partner status | |
| `gd.map.any` | Any | |
| `gd.map.commercial.active` | Active partner | |
| `gd.map.commercial.onboarding` | Joining | |
| `gd.map.commercial.suspended` | Suspended | |
| `gd.map.commercial.none` | Not a partner | |
| `gd.map.kind` | Type | |
| `gd.map.key` | What the letters mean | |
| `gd.map.group` | {n} gyms here. Zoom in | |
| `gd.map.count` | {n} gyms on the map | |
| `gd.map.none` | No gym matches. Change the filters. | |
| `gd.map.missing` | {n} gyms without a map pin | |
| `gd.map.missing.about` | They cannot be drawn until someone adds a pin. | |
| `gd.check.about` | Details are due another check {n} months after the last one. Nothing is unpublished or deleted when a check is late. | |
| `gd.check.never` | Never checked | |
| `gd.check.overdue` | Overdue | |
| `gd.check.due_soon` | Due soon | |
| `gd.check.ok` | Up to date | |
| `gd.check.now` | Now | |
| `gd.check.nobody` | Nobody yet | |
| `gd.check.none` | Nothing needs checking | |
| `gd.check.next` | Next check by {date} | |
| `gd.check.by` | Checked by {who} | |
| `gd.checked.title` | Did you check {name} today? | |
| `gd.checked.body` | Say yes only if the name, place, contact and opening hours are right. Save any corrections first. | |
| `gd.checked.note` | How you checked | |
| `gd.checked.note.hint` | For example: called the front desk | |
| `gd.checked.named` | Mark {name} as checked today | |
| `gd.own` | Owner permission | |
| `gd.own.about` | FitFlex shows a gym only when its owner has agreed. Photos need their own permission. | |
| `gd.own.record` | Record an answer | |
| `gd.own.title` | What did the owner of {name} say? | |
| `gd.own.body` | This is kept on the record. It does not publish the listing. | |
| `gd.own.said` | Answer | |
| `gd.own.granted` | The owner agreed | |
| `gd.own.granted.hint` | FitFlex may show the name, place, contact and opening hours | |
| `gd.own.declined` | The owner said no | |
| `gd.own.declined.hint` | The listing cannot be published | |
| `gd.own.withdrawn` | The owner changed their mind | |
| `gd.own.withdrawn.hint` | The listing is unpublished at once | |
| `gd.own.who` | Who said so | |
| `gd.own.who.hint` | Their name and role at the gym | |
| `gd.own.how` | How | |
| `gd.own.how.visit` | In person | |
| `gd.own.how.phone` | By phone | |
| `gd.own.how.message` | By message | |
| `gd.own.how.email` | By email | |
| `gd.own.how.letter` | In writing | |
| `gd.own.when` | When | |
| `gd.own.note` | Anything else (optional) | |
| `gd.own.unpublishes` | This listing is published. Saving this unpublishes it at once. | |
| `gd.own.status.none` | Not asked yet | |
| `gd.own.status.granted` | Agreed | |
| `gd.own.status.declined` | Said no | |
| `gd.own.status.withdrawn` | Changed their mind | |
| `gd.own.recordedBy` | recorded by {who} | |
| `gd.pub.agreed` | The owner agreed: {who}, {how}, {when}. | |
| `gd.notYet` | It cannot be published yet. | |
| `gd.canPublish` | It can be published. | |
| `gd.canPublish.supervisor` | It is ready for a directory supervisor to publish. | |
| `gd.problem.owner_permission_missing` | The owner has not been asked, or their answer is not recorded. | |
| `gd.problem.owner_declined` | The owner said no. | |
| `gd.problem.owner_withdrew` | The owner changed their mind. | |
| `gd.problem.closed_for_good` | The gym has closed for good. | |
| `gd.problem.merged` | It was merged into another gym. | |
| `gd.problem.archived` | It is archived. | |
| `gd.locked` | This listing is no longer a draft, so only a directory supervisor can change it. You can still mark it as checked and record what the owner says. | |
| `gd.missing` | Still to fill in | |
| `gd.missing.city` | city | |
| `gd.missing.pin` | map pin | |
| `gd.missing.contact` | a public contact | |
| `gd.missing.hours` | opening hours | |
| `gd.missing.description` | description | |
| `gd.missing.photos` | photos | |
| `gd.missing.checked` | a check of the details | |
| `gd.missing.permission` | the owner's answer | |
| `gd.social` | Social media | |
| `gd.social.hint` | The gym's own pages. A full link, or @name. | |
| `gd.social.instagram` | Instagram | |
| `gd.social.facebook` | Facebook | |
| `gd.social.tiktok` | TikTok | |
| `gd.social.whatsapp` | WhatsApp | |
| `gd.social.youtube` | YouTube | |
| `gd.notes` | Internal notes | |
| `gd.notes.hint` | Only directory staff see these. Do not write private details about people. | |
| `gd.archive` | Archive | |
| `gd.archive.title` | Archive {name}? | |
| `gd.archive.body` | It leaves the lists, the map and the counts, and is unpublished. Nothing is deleted, and it can be restored. | |
| `gd.restore` | Restore | |
| `gd.restore.title` | Restore {name}? | |
| `gd.restore.body` | It comes back to the directory, unpublished. | |
| `gd.state.archived` | Archived: {reason} | |
| `gd.preview` | Preview | |
| `gd.preview.body` | What people would see if this listing were shown. It is not shown now. | |
| `gd.preview.info` | Information only | |
| `gd.preview.closed` | Closed | |
| `gd.preview.ask` | Opening hours not known | |
| `gd.dup.reason.same_name_same_region` | same name in the same region | |
| `gd.quick` | Quick add | |
| `gd.quick.subtitle` | Four facts are enough. It is saved as a draft and shown to nobody. | |
| `gd.quick.area` | Area or neighbourhood | |
| `gd.quick.source.visit` | I visited the gym | |
| `gd.quick.source.phone` | I called the gym | |
| `gd.quick.source.own_page` | The gym's own website or page | |
| `gd.quick.source.sign` | A sign or advert | |
| `gd.quick.source.other` | Something else | |
| `gd.quick.source.say` | Where from? | |
| `gd.quick.where` | Where it is | |
| `gd.quick.where.hint` | Use your location if you are standing at the gym. | |
| `gd.quick.more` | If you have it now | |
| `gd.quick.phone` | Public phone | |
| `gd.quick.asked` | I asked the owner if FitFlex may show the gym | |
| `gd.quick.save` | Save draft | |
| `gd.quick.done` | {name} is saved | |
| `gd.quick.done.body` | It is a draft. Nobody outside the directory team can see it. | |
| `gd.quick.another` | Add another gym | |
| `gd.quick.complete` | Complete the details | |
| `gd.quick.list` | Back to the directory | |
| `gd.quick.photo.sending` | Sending the photo… | |
| `gd.quick.photo.done` | The photo is saved too. | |
| `gd.quick.photo.failed` | The gym is saved, but the photo is not. | |
| `gd.quick.photo.retry` | Send the photo again | |
| `gd.gps.use` | Use my location | |
| `gd.gps.found` | Location added, accurate to about {m} m. | |
| `gd.gps.rough` | That is not very exact. Check the pin on the map. | |
| `gd.gps.placed` | Map pin added. | |
| `gd.gps.denied` | This browser is not allowed to use your location. Place the pin on the map, or write the address. | |
| `gd.gps.slow` | Your location took too long. Try again outside, place the pin on the map, or write the address. | |
| `gd.gps.unavailable` | Your location could not be found. Place the pin on the map, or write the address. | |
| `gd.h.gym_directory_permission_recorded` | Owner's answer recorded | |
| `gd.h.gym_directory_archived` | Archived | |
| `gd.h.gym_directory_restored` | Restored | |
| `gd.h.gym_state_changed` | State changed on another page | |
| `gd.err.offline` | No connection. Nothing you typed is lost. Try again when you have a signal. | |
| `gd.err.heic_not_supported` | This is an iPhone HEIC photo, which cannot be used here. On the iPhone choose Settings, Camera, Formats, Most Compatible and take it again, or send a screenshot of it. | |
| `gd.err.not_eligible_to_publish` | This listing cannot be published. Open it again to see why. | |
| `gd.err.listing_archived` | This listing is archived. Restore it first. | |
| `gd.err.listing_not_archived` | This listing is not archived. | |
| `gd.err.nothing_to_withdraw` | The owner has not agreed yet, so there is nothing to take back. | |
| `gd.err.acl_forbidden` | You do not have permission to do this. | |
| `gd.err.field.socialLinks` | Use a link to the gym's own page on that site, or @name. | |
