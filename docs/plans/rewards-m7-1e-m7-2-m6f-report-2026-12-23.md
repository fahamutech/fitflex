# FitFlex Rewards: M7-1E, M7-2 and M6f readiness. Completion report

Founder brief: "Current state reconciliation, M7-1E approval, M7-2 authorisation and M6f readiness" (2026-12-23), Parts A–H.
Report date: 2026-12-23. Checkpoints are in `docs/plans/rewards-m7-progress-log.md` (1–4).

**Executive summary**
- **M7-1E backend is built.** It is two PRs into functions `release-candidate`:
  - #487 controlled enrolment closure;
  - #488 emergency termination by two independent admins.

  Both are dormant. The full backend regression passes 5145/5145.
- **M7-2 partner campaign builder is built.** It is portal#369, behind `NEXT_PUBLIC_LOYALTY_CAMPAIGNS` (off).
  - Real-backend e2e passes 9/9 with the flag on and 1/1 with it off.
  - There are 33 review screenshots.
  - There is no cancellation screen.
- **M6f: two isolated UAT stacks can run on one Mac.** This is functions#489, stacked on #480.
  - The private HTTPS gateway integration test ran on a second instance: all 18 checks green.
  - The other session's stack was not touched.
- **Review of #480 and #357.** Both are green and mergeable against today's RCs, and their tests pass on the RC merge. They are ready for founder approval.
- **Nothing was merged, deployed or switched on.** No main branch, live data, Firebase, Apple, secret, variable or store was touched.

## 1. Repository state and exact commit references

| Repo | release-candidate | main |
|---|---|---|
| fitflex-functions | 8387f39 | aaf2bd0 (unchanged) |
| fitflex-portal | b27c965 | b6012c3 (unchanged) |
| fitflex-mobile | 4a7acd6 | 934d48e (unchanged) |
| fitflex (parent) | 9071196 | f1d1c19 (unchanged) |

| PR | Branch → base | Head | CI | State |
|---|---|---|---|---|
| functions#486 flake fix (test only) | → release-candidate | 49433ae | green | open, **not merged** (per instruction) |
| functions#487 M7-1E-1 enrolment closure | `feat/loyalty-m7-1e-enrolment-closure-1223` → RC | be32ab8 | green | open |
| functions#488 M7-1E-2 emergency termination | `feat/loyalty-m7-1e-termination-1223` → #487 branch | 766322d | no run: CI does not run on stacked bases; covered by the full local run | open |
| portal#369 M7-2 campaign builder | `feat/loyalty-m7-2-campaign-builder-1223` → RC | 17f3147 | type-check + build green; real-backend commercial-centre e2e green; the three e2e shards and the build-flag job were still running when this report was written (status at hand-over is in chat) | open |
| functions#480 UAT /health isolation proof | `fix/uat-health-isolation-proof-1222` → RC | 562fb5f | green | open |
| functions#489 M6f UAT instances | `feat/uat-instances-m6f-1223` → #480 branch | 36e6731 | no run (stacked base) | open |
| mobile#357 UAT device build | `chore/uat-rewards-device-build-1221` → RC | 7147492 | green (Build Android APK) | open |
| parent#216 Rewards docs | `docs/rewards-m5b-m6a-1221` → RC | this report's commit | — | open |

M7-1A..1D were already merged into functions RC (#482 89e87d3, #483 a8b3661, #484 585ec28, #485 8387f39). No M7-3, M7-4 or M7-5 work was started.

## 2. D-R104 to D-R109 traceability

The register is `docs/decisions/rewards-decision-register.md` §D-R104..D-R109.

| Decision | Where implemented | Proven by |
|---|---|---|
| D-R104 controlled enrolment closure replaces cancellation | #487: `closure-preview`, `close-enrolment`; cancel answers `409 use_close_enrolment` for running campaigns with commitments. Portal#369 has no cancel UI. | #487 spec (race, every card kind, preview = outcome); portal e2e (no cancel control) |
| D-R105 single running campaign | #487: closed campaign stays active until its end; submitting a second campaign is refused with `active_campaign_exists` | #487 spec |
| D-R106 two independent admins for termination | #488: proposal → independent approval; initiator, same person and gym-linked admin are refused; stale impact gives `409 impact_stale` | #488 spec (tests 13–15, 18) |
| D-R107 closure irreversible | #487: service refusals plus database triggers `loyaltycampaign_closure_guard` and `loyaltyterms_closure_guard` | #487 spec (every reopening path, including the database) |
| D-R108 no extension after closure | #487: `endsAt` and inventory frozen; open revisions withdrawn | #487 spec |
| D-R109 member communications | #487 and #488: card `situation` built from stored state; gym notices. Nothing is pushed or sent externally. | both specs; copy rows in `docs/i18n/rewards-m7-localisation-register.md` |

## 3. M7-1E implementation and lifecycle transitions

| Path | Steps and effects |
|---|---|
| Closure (owner) | `active` → preview → confirm (`version`, `previewCommitted`, `confirm`, category, reason) → **enrolment closed**. Existing cards earn until the agreed end; nobody joins or rejoins; nothing is released early. At the end, the normal final reconciliation releases unfinished reservations. |
| Pause | Unchanged, and still the temporary alternative. |
| Emergency (admin) | Optional immediate `suspend` (one admin, existing route). Then **propose** termination with category, reason, explanation and a server-built impact assessment. A second, independent admin then **approves** or **rejects**. The proposal can also be **withdrawn** or **refreshed**. |
| On approval | `closing` with the earning cutoff set to now; `endReason: cancelled`; `terminatedAt` set once. Visits before the cutoff that are processed late are judged at visit time. Completed cards and issued rewards are kept. No compensation, cash or payout change. |

Migrations, both additive:
- `20270428090000-loyalty-campaign-enrolment-closure.cjs`;
- `20270429090000-loyalty-campaign-termination.cjs`.

The full call-outs (endpoints, `Person` read) are in the #487 and #488 PR descriptions.

## 4. M7-2 portal implementation

- **Pages and flag.** The page `/owner/campaigns` sits behind `NEXT_PUBLIC_LOYALTY_CAMPAIGNS` (off: the page is not found and there is no nav item). URLs use query parameters for the static export: `?g=<gym>&c=<id>&edit=1`, `?g=&new=1`.
- **Screens.** Part E items 1–24 are built:
  - a dashboard with notices, a first-campaign card, metrics and campaign cards;
  - a builder with templates and six steps (start, basics, who, reward, dates, preview);
  - a member preview showing the server's E1–E6 scenarios and eligibility reasons, with an English/Swahili toggle;
  - a cost planner;
  - save with a version, plus conflict and recovery handling;
  - a detail page with a stage tracker, required changes, manager handover, owner submit and return, and history.
- **Copy.** 279 `pc.*` keys, with identical English and Swahili key sets.
- **No cancellation experience**, per D-R104 and the brief.
- **Fixed during testing:** an end-date drift (each save moved the end by a day), and gym context in links.
- **Files:** `app/owner/campaigns/page.tsx`, `src/components/loyalty-campaigns/*`, `src/lib/loyalty-campaigns.ts`, `src/lib/i18n-loyalty-campaigns.ts`, the nav in `Shell.tsx`, the flag in `flags.ts`, and an e2e config and spec of its own.

## 5. Permission and governance evidence

- **Portal access.** The portal shows campaign management only with the server's `campaign.manage` capability (owner, manager).
  - The e2e proves that plain staff, a redeemer and an owner of another gym get the no-access screen on direct URLs.
  - It also proves no `/loyalty/` API call succeeds for them.
  - No permission is granted automatically. The nav item uses the existing `loyalty_manage` scope.
- **Owner and manager roles.** Owner-only actions (submit, return, close) are hidden from managers and refused by the server. A manager hands over to the owner with a note.
- **Admin routes (#488).** Owner, manager and redeemer get 403 on admin termination routes. There is a self-approval and same-person refusal, plus a database CHECK.
- **Live permissions.** No live staff permission was changed.

## 6. Database and rollback changes

| Migration | Change | Rollback |
|---|---|---|
| 20270428090000 (#487) | new nullable columns, two guard triggers, extended CHECK lists | `down` fails closed once any closure is recorded |
| 20270429090000 (#488) | new table `LoyaltyCampaignTermination`, `terminatedAt` / `terminationId`, CHECK, guard trigger, notice kinds | `down` fails closed once any termination exists |

There are no portal or mobile schema changes, and functions#489 has no migration. The rollback chain is tested in the schema spec.

## 7. Automated test results (real output)

| Suite | Where | Result |
|---|---|---|
| Full backend regression, #487 + #488 | fresh isolated DB `fitflex_ci_m71efull_1223`, 213 migrations | **5145/5145 pass**, 0 fail, 0 skipped |
| #487 new spec | `fitflex_ci_m71e_1223` | 10/10, three runs in a row |
| #488 new spec | same | 6/6, two runs |
| All Rewards specs | same | 357/357 at #487; 363 at #488 with 1 failure (the M2 allow-list), fixed, then M2 21/21 |
| Portal `tsc`, `next build` (flag off and on) | local | clean / pass |
| #489 UAT specs (instances, operator, health declaration, database guard, environment label) | isolated CI DB `fitflex_ci_uatinst_1223` | **34/34 pass**, 0 skipped |
| #480 specs on a local RC + #480 merge | same DB | 34/34 pass |
| #357 `test/uat_build_test.dart` + analyzer | throwaway worktree at 7147492 | 26/26 pass; no analyzer issues |
| GitHub CI | #486, #487, #480 green; #357 green; portal#369 see §1 | — |

## 8. Integrated browser results

M7-2 was run in Playwright Chromium against the real backend (functions RC 8387f39, isolated DB `fitflex_e2e_m72_1223`, ports 4390–4392):
- **9/9 tests pass with the flag on**, over several consecutive green runs;
- **1/1 with the flag off**.

The flag-on journeys:
1. owner creates from a template;
2. manager prepares and hands over;
3. owner returns with a reason;
4. owner submits;
5. FitFlex rejects;
6. owner corrects;
7. a second reviewer approves;
8. version conflict;
9. unsaved-work recovery;
10. member preview in English and Swahili;
11. access refusals;
12. a privacy check (no member figures leak).

The step buttons wrap onto three rows at phone width. That is a cosmetic finding, recorded in the pack.

## 9. Screenshot evidence

The pack is `docs/plans/rewards-m7-2-visual-review-pack-2026-12-23/INDEX.md`: 33 PNGs taken from the e2e run, English and Swahili, desktop and phone width. A zip was sent in chat.

## 10. M6f readiness status

| Item | Status |
|---|---|
| Configurable ports, UAT database identity, restricted account, synthetic data, own settings, cleanup and shutdown | **Built** (functions#489). Instance `m6f` uses 4330/4331/4332/4333 and internal 4340, account `fitflex_uat_app_m6f` (no superuser, create-db or create-role), database `fitflex_uat_m6f`, folder `~/.fitflex-uat-m6f`. `teardown --yes` was proven on a throwaway instance. |
| Isolation safeguards | Unchanged and applied to every instance. Conflicts (database, portal checkout, ports, settings) are refused; this was proven live. The default stack is byte-for-byte as before. |
| Private HTTPS gateway integration test | **Done**: all 18 checks green on `m6f`. They include the /health isolation proof `{"database":"fitflex_uat_m6f","databaseVerified":true,"integrations":"none","data":"synthetic"}`, Rewards switches on, plain HTTP not reachable from the network, and the portal pointing at the HTTPS backend. The other session's 4310–4320 stack kept the same process IDs. |
| Isolated Safari member web | **Gateway side built** (optional HTTPS listener with the placeholder swap; health checks it). Not yet exercised with a real Flutter UAT web build: that needs #357 approved and a Firebase UAT **web** app (founder). Steps are in `docs/uat/rewards-m6f-founder-setup-2026-12-22.md` §5. |
| Native iOS, route i1 | **Approach documented**, nothing created (same guide, §6): Xcode signing on team UT3M2LB58H, a UAT bundle id, a UAT scheme, Firebase iOS options by dart-define, and an iOS start-up check. Code is proposed but **not written**: it needs the founder's OK. |
| functions#480 against RC | Mergeable, CI green, 10 behind and 1 ahead of RC, with no overlap with RC changes. Its specs pass on a local RC + #480 merge. |
| mobile#357 against RC | Mergeable, CI green, level with RC (0 behind). UAT tests 26/26; analyzer clean. |
| Instance `m6f` now | Stopped; data and settings kept for a rehearsal; portal rebuilt with the partner Rewards screens. |

**Exact remaining actions to start M6f device UAT**

Technical (me, after approval):
1. merge #480, then #489, into functions RC;
2. merge #357 into mobile RC;
3. the iOS i1 code, if approved.

Founder:
1. Approve #480, #489 and #357.
2. Firebase UAT project, Android app (and a web app for Safari), in the Firebase console.
3. GitHub secret and three variables for the UAT APK workflow.
4. Say the word for the push to `uat/rewards-apk`.
5. A dedicated Android test phone and an iPhone, with the test certificate trusted.
6. For i1: Xcode, registered UDIDs and the UAT bundle id.

## 11. Physical-device testing still outstanding

None of the following has been tested:
- Android UAT APK on a phone (side-by-side install, UAT ribbon, start-up refusal);
- iPhone Safari partner portal and member web;
- native iPhone (i1);
- camera scanning, push, background and kill, real Wi-Fi and mobile networks.

Swahili native review is also outstanding for all M7 copy (279 `pc.*` keys, plus the M7-1E rows marked `[SW-PENDING]`).

## 12. Financial isolation evidence

- **#487 and #488, founder test 17.**
  - Row counts: every table matching check-in, subscription, payment, payout, settlement, invoice, benefit consumption, pass purchase, wallet, clawback or statement is counted before and after closure, previews, the normal end and termination. No row changes.
  - Code scan: the closure and termination code does not refer to Payment, Payout, Settlement, Subscription, Invoice, Checkin, AzamPay or Wallet.
  - Termination grants no compensation, cash or payout change.
- **No changes to:** pricing constants, payout engine, settlement, check-in, `src/auth/*` or AzamPay, in any PR.
- **UAT backend.** It reports `integrations: none` (no payments, SMS, push, e-mail or WhatsApp settings allowed) and only synthetic accounts.
- **Partner cost estimates** in previews are labelled as the partner's own estimate, "not a FitFlex charge".

## 13. Known issues and failed tests

- **F-1 (backend, already on RC, not changed).** After FitFlex rejects a campaign, the editable copy is credited to the rejecting reviewer. That reviewer then gets `403 self_approval`, so a second reviewer must approve. A fix is proposed (keep the original author) and needs approval.
- **Campaigns e2e is not in portal CI.** Adding it is a workflow change, which needs approval.
- **#488 and #489 have no GitHub CI run** because their bases are other PR branches. Local runs cover them; CI will run once they are retargeted to RC.
- **Phone width:** builder step buttons wrap onto three rows.
- **Failures fixed during the work:** the M2 allow-list (#488); the e2e end-date drift; the e2e access filter; a test-gateway port-0 regression (#489). No test is failing now.
- **Portal#369 CI:** the three e2e shards were still running at writing time.
- **Settlement:** vendor and trainer settlement remains manual. Legal text is a draft pending Tanzanian counsel. All Rewards flags are off in production.

## 14. Recommended PR merge order (each only on the founder's word; plain merge, never auto)

1. functions#486, the test-only flake fix (it makes later CI runs reliable).
2. functions#487, then retarget #488 to RC, wait for green CI, and merge #488.
3. fitflex-portal#369, after its CI is green; it needs #487 only for closure screens, which are not in M7-2.
4. functions#480, then retarget #489 to RC, wait for green CI, and merge #489.
5. fitflex-mobile#357.
6. parent#216 (docs).

Promotion to main is a separate decision, in the usual order functions → portal → mobile → parent re-point.

## 15. Exact founder decisions and actions required

1. **Approve or decline merges**, in the §14 order.
2. **Category lists** to confirm:
   - closure categories (`CLOSURE_REASON_CATEGORIES` in `src/shared/loyalty-rules.mjs`): `reward_supply_ending`, `budget_limit`, `business_change`, `campaign_review`, `other`;
   - termination categories: `suspected_fraud`, `safety_compliance`, `partner_breach`, `gym_permanent_closure`, `legal_or_regulatory`, `other`.
3. **No separate switch for M7-1E (D-R104).** Confirm.
4. **F-1:** fix it (proposed), or keep the "second reviewer" behaviour.
5. **Portal CI:** add the campaigns e2e to `.github/workflows/portal-checks.yml` (yes or no).
6. **M6f founder actions** (§10): Firebase UAT apps, GitHub secret and variables, the go-ahead for the `uat/rewards-apk` push, test phones, and the i1 Apple steps. Also approve or decline writing the i1 iOS code.
7. **Before M7-3:** stop point. M7-3, M7-4 and M7-5 have not been started.
