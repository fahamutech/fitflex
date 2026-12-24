# Rewards M7 — progress log

Durable log of checkpoints for M7-1E, M7-2 and M6f (founder brief "Current state reconciliation, M7-1E approval, M7-2 authorisation and M6f readiness", 2026-12-23). Newest entry last. The conversation checkpoint is the primary delivery; this file is the record.

## 2026-12-23 — Checkpoint 1: current-state reconciliation

**Repository state (refreshed 2026-12-23)**

| Repo | release-candidate | main |
|---|---|---|
| fitflex-functions | 8387f39 | aaf2bd0 (unchanged) |
| fitflex-portal | b27c965 | b6012c3 |
| fitflex-mobile | 4a7acd6 | 934d48e |
| fitflex (parent) | 9071196 | f1d1c19 |

**Completed since the recovered report (`rewards-m7-1-report-2026-12-22.md`)**
- M7-1A..1D merged into functions release-candidate on the founder's chat instruction "Merge stack when green" (button answer to "Merge the M7-1 stack (#482→#485) into release-candidate once CI is green?"), each with `--match-head-commit`, after green CI: #482 → 89e87d3, #483 → a8b3661, #484 → 585ec28 (after one unrelated flake was re-run), #485 → 8387f39. The report was written before that instruction, so it still says "awaiting founder approval".
- RC 8387f39 has a tree identical to 32a5687, the revision at which the full suite passed locally (5129/5129, fresh isolated DB `fitflex_ci_m71full2_1222`). Post-merge RC CI run 51290888480: success.
- functions#486 (flake fix, test-only, `specs/web-gym-profile.specs.mjs`): CI run 51295089848 success at 49433ae. Not merged.

**Running:** nothing (no test, dev-server or build processes from this session).

**Local-only work:** none. All worktrees are clean and level with their remotes (untracked .DS_Store / duplicate screenshot folder in the docs worktree are deliberately not committed).

**M7-1E / M7-2 / later:** no implementation started. M7-1E exists only as the design document.

**Open PRs:** functions#480 (green, mergeable, 10 behind RC, no file overlap), functions#486 (green), mobile#357 (green, level with RC), parent#216 (mergeable). None merged.

**Production:** no main change, deployment, production flag, live data, Firebase/Apple resource, secret or variable was touched.

## Checkpoint 2 — 2026-12-23 — M7-1E backend PRs open

**Completed**
- functions#487 `feat/loyalty-m7-1e-enrolment-closure-1223` (be32ab8, base release-candidate 8387f39): controlled enrolment closure (D-R104, D-R105, D-R107, D-R108, member situation D-R109). New spec 10/10 (three consecutive runs); all Rewards specs 357/357 on `fitflex_ci_m71e_1223`.
- functions#488 `feat/loyalty-m7-1e-termination-1223` (766322d, stacked on #487): emergency termination by two independent administrators (D-R106, D-R109). New spec 6/6 (two runs); all Rewards specs 362/363, the one failure was the M2 code-isolation allow-list (added read-only `Person`), M2 spec then 21/21.
- Decision register D-R104..D-R109 + implementation choices; localisation rows for closure/termination copy (`[SW-PENDING]`, no translation written); design doc updated with the outcome.

**Founder tests 1–20 → where covered**
1 race (#487 spec) · 2 zero-stamp · 3 welcome-credit-only · 4 partial (#487 "every kind of card") · 5 last stamp 23:55 · 6 late processing · 7 00:15 refused · 10 release only by reconciliation (#487 deadline test) · 8 redemption after closure · 9 review + correction cases (#487 rewards test) · 11 reopening routes incl. database (#487) · 12 second earning campaign (#487 D-R105) · 13 independent approval · 14 self-approval incl. merged person and gym owner's admin account (#488) · 15 stale assessment (#488) · 16 owner/manager/redeemer (#487 routes, #488 admin routes) · 17 financial isolation (both) · 18 repeated + concurrent (#488) · 19 migration compatibility + fail-closed rollback (both) · 20 preview = outcome (#487, cancel preview too).

**Running:** full backend regression on fresh isolated DB `fitflex_ci_m71efull_1223` at 766322d (both PRs).

**Decisions needed:** confirm the proposed closure and termination category lists; agree that no separate switch is added (D-R104).

**Open PRs (none merged):** functions#487, #488, #486, #480; mobile#357; parent#216.

**Next:** M7-2 portal campaign creation (isolated fitflex-portal worktree), then M6f local UAT, then the final report.

## Checkpoint 3 — 2026-12-23 — M7-1E regression green; M7-2 PR open

**Completed**
- **Full backend regression for M7-1E:** 5145/5145 passed, 0 failed, 0 skipped.
  - Ran at 766322d (#487 + #488 together) on a fresh isolated DB, `fitflex_ci_m71efull_1223` (213 migrations).
  - GitHub CI: #487 green. #488 has no CI run because its base is the #487 branch; the local run covers it.
- **M7-2 partner campaign builder:** fitflex-portal#369, `feat/loyalty-m7-2-campaign-builder-1223` (17f3147), base release-candidate b27c965. Not merged.
  - It builds Part E items 1–24.
  - Behind `NEXT_PUBLIC_LOYALTY_CAMPAIGNS`, default off.
  - There is no cancellation UI (D-R104).
- **M7-2 e2e:** 9/9 passed, four consecutive green runs after the fixes. Flag off: 1/1.
  - Ran against the real backend (functions RC 8387f39) on the isolated DB `fitflex_e2e_m72_1223`.
  - `tsc` is clean. `next build` passes with the flag off and with it on.
- **Fixed during testing:** an end-date drift.
  - The server keeps `endsAt` as 00:00 EAT after the last day. The portal now shows that last day, so a save no longer moves the end date by one day.
  - Campaign links carry the gym (`?g=`).
- **Visual review pack:** `docs/plans/rewards-m7-2-visual-review-pack-2026-12-23/INDEX.md`, with 33 screens from the e2e run.
- **Swahili:** all 279 `pc.*` keys have Swahili drafts (A3 precedent), registered for native review. No `[SW-PENDING]` placeholder appears on any screen.

**Finding F-1 (backend, already on release-candidate, not changed):**
- When FitFlex rejects a new campaign, `redraft` credits the editable copy to the rejecting reviewer (`createdBy: actor.id`).
- That reviewer then gets `403 self_approval` on the corrected version, so only a second reviewer can approve.
- Proposed fix: keep the rejected terms' author on the copy. This needs founder approval and would be its own backend PR.

**Running:** portal CI on #369.

**Decisions needed:**
- F-1: fix it, or keep the "second reviewer" behaviour.
- Whether to add the campaigns e2e to the portal CI workflow. This would be a change to `.github/workflows/portal-checks.yml`, which needs approval.
- Closure and termination category lists (from checkpoint 2).

**Open PRs (none merged):** functions#487, #488, #486, #480; portal#369; mobile#357; parent#216.

**Next:** M6f local UAT infrastructure and the review of #480 and #357, then the final report.

## Checkpoint 4 — 2026-12-23 — M6f readiness; final report

**Completed**
- **functions#489** `feat/uat-instances-m6f-1223` (36e6731), stacked on #480. Not merged.
  - Adds independent UAT instances: ports, restricted account, database, folder and teardown, plus an optional Safari member-web listener.
  - The default stack is unchanged.
  - UAT specs: 34/34 on isolated `fitflex_ci_uatinst_1223`.
- **Private HTTPS gateway integration test** on instance `m6f` (4330–4333/4340): all 18 checks green, including the /health isolation proof and the Rewards switches. The other session's 4310–4320 stack was untouched (same process IDs).
- **Real checks:**
  - a conflict refusal (same portal checkout);
  - teardown of a throwaway instance (only its own database, account and folder were removed).
- **Review of #480 and #357 against RC:**
  - #480 is mergeable, green, 10 behind RC with no overlap, and 34/34 on a local RC + #480 merge.
  - #357 is mergeable, green, level with RC, UAT tests 26/26, analyzer clean.
- **Founder setup guide** §3/§5/§7 updated: second stack, Safari member web, instance commands.
- **Final report:** `docs/plans/rewards-m7-1e-m7-2-m6f-report-2026-12-23.md`.

**Running:** portal#369 Playwright shards (GitHub CI).

**Decisions needed:** see the final report §15.

**Open PRs (none merged):** functions#486, #487, #488, #480, #489; portal#369; mobile#357; parent#216.

**Stop:** waiting for founder review before any merge or M7-3.

## Checkpoint 5 — 2026-12-23 — brief "M7-1E and M7-2 conditional acceptance, M7-3/M7-4 authorisation": reconciliation and merges

**Reconciled heads:** #486 49433ae, #487 be32ab8, #488 766322d, #480 562fb5f, #489 36e6731, portal#369 17f3147, mobile#357 7147492, parent#216 878d471. Unrelated work untouched. D-R110..D-R118 recorded (8593013).

**Merged into functions release-candidate (ordinary merge commits, pinned to the verified head, no auto-merge):**
| PR | Head | Merge commit | Evidence |
|---|---|---|---|
| #486 flaky web-gym-profile test | 49433ae | 38e767b | test-only; CI green |
| #487 M7-1E-1 enrolment closure (+ D-R110, D-R111, D-R115) | caed50c | 9e8b4da | CI green; closure spec 13/13; loyalty 342/342 |
| #488 M7-1E-2 emergency termination (retargeted to RC; + D-R115 termination part, D-R111 termination part) | d073640 | 586a928 | CI green; termination spec 8/8; full backend 5150/5150 locally on the head whose tree equals the merge |

**F-1 (D-R112):** functions#490 open for review (head bdeaa24, contains RC 586a928). 7 regression tests, including emergency termination after a reject/correct/same-reviewer approve cycle; loyalty 357/357. Not merged.

**portal#369 (D-R113, D-R114):** campaign e2e steps added to `portal-checks.yml` (flag on/off, real backend, own throw-away DB). Phone-width wizard: compact progress, step picker, sticky Back/Continue above the environment strip, Save and exit, 200% text. Campaign suite against a backend equal to RC 586a928: flag on 9/9, flag off 1/1. Remote CI at 352d733: all 6 jobs green (the campaign steps ran: 9 passed / 1 passed). Head 3a7d1e3 (large-text fix) CI running. Screenshots: `rewards-m7-2-mobile-wizard-screenshots-2026-12-23/` (320, 360, 390, 430, 768 px; 200% text; Save and exit).

**#480:** refreshed with RC (aa3c327, clean); UAT/health specs 17/17, including "production answer exactly as before". Remote CI running.

**Defect noted (pre-existing, not from this work):** the environment strip shows "[SW pending review]" twice in Swahili.

## Checkpoint 6 — 2026-12-23 — remaining merges, M7-3, M7-4, integrated acceptance, M6f, final

**Merged into release-candidate (pinned, ordinary merge):** portal#369 → 4b5922c; functions#480 → 21d8d98; functions#489 → f60b9b1 (CI 51363377314 green; RC tree = tested head); mobile#357 → aac9c25 (RC tree = head; full suite +5142 −2, both pre-existing on RC 4a7acd6; UAT APK workflow not triggered).

**M7-3:** portal#372 (3a), #373 (3b, stacked), #371 (3c). **M7-4:** portal#374 (stacked on #373), with the Part F acceptance spec + driver. All open.

**Part F:** integration worktree (#374 + #371) against the real isolated backend: flag on 41 passed / 2 skipped, flag off 2 / 41; 18 journey records all ok (UI, HTTP and labelled service-level); money tables unchanged.

**D-R118:** mobile#370 (Simulator route), built and run on the iOS Simulator; stop screen proven. Physical device needs separate approval.

**Docs:** M6f founder action guide; localisation register (M7-3/M7-4); D-R110..118 statuses; final report `rewards-m7-3-m7-4-final-report-2026-12-23.md`.

**Stop:** founder review. No main promotion; M7-5+ not started.

## Checkpoint 7 — 2026-12-23 — M7-3 and M7-4 merged into release-candidate (founder: "Merge the M7-3 and M7-4 stack when green")

portal#372 → d93b444; #371 → fd0bd0d; #373 (retargeted to RC, CI green) → 67e1c23; #374 (retargeted to RC, CI green) → b36572b. All pinned, ordinary merges, no auto-merge. Post-merge on the RC tree: tsc clean; campaign suite 41 passed / 2 skipped (flag on), 2 / 41 (flag off). Still open: functions#490, mobile#370, parent#216. No main promotion; flags off; M7-5 not started.

## Checkpoint 8 — 2026-12-23 — F-1 merged; iOS UAT PR blocked by a red RC build (founder: "Merge #490 and mobile#370 when green")

- **functions#490 (F-1, D-R112)** refreshed with release-candidate (13 commits, incl. another session's #491), loyalty specs 357/357 locally on a fresh `fitflex_ci_*` database, CI green on head dec99f0 → merged ff12fba (pinned, ordinary merge). RC tree identical to the tested head.
- **mobile#370 not merged:** its build is red only because release-candidate itself is red since 2026-12-22: two `member_activity_test.dart` tests pin the clock to 2026-09-23, and the visit tile ignored the injected clock (real date now past its 90-day window).
- **Fix opened: fitflex-mobile#372** (2 files; production behaviour unchanged). CI green. Waiting for founder approval to merge it; then #370 is refreshed and merged when green.

## Checkpoint 9 — 2026-12-23 — iOS Simulator UAT merged (founder: "Merge both")

- **fitflex-mobile#372 closed, not merged:** another session's fitflex-mobile#371 had already fixed the same visit-tile clock defect on release-candidate (2a657f2, build green), so #372 was redundant.
- **fitflex-mobile#370 (D-R118)** refreshed with release-candidate (clean), UAT + activity tests 52/52 locally, build green on head ba3539e → merged 8fbf2a8 (pinned, ordinary merge). RC tree identical to the tested head; no Xcode project or workflow file changed; `uat/rewards-apk` not triggered.
- **Open:** parent#216 only. Not on main; flags off; no device tested; M7-5 not started.

## Checkpoint 10 — 2026-12-24 — Part A reconciliation (brief "M7-3/M7-4 closure and M7-5 authorisation")

**Branch heads (fetched 2026-12-24):** functions main 299c2f7 / RC 8bab620; portal main e1e3215 / RC b36572b; mobile main 5e3dda5 / RC 8fbf2a8; parent main b8e2a93 / RC d3533b5.

| Rewards work | main | release-candidate |
|---|---|---|
| M0–M6e (backend, portal, member + partner app) | yes | yes |
| M7-1A..1E backend (#482–#485, #487, #488), UAT isolation (#480, #489), flake fix #486 | yes (functions#492) | yes |
| **F-1 reviewer attribution (functions#490, ff12fba)** | **no** | yes |
| M7-2 builder, M7-3a/b/c (portal#369, #372, #373, #371) | yes (portal#375) | yes |
| **M7-4 admin governance + Part F acceptance spec (portal#374, b36572b)** | **no** | yes |
| UAT APK workflow (mobile#357), visit-tile clock fix (mobile#371) | yes (mobile#373) | yes |
| **iOS Simulator UAT (mobile#370, 8fbf2a8)** | **no** | yes |
| Rewards docs (parent#216, d3533b5) | no | yes |

- **Open Rewards PRs:** none. **Unpublished Rewards work:** none (only local, never-pushed integration branch `int/rewards-m73-m74-1223`, tree equal to portal RC). Open PRs from other sessions, untouched: portal#376, #368; mobile#374, #369, #313; parent#221. functions RC also carries another session's partner P6 (#493), not on main.
- **Consequence on main:** main has the M7-3 partner screens and the M7-1E backend **without** the F-1 fix and without the M7-4 admin screens. Harmless while switches are off; **F-1 and M7-4 must be promoted before any campaign switch is turned on in production** (otherwise a reviewer who rejects becomes the author and cannot approve the resubmission, and there is no admin review screen).
- **Switch defaults:** backend `LOYALTY*` (15 switches) are read per request, all default off; routes answer 404 `feature_disabled`. Portal `NEXT_PUBLIC_LOYALTY_CAMPAIGNS`, `…_PARTNER_REDEMPTION`, `…_REDEMPTION_CASES` appear in no deploy workflow (only in the CI e2e job). Mobile `LOYALTY_REWARDS`, `LOYALTY_REDEMPTION`, `LOYALTY_PARTNER_REDEMPTION` appear only in `uat-rewards-apk.yml`.
- **Activation risk noted:** `uat-rewards-apk.yml` is now on mobile main and runs on any push to a branch named `uat/rewards-apk`. It builds a debug UAT app only and refuses the live server, and it needs a secret that does not exist yet, so it cannot ship anything today; nobody should push that branch without the founder's go-ahead. No production configuration was read or changed.
- **Docs:** #216 is merged; this log continues on branch `docs/rewards-m7-5-1224` (new PR).

**D-R124 storage:** data volume was 100 % full, 2.4 GB free. Removed only regenerable build output in this workstream's own worktrees whose PRs are merged (`.next` in 4 portal worktrees, Flutter `build/` in 10 mobile worktrees): now 11 GB free (98 %). Nothing else touched. Further candidates needing the founder's or another session's say-so: Xcode DerivedData 11 GB, CoreSimulator 9.4 GB, Gradle cache 6.7 GB, npm cache 4.3 GB, `.worktrees/` 32 GB (other sessions), ~45 old portal worktrees (~2 GB each, mostly `node_modules` + `.next`), ~40 old `fitflex_ci_*` databases (~70 MB each).

## Checkpoint 11 — 2026-12-24 — permission assessment and D-R119/D-R120/D-R122

- **D-R119:** manage and redeem permissions made independent (functions#494, open). Local 418 specs pass; remote CI pass.
- **D-R120:** reviewer-attribution journey repeated on the integrated backend and portal (portal#377, open): submit → A sends back → resubmit → A approves → active → A proposes ending → A refused → B decides.
- **D-R122:** optional campaign-enabled UAT profile `UAT_REWARDS_CAMPAIGNS=true` (functions#497, open); the ordinary M6f baseline is unchanged.
- **D-R125:** mobile#371 confirmed on mobile RC; baseline Flutter suite green before any M7-5 change.

## Checkpoint 12 — 2026-12-24 — M7-5 implementation PRs (all open, none merged)

| Phase | PR | Content |
|---|---|---|
| 5A | fitflex-mobile#375 | Partner campaign area: dashboard, list, detail, permissions; "TSh" money label fix |
| 5B | #376 | Six-step campaign wizard, drafts, recovery |
| 5C | #377 | Manager handover, owner review/return, submit, approval tracking |
| 5D | #378 | Operations: stock, pause/resume, close enrolment, cancel |
| 5E | #379 | Staff permission and campaign notices |
| 5F | #380 | Member lifecycle presentation (D-R127) |

The stack is linear (each PR contains the one before). On #380: analyze clean; full suite 5,288 passed, 1 skipped, 0 failed. `LOYALTY_PARTNER_CAMPAIGNS` defaults off. First remote CI on 5A/5B failed the repository rule "no string shows TZS"; fixed in the generator and merged forward; **all six now pass remote CI** (read once, 2026-12-24).

## Checkpoint 13 — 2026-12-24 — cross-application acceptance (Part E)

Full results: `docs/plans/rewards-m7-5-acceptance-results-2026-12-24.md`. API test 30/30; service test 14/14; portal browser 45 passed, 2 skipped; Flutter web simulation 21/21. iOS Simulator and physical devices **not run**. Money tables unchanged (43 checked).

Incident, recorded plainly: the desktop app quit mid-run and the session's temporary folder was emptied, taking the test scripts and the first set of screenshots (including the M7-3/M7-4 portal images) with it. Scripts were rebuilt from the session record, every run was repeated, and all evidence now lives in this branch. A process-cleanup line in the local reset script that could have affected unrelated programs in an edge case was replaced. Later the disk filled during the portal run; work stopped until the founder freed space.

New observations M75-D5..D8 are in the M7-6 defect register.

## Checkpoint 14 — 2026-12-24 — M7-6 preparation and final handover

- M7-6 preparation: `docs/plans/rewards-m7-6-preparation-2026-12-24.md` (not an acceptance).
- Parity matrix: `docs/plans/rewards-m7-5-mobile-parity-matrix-2026-12-24.md`.
- Final report: `docs/plans/rewards-m7-5-final-report-2026-12-24.md`.
- portal#377 picked up a comment-only conflict when another session's work reached portal RC; release-candidate was merged into the branch (5ecf95f) and pushed; the e2e suite was not re-run locally after that merge (remote CI re-runs it).
- **Stopped for founder review.** Nothing merged, nothing on main, no deployment, no production switch touched.


---

# Round: M7-5 conditional acceptance, defect closure, M7-6 execution and M8 discovery (brief of 2026-12-24)

Decisions D-R129..D-R140 recorded in `docs/decisions/rewards-decision-register.md`.

## Checkpoint 15 — 2026-12-24 — repository and storage review (D-R138)

- Heads read fresh (not assumed): functions RC 7271dbc, portal RC 02e1881, mobile RC 868e24b, parent RC 650647c. functions#494 0a32f03 green; functions#497 63274da conflicting with RC (another work package added a UAT profile); portal#377 5ecf95f (one unrelated CI job failed, re-run green); mobile#375–#380 open and green.
- Storage: 7.9 GB free at the start. Removed only this workstream's inactive, regenerable outputs (dependency folders and build outputs of finished Rewards worktrees): about 13 GB free afterwards. Nothing of another session, no database, no simulator device, no evidence removed. Larger shared candidates were itemised for separate approval and left alone.

## Checkpoint 16 — 2026-12-24 — defect correction (Part B)

| Decision | Defect | Backend | Portal | App |
|---|---|---|---|---|
| D-R129 | M75-D5 | new contract + migration (category, partner-facing explanation, ≥1 required change, legacy classification) — NEW PR, stays open | screens + browser tests — NEW PR, stays open | display in a NEW PR, stays open |
| D-R130 | M75-D6 | already authoritative (unchanged) | n/a | redeem gate, in the M7-5 stack |
| D-R131 | M75-D4 | `primaryStatus`, `restrictions`, `operations` (in the new contract PR) | one primary status, works with and without the new fields | one primary status (owner screens and member card), in the M7-5 stack |
| D-R132 | M75-D8 | `terminationReview`, and the review category no longer reaches the gym in notices or history (in the new contract PR) | neutral review note | shown when the server says a review is open |
| D-R133 | M75-D7 | overview rows carry `terminated`, `outstandingCommitments` | fixed | fixed, in the M7-5 stack |
| D-R134 | M75-D1 | n/a | label map + fallback | label map + fallbacks, in the M7-5 stack |

Found while fixing: the `termination_under_review` notice and the partner history carried the internal termination category to the gym. Removed in the new backend contract PR.

## Checkpoint 17 — 2026-12-24 — merges into release-candidate (Part C)

- **functions#494 MERGED**: verified on RC 7271dbc + #494 (all 363 Rewards specs, including the permission matrix: owner, manage-only, redeem-only, both, neither, revoked, former staff, another gym). Ordinary merge commit `5016d7b1403716787c24c0c5052770cbb5a4b603`, pinned to head 0a32f03. The merged tree is byte-identical to the verified local merge.
- **functions#497**: conflict resolved in `scripts/uat/uat.mjs` by keeping both the Rewards campaign profile and the other work package's partner commercial block (branch head ad2991d). Against RC the branch still changes only its own four files. UAT operator, database guard, health proof, HTTPS gateway, instances and sign-in specs: 74 passed on RC 5016d7b + #497.
