# FitFlex Rewards — M7-1A..M7-1D backend, M7-1E design, M6f final readiness: report (22 Dec 2026)

Answers the founder brief "M7-0 ACCEPTANCE, M7-1 BACKEND AUTHORISATION AND M6F FINAL READINESS", Part K items 1–18.
**Stop point:** nothing below is merged. The founder reviews before any merge and before M7-2.

Labels used throughout: **implemented** (code + specs on a PR branch, not merged), **proposed** (design only),
**simulated** (automated tests on an isolated CI database or a local build), **device-verified** (on a real phone:
nothing in this report is).

## 1. Repository and PR state
| Repo | release-candidate | main | Notes |
|---|---|---|---|
| fitflex-functions | `282dff7` (moved during this work: #481 website intake, another session; no overlap, my stack rebased onto it) | unchanged | #480 open, not merged |
| fitflex-mobile | `4a7acd6` | unchanged | #357 open, not merged |
| fitflex-portal | `b27c965` | unchanged | no change in this brief (M7-2 not authorised) |
| parent fitflex | — | unchanged | #216 open, not merged; this report added to it |

Other sessions' work was preserved: everything was done in my own worktrees with unique branch names; no shared
checkout was switched; another session's UAT stack on ports 4310–4320 was left alone.

## 2. D-R92..D-R103 traceability
Recorded in `docs/decisions/rewards-decision-register.md` (section "D-R92..D-R103"), with status and commit per item.
| ID | Where | Status |
|---|---|---|
| D-R92 owner-only withdraw | M7-1A | implemented |
| D-R93 manager discard (own, never submitted, from history, audited) | M7-1A | implemented |
| D-R94 structured pause reason; owner action item; never overrides FitFlex holds | M7-1A (reason, audit) + M7-1D (action item) | implemented |
| D-R95 80/95/100% warnings | M7-1C (levels in overview) + M7-1D (stateful warnings) | implemented |
| D-R96 history attribution | M7-1B | implemented |
| D-R97 localisation register | `docs/i18n/rewards-m7-localisation-register.md` | prepared; **no translations written** |
| D-R98 closure / termination | M7-1E design doc | **proposed** |
| D-R99 "Ready for owner" | M7-1D | implemented |
| D-R100 recipient-specific notices | M7-1D | implemented |
| D-R101 Pass exposure record / ceiling | M7-1B | implemented |
| D-R102 E5 correction + preview accuracy | M7-0 doc §E5 + M7-1C | implemented |
| D-R103 inventory cost information | M7-1C | implemented |

## 3. M7-1A — permissions (G7, D-R92..D-R94)
- Owner-only: submit (new and revision), withdraw, inventory increase, cancel. Managers (staff with `loyalty_manage`):
  create, edit, validate, prepare revisions, hand over (1D), discard own never-submitted original drafts, pause with a
  reason, resume their own pause. Redeem-only staff, ordinary staff and members: 403 on every partner campaign route.
- The actor is re-read from the database inside each operation (`FOR SHARE` when it writes): a former staff member, a
  removed gym, a suspended account or a revoked scope counts at once, even mid-request.
- `holdReasonCategory` (7 categories) + 3–500 character explanation; pause/resume can never lift a FitFlex suspension,
  restriction or expiry.
- **Pre-existing bug fixed:** refusals that carried the campaign status answered HTTP 503 (the status field overwrote
  the HTTP code); they now answer 409 with `campaignStatus` (regression test).
- Evidence: `specs/loyalty-m7-1a-permissions.specs.mjs` — 19 tests (matrix by role, other gym, revisions, indirect
  routes, former staff, mid-operation revocation, discard rules and retries, pause rules, concurrency and stale
  versions, admin path, financial isolation).

## 4. M7-1B — governance (G2, G8, G11, D-R96, D-R101)
- G2: partner answers rebuilt from allow-lists (`partnerize`): no reviewer identity, internal note, exposure note, raw
  actor id or request id; FitFlex decisions show as "FitFlex Team", automation as "FitFlex System"; former staff keep
  their place without an id. Rejections carry partner-visible `requiredChanges` (1–10) apart from the `internalNote`.
- No self-approval: an admin connected to the gym cannot approve, reject or lift its suspension (403 `self_approval`).
- G8: optional `objective` (6 values) on the terms, frozen once submitted.
- G11 / D-R101: approving terms that reach Pass visitors requires an exposure acknowledgement and note (422
  `pass_exposure_ack_required`); the reviewed inventory is recorded; increases above it need a renewed admin review
  (`POST /admin/loyalty/campaigns/:id/pass-exposure-review`), so repeated small increases cannot get round it. No money
  threshold is used.
- All partner response paths reviewed (list, one, history, every write); no portal or mobile code calls the partner
  campaign routes yet, so there is no client drift.
- Evidence: `specs/loyalty-m7-1b-governance.specs.mjs` — 10 tests.

## 5. M7-1C — overview and previews (G1, G4, G5, G6, G12, D-R102, D-R103)
- G1 `GET /owner/loyalty/gyms/:gymId/campaign-overview` (inventory reconciles with the campaign inventory read;
  warnings on the database's committed count). G6 `…/campaign-settings` (incl. the caller's own capabilities).
- G5 `GET …/cancel-preview`: today's cancellation effects, marked `subjectTo: "M7-1E"`, with version, committed count
  and `freshUntil`; cancel accepts `previewCommitted` → 409 `preview_stale` if it moved.
- G12 `POST …/member-preview`: the member view and scenario outcomes using the same rules members get (member
  discovery and the real visit count now call the same shared functions); writes nothing; no cost or inventory shown.
  A spec compares the preview with real members on a running campaign (E1, E2, E3, E5, E5b, 29-day edge).
- D-R103 `GET …/inventory-preview` + `costImpact` on the increase answer (existing, additional, existing max,
  incremental max, revised max; informational).
- G4 `CAMPAIGN_ERROR_CODES`: every code with its HTTP status; a spec scans the service source and drives the routes.
- Evidence: `specs/loyalty-m7-1c-overview-preview.specs.mjs` — 13 tests.

## 6. M7-1D — handover and notices (D-R94, D-R95, D-R99, D-R100)
- **Why new tables (one migration, four tables):** the existing `Notification` inbox is written by `notify()`, which
  always attempts push/WhatsApp, and it has no action/resolution state separate from read, no gym scope and no dedupe
  key. `PartnerBillingNotification` is a billing outbox.
- Handover: manager sends a validated draft (409 `validation_blocked` otherwise); unchanged terms again → same
  handover; edits → `stale`; owner submits → `submitted`; owner returns with a reason → `returned` + a personal item
  for that manager; discard/cancel → `withdrawn`. One ready handover per campaign (unique index).
- Notices: audience owner / gym / person; visibility re-checked from the reader's current role on every read; read
  state per person; reading never resolves; automatic resolutions (submitted, invalidated, resumed, rearmed, withdrawn)
  and a hand acknowledgement for manager pause, inventory full and returned handover.
- Warnings: exact integers, one notice per level per arming epoch, highest only, re-armed after an increase or release;
  processor `POST /admin/loyalty/inventory-warnings/run` — **no schedule registered**.
- **No delivery**: no push, SMS, e-mail or WhatsApp (spec checks the Notification table is unchanged). Delivery is M9.
- Evidence: `specs/loyalty-m7-1d-handover-notices.specs.mjs` — 14 tests.

## 7. M7-1E — controlled closure (design only)
`docs/plans/rewards-m7-1e-controlled-closure-design-2026-12-22.md`: today's cancel vs controlled early closure vs
emergency termination across every effect, transitions, API, one additive migration, worked examples, 10 acceptance
tests and founder decisions F-1E-1..F-1E-6. **No lifecycle code was changed.** The M7-1C cancel preview is marked
"subject to M7-1E".

## 8. Migrations and rollback
| Migration | Adds | Down |
|---|---|---|
| `20270425090000-loyalty-campaign-pause-reasons` (1A) | `LoyaltyCampaign.holdReasonCategory` + check + trigger | fails closed while data exists |
| `20270426090000-loyalty-campaign-governance` (1B) | 7 terms columns + checks; `passExposureReviewedInventory`; terms guard rewritten to allow review columns | fails closed while review evidence exists |
| `20270427090000-loyalty-campaign-handover-notices` (1D) | 4 tables, append-only triggers | fails closed while any row exists |
All additive. `specs/loyalty-schema.specs.mjs` runs the whole Rewards chain down and up inside a rolled-back
transaction (empty tables); each new spec proves the fail-closed down. 1C has no migration.

## 9. API contracts (endpoint call-outs for CONTRIBUTING)
New partner routes: `POST …/campaigns/:id/discard`; `GET …/campaign-overview`; `GET …/campaign-settings`;
`GET …/:id/cancel-preview`; `POST …/:id/member-preview`; `GET …/:id/inventory-preview`; `POST/GET …/:id/handover`;
`POST …/:id/handover/return`; `GET …/campaign-notices`; `POST …/campaign-notices/:noticeId/read|resolve`.
New admin routes: `POST …/:id/pass-exposure-review`; `POST /admin/loyalty/inventory-warnings/run`.
Behaviour changes on existing routes: managers refused owner-only actions (403 `owner_required`); pause needs
`reasonCategory`; approve of Pass-audience terms needs the acknowledgement; reject accepts `requiredChanges`/
`internalNote`; partner answers rebuilt from allow-lists; cancel accepts `previewCommitted`; inventory answer gains
`costImpact`; 503→409 fix. No current portal or mobile caller is affected (they use redemption routes only).
No `src/auth/*`, pricing, payout, settlement, check-in or AzamPay change.

## 10. Tests (all on isolated `fitflex_ci_*` databases; database name checked before each run)
| Run | Database | Result |
|---|---|---|
| M7-1A spec | fitflex_ci_m71a_1222 | 19/19 (after fixing 2 expectations in my spec) |
| Rewards suite on 1A | fitflex_ci_m71a_1222 | 290/292 — the 2 failures were those spec expectations; not rerun as a whole on that DB |
| Rewards suite on 1B | fitflex_ci_m71b_1222 | 301/302 — 1 failure (my G8 test used the wrong route), fixed; spec then 10/10 |
| Rewards suite on 1C | fitflex_ci_m71b_1222 | **315/315** (one clean run) |
| M7-1D spec | fitflex_ci_m71d_1222 | first run 7 failures (a wrong variable name in my code → 503, and one wrong test expectation), fixed; then **14/14** |
| **Full backend regression, rebased stack head `32a5687`** | fresh `fitflex_ci_m71full2_1222` (211 migrations) | **5129/5129 pass, 0 fail, 0 skipped, 0 cancelled** (first run; ~12 min) |

Reruns after fixes are reported as reruns, not as first-time passes.

### 10a. Full regression
`npm test` (all 30 suites, `specs/**/*.specs.mjs`, completeness reporter on) at `32a5687` = the M7-1D head rebased on RC
`282dff7` (so it includes #481 website intake). 5129 tests, 5129 pass, 0 fail, 0 skipped, 0 cancelled. A run started on the
pre-rebase head was stopped (by me) when RC moved; it is not counted. Covered by it: permission matrix, notice recipient
isolation, API contract (G4), migration chain down/up, preview-vs-outcome, concurrency/stale versions, financial isolation.
**Not covered:** portal/mobile (no client yet), real devices, the HTTPS gateway end-to-end.

## 11. Remote CI
All four PRs target `release-candidate`, so `Backend Tests` runs on each. Result at the time of writing: see the PR pages
(fitflex-functions#482–#485); the final status is given in the session report. #480 CI green earlier at 562fb5f; #357 CI
green at 7147492.

## 12. Financial isolation
Each slice has a spec comparing the row counts of every check-in, subscription, payment, payout, settlement, invoice,
benefit-consumption, pass-purchase and wallet table before and after its operations: unchanged. No payment, payout,
AzamPay, settlement or pricing code was touched (diff-checked). Inventory "cost" figures are the partner's own estimate,
never a FitFlex charge.

## 13. M6f final readiness
- #480 (backend proves isolation on `/health`) and #357 (UAT app `com.fitflexafrica.mobile.uat`) re-reviewed: still
  open, mergeable, CI green at 562fb5f / 7147492. The app's proof check and the backend's declaration use identical
  fields (checked in code).
- Combined candidate checks (simulated): DB identity + restricted account (spec + real throwaway DB); synthetic seed
  only (`/health` flips on a real-looking e-mail); no production fallback; no live integrations; app identity and
  unchanged production APK (local `aapt2`); Rewards switches in the UAT build only; workflow prerequisites listed.
- **Private HTTPS gateway end-to-end: NOT run.** Ports 4310–4312/4320 are hard-coded and were held by another
  session's UAT stack; the stack also shares the `fitflex_uat_app` account, so a second `setup` would disturb it. A
  configurable port base / account suffix is **proposed** (setup guide §7) and needs approval; I did not interfere.
- Standalone founder guide: `docs/uat/rewards-m6f-founder-setup-2026-12-22.md` — Android first, iPhone Safari (portal
  now; member web app feasible, needs OK), iOS route i1 (Xcode install) approach and UAT configuration proposal.
- Nothing created: no Firebase or Apple resource, no secret or variable, no `uat/rewards-apk` push, no workflow run.
- #480 and #357 are returned for final merge review.

## 14. Founder actions
1. Review and decide merge of the M7-1 stack (order in §17), #480, #357, #216.
2. Decide M7-1E: F-1E-1..F-1E-6.
3. M6f: Firebase UAT project, secret and variables (guide §1–§2); the Mac stack (§3); approve or not the Safari member
   web build (§5), the second-stack change (§7) and the iOS i1 code (§6); register test iPhones.
4. Native Swahili review of the localisation register before any live pilot.

## 15. Swahili register
`docs/i18n/rewards-m7-localisation-register.md`: every new partner-facing string of M7-1 (pause categories, actor
labels, review, discard, errors, warnings, handover, notices) with key, context, parameters and layout limits. Swahili
column empty; status "needed". `[SW-PENDING]` placeholders are never to be shown to pilot participants. No translation
was written.

## 16. Decisions still open
F-1E-1..F-1E-6 (closure); retention of notices (kept indefinitely now, never deleted); whether inventory warnings run
on a schedule (M9); delivery channels (M9); second UAT stack; Safari member web build; iOS i1 code.

## 17. Merge order (when authorised)
fitflex-functions: M7-1A → M7-1B → M7-1C → M7-1D into release-candidate (each PR contains the ones before it; merge in
order, each with `--merge --match-head-commit`). #480 is independent of the stack. Then mobile #357. Then parent #216.
No portal change. Nothing to `main`.

## 18. PRs and commits
| Slice | Branch | Commit (rebased on RC 282dff7) | PR |
|---|---|---|---|
| M7-1A | `feat/loyalty-m7-1a-permissions-1222` | `c4b6a2a` | fitflex-functions#482 (open, not merged) |
| M7-1B | `feat/loyalty-m7-1b-governance-1222` | `eac8e13` | fitflex-functions#483 (open, not merged) |
| M7-1C | `feat/loyalty-m7-1c-overview-preview-1222` | `0fb2e71` | fitflex-functions#484 (open, not merged) |
| M7-1D | `feat/loyalty-m7-1d-handover-notices-1222` | `32a5687` | fitflex-functions#485 (open, not merged) |
| UAT proof | fitflex-functions#480 | `562fb5f` | open |
| UAT app | fitflex-mobile#357 | `7147492` | open |
| Docs | fitflex#216 | this branch | open |

Standing reminders: vendor and trainer settlement payouts are still manual; legal text is draft pending Tanzanian
counsel; every Rewards flag is off in production; Swahili awaits native review; nothing has been tried on a device.
