# P5b.1 completion report: P5b conditional acceptance and observation readiness

Date: 2026-12-15. Owner instruction "P5b Conditional Acceptance and P5b.1 Observation Readiness".
**Development and isolated testing only.**

What did NOT happen:
- Nothing went to `main`. Nothing was deployed. No production migration ran.
- No production source was read or copied. No production observation ran. Nothing was deleted outside throw-away test databases.
- No partner was charged, invoiced, restricted or notified. No provider was called. AzamPay was not touched.
- Every new switch is off. P5c was not started.

Labels used below:
- **[built]**: implemented and tested on isolated databases.
- **[partial]**: some of it is built; the rest is named.
- **[test-only]**: works only on TEST records.
- **[future]**: not built.
- **[undecided]**: waits for the owner.

## 1. PRs (into release-candidate; not merged; this phase does not authorise a merge)

| PR | What | CI |
|---|---|---|
| fahamutech/fitflex-functions#443 | Backend: identities, cursor fix, removal, key expiry, intelligence scope, BL-53 running total, review fixes | Earlier heads `64d5df3` and `9072043` **failed 4,622/4,623**. The failure was the vendor-import backfill test, broken by the new observation view and fixed in `5e6ee0e`. The run on `5e6ee0e` was **still running when this report was written** |
| fahamutech/fitflex-portal#346 | Portal: adoption, upgrade candidates, simulator assumptions, two-person removal | Head `077e897`: type-check/build, e2e 1–3 and build-flag e2e **passed**. The real-backend e2e passed against an earlier backend head and has been re-run against `5e6ee0e`; **still running** |
| fahamutech/fitflex#196 | Docs: observation readiness, Release 2 BFast checklist | no CI (docs) |

The portal CI's real-backend job runs against the backend branch of the same name, so it tests #346 together with #443.

## 2. Final P5b reconciliation (instruction 1)

**Post-merge CI.** P5b is merged into RC in all three repos:

| Repo | P5b PR | RC merge commit | Result |
|---|---|---|---|
| fitflex-functions | #441 | `e0396fa` | green |
| fitflex-portal | #343 | `d224452` | green |
| fitflex (docs) | #191 | `8d8e002` | docs only |

**Stale report sections corrected** in `p5b-completion-2026-12-15.md`:
- docs merge status;
- Release 2 heads (they moved after the latest `main` was merged in);
- the backlog items P5b.1 delivered.

### 2.1 Acceptance criteria 1–47, one by one

| # | Criterion | Status | Evidence |
|---|---|---|---|
| 1 | P5a post-merge CI verified | [built] | functions#434, portal#339 green on RC |
| 2 | Docs merge status | [built] | fitflex#187 and #191 merged into RC |
| 3 | Release 2 exact-head CI evidence | [built] | #435 `6182efd` "Run Backend Unit Tests" success; #341 `3b78447` "Build static export and deploy" success (the e2e jobs run only on RC) |
| 4 | Release 2 excludes P5a/P5b | [built] | Both are cut from `main`: P4c only, plus the #414 test fix. Runbook §2 |
| 5 | Draft disputes corrected safely | [built] [test-only] | `partner-usage-p5b`: draft dispute, accept and replace on the same draft |
| 6 | Unresolved draft disputes block issuance | [built] | `invoice_has_disputed_usage` 409; DB trigger; spec and e2e |
| 7 | Issued invoices immutable | [built] | P4 guards unchanged; issued-invoice dispute goes to a credit note (`partner-usage` dispute test) |
| 8 | Retention configuration | [partial] | Categories, policies, preview and manifest are built. **No production retention period is approved**; automated deletion is not built |
| 9 | Legal holds and financial protections tested | [built] | BL-52 spec; observation removal refuses `legal_hold`; financial categories never removable |
| 10 | Outbox worker termination and lease recovery tested | [built] | P5b child-process tests (stall, SIGKILL, disconnect, 4 workers) |
| 11 | Dead-letter recovery and replay tested | [built] | two-person replay spec |
| 12 | Observation switch boundaries verified | [built] | `PARTNER_USAGE_OBSERVATION` / `PARTNER_OBSERVATION_REMOVAL` off-paths in specs; environment and database allowlists |
| 13 | Late-review monitoring | [built] | BL-51 spec (alerts are records only, never sent) |
| 14 | Finance lookup least privilege | [built] | `partner_billing_lookup` scope spec; R-04 masked email, no phone; R-08 audits returned accounts |
| 15 | Observation storage isolated | [built] | P5b.1: insert-only **store** role; DB guards; database allowlist. Identity spec and rehearsal |
| 16 | Observation cannot create charge or invoice | [built] | `partner_observation_guard` on 17 tables (now incl. the BL-53 total); store role has no grant. Rehearsal: refused |
| 17 | Source access read-only | [built] | P5b.1: **source** role reads 5 views only, sessions read-only. Rehearsal: writes refused |
| 18 | Fields allowlisted | [built] | the five `partner_observation_src` views carry only listed columns |
| 19 | Sensitive information excluded | [built] | no body, recipient or payload in views; SMS segments computed in SQL; rehearsal: no identities in records |
| 20 | Identities minimised / pseudonymised | [built] | per-run HMAC key, destroyed at kill, complete or window end (R-07); no cross-run identifiers |
| 21 | Duplicates prevented | [built] | unique (run, meter, source pseudonym) |
| 22 | Scope and dates enforced | [built] | cohort, partner types, window ≤ 31 days; collection refused outside the window |
| 23 | Pause and kill switch | [built] | rehearsal: pause, refused, two-person resume; kill destroys the key |
| 24 | Resource limits and failure recovery tested | [built] | rehearsal: 600 rows per call held (max 405); statement and lock timeouts; cursor resumes |
| 25 | Source-to-observation reconciliation | [built] | **Rehearsal found a real defect** (rows sharing a timestamp skipped: 2,407 of 2,700). Fixed with a (time, id) cursor and a regression test; re-run: 2,700/2,700, 300/300, 5/5 |
| 26 | Missing or unreliable data flagged | [built] | meters with no reliable source are `unavailable`; `services.completed` `excluded` with reason |
| 27 | Commercial Intelligence Centre in test mode | [built] | portal#343 + #346; every answer carries `productionData: false` |
| 28 | Distributions correct | [built] | nearest-rank percentiles by hand (P5b); P5b.1 active vs all-eligible distributions checked in spec |
| 29 | Segmentation permission-controlled | [built] | read scopes only; no sensitive attribute |
| 30 | Allowance simulator writes no financial records | [built] | spec: counts before and after; `createsObligation: false` |
| 31 | Plan / add-on simulations preserve access | [built] | draft plans refuse a price; simulations change no entitlement |
| 32 | Provider cost validation workflow | [built] | `/provider-validation`; billable publication `blocked` until evidence |
| 33 | Estimated vs actual distinct | [built] | separate fields; no tariff assumed |
| 34 | Unverified meters non-billable | [built] | registry `billable: false` until verified |
| 35 | Simulated charges vs revenue distinct | [built] | `/accounting` separates simulated, rated, invoiced, collected |
| 36 | Accounting gaps displayed | [built] | recognised and deferred are `pending` (policy undecided) |
| 37 | BL-53 documented | [built] | §6 below; running total built (authorised optimisation) |
| 38 | Backend regression | [built] | §9: full suite 4,618/4,619, the one P5b.1-caused failure fixed (spec) |
| 39 | Portal integration and regression | [built] | commercial e2e 47 passed, 1 skipped (pre-existing) locally; CI on #346 |
| 40 | Mobile contract and regression | [built] | no mobile change in P5b or P5b.1; no endpoint the app calls changed (R-04/R-09 are admin and partner-billing responses the app does not read) |
| 41 | Independent review requirements | [built] | review done (§5); critical none, high 1 (R-01, fixed) |
| 42 | No production source accessed | confirmed | — |
| 43 | No production observation | confirmed | — |
| 44 | No real partner charged, invoiced or restricted | confirmed | — |
| 45 | No production deploy or migration | confirmed | — |
| 46 | No AzamPay | confirmed | — |
| 47 | P5c separately controlled | confirmed | not started |

### 2.2 Rule 6 inventory (CONTRIBUTING.md), P5b and P5b.1 together

| Area | Change | Where |
|---|---|---|
| ACL | New scope `partner_billing_lookup` (P5b). Checker scopes grantable by super-admin only (P5b.1, R-01) | `portal-user-service.mjs` |
| Billing engine | Draft disputes hold issuance (P5b). Payment reversal also reverses account credit from unapplied money, warns about credit-note credit (P5b.1, R-02) | `partner-billing-service.mjs` |
| Usage rating | Overage cap read from a trigger-kept running total; exact sum as fallback (P5b.1, BL-53) | `partner-usage-service.mjs`, migration `20270307120200` |
| Commercial approvals | Drafter cannot approve own plan publication (R-03) | `partner-commercial-service.mjs` |
| Endpoint signatures | New P5b routes (capture kill, alerts, monitor, retention, lookup, observation, intelligence). New P5b.1 routes: `GET /adoption`, `GET /upgrade-candidates`, `GET /observation/removals`, `GET /observation/removals/:id/verify`, request kind `observation_removal`. Changed responses: R-04 lookup (masked email, no phone), R-09 `reference_already_used` | `functions/partner-intelligence.mjs`, `partner-lookup-service.mjs`, billing |
| Pricing constants, payouts, settlements, commissions, check-in, `src/auth/*` | **No change** | — |

## 3. Release 2 (P4c only): ready for the owner's final approval (instruction 2)

| PR | Head | CI | State |
|---|---|---|---|
| fahamutech/fitflex-functions#435 | `6182efd` (latest `main` merged in) | Backend unit tests: success | Draft, mergeable. **Not merged** |
| fahamutech/fitflex-portal#341 | `3b78447` (latest `main` merged in) | Build: success | Draft, mergeable. **Not merged** |

- Contains P4c only plus the #414 regression fix.
- P5a, P5b and P5b.1 are excluded.
- Migrations run in timestamp order after the ones on `main`.

The runbook (`docs/release/release-2-p4c-runbook-2026-12-15.md`) now has a **BFast checklist B1–B7** for the owner before any merge:
1. backup taken;
2. restore proven;
3. restore owner and time agreed;
4. no `PARTNER_USAGE*` variable set;
5. no `PARTNER_OBSERVATION*` or intelligence variable set;
6. runtime image noted;
7. quiet window chosen.

Merge order: functions → portal → parent re-point, each only on the owner's go-ahead.

## 4. Observation readiness (instructions 3–6)

Full design: `docs/plans/partner-monetisation/p5b1-observation-readiness-2026-12-15.md` (fitflex#196).

**Database isolation [built]:**
- Two least-privilege roles:
  - **source**: SELECT on five allowlisted views, sessions read-only;
  - **store**: SELECT and INSERT on the records table.
- Both roles: no superuser, create, replication, RLS bypass or inheritance; 4 connections; 5 s statement timeout, 1 s lock timeout.
- Each identity is checked live at every collection. An unsafe identity, a missing identity, or a database that is wrong or not allowlisted is refused.
- `node scripts/db/partner-observation-roles.mjs provision|check|drop` refuses production.
- The `fitflex.observation` transaction guard stays in force as a second layer.

**Infrastructure dependencies (not verified, owner or BFast):**
- whether BFast lets us create roles;
- whether BFast allows a second connection pool;
- where the role passwords live (secret store);
- per-role connection limits on the managed database.

**Controlled removal [built, non-production only]:**
- ended runs only;
- two people;
- blocked by legal hold, the environment, a database not allowlisted, or an earlier removal;
- read-only preview first;
- the SHA-256 manifest is evidence, **not an archive**;
- verified afterwards and audited;
- database guards allow deletes only inside an in-progress removal of the same run.

No production deletion and no retention period are authorised.

**Pseudonymisation [documented]:**
- one key per run, created at approval and destroyed at kill, complete or window end;
- failure recovery;
- account legal holds;
- removal after key destruction;
- overlapping runs;
- limits within one run and across runs.
- **No permanent cross-run identifier exists.**
- Open: K-1, keeping the run key in the secret store rather than the database.

**Commercial Intelligence scope vs P5b Instruction 3 [built where a reliable source exists]:**
- Account-level adoption for gym owners, trainers and vendors, with no member, health or training data.
- Active vs all-eligible distributions.
- `services.completed` is excluded because the service is already paid for; metering it would count it twice.
- Upgrade candidates are counts only, and protected accounts are counted apart.
- Simulator assumptions (exemption, test tax, complimentary units, delivery failures, adoption).
- Meters without a source stay `unavailable`.

## 5. Independent read-only review (instruction 8)

No critical findings. One high finding (R-01), fixed for the partner scopes. Severities are the reviewer's.

| ID | Severity | Finding | Status |
|---|---|---|---|
| R-01 | High | Staff could create admin accounts holding any scope they had, so one person could hold both maker and checker roles | **Fixed** for partner checker scopes (super-admin only). Extending this to every approval scope platform-wide is an **owner decision** |
| R-02 | Medium | Payment reversal ignored account credit already given against the same money | **Fixed**: it reverses credit from unapplied money and warns about credit-note credit. The first version refused instead and broke the P4 reversal flow, so it was reworked |
| R-03 | Medium | Approver checked only against the requester, not the drafter | **Fixed** for plan versions, add-ons, meters and costs (`cannot_approve_own_draft`) |
| R-04 | Medium | Partner search returned every partner's email and phone | **Fixed**: masked email, no phone |
| R-05 | Medium | "No production observation" rested on a hand-set environment label | **Fixed** (database allowlist checked on every connection). The label check is kept |
| R-06 | Medium | Observation used the app's full-write database role | **Fixed**: two least-privilege roles |
| R-07 | Low | The per-run key sits in the same database as the records | **Partial**: the key is now also destroyed when the window ends. Moving it to the secret store is open (K-1, needs BFast) |
| R-08 | Low | Lookup audit recorded only a count; no rate limit | **Fixed** (returned accounts plus a hashed term). Rate limit not added (backlog) |
| R-09 | Low | A reused reference revealed another account's notice | **Fixed** |
| R-10 | Low | One person can change an account's tax jurisdiction | Backlog: make it two-person (owner decision) |
| R-11 | Low | Some rules have no database backing (invoiced charge amounts, notice amounts, verifier ≠ submitter, run approver ≠ creator) | Backlog |
| R-12 | Low | Plan draft update re-check is outside the transaction | Backlog |
| R-13 | Low (needs confirmation) | A partner reference in `PaymentRequest.reference` could match a member's AzamPay transaction id and block it as a duplicate | Backlog; **must be closed before P5c** |
| R-14 | Info | A reused reservation key returns the earlier reservation even if the payload differs | Backlog |
| R-15 | Info | The payment-reader isolation spec misses the `PaymentRequest as p` form (no leak today) | Backlog |
| R-16 | Info | SMS body read to estimate segments; capture triggers can fail the gym's write if the outbox insert fails | Observation part **resolved** (segments computed in SQL inside the view). Capture-trigger hardening: backlog |

## 6. BL-53 performance (instruction 7, authorised)

**Order followed: indexes and SQL first, then a running total only once there was evidence.**

1. Indexes and SQL aggregation.
   - Two partial indexes; overage summed in SQL.
   - Measured on one account: no gain. The median per event was 4.86 → 5.76 ms at 1k and 7.56 → 8.69 ms at 10k (before → after).
   - Both modes still grew with history.
2. Evidence.
   - Profile at 67,628 ratings on one account: the cap-check sum took **42 ms of every event**, and grows linearly.
   - EXPLAIN: a parallel sequential scan with a hash join over 68k rows, 46 ms. The scan is the correct plan because every rating matches.
   - So no index can help; the work itself has to change.
3. Running total.
   - `PartnerUsageOverageUse`, one row per authorisation, kept by database triggers on every rating insert, update and delete, and counted when an authorisation is recorded.
   - The cap check reads one row. If the row is missing it falls back to the exact sum.

**Financial consistency preserved:**
- same figure, same rounding (half-up per rating);
- the per-account `FOR UPDATE` lock is unchanged and serialises writers;
- reservations, tax and the cross-meter (account-wide) cap are unchanged;
- windows, meters, allocations and event times are immutable, so a total cannot go stale;
- test-only and observation-guarded.

Checks:
- parity rows = sql = running at discounts 0/30/33/100;
- invariant tests: every authorisation equals an exact recount after every usage flow, in two spec files;
- the comparison script re-checks parity and drift at each checkpoint.

Same data, three ways, at each checkpoint (one account, isolated database, 2026-12-16):
- **rows** = the P5b behaviour (summed in the application, no BL-53 indexes);
- **sql** = summed in the database with the indexes;
- **running** = the trigger-kept total.

| History | Mode | Median | p95 | Events/s (sequential) | Events/s (4 writers) | Lock-wait share | Max connections | Peak heap |
|---|---|---|---|---|---|---|---|---|
| 1k | rows | 15.2 ms | 18.8 ms | 64 | 68 | 0.97 | 4 | 69 MB |
| 1k | sql | 15.8 ms | 20.9 ms | 61 | 68 | 0.98 | 4 | 61 MB |
| 1k | running | **9.9 ms** | 12.6 ms | 99 | 101 | 0.97 | 4 | 59 MB |
| 10k | rows | 27.0 ms | 47.5 ms | 33 | 53 | 0.98 | 4 | 60 MB |
| 10k | sql | 23.4 ms | 45.2 ms | 39 | 45 | 0.98 | 4 | 60 MB |
| 10k | running | **8.4 ms** | 10.3 ms | 116 | 116 | 0.97 | 4 | 59 MB |
| 100k | rows | 69.8 ms | 168.2 ms | 11 | 15 | 0.99 | 4 | 196 MB |
| 100k | sql | 43.0 ms | 55.6 ms | 22 | 22 | 0.99 | 6 | 96 MB |
| 100k | running | **4.6 ms** | 8.2 ms | 190 | 277 | 0.94 | 4 | 106 MB |

Correctness:
- The cap check gave identical results in all three modes at every checkpoint.
- The running total matched an exact recount: zero drift.

How to read the other columns:
- The lock-wait share stays near 1 by design: four writers on ONE account queue on its lock, which is what keeps the
  money exact. Throughput is the number to watch.
- The running total's cost no longer depends on history.
- The process heap of the rows mode grows with history, because it loads every rating; the other two modes do not.

Limits of this measurement:
- Local Postgres 18 on a laptop, not BFast.
- Numbers from separate runs are not comparable to each other; compare within a row group.

**Result at 100k events on one account: the median event takes 4.6 ms instead of 69.8 ms. Sequential throughput is
190 events/s instead of 11. The cap check is identical in all three modes and drift is zero.**

## 7. Staging rehearsal (instruction 9)

- Throw-away database; environment label `staging-rehearsal`.
- **Synthetic data only**: 20 gyms, 10 members, 3,000 messages, 5 campaigns.
- Roles created for the run and dropped after.
- Script: `scripts/perf/partner-observation-rehearsal.mjs`.

| Check | Result |
|---|---|
| Source and store identities: real privileges; charge insert, message update, body read and record delete all refused | pass |
| Collect refused before approval; self-approval refused | pass |
| Pause → refused → two-person resume | pass |
| Resource limits | pass: 15 calls, at most 405 rows in one call (limit 600), slowest call 145 ms |
| Source reconciliation | **first run failed** (SMS 2,407 / 2,700) and found the cursor defect; after the fix: SMS 2,700/2,700, WhatsApp 300/300, campaigns 5/5 |
| Financial, entitlement and source tables unchanged | pass |
| No identities in records | pass |
| Retention preview deletes nothing | pass |
| Kill destroys the key | pass |
| Removal: preview, two people, 3,005 removed, verified, run kept | pass |
| Financial tables unchanged after removal; roles dropped | pass |

This was local Postgres, not BFast. A BFast staging rehearsal needs a staging copy, and copying production data is not authorised.

## 8. Defects found in P5b.1

1. **Observation cursor skipped rows sharing a timestamp** (P5b defect). Found by the rehearsal; fixed and covered by a regression test.
2. The first R-02 fix (refusing a reversal) broke the owner-reviewed P4 reversal flow. Found by portal e2e; reworked.
3. The readiness doc named the switch `PARTNER_OBSERVATION`; the real name is `PARTNER_USAGE_OBSERVATION`. Corrected.

## 9. Tests

| Suite | Database | Result |
|---|---|---|
| Full backend suite (384 files) | fresh `fitflex_ci_p5b1_full_1215` | 4,618 / 4,619 on the first run. The one failure was caused by P5b.1: `vendor-import-permission-backfill` round-trips an old migration and the new observation view depends on its table. Fixed in the spec, which now sets the view aside and restores it; that file plus `partner-intelligence-p5b` then passed 15/15. The whole suite was not re-run after that spec-only fix; CI on #443 runs it |
| Usage, costs and intelligence specs with the running total | `fitflex_ci_p5b1_1215` | 67/67 |
| `partner-intelligence-p5b` (incl. cursor tie regression) | `fitflex_ci_p5b1_1215` | 12/12. The tie test fails on the old code |
| `partner-billing` + `partner-addons` | CI DB | 57/57 |
| Portal commercial e2e (real backend) | `fitflex_e2e_p5b1_1215` | 47 passed, 1 skipped (pre-existing), 0 failed |
| Portal `tsc` | — | clean |
| Staging rehearsal | `fitflex_ci_rehearsal_p5b1_1215` | 14/14 |

Not verified:
- anything on BFast;
- a real device;
- the portal against the running-total commit locally (CI covers it on #346);
- Swahili.

## 10. Blockers and decisions for the owner

1. **Release 2**: complete B1–B7, then give the go-ahead to merge #435 and #341.
2. **P5b.1 PRs**: approve merging #443, #346 and #196 into RC (not authorised in this phase).
3. **Production observation** (not authorised):
   - BFast must confirm it supports roles, a second connection pool and secret storage (K-1);
   - the owner must approve purpose, cohort, dates and retention;
   - counsel sign-off.
4. **R-01 platform-wide**, **R-10** two-person tax jurisdiction, **R-13** before P5c.
5. Retention periods (accountant and counsel). Recognition policy for the accounting view.
6. P5c: separate authorisation.

## Gaps still open (reminder)

- Trainer and vendor settlements are still paid by hand.
- Legal texts (partner billing, observation, privacy) are drafts pending Tanzanian counsel; the counsel pack has not been sent.
- Every partner monetisation switch is off in every environment.
- AzamPay is still sandbox.
- Swahili for the new screens is an English placeholder pending native review.
- Simulator assumption sentences come from the server in English.
