# FitFlex Rewards — Swahili native review tracker

**Status: DRAFT Swahili, not yet reviewed by a native Tanzanian speaker.**

On 2026-12-21 the founder asked for complete Swahili drafts (instruction A3). These replace the `[SW pending review]` placeholders for the new Rewards strings. Each line below needs native review before launch, and none counts as approved wording until it is reviewed. Legal wording also needs Tanzanian counsel.

| Area | Where | Keys | Draft by | Native review |
|---|---|---|---|---|
| Admin reward cases (M6b) | `fitflex-portal/src/lib/i18n-loyalty-cases.ts` (`sw`) | all `lc.*` + `admin.nav.loyaltyCases` (~240) | Claude, 2026-12-21 | ☐ pending |
| Ended FitFlex Pass notices (O-1/A3) | `fitflexmobile/lib/shared/i18n.dart` | `rewards.state.passEnded`, `rewards.note.passEnded`, `…passEndedPassOnly`, `…passEndedMembershipCounts`, `…passEndedRewardKept`, `…heldRewardsKept` | Claude, 2026-12-21 | ☐ pending |
| Customer case messages (D-R61) | `fitflex-functions/src/shared/loyalty-case-messages.mjs` | 11 messages | Claude, 2026-12-21 | ☐ pending, plus counsel review |
| Member redemption screens (M6c) | `fitflexmobile/lib/shared/i18n.dart` (`sw`), branch `feat/loyalty-m6c-member-redemption-1221` | `rewards.item.*`, `rewards.code.*`, `rewards.problem.*`, `rewards.cases.*`, `rewards.caseError.*`, `rewards.history.*`, `rewards.note.readyRedeem*` (~232) | Claude, 2026-12-21 | ☐ pending |
| Partner campaign builder (M7-2) | `fitflex-portal/src/lib/i18n-loyalty-campaigns.ts` (`sw`), PR fitflex-portal#369 | all `pc.*` (279 keys, same set as English) | Claude, 2026-12-23 | ☐ pending |

**Points for the reviewer**

- Terms used:
  - kesi (case)
  - rufaa / kukata rufaa (appeal)
  - kupandisha (escalate)
  - mtoa maamuzi (decision-maker)
  - matumizi ya zawadi (redemption)
  - mihuri (stamps)
- These follow the Rewards glossary already used in the app. Please confirm them or change them consistently.
- "FitFlex Pass" stays untranslated, as a brand name.
- M6c: "msimbo wa zawadi" (reward code), "Zawadi imethibitishwa" (reward confirmed), "Umerudishiwa" (given back to you), "Ripoti tatizo" (report a problem). Please check the countdown and code-ended wording carefully: members read it at the counter.
- M7-2: "kampeni" (campaign), "rasimu" (draft), "mmiliki" (owner), "msimamizi" (manager), "wageni wa FitFlex Pass" (FitFlex Pass visitors), "mihuri ya kukaribisha" (welcome stamps), "Panga gharama yako" (plan your cost). Please check the cost-planner note: it must say clearly that this is not a FitFlex charge.
- M7-5 (app): campaign management reuses the portal wording; new app lines: "Hatua 1 kati ya 6" (step 1 of 6), "Anza mwanzo" (start from scratch), "Inafungwa" (closing), "Kampeni hii ilisitishwa na FitFlex" (this campaign was ended by FitFlex), "Ulijiunga kwa masharti haya" (you joined under these terms). Please check the ended/paused/closed wording carefully: members read it when something has gone wrong.
- Existing app lines carry `// TODO(sw-review)`. Keep the marker until each line is reviewed.

**After review:** record the reviewer and date in this table, remove the TODO markers, and change the file headers from DRAFT to reviewed.
