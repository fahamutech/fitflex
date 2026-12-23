# FitFlex Rewards — M7-1E controlled closure: technical proposal (design only)

**Status: PROPOSED, 2026-12-22. For founder review. No code, no migration, no flag.** D-R98 (founder brief "M7-0 acceptance,
M7-1 backend authorisation and M6F final readiness"). Nothing here changes compensation, substitute rewards, cash or payouts.

Code read for this proposal (fitflex-functions, release-candidate c821071 + M7-1A..C branches):
`src/services/loyalty-campaign-service.mjs` (`cancel`), `src/services/loyalty-lifecycle-service.mjs` (close/finalise),
`src/shared/loyalty-rules.mjs` (`CAMPAIGN_MOVES`, `memberEligibility`, `stampDecision`, `inventoryBreakdown`),
`db/migrations/20270309090000-loyalty-foundation.cjs` (`loyaltycampaign_one_live_per_gym_uq`),
`db/migrations/20270317090000-loyalty-campaign-management.cjs` (status graph, `loyalty_campaign_guard`).

## 1. The three behaviours compared

| | A. Existing cancellation (today) | B. Controlled early closure (D-R98, proposed) | C. Emergency termination (D-R98, proposed) |
|---|---|---|---|
| Who | Owner (partner route) or FitFlex admin | Owner (partner route); FitFlex admin may also | **FitFlex admin only**, with impact assessment, reason and audit |
| New enrolments | Stop now | Stop now | Stop now |
| Existing members' visits | **Stop counting now** (`attendanceCutoffAt = now`) | **Keep counting until the agreed end date** (`endsAt` unchanged) | Stop counting now |
| Partial cards at the end | Reservation released at finalisation; no reward | Same as a normal end: a card that reaches the target by `endsAt` earns the reward; an unfinished card's reservation is released at finalisation | Released at finalisation (as A), after the impact assessment is recorded |
| Issued / under-review / redeemed rewards | Untouched; issued stay redeemable until expiry | Untouched | Untouched; redemption may be blocked only by an existing FitFlex hold kind (with its redemption-interruption protection) |
| Status path | → `closing` → (reconciled) `cancelled` | stays `active` (or `paused`) with **enrolment closed**, then the normal end: → `closing` at `endsAt` → `completed` | → `closing` (cut-off now) → `cancelled` (`endReason = 'terminated'`) |
| Partner promise to members | Broken for members mid-way | Kept | Broken by FitFlex decision, documented |

**Proposal:** keep A only for campaigns with **nothing committed** (draft, pending, scheduled with 0 reserved) — where it harms no
one — and replace A for running campaigns with B for partners and C for FitFlex. A running campaign could then no longer be
cut short by the partner at the members' expense. This is a behaviour change for owners and needs founder decision **F-1E-1**.

## 2. Proposed model for B (controlled early closure)

Smallest change: **no new campaign status.** A new nullable column `LoyaltyCampaign.enrolmentClosedAt` (+ `enrolmentClosedBy`,
`enrolmentCloseReason`). A campaign with `enrolmentClosedAt` set:

- refuses new enrolments: `memberEligibility` gains `enrolment_closed` (checked right after `campaign_paused`), mapped to a new
  attempt outcome; rejoining after leaving is refused too (D-R27 rejoin rules otherwise unchanged);
- keeps stamping existing enrolments exactly as now (`stampDecision` unchanged: it looks at the enrolment, the campaign status and
  the visit time);
- ends normally at `endsAt` through the existing lifecycle (`close` → `closing`, cut-off `endsAt`; `finalise` after a covering
  reconciliation run). `endReason` becomes `'ended_early_closed'` so reports can tell it apart.

Transitions (status graph unchanged):

| From | Operation | To | Notes |
|---|---|---|---|
| active / paused (owner hold) | close enrolment (owner) | same status, `enrolmentClosedAt = now` | version bump, LoyaltyEvent + AuditLog `loyalty.campaign_enrolment_closed` |
| paused (FitFlex hold) | close enrolment (owner) | same | allowed: it only narrows; the FitFlex hold stays |
| scheduled, committed = 0 | close enrolment | refused → use cancel (A) | nothing to protect |
| scheduled, committed > 0 | — | cannot happen (enrolment opens at activation) | |
| active with enrolment closed | resume / reopen enrolment | **not offered** in the pilot (F-1E-4) | |
| active with enrolment closed | `endsAt` reached | `closing` → `completed` | existing lifecycle |
| active with enrolment closed | revision submitted | refused (`enrolment_closed`) except end-date extension? (F-1E-5) | |
| active with enrolment closed | inventory increase | refused: no new members can use it | |

## 3. Proposed model for C (emergency termination)

Admin route `POST /admin/loyalty/campaigns/:id/terminate`, body
`{ version, reason (3–500), impactAssessment: { acknowledged: true, note (3–2000) }, holdKind? }`.
The server builds the impact figures (from `inventoryBreakdown` + enrolment counts) and stores them with the decision, so the
record shows what the admin saw: active members, progressing cards (with and without progress), welcome-credit-only cards,
issued, under-review and redeemed rewards, open cases/disputes, outstanding partner estimate. Then the existing cancel path to
`closing` with `attendanceCutoffAt = now`, `endReason = 'terminated'`. Refused for an admin connected to the gym (no
self-approval, as M7-1B). Two-person approval? → **F-1E-3**.

## 4. Effects, case by case

| Subject | B. Controlled closure | C. Emergency termination |
|---|---|---|
| Terms | Unchanged and frozen; open draft/pending revisions are withdrawn (as cancel does) | Same |
| Reservations | Kept for every active enrolment until finalisation | Kept until finalisation, then unfinished ones released |
| Partial cards | Continue; reward if target reached by `endsAt` | Stop at the cut-off; reservation released at finalisation |
| Zero-progress cards | Continue (they can still earn until `endsAt`) | Released at finalisation |
| Welcome-credit-only members | Treated like any partial card (credits are stamps already given; never removed) | Same as partial; credits stay in the ledger as history |
| Rejoin | Refused (`enrolment_closed`) | Refused (campaign closing) |
| Revisions | Pending revision withdrawn; no new revision (F-1E-5) | Withdrawn |
| Inventory | Not increased; `available` stops mattering (no new members) | Unchanged until finalisation |
| Late-processed visits | Judged by visit time as today: visits before `endsAt` still stamp when processed late (reconciliation) | Visits before the cut-off still count when processed late; after it never |
| Reversal / reinstatement | Unchanged (M3/M4 compensating entries) | Unchanged up to the cut-off |
| Reconciliation | Normal: finalisation waits for a covering run started after `endsAt` | Same rule with the cut-off = termination time |
| Issued rewards | Redeemable until their own expiry | Redeemable until expiry unless a blocking FitFlex hold kind applies; then the M6 redemption-interruption protection extends validity (D-R67) |
| Rewards under review | Review continues; outcome unchanged | Same |
| Disputes / cases (M6b) | Continue; nothing closes automatically | Same; listed in the impact assessment |
| Expiry protection | Unchanged | Unchanged (interruption rules apply if redemption is blocked) |
| Partner communications | Notice "enrolment closed" to owners/managers (M7-1D notice kinds; delivery in M9) | Notice "campaign terminated by FitFlex" with the partner-visible reason only |
| Member communications | Card shows "No new members — your card continues until {endsAt}" (new copy, localisation register) | Card shows "This campaign was ended by FitFlex on {date}; any reward you already earned is kept" |
| Partner obligations | Unchanged: honour every reward earned up to `endsAt` | Honour issued rewards; FitFlex records the decision |
| Gym closure | If the gym closes, existing system/FitFlex holds apply (commercial restriction / permanent closure); C is the tool for a permanent closure | — |
| Another campaign at the same gym | See §5 | Allowed once the terminated campaign is `closing` (as today) |
| One-active constraint | See §5 | Unchanged |

## 5. The one-live-campaign rule

`loyaltycampaign_one_live_per_gym_uq` covers `pending_approval, scheduled, active, paused`. Under B the old campaign stays
`active` until `endsAt`, so the gym **cannot start a new campaign until then**. Options (F-1E-2):

1. Keep the rule (simplest, safest). A gym that wants a new offer waits, or uses C through FitFlex.
2. Exclude campaigns with closed enrolment from the index, allowing a successor while the old one runs down. Then a member could
   hold two cards at one gym and one visit could stamp both. That needs a rule (D-R30 today gives a visit to one campaign only),
   plus a migration on the index. **Not recommended for the pilot.**

## 6. API (proposed)

| Route | Who | Body | Errors |
|---|---|---|---|
| `GET /owner/…/campaigns/:id/closure-preview` | owner, manager | — | as M7-1C cancel-preview, with B and A outcomes side by side |
| `POST /owner/…/campaigns/:id/close-enrolment` | owner | `{ version, reasonCategory, reason, previewCommitted }` | `owner_required`, `version_conflict`, `preview_stale`, `invalid_transition`, `enrolment_closed` |
| `POST /owner/…/campaigns/:id/cancel` | owner | unchanged, but refused for running campaigns with commitments once B exists (`use_close_enrolment`) | |
| `POST /admin/loyalty/campaigns/:id/terminate` | FitFlex admin (`loyalty`) | `{ version, reason, impactAssessment }` | `self_approval`, `impact_assessment_required`, `invalid_transition` |
| member `GET /me/loyalty/campaigns/:id` | member | — | `eligibility: enrolment_closed` |

## 7. Migrations (proposed, one)

`LoyaltyCampaign`: `enrolmentClosedAt`, `enrolmentClosedBy`, `enrolmentCloseReason`, `enrolmentCloseCategory`,
`terminationAssessment jsonb`; check `endReason` gains `ended_early_closed`, `terminated`; the campaign guard trigger refuses
clearing `enrolmentClosedAt` once set. `LoyaltyEnrolmentAttempt.outcome` gains `enrolment_closed`. Down fails closed while any
campaign has enrolment closed or was terminated.

## 8. Worked examples

Campaign: target 8 stamps, 20 rewards, ends 31 Jan. On 10 Jan: 12 members active — 3 have 7 stamps, 5 have 2–4, 2 have only
2 welcome credits, 2 have 0; 1 reward issued, 1 under review.

- **B on 10 Jan:** no one new can join. The 3 at 7 stamps who visit again before 31 Jan earn their towel. The others keep
  collecting until 31 Jan. On 31 Jan the campaign goes to `closing`; after reconciliation, unfinished reservations are released.
  The issued and under-review rewards are untouched.
- **A today on 10 Jan:** visits from 10 Jan stop counting; after reconciliation all 11 unfinished reservations are released —
  including the 3 members one visit from the reward. This is the harm D-R98 addresses.
- **C on 10 Jan (gym found misusing the programme):** as A, but only by FitFlex with the recorded assessment.

## 9. Acceptance tests (for the implementation, once approved)

1. B refuses new enrolments and rejoins with `enrolment_closed`; existing enrolments keep stamping until `endsAt`.
2. A card completing on the last day before `endsAt` (EAT 23:55) earns its reward; a visit at 00:15 after does not.
3. Late-processed visits before `endsAt` stamp after closure; reversal/reinstatement still work.
4. Finalisation after B waits for a covering reconciliation run started after `endsAt`; releases only unfinished reservations.
5. Issued, under-review and redeemed rewards and open cases are unchanged by B and C.
6. C needs the impact assessment, refuses a connected admin, records the figures the admin saw, and audits.
7. The owner cannot cancel a running campaign with commitments once B exists (if F-1E-1 accepted); a manager can neither close
   enrolment nor terminate.
8. The one-live rule holds as decided in F-1E-2 (a second campaign is refused while B runs, under option 1).
9. Concurrency: close-enrolment racing an enrolment gives either "joined then closed" or "refused", never a reservation after
   the close; the version check refuses stale previews.
10. Financial isolation: no payment, payout, settlement, subscription, invoice or check-in row changes.

## 10. Founder decisions needed

- **F-1E-1** Replace owner cancellation of running campaigns with commitments by B (recommended), or keep A available to owners.
- **F-1E-2** One-live rule during B: keep (recommended) or allow a successor campaign.
- **F-1E-3** Emergency termination: one FitFlex admin with assessment (proposed) or two-person approval.
- **F-1E-4** May an owner reopen enrolment after closing it? (Proposed: no in the pilot.)
- **F-1E-5** During B, may the owner still extend the end date by revision? (Proposed: no; the members' promise is the original date.)
- **F-1E-6** Member copy for B and C (localisation register rows; native Swahili review; counsel for the termination wording).

---

## Founder review outcome and implementation (2026-12-23)

The founder approved M7-1E as D-R104..D-R109 (decision register). Implemented as two stacked backend PRs into release-candidate, **not merged**:

- **functions#487** (be32ab8): enrolment closure — D-R104, D-R105, D-R107, D-R108, member situation (D-R109).
- **functions#488** (766322d, stacked): emergency termination by two independent administrators — D-R106, D-R109.

Differences from the proposal above: emergency termination now needs **two** administrators (proposal had one admin decision); closure is irreversible (no reopen path); a stale impact assessment blocks approval until the initiator refreshes it and the approver reviews the new fingerprint. Founder test mapping and results are in the PR descriptions and the progress log.
