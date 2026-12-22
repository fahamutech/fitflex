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
