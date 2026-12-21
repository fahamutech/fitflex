# FitFlex Rewards — Swahili native review tracker

**Status: DRAFT Swahili, not yet reviewed by a native Tanzanian speaker.**

On 2026-12-21 the founder asked for complete Swahili drafts (instruction A3). These replace the `[SW pending review]` placeholders for the new Rewards strings. Each line below needs native review before launch, and none counts as approved wording until it is reviewed. Legal wording also needs Tanzanian counsel.

| Area | Where | Keys | Draft by | Native review |
|---|---|---|---|---|
| Admin reward cases (M6b) | `fitflex-portal/src/lib/i18n-loyalty-cases.ts` (`sw`) | all `lc.*` + `admin.nav.loyaltyCases` (~240) | Claude, 2026-12-21 | ☐ pending |
| Ended FitFlex Pass notices (O-1/A3) | `fitflexmobile/lib/shared/i18n.dart` | `rewards.state.passEnded`, `rewards.note.passEnded`, `…passEndedPassOnly`, `…passEndedMembershipCounts`, `…passEndedRewardKept`, `…heldRewardsKept` | Claude, 2026-12-21 | ☐ pending |
| Customer case messages (D-R61) | `fitflex-functions/src/shared/loyalty-case-messages.mjs` | 11 messages | Claude, 2026-12-21 | ☐ pending, plus counsel review |
| Member redemption screens (M6c) | `fitflexmobile/lib/shared/i18n.dart` | added with M6c | — | ☐ pending |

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
- Existing app lines carry `// TODO(sw-review)`. Keep the marker until each line is reviewed.

**After review:** record the reviewer and date in this table, remove the TODO markers, and change the file headers from DRAFT to reviewed.
