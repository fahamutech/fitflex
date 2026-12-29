# FitFlex Rewards M7 — localisation register (D-R97 / F-M7-12)

**Status: register prepared 2026-12-22. No Swahili written. Nothing here is completed localisation.**

Rules (D-R97):
- Every user-facing string ships English + Swahili. This register is where each M7 string is tracked until a native Tanzanian reviewer approves the Swahili.
- Reuse approved translations: the Rewards glossary in `docs/i18n/rewards-swahili-native-review.md` (for example mihuri = stamps, matumizi ya zawadi = redemption) comes first. Change a glossary term only consistently, through that file.
- A `[SW-PENDING]` placeholder is **not** localisation. It must **never** be shown to pilot participants. The pilot gate is: every row used by a pilot screen has status `approved`.
- No machine translation and no new Swahili by Claude (engineering rule 11). The Swahili column stays empty until a reviewer fills it in.
- The backend sends **codes, not sentences**, for everything below (`reasonCategory`, `actor.kind`, `severity`, `error`). The portal (M7-2) and mobile app (M7-5) own the wording, so the keys below are client keys. Neither client is authorised yet; the keys are reserved, not created.

Status values: `needed` (string defined, no Swahili) · `draft` (Swahili proposed, not reviewed) · `approved` (native reviewer signed off) · `reuse` (an approved glossary term covers it).

| Screen | Key | English | Business context | Parameters | Layout constraints | Swahili | Reviewer | Status |
|---|---|---|---|---|---|---|---|---|
| Pause sheet (M7-1A) | `rewards.pause.category.reward_unavailable` | Reward not available | Owner or manager pauses because the reward item ran out | — | Radio label, ≤ 32 chars | | | needed |
| Pause sheet | `rewards.pause.category.equipment_failure` | Equipment problem | Pause because equipment broke | — | Radio label, ≤ 32 chars | | | needed |
| Pause sheet | `rewards.pause.category.staffing_issue` | Staffing problem | Not enough staff to run the campaign | — | Radio label, ≤ 32 chars | | | needed |
| Pause sheet | `rewards.pause.category.temporary_closure` | Gym temporarily closed | Short closure | — | Radio label, ≤ 32 chars | | | needed |
| Pause sheet | `rewards.pause.category.configuration_issue` | Set-up problem | The campaign was set up wrongly | — | Radio label, ≤ 32 chars | | | needed |
| Pause sheet | `rewards.pause.category.suspected_misuse` | Suspected misuse | Staff suspect members are gaming the campaign | — | Radio label, ≤ 32 chars; careful tone (no accusation) | | | needed |
| Pause sheet | `rewards.pause.category.other` | Other | Anything else | — | Radio label | | | needed |
| Pause sheet | `rewards.pause.reason.hint` | Explain what happened (3–500 characters) | Free-text explanation; kept in history | `min`, `max` | Field hint, one line on phones | | | needed |
| Pause sheet | `rewards.pause.ownerNotice` | Your gym owner will be asked to review this pause. | Shown to a manager before pausing (D-R94) | — | ≤ 2 lines | | | needed |
| Campaign history (M7-1B) | `rewards.actor.fitflexTeam` | FitFlex Team | Any FitFlex decision (D-R96) | — | Brand phrase; "FitFlex" stays untranslated | | | needed |
| Campaign history | `rewards.actor.fitflexSystem` | FitFlex System | Automated actions (D-R96) | — | Brand phrase | | | needed |
| Campaign history | `rewards.actor.formerStaff` | Former staff member | A gym user whose name is no longer available | — | ≤ 24 chars | | | needed |
| Review result (M7-1B) | `rewards.review.requiredChanges.title` | Changes FitFlex asked for | Heading over the required-changes list on a rejection | `count` | Heading; plural form needed | | | needed |
| Review result | `rewards.review.resubmitHint` | Make these changes, then send the campaign to FitFlex again. | Resubmission guidance (D-R82) | — | ≤ 2 lines | | | needed |
| Discard (M7-1A) | `rewards.discard.confirm` | Discard this draft? It has not been sent to FitFlex. | Confirm dialog | — | Dialog body | | | needed |
| Discard | `rewards.error.owner_required` | Only the gym owner can do this. | 403 `owner_required` (submit, withdraw, inventory, some discards) | — | Toast, one line | | | needed |
| Inventory (M7-1B) | `rewards.error.pass_exposure_review_required` | FitFlex needs to review this increase first. | 409 on a Pass campaign above the reviewed inventory (D-R101) | `reviewedInventory` | Toast + inline | | | needed |
| Inventory warnings (M7-1D) | `rewards.inventory.warning.low` | Rewards running low (80% committed) | D-R95 | `committed`, `total` | Banner, one line | | | needed |
| Inventory warnings | `rewards.inventory.warning.critical` | Rewards almost gone (95% committed) | D-R95 | `committed`, `total` | Banner, one line | | | needed |
| Inventory warnings | `rewards.inventory.warning.full` | All rewards are committed. New members cannot join. | D-R95 | — | Banner, ≤ 2 lines | | | needed |
| Handover (M7-1D) | `rewards.handover.ready` | Ready for owner | D-R99 state chip | — | Chip ≤ 18 chars | | | needed |
| Handover | `rewards.handover.returned` | Returned to manager | D-R99 state chip | — | Chip ≤ 22 chars | | | needed |
| Handover | `rewards.handover.stale` | Changed since it was sent — send again | Material change invalidated readiness | — | ≤ 2 lines | | | needed |
| Handover | `rewards.handover.withdrawn` | Draft discarded — nothing to review | D-R99 closed by discard/cancel | — | ≤ 2 lines | | | needed |
| Handover | `rewards.handover.return.reason` | Why are you sending it back? | Owner return dialog (3–500 chars) | — | Field label | | | needed |
| Notices (M7-1D) | `rewards.notice.handover_ready` | {name} sent a campaign for you to review | D-R100 owner action | `name` (staff display name) | List row, 2 lines | | | needed |
| Notices | `rewards.notice.handover_returned` | The owner sent the campaign back: {reason} | D-R100 personal action | `reason` | List row, 3 lines | | | needed |
| Notices | `rewards.notice.manager_pause` | {name} paused a campaign ({category}) | D-R94 owner action | `name`, `category` (pause category label) | List row, 2 lines | | | needed |
| Notices | `rewards.notice.resolution.*` | Submitted / Changed / Returned / Withdrawn / Resumed / Acknowledged / Rewards added | D-R100 resolution labels (`submitted`, `invalidated`, `returned`, `withdrawn`, `resumed`, `acknowledged`, `rearmed`) | — | Chip ≤ 18 chars | | | needed |
| Notices | `rewards.notice.acknowledge` | Mark as dealt with | D-R100 resolve button | — | Button ≤ 20 chars | | | needed |
| Notices | `rewards.notice.empty` | Nothing needs your attention | Empty state | — | One line | | | needed |
| Errors (M7-1D) | `rewards.error.validation_blocked` | Fix the highlighted fields before sending to the owner. | 409 on handover | `fields` | Toast | | | needed |
| Errors | `rewards.error.handover_stale` | Someone sent a newer version. Refresh. | 409 | — | Toast | | | needed |
| Stamps (all) | existing `rewards.*` glossary | stamps / redemption | Already in the Rewards glossary | — | — | mihuri / matumizi ya zawadi (draft) | | reuse (glossary still draft) |

Rows for the M7-1C overview, commitments preview, settings and member preview are added when those screens are designed in M7-2 / M7-5; the backend returns their figures and codes only.

**Before a live pilot:** every row used on a pilot screen is `approved`, the reviewer and date are filled in, and a build check confirms no `[SW-PENDING]` string reaches a pilot device.

### M7-1E — enrolment closure and emergency termination (D-R104..D-R109), added 2026-12-23

English is the source; Swahili column left empty (`[SW-PENDING]` in code) for native review. No translation written.

| Screen | Key | English | Context | Parameters | Layout | Swahili | Reviewer | Status |
|---|---|---|---|---|---|---|---|---|
| Partner close dialog | `rewards.closure.title` | Close enrolment | Owner action on a running campaign (D-R104) | — | Dialog title | | | needed |
| Partner close dialog | `rewards.closure.body` | Nobody new can join. Members already in keep earning until {endDate}. This cannot be undone. | Preview + confirmation (D-R107) | `endDate` | ≤ 3 lines | | | needed |
| Partner close dialog | `rewards.closure.category.*` | Reward supply ending / Budget limit / Business change / Campaign review / Other | Proposed categories | — | Select options | | | needed |
| Partner close dialog | `rewards.closure.confirm` | I understand, close enrolment | Confirm button | — | Button ≤ 28 chars | | | needed |
| Partner overview | `rewards.attention.enrolment_closed` | Enrolment closed | Attention chip | — | Chip ≤ 18 chars | | | needed |
| Partner cancel | `rewards.error.use_close_enrolment` | Members are already in this campaign. Close enrolment instead. | 409 on cancel | — | Toast, 2 lines | | | needed |
| Partner notices | `rewards.notice.enrolment_closed` | Enrolment was closed for {campaign} | Gym notice | `campaign` | List row | | | needed |
| Partner notices | `rewards.notice.termination_under_review` | FitFlex is reviewing {campaign} | Gym notice (no reason shown) | `campaign` | List row | | | needed |
| Partner notices | `rewards.notice.campaign_terminated` | FitFlex ended {campaign}. Earned rewards stay valid. | Gym notice | `campaign` | List row, 2 lines | | | needed |
| Member card | `rewards.situation.enrolment_closed` | This campaign is closed to new members. Collect {remaining} more stamps by {deadline}. | D-R109 | `remaining`, `deadline` | Card banner, 2 lines | | | needed |
| Member card | `rewards.situation.reward_kept` | Your reward is safe. Use it before {expiry}. | D-R109 earned rewards | `expiry` | Card banner | | | needed |
| Member card | `rewards.situation.emergency_suspension` | This campaign is paused by FitFlex. Your stamps and rewards are kept. | D-R109 | — | Card banner, 2 lines | | | needed |
| Member card | `rewards.situation.termination_under_review` | FitFlex is reviewing this campaign. Your stamps and rewards are kept for now. | D-R109 | — | Card banner, 2 lines | | | needed |
| Member card | `rewards.situation.terminated` | This campaign ended on {date}. Visits after that do not earn stamps. Rewards you already earned stay valid. | D-R109 | `date` | Card banner, 3 lines | | | needed |
| Member card | `rewards.situation.support` | Questions or a problem? Contact FitFlex support. | D-R109 support + disputes | — | Link line | | | needed |
| Admin termination | `admin.rewards.termination.*` | Propose ending / Approve ending / Decline / Withdraw / Assessment out of date — refresh | Admin portal (English-only admin surface per existing rule; listed for completeness) | — | Buttons | | | needed |


### M7-2 — partner campaign builder (portal), added 2026-12-23

All partner-portal strings are in `fitflex-portal/src/lib/i18n-loyalty-campaigns.ts` (PR fitflex-portal#369). There are 279 `pc.*` keys, with the same set in English and Swahili (checked by script).

- The Swahili is a draft for native review (A3 precedent). It is tracked in `rewards-swahili-native-review.md`.
- No `[SW-PENDING]` placeholder is used.
- The e2e test fails if any screen shows a raw key, a `{placeholder}`, `undefined`, `NaN` or `[SW-PENDING]`.

| Group | Keys | Notes for the reviewer |
|---|---|---|
| Navigation and page | `pc.nav`, `pc.title`, `pc.subtitle`, `pc.gym.pick`, `pc.you.*` | Sidebar label ≤ 22 chars |
| Access and states | `pc.noAccess.*`, `pc.notEnabled.*`, `pc.noGyms`, `pc.err.*`, `pc.retry` | Plain; no technical words |
| Dashboard and first campaign | `pc.dash.*`, `pc.first.*`, `pc.att.*`, `pc.status.*` | Metric labels must fit one line on a 4-card row |
| Notices | `pc.notices*`, `pc.notice.*` | `{name}` is a staff display name |
| Builder steps | `pc.s.*`, `pc.b.*`, `pc.start.*`, `pc.obj.*`, `pc.tpl.*`, `pc.basics.*` | Step labels appear as buttons; keep them short |
| Fields | `pc.f.*`, `pc.who.*`, `pc.welcome.*`, `pc.rt.*`, `pc.rewardType.rules` | `{visits}`, `{days}`, `{max}`, `{min}`, `{n}` placeholders |
| Cost planner | `pc.calc.*` | Must say plainly that it is planning only, never a FitFlex charge (D-R85) |
| Preview | `pc.p.*`, `pc.p.scn.*` (D-R102 examples E1–E6), `pc.r.*` (eligibility reasons), `pc.check.*` | Reasons follow `MEMBER_ELIGIBILITY` |
| Review, handover and submission | `pc.d.*`, `pc.stage.*`, `pc.h.*`, `pc.actor.*` | "Send to FitFlex" confirmation explains that the draft is locked while FitFlex reviews it |
| Server errors | `pc.e.*` | Known codes only; anything else falls back to a generic line |

### M7-3 and M7-4 — partner lifecycle and FitFlex governance (portal), added 2026-12-23

Draft Swahili for native review (A3 precedent), no `[SW-PENDING]` on screens. The same e2e guard applies (no raw key,
placeholder, `undefined`, `NaN` or `[SW-PENDING]` on any screen, English and Swahili). All open for founder review; not merged.

| PR | File | Keys (EN = SW count) | Notes for the reviewer |
|---|---|---|---|
| portal#372 (M7-3a) | `i18n-loyalty-campaigns.ts` | `pc.l.*` — 72 | Status lines, approved vs proposed terms, withdraw, prepare a change. "Approved terms" vs "proposed terms" must stay clearly different words |
| portal#373 (M7-3b) | `i18n-loyalty-campaigns.ts` | `pc.o.*` — 135 | Pause/resume, closure categories (D-R110), inventory breakdown (D-R117), notices. Pause reasons must not accuse members (`suspected_misuse`) |
| portal#371 (M7-3c) | `i18n-loyalty-partner.ts` | `om.staff.scope.loyalty_manage`, `.hint`, `om.staff.loyalty.note` — 3 | Must say clearly that giving rewards ≠ managing campaigns |
| portal#374 (M7-4) | `i18n-loyalty-admin-campaigns.ts` | `ac.*` — 233 (objective labels reuse `pc.obj.*`) | FitFlex admin queue, comparison (D-R116), hold kinds, termination with independent approval. Staff-facing; "FitFlex" stays untranslated |

Known pre-existing defect (not from these PRs): the Swahili development-environment banner shows "[SW pending review]" twice.

## M7-5 mobile (2026-12-24, PRs open: fitflex-mobile#375–#380)

- `lib/shared/rewards/partner_campaign_strings.dart` is **generated** from the portal's campaign strings by `tool/rewards/gen_campaign_strings.cjs` (same English and draft Swahili as the portal; "TZS" becomes "TSh" in the app). Do not hand-edit; change the portal source and regenerate.
- App-only keys are under `pcm.*` (navigation, wizard chrome, permission and notice wording that the portal does not have), English and draft Swahili together.
- M7-5F member lifecycle lines (enrolment closed, paused, FitFlex review, ended by FitFlex, original-terms protection) are in the member Rewards strings, draft Swahili.
- All Swahili is DRAFT pending native review; no placeholder text is shown on screen. Screens for the reviewer: `docs/plans/rewards-m7-5-acceptance-2026-12-24/mobile/*-sw-*`.


## Partner access and first campaign (2026-12-30, functions#536, portal#414, mobile#403)

New or changed keys, English and DRAFT Swahili, **pending native review**. The app's copy is generated from the portal's.

- `pc.setup.start.*`, `pc.setup.resume.*`, `pc.setup.later.*`, `pc.setup.notNow`: the first-campaign card.
- `pc.notEnabled.approval.*`, `pc.notEnabled.off.*`: why a gym cannot use Rewards yet. `pc.notEnabled.body` changed: it no longer says FitFlex opens gyms one by one.
