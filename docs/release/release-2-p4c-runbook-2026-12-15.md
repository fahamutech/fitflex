# Release 2 (P4c only): readiness evidence and runbooks

Date: 2026-12-15. Owner instruction P5a 1 of 4, §1, and decision P5A-D3 (Release 2 = P4c only). **Nothing here has been
run in production. This is not a deployment approval.** Every production step below waits for the owner's explicit
go-ahead in chat, and stops at the marked points.

## 1. Proposed release contents

Backend `fitflex-functions`, branch `release/p4c-r2-1215` (pushed 2026-12-15; draft PR fahamutech/fitflex-functions#435, head `6182efd` as of the P5b.1 check), cut from `main`:

| Commit | What |
|---|---|
| `9f67c4a` | functions#411: P4c usage engine (switched off) |
| `760abf6` | functions#414: shadow test race fix that P4c's specs depend on |
| merge of `main` `4a93787` | brings in functions#431 (comms / events batch-claim fixes) that landed on main on 2026-12-15 |
| merge of `main` (`6182efd`, P5b.1 check) | brings in the latest main (owner-today counters spec, operator service) so the PR is tested against current `main` |

Portal: portal#305 (Usage Centre, `NEXT_PUBLIC_PARTNER_USAGE` unset = hidden). Mobile: nothing (P4c has no app change).
Parent: docs fitflex#167, fitflex#181 and a submodule re-point after promotion.

**Not included** (stays on RC): P5a, gym directory Phases 1 and 2 and their corrections, owner counters EAT fix and other
RC-only work. Their migrations (20270227… to 20270303…, 20270305…) are not part of Release 2.

## 2. Migrations

| Order | Migration | Kind |
|---|---|---|
| 1 | `20270226090000-partner-unapplied-p4c0.cjs` | additive: paid-not-applied queue, `safe-error` text in last error |
| 2 | `20270226090100-partner-usage-p4c.cjs` | additive: 16 usage tables, test-only checks (`isTest = true`), append-only triggers, 12 non-billable meters seeded |

Both sort after main's last migration (`20270225090000`) and are unique across main and RC (checked 2026-12-15).

Rehearsal (P5A-D4): on a schema rebuilt from `main`, up → down → up: **passed**. Limits: the rebuilt schema has no
production rows; the P4c0 migration rewrites the `lastError` text of existing rows (sanitising), which an empty schema does
not exercise.

## 3. Readiness evidence

| Check | Result |
|---|---|
| Full backend suite on main + #411 + #414 (b945623 base) | 4413 pass, 0 fail (636 s), isolated `fitflex_ci_r2_full_1215` |
| Full backend suite on the head with main 4a93787 merged (`aeae0df`) | **4415 pass, 0 fail** (506 s), fresh isolated `fitflex_ci_r2_full_1215` |
| Mobile regression (RC head `ddb484e`) | 2106 + 2821 pass, 1 skipped, 0 fail |
| Contract | P4c adds routes only; no existing route changed. Portal#305 calls only P4c routes. The app calls none |
| Switches | `PARTNER_USAGE`, `PARTNER_USAGE_ADAPTERS`, `PARTNER_USAGE_SYNTHETIC`, `PARTNER_ADDONS_SELF_SERVICE` are off unless set to a true value. Whether any is set in production is for the owner to confirm in the BFast console before deploying (I have no production access) |
| Test-only ceiling | Every P4c financial table has a database check `isTest = true`; nothing removes it |
| CI on the exact head (P5b.1 re-check, 2026-12-15) | **Green**: fahamutech/fitflex-functions#435 head `6182efd` (Run Backend Unit Tests: success); fahamutech/fitflex-portal#341 head `3b78447` (latest `main` merged; Build static export: success). Both draft, both `MERGEABLE`. The portal e2e job runs only on `release-candidate` pushes, so the PR head has the build check only |
| P5a / P5b excluded (P5b.1 check) | Neither branch contains a P5a, P5b or P5b.1 file or migration (`git diff origin/main...` checked in both repos). Migrations added: `20270226090000`, `20270226090100` only, after main's latest `20270225090000` |
| Regression fix functions#414 | Present via merge `760abf6`; its content is identical to the RC commit `476bc5a` |
| CI on the exact head (earlier) | **Green** (2026-12-15): backend fahamutech/fitflex-functions#435 head `1fb9388` (Backend Unit Tests pass); portal fahamutech/fitflex-portal#341 head `dc6fad9` (build pass; local commercial e2e on the same heads 33 passed, 1 skipped). Both PRs are open only; **not merged**, waiting for the owner's merge approval |

## 3a. BFast backup, restore and environment checklist (owner, before step 1 below)

I have no production access; every item is the owner's check in the BFast console, recorded with a time before any merge.

| # | Check | Record |
|---|---|---|
| B1 | A database backup was taken **after** the last production write you care about, and it completed | backup id / time (EAT) |
| B2 | The backup can be restored: either a restore into a separate, non-production database succeeded, or BFast support confirms point-in-time restore is available for this plan | how confirmed |
| B3 | Who can start a restore, and how long it takes (so a rollback decision has a known cost) | name, estimate |
| B4 | Environment: no `PARTNER_USAGE`, `PARTNER_USAGE_ADAPTERS`, `PARTNER_USAGE_SYNTHETIC`, `PARTNER_ADDONS_SELF_SERVICE` setting (or each set to an off value) | screenshot / note |
| B5 | Environment: no `PARTNER_OBSERVATION*` or `PARTNER_INTELLIGENCE*` setting (P5b is not in Release 2 and must not be switched on by accident later) | note |
| B6 | The runtime image is the one serving production today (BFast changed the image on 2026-12-10; a change during the release makes a failure hard to attribute) | image / date |
| B7 | A quiet window: no member payment in progress you are watching (AzamPay is sandbox, but pass requests still run) | time chosen |

Restore is the last resort (section 6). The two migrations are additive and reversible on empty tables, so a code revert
is the normal rollback.

## 4. Deployment runbook (on the owner's go-ahead only)

1. Owner confirms a fresh database backup in the BFast console and notes its time (P5A-D4). **Stop until confirmed.**
2. Owner confirms in BFast Environment that no `PARTNER_USAGE*` setting is present.
3. Open PR `release/p4c-r2-1215` → `main`; CI green on that exact head. **Stop for the owner's merge approval.**
4. Merge (plain merge, not `--auto`). Deploy CI runs; migrations 1 and 2 run on start.
5. Portal: promote portal#305 to main the same way. Deploys with the switch unset: the Usage tab stays hidden.
6. Parent: re-point submodules.

## 5. Post-deployment verification

- `GET /admin/partner-usage/overview` answers **404 `feature_disabled`** (switch off).
- `knex_migrations` lists both migrations; usage tables exist and are empty apart from the 12 seeded meters (all
  `billable = false`).
- Existing billing, add-on and payment routes answer as before (spot-check: partner billing overview, a member pass
  payment request in sandbox).
- No new error rate in BFast logs for 30 minutes.

## 6. Rollback

- Code: revert the merge on `main` (new PR) and redeploy. The switch is off, so no data depends on P4c code.
- Data: both migrations have `down` steps (rehearsed). Run `down` only if the owner asks; the tables are empty except
  seeded meters, so nothing is lost. The P4c0 `lastError` rewrite is not reversed (it only removed unsafe text).
  P4c's `down` cannot run once any usage request exists (its request-kind check would fail); with the switch off in
  production none can exist, so this holds for an immediate rollback only.
- Full restore from the step-1 backup is the last resort, owner decision only.

## 7. Known gaps to remember

Trainer and vendor settlements are still paid by hand; AzamPay is sandbox; legal texts are drafts pending Tanzanian
counsel; every monetisation switch stays off after this release.
