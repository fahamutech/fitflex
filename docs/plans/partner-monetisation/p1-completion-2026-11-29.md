# Partner Monetisation — P1 Completion Report

Date: 2026-11-29 · Repo: `fitflex-functions` · Branch: `feat/partner-plans-p1-foundation-1129` (from `origin/release-candidate` 94024f8)
Worktree: `/Users/chollo/FitFlex/.wt-fn-partner-plans-p1-1129`

**State: built and tested locally. Not committed, not pushed, no PR, not merged, not deployed. No production database or server was touched.**

## 1. Summary

P1 adds a dormant, read-only foundation for partner plans to the backend:

- a configurable plan catalogue with versioned entitlements (plans are data; no plan name is hard-coded);
- billing-subject resolution per your D-1 decision (gym owner account, individual trainer, vendor business; staff inherit);
- an entitlement resolver (plan version, then approved overrides);
- a default Free plan per partner type that grants every feature with no limit, so every existing partner resolves to "exactly what you can do today";
- two read-only partner routes and three read-only admin routes;
- two switches, both off by default.

Nothing charges, nothing refuses, and no existing table, endpoint, payment path or auth file was changed.

## 2. Files

**Created (6)**

| File | Purpose |
|---|---|
| `db/migrations/20270220090000-partner-plans-foundation.cjs` | Five new tables + three seeded default plans |
| `src/shared/partner-plans.mjs` | Pure rules: partner/subject types, entitlement shape, merge, `hasFeature`, `limitOf`, current version |
| `src/services/partner-plan-service.mjs` | Subject resolution, resolver, catalogue, admin reads |
| `functions/partner-plans.mjs` | The five `GET` routes and their guards |
| `specs/partner-plans.specs.mjs` | 20 tests |
| `docs/partner-plans-api.md` | Technical reference: switches, subject rules, routes, tables, roll-back |

**Modified (3, +30 lines, additive only)**

| File | Change |
|---|---|
| `src/shared/feature-flags.mjs` | `partnerPlansOn()`, `partnerPlansEnforceMode()` appended |
| `src/bootstrap/services.mjs` | One import and one line wiring `partnerPlanService` |
| `src/services/portal-user-service.mjs` | `'partner_plans'` added to `PORTAL_ACL_SCOPES` (required by the existing rule that every route scope is grantable) |

**Parent repo (documentation, untracked working files)**

| File | Change |
|---|---|
| `docs/plans/partner-monetisation/assessment-2026-11-29.md` | New §8A with all your refinements; D-1 recorded; P1-as-built note |
| `CLAUDE.md` | Architecture description corrected (four lines + a dated note). No rule changed. |

Rule-6 check: no change to pricing constants, payout or settlement code, check-in logic, `src/auth/*`, or any existing endpoint's signature. Five new endpoints are added.

## 3. Schema and migration

Migration `20270220090000-partner-plans-foundation.cjs` — additive; `down` drops only its own five tables.

| Table | Rules enforced in the database |
|---|---|
| `PartnerPlan` | unique `(partnerType, key)`; partner type in (gym, trainer, vendor); one default per partner type; a default cannot be retired |
| `PartnerPlanVersion` | unique `(planId, version)`; price, trial, grace ≥ 0; period null/monthly/quarterly/annual; an approved version must have approver, approval time and start date |
| `PartnerBillingAccount` | unique `(subjectType, subjectId)`; subject type in (gym_owner, trainer, vendor); no foreign key to `User`/`Gym` |
| `PartnerSubscription` | status and source checked; one live subscription per account |
| `PartnerEntitlementOverride` | key is `feature:<key>` or `limit:<key>`; approver must differ from requester |

Seed: `pplan_gym_free`, `pplan_trainer_free`, `pplan_vendor_free`, each version 1, price 0, entitlements `{"features":{"*":true},"limits":{"*":-1}}`. Swahili name is the placeholder `[SW-PENDING] Free`.

No billing account, subscription or override row is created by the migration or by any route.

## 4. Endpoints

All `GET`, all `404 feature_disabled` before sign-in while `PARTNER_PLANS` is off. Full detail in `docs/partner-plans-api.md`.

| Route | Who | Returns |
|---|---|---|
| `/partner/plans` | gym owner/staff, trainer, vendor/staff | Plans for my partner type |
| `/me/partner-plan` | same | My organisation's plan, entitlements, `restrictionsApplied: false` |
| `/admin/partner-plans` | admin with `partner_plans` | Catalogue with versions, enforcement mode as set |
| `/admin/partner-subscriptions` | admin with `partner_plans` | Subscriptions, filters, paging |
| `/admin/partner-subscriptions/resolve` | admin with `partner_plans` | What one partner resolves to and why |

## 5. Switches

| Variable | Default | Effect |
|---|---|---|
| `PARTNER_PLANS` | off | Off: the five routes do not exist. On: they answer. |
| `PARTNER_PLANS_ENFORCE` | off | `off / shadow / enforce`. P1 only reports it; no route consults a plan in any mode. |

Neither is set anywhere. No portal or mobile switch exists because no screen was built.

## 6. Test evidence

Isolated database `fitflex_ci_partnerplans_1129` (created for this branch; the shared `fitflex_ci` was not used).

| Run | Result |
|---|---|
| New spec `specs/partner-plans.specs.mjs` | 20 / 20 pass |
| New spec + `portal-acl-scopes` + `route-guard-lockouts` | 35 / 35 pass |
| **Full suite `npm test`** | **4247 / 4247 pass, 0 fail, 0 skipped, exit 0, 617 s** (log: scratchpad `partner-plans-full-suite.log`) |
| Migration on a fresh database (`db:setup:ci`, then `migrate:latest`) | 167 existing + 1 new applied |
| Roll-back and re-apply | `migrate:down`: 228 → 223 tables (only the five removed); `migrate:latest`: back to 228, three defaults; second `latest`: "Already up to date" |

Acceptance criteria:

| # | Criterion | Evidence |
|---|---|---|
| 1 | Existing tests pass | Full suite 4247/4247 |
| 2 | Migration passes on isolated CI DB | Fresh setup + down/up above |
| 3 | Routes inaccessible with flag off | Test "flag off": 5 routes × 4 callers, all 404 |
| 4 | Existing partners resolve to Free | Test "every kind of existing partner…": owner, gym staff, trainer, vendor, vendor staff |
| 5 | Partner A cannot see B | Tests "inherited by … nobody else", "nobody can name a subject", override isolation |
| 6 | Staff permissions enforced | Staff inherit plan only; partner roles get 403 on admin routes; admin without scope 403; existing ACL/route-guard specs green |
| 7 | No existing endpoint behaviour changes | Full suite green; only additive edits to three files |
| 8 | No payment functionality changes | No payment file touched; test asserts no `PaymentRequest` or `AuditLog` row is written by any read |
| 9 | No commercial restrictions | `restrictionsApplied: false` in every mode; answers identical under off / shadow / enforce |
| 10 | No production deployment | Nothing committed or pushed |

Not verified: behaviour on the deployed BFast server (not deployed), the portal Users page offering the new scope (portal not changed), and nothing was run against Flutter web because there is no screen.

## 7. Security and isolation

- The billing subject comes from the stored account for the signed-in user; no request parameter selects one (`subjectId`, `ownerId`, `billingAccountId` in the query are ignored — tested).
- A staff member asking about a gym that is not theirs gets `404 not_found`, the same as for a gym that does not exist.
- Answers to partners contain no account id; staff never learn the owner's id (tested).
- Token says one role, stored account another → `403`; detached vendor staff → `403`; closed vendor → `404`; suspended → refused by the existing sign-in guard.
- Works in all three `V2_ORG_AUTHZ` modes: off and shadow read the stored gym list, enforce reads active memberships (tested, including a removed membership).
- Entitlements are read from the database on each request; the same token sees a plan change immediately (tested). Nothing was added to the JWT; `src/auth/*` is untouched.
- Malformed entitlement data grants nothing; an unlisted feature without `"*"` is off; an unlisted limit is 0.
- Read failures answer `503`, never a silent allow.

## 8. Remaining risks and open decisions

- **Co-owned gyms:** the billing owner is the payout owner if named, otherwise the oldest owner account. Please confirm this rule (new sub-decision D-1a).
- **Staff of gyms with different owners:** the answer is per gym (`?gymId=`); without it, the first gym by id. Fine for a read; P3 guards must pass the gym the request is about.
- **Per-request reads:** no cache yet (three to five small queries). Acceptable while only the plan page calls it; P3 needs the short cache with invalidation.
- **Subscription status is trusted as stored:** there is no lifecycle job yet, so nobody should create subscriptions by hand before P2/P4.
- **`partner_plans` scope** cannot be granted from the portal Users page until the portal lists it; super-admins can read meanwhile.
- **Migration timestamp** `20270220090000` is free on RC today; re-check against the RC head just before merging.
- Still open from the assessment: D-2…D-12 (feature catalogue, prices, trial, grace, refunds, grandfathering, manual pay, VAT, terms).
- Standing gaps, unchanged: AzamPay is sandbox-only; trainer and vendor payouts are made by hand; partner legal texts are drafts pending Tanzanian counsel; Swahili awaits native review; flags are off.

## 9. Roll-back

1. Runtime: leave `PARTNER_PLANS` unset (it is). If ever set, unset and restart.
2. Before merge: delete the branch and worktree; nothing else exists.
3. After merge: revert the PR; then, if wanted, `knex migrate:down` for this migration (drops only the five tables). Leaving the tables is also safe.
4. Local clean-up: drop database `fitflex_ci_partnerplans_1129`.

## 10. Updated estimates

As in assessment §8A.7: P1 4.5–5.5 days planned (done in this session); whole programme ≈ 48–58 working days (was 32–37), the increase being add-ons, usage charges and cohort-level enforcement.

## 11. Recommended P2 scope

Admin write paths, still with no charging and no enforcement:

1. Create plans (any key) and draft versions; second-person approval with a start date; retire a version.
2. Billing accounts created on first admin action; comp / promo / grandfathered subscriptions set by staff with a reason and end date.
3. Overrides: request, approve (different person), revoke, expiry.
4. Commercial arrangements and cohorts (founding partners) as records, so they exist before any charge can.
5. Append-only `PartnerSubscriptionEvent` + `AuditLog` rows for every action; required reasons.
6. Portal `/admin/partner-plans` and `/admin/partner-subscriptions` screens, and `partner_plans` / `partner_plans_approve` on the Users page.

Needs before starting: D-11 (who may grant overrides and comps), D-8 (founding partner treatment) and confirmation of D-1a.

**Stopped after P1. Awaiting your authorisation for P2, and your approval to commit and open the P1 pull request into `release-candidate`.**
