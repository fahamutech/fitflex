# Partner Monetisation — P4b.1 completion report

Date: 2026-12-03. Phase: P4b.1 (completion of modular add-ons). Next phase P4c has **not** been started.

Everything described here is test-only, behind switches that are off, and non-enforcing. No real partner was charged, invoiced or restricted. Nothing was promoted to `main` and nothing was deployed.

**State:** backend and portal are both merged into `release-candidate` (2026-12-03). Neither is on `main`. The documents pull request is open. Section 24 has the detail.

Related documents (same folder): requirements traceability `p4b1-traceability-2026-12-03.md`, backlog `backlog-2026-12-01.md`, P4 and P4b report `p4b-completion-2026-12-03.md`. API: `fitflex-functions/docs/partner-addons-api.md` sections 11 to 21.

---

## 1. Receipt of the four instructions

All four P4b.1 instructions were received in full on 2026-12-03: (1) acceptance decisions and scope, (2) commercial catalogue and entitlements, (3) billing, administration and reporting, (4) execution authorisation and acceptance. Implementation started only after the fourth.

Points where the instructions pulled in different directions, and how they were reconciled:

| Tension | Reconciliation (a default; decision D-26, D-15, D-2 if you want otherwise) |
|---|---|
| "Free partners can receive eligible add-ons" and "never sell a benefit already fully included or unlimited", while the operational Free plan gives everything built, without limit | A free partner can buy only what adds something: a service, or a capability the default plan does not already give in full. The Free plan itself is untouched |
| Add-ons that renew with the subscription, and free partners with no subscription | Those add-ons need a paid subscription. Add-ons with their own dates do not |
| No silent shortening of a period, no proration | Start at the next renewal (default) or at an approved first-period price |
| Sell the proposed catalogue, but nothing that cannot be delivered | Partly built and switched-off capabilities cannot be bought; the four "featured" products are registered as partly built |

## 2. Requirements traceability

`p4b1-traceability-2026-12-03.md`: 92 requirement rows (Instruction 1: 14, Instruction 2: 31, Instruction 3: 47) with what existed, what was missing, backend and portal files, tests, decisions and final status; then the 40 acceptance criteria with their evidence (section 8).

Final status: 83 met (8 of them built with a default that awaits your confirmation), 7 part, 2 reported here (mobile run, documents pull request).

Rows that are **part**, and why:

| Row | What is left |
|---|---|
| I2-2 | Each product was checked against registry, backend, caps and dependencies by test. Portal and mobile screens and ACL per product were read in code, not exercised one by one |
| I2-15 | Overrides still apply after add-ons; no new test of an override on a key an add-on also gives |
| I3-15 | No side-by-side comparison of versions |
| I3-29 | Observed and simulated figures stay in Insights; they are not on the same page as invoiced and collected |
| I3-30, I3-40 | Every filter is on the add-on report and the partner add-on list. The older charge and invoice lists keep partner, type, status and dates (BL-37) |
| I3-42 | Failed observations are counted and shown in Insights; not yet in the operations e-mail job (BL-34) |
| I3-43 | Reconciliation gained attention counts and review reasons; no new row actions |

## 3. P4 post-merge verification

| Repository | release-candidate commit | CI |
|---|---|---|
| fitflex-functions | cff7834 (merge of #398) | Backend Tests: success |
| fitflex-portal | e35129d (merge of #272) | Portal Checks: success |

Flaky tests seen during the P4 merges are in the backlog (BL-30 gym communications "large audience"; BL-31 portal events "reward desk ledger"). The refund, held-payment, account-recovery, payment-history and admin-list isolation guards are unchanged and their tests pass.

## 4. Implementation summary

**Backend (fitflex-functions, commit 2d5dcb7 on `feat/partner-addons-p4b-1203`, pull request #399)**

- Benefit check at order, free grant and activation (not built, partly built, switched off, already included, already unlimited, already on order, over the system cap).
- Product families as data; several capabilities per version; eligibility for one partner and by required capability.
- Billing that follows the subscription; charges joining an open draft invoice; reason kept when a separate invoice is needed.
- Lower quantity from the next renewal, early renewal, future start, approved extension, service delivery status.
- Redundancy review after an upgrade, under a billing-policy rule; add-ons that follow the subscription move to the new one.
- Simulator (writes nothing), revenue and adoption report, partner contract routes, self-service switch.
- Failed shadow observations counted per day.
- 27-product test catalogue fixture and loader.

**Portal (fitflex-portal, commit 5317486, pull request #276)**

- Revenue → Add-ons has five sections: Catalogue, Partner add-ons, Simulator, Revenue and adoption, History.
- Families manager, multi-capability draft form, billing-date and first-period choices, eligibility and dependency editors with pickers.
- Partner add-on actions and filters; "cannot be sold" and "covered by the plan" markers.
- Enforcement rule scopes for a cohort and one partner (BL-2); failed observations in Insights (BL-4); reconciliation attention counts.

**Two defects in earlier phases found and fixed**

| Defect | Effect | Fix |
|---|---|---|
| A renewal with nothing to pay (exemption, full discount) moved the period start to the next period at once | The partner's plan or add-on would have been ignored for the renewal lead days (5 by the test policy) | Only the period end moves; the start turns over when the period begins. Applies to subscriptions (P4) and add-ons (P4b) |
| Withdrawing an unpaid add-on order deleted its whole draft invoice | Wrong once invoices are shared | Only that line is removed and totals are recalculated |

Neither was reachable outside test databases.

## 5. Architecture and data model

Unchanged principles: add-ons sit on the billing account; one payment engine; every financial row is test-only by database check; two-person requests for anything that changes what partners get or pay.

New and changed (migration `20270225090000-partner-addons-p4b1.cjs`, additive):

| Object | Change |
|---|---|
| `PartnerFeature` | `operationalCap` (the system's own maximum; gym photographs = 10); availability may be `partial` |
| `PartnerAddOnFamily` (new) | key, name, order, status |
| `PartnerAddOn` | `familyKey` |
| `PartnerAddOnVersion` | `billingAlignment`, `firstPeriodPolicy`, `decisionRef` (all covered by the immutability trigger) |
| `PartnerAddOnPrice` | period `initial_period` |
| `PartnerAddOnEligibility` | kinds `account`, `requires_feature` |
| `PartnerAddOnInstance` | status `scheduled`; `startsAt`, `pendingQuantity`, `alignedSubscriptionId`; fulfilment fields; `redundantSince`, `renewalStopped`, `renewalStopReason` |
| `PartnerInvoice` | `separateReason` |
| `PartnerFinancialRequest` | kind `addon_extend` |
| `PartnerShadowFailureDaily` (new) | day, feature, count, last error text |

## 6. Validated catalogue (27 products)

Loaded and asserted by test from `specs/fixtures/partner-addons-test-catalogue.mjs`. Prices are the illustrative test figures from Instruction 2; none is seeded anywhere.

| Class | Count | Products | In the fixture |
|---|---|---|---|
| Implemented and deliverable | 9 | Gym: additional staff, additional location, additional photographs (+5, within the cap of 10), custom gym passes. Trainer: additional clients, plan builder, templates (needs the plan builder). Vendor: additional listings, additional staff | Published, priced |
| Implemented behind a switch that is off in production | 6 | Vendor: sales reports, bulk import, point of sale, purchase management, business documents (`VENDOR_TOOLS`); flash sale tools (`SHOP_FLASH_SALES`) | Published; **cannot be bought** while the switch is off |
| Implemented, boundary unclear | 1 | Gym: member engagement tools | Draft only (D-1) |
| Partial | 4 | Featured gym listing, featured trainer profile, featured storefront, featured product | Draft only; publication refused |
| Planned | 7 | Gym: advanced analytics, multi-branch reporting, promotional campaign pack. Trainer: client insights, group training, business analytics, promotional campaign pack | Draft only; publication refused |

Overlaps and recommendations O-1 to O-9 are in the traceability document, section 4.4. No operational cap was raised.

## 7. Implemented and planned

Built in P4b.1: everything in section 4.

Not built, on purpose: proration; pack consumption and metered add-ons (P4c); partner screens (P6); sending notifications; evidence upload; refund disbursement; any live charge; the seven planned capabilities; self-service promotion placement.

## 8. Registry and traceability updates

- `gym.gallery_photos`: system cap 10 registered.
- `gym.promotions`, `trainer.promotions`, `vendor.promotions`: `planned` → `partial` (staff-run placements exist; a purchase cannot deliver one).
- No capability was marked built that is not. No default access changed. The Free default plans are untouched.

## 9. Eligibility and dependency matrix

| Rule | Checked at | Refusal |
|---|---|---|
| Partner type | order, grant, activation, simulator | `addon_not_for_partner_type` |
| On a plan / plan rank at least / at most (allow or refuse) | same | `addon_not_eligible` |
| Cohort (allow or refuse) | same | `addon_not_eligible` |
| One partner (allow or refuse) | same | `addon_not_eligible` |
| Already has a capability | same | `addon_feature_required` |
| Needs another add-on | same | `addon_dependency_missing` |
| Cannot be held with another add-on | same | `addon_incompatible` |
| Minimum and maximum quantity (waiting orders count) | same | `invalid_quantity`, `addon_quantity_exceeded` |
| Version in force, product active | same | `addon_not_available` |
| Capability built and switched on | same | `addon_not_deliverable` |
| System cap | draft, order, grant, activation, simulator | `addon_exceeds_operational_cap` |
| Paid subscription (add-ons that follow it) | order | `subscription_required` |

An add-on never gives a role, an ACL scope, KYC standing or an operational permission (asserted by test: the user row is identical before and after; the add-on code never writes to it).

## 10. Entitlement precedence

1. The base plan (subscription, else arrangement, else the Free default).
2. Arrangement grants (the more generous value wins; protected ones set a floor).
3. Add-ons: a switched capability is on; a limit is first raised to the highest "raise to" value, then every additive unit is added. Unlimited stays unlimited.
4. Approved overrides (never below a protected commitment).

Every effective value names its source; a limit changed by add-ons lists each step.

## 11. Duplicate prevention examples (from the tests)

| Case | Result |
|---|---|
| Free trainer orders the plan builder (the Free plan includes it) | Refused: already included, source "Free plan" |
| Free trainer orders +10 clients (unlimited on the Free plan) | Refused: already unlimited |
| A second product for a capability already on order | Refused: already on order |
| The same capability after the first is paid | Refused: already included, source "add-on" |
| A capability promised by a protected arrangement | Refused: already included, source "arrangement" |
| "Raise to 3" when the value is 3 | Refused |
| +10 slots twice (capacity) | Accepted: incremental, 3 → 23 |

## 12. Cap validation examples

| Case | Result |
|---|---|
| A version that adds 11 where the system holds 10 | Draft refused |
| Value 4, cap 10, +2 per unit, order of 4 units | Refused: would be 12; room for 3 |
| 2 units waiting for payment (4 → 8), another 2 units | Refused: with the waiting order it would be 12; room for 1 |
| Three orders of 2 units at the same moment | One accepted, two refused; one instance, one charge |
| Gym on a plan with 5 photographs, add-on +5 | One unit accepted (10); two refused (15) |

## 13. Billing examples

**With the subscription (start at the next renewal).** Trainer on a paid plan (TZS 15,000 a month, test price) orders an add-on (TZS 5,000) mid-period. Today: nothing charged, add-on "scheduled". Three days before the renewal: one invoice with two lines.

**With the subscription (approved first-period price).** Monthly price TZS 5,000, first-period price TZS 2,000. Ordered mid-period: charged TZS 2,000 now, runs to the subscription period end, then renews with it.

**Own dates.** A free trainer orders 2 units at TZS 4,000: one invoice of TZS 9,440 with test tax; monthly renewal on its own date; grace, expiry, cancellation as in P4b.

## 14. Consolidated invoice examples

| Lines | Net | Test tax 18% | Total |
|---|---|---|---|
| Plan renewal 15,000 + add-on 5,000 | 20,000 | 3,600 | 23,600 |
| Add-on 4,000 + add-on 5,000 + one-time service 20,000 (three orders, one draft) | 29,000 | 5,220 | 34,220 |
| The same after the service order is withdrawn | 9,000 | 1,620 | 10,620 |

After that invoice was issued, the next order got its own draft with the reason "an earlier invoice was already issued". The database refuses a new line on an issued invoice.

## 15. Partial-payment examples

| Invoice | Payment | Result |
|---|---|---|
| 23,600 (plan renewal + add-on) | 10,000 | Part paid. Subscription not renewed, add-on not started |
| same | remaining 13,600 | Paid. Subscription renewed once, add-on started once, for the same period |
| 10,620 (two add-ons) | 5,000 then the rest | Neither starts on the part payment; both start once on settlement |

## 16. Upgrade and unused-value example

A trainer on the lower plan holds a bought add-on (a capability the higher plan includes), a complimentary add-on, and one scheduled to follow the subscription. They upgrade and the payment is approved.

| Add-on | What happens |
|---|---|
| Bought, now covered | Marked "covered by the plan". Kept to the end of the paid period. Its next renewal is not raised. One credit review is raised for a person, with a suggested amount. Nothing is credited, refunded or taken automatically |
| Complimentary, now covered | Marked. Not stopped, not cancelled |
| Scheduled to follow the subscription | Moved to the new subscription; starts at its next renewal |

The policy rule is `redundantAddOnRenewal: stop_at_period_end` (default) or `keep`, in the versioned billing policy.

## 17. Screenshots

In `docs/plans/partner-monetisation/screens/` (test accounts only): 41 draft version with rules · 42 publish approval · 43 catalogue · 44 order for a free partner · 45 partner add-ons with a booked lower quantity · 46 grant request · 47 complimentary add-on · 48 phone width · 49 simulator · 50 revenue and adoption · 51 history · 52 observation rule for one partner.

## 18. API

`fitflex-functions/docs/partner-addons-api.md` sections 11 to 21. New admin routes under `/admin/partner-addons`: `POST /families`, `POST /catalogue/:addOnId`, `POST /simulate`, `GET /report`, `POST /instances/:id/quantity | renew | fulfilment`. New partner routes: `GET /partner/addons/mine`, `POST /partner/addons/preview`, `POST /partner/addons/:id/cancel | resume | renew`.

Changes to existing routes (called out under the contribution rules):

| Route | Change |
|---|---|
| `GET /admin/partner-addons/catalogue` | `families` is now a list of family records; `allowed.families` is gone; versions carry `deliverableNow`, `problems`, `caps`, billing fields |
| `POST /admin/partner-addons/orders` | New refusals (section 11 of the API document); optional `startsAt`; may answer with no invoice when the add-on starts at the next renewal |
| `POST /partner/addons/orders` | Now `409 self_service_disabled` unless `PARTNER_ADDONS_SELF_SERVICE` is on |
| Resolved plan answer | `addOnSteps` added; an arrangement source may carry `protected: true` |
| Insights overview | `health.observationFailures` added |

No change to `src/auth/*`, pricing constants, the payout engine, check-in logic, commissions, settlements or AzamPay.

## 19. Permission matrix (add-on routes)

| Action | Scope | Second person |
|---|---|---|
| Read catalogue, partner add-ons, orders, history, report; simulate | any partner revenue or commercial read scope | — |
| Families, product details, draft a version | `partner_commercial` | — (sells nothing) |
| Publish or retire a version, set a price, give an add-on free, extend one | `partner_commercial` asks | `partner_commercial_approve`, never the asker or the drafter |
| End an add-on now | `partner_finance_adjust` asks | `partner_finance_approve` |
| Order for a partner, cancel, resume, lower quantity, early renewal, mark a service delivered | `partner_billing` | payment is verified and approved by two other people |
| Partner: read, preview, cancel request, resume | the billed partner themself; staff 403 | — |
| Partner: order, early renewal | closed (`PARTNER_ADDONS_SELF_SERVICE` off) | — |

No administrator, including a super-administrator, can approve their own request.

## 20. Files

Backend, 17 files (+2,066 −178 against the P4b commit): `db/migrations/20270225090000-partner-addons-p4b1.cjs`, `src/shared/partner-addons.mjs`, `src/services/partner-addon-service.mjs`, `functions/partner-addons.mjs`, `src/services/partner-billing-service.mjs`, `src/services/partner-billing-lifecycle.mjs`, `src/shared/partner-billing.mjs`, `src/shared/partner-commercial.mjs`, `src/services/partner-plan-service.mjs`, `src/services/partner-commercial-service.mjs`, `src/services/partner-shadow-service.mjs`, `src/shared/feature-flags.mjs`, `specs/partner-addons.specs.mjs`, `specs/partner-shadow.specs.mjs`, `specs/fixtures/partner-addons-test-catalogue.mjs`, `scripts/partner-addons-test-catalogue.mjs`, `docs/partner-addons-api.md`.

Portal, 12 files (+839 −74): `src/components/commercial/sections-addon-tools.tsx` (new), `sections-addons.tsx`, `sections-insights.tsx`, `sections-revenue.tsx`, `src/lib/partner-addons.ts`, `partner-billing.ts`, `partner-commercial.ts`, `i18n-partner-billing.ts`, `i18n-partner-commercial.ts`, `tests/e2e/partner-addons.spec.ts`, `partner-billing.spec.ts`, `tests/e2e/helpers/partner-commercial-setup.ts`.

Mobile: no file changed.

## 21. Migration

`20270225090000-partner-addons-p4b1.cjs`. Additive. Run up, down and up again on an isolated database without error. Every `isTest = true` check from P4 and P4b remains; the immutability trigger on add-on versions was recreated to cover the three new version fields. `down` removes only what this migration added and must never be run where real commercial records exist. Not run on any production database.

## 22. Test results

All backend runs used an isolated local database (`fitflex_ci_pa_p4b1_1203`, name checked before any write). No test touched the live database.

| Run | Result |
|---|---|
| Backend, whole suite, fresh database, final code | **4,358 passed, 0 failed, 0 skipped** |
| Backend, add-on spec alone (`specs/partner-addons.specs.mjs`) | 24 of 24: 13 from P4b (adapted to the new rules) and 11 new |
| Backend, billing, commercial, shadow and payment-isolation specs | all pass (included in the whole-suite figure) |
| Migration | up, down, up: clean |
| Portal type-check and production build with the three partner switches on | pass |
| Portal browser tests against a real local backend (commercial centre, revenue, add-ons) | **28 passed**, 1 skipped (the switch-off case) |
| Portal browser test with the switches off | 1 passed (the other 22 do not apply and are skipped) |
| Mobile, whole suite, on the release-candidate commit 771ddaf (no mobile code changed) | **4,922 passed, 1 skipped, 0 failed**, the run completed ("All tests passed") |

Honest notes on the runs:

- The first whole-suite backend run of this phase had 1 failure out of 4,356: an older test still expected the featured placements to be registered as "planned". It was updated to "partial" (the change is deliberate, section 8) and the suite was run again from a fresh database.
- The first continuous-integration run of the portal failed in the commercial job: a test I wrote saved an "already has a capability" rule on an add-on and then tried to give that add-on to a test partner whose paid test plan lacks the capability. The refusal was correct behaviour; the test was wrong. It passed when run alone and failed after the billing tests. Fixed in commit 4f5c36e and reproduced as passing locally with every suite in sequence.
- The mobile suite completed in one run this time. The earlier incomplete run is not counted. No device test was done.
- Not run: load or timing tests; the per-product screen-by-screen check (I2-2); an independent security review.

New backend tests (all in `specs/partner-addons.specs.mjs`): catalogue rules and deliverability; free partners and duplicates; caps and concurrency; billing with the subscription; consolidated invoices; changes over time; after an upgrade; simulator; reports and the partner contract; the 27-product catalogue; arrangements and protected commitments.

New browser tests (`tests/e2e/partner-addons.spec.ts`): families and rules in the draft form; "already included" option disabled for a free partner; lower quantity; filters; simulator writes nothing; revenue and adoption with filters; history; rule scopes for a cohort and one partner; phone width on every section. One assertion added to the reversal test for the reconciliation counts.

## 23. Integrity and concurrency tests

- Three simultaneous orders against a cap: one accepted, one instance, one charge.
- Three simultaneous approvals of one payment: one succeeds, one activation (P4b test, still passing).
- Lifecycle runs repeated and run twice at once: one renewal charge.
- Early renewal asked twice: the same charge.
- Loading the test catalogue twice: 27 products, 27 versions.
- Simulator: every `Partner*` table and the audit log have the same row counts before and after.
- Redundancy review run twice: one event, one credit review.
- Reconciliation still balanced after consolidated and part-paid invoices.

## 24. Pull requests and CI

| Pull request | Branch → base | Commits | CI on the final commit | State |
|---|---|---|---|---|
| fahamutech/fitflex-functions#399 | `feat/partner-addons-p4b-1203` → `release-candidate` | 2407583 (P4b), 2d5dcb7 (P4b.1) | Backend Tests: **pass** (15m54s) | **merged** into `release-candidate` 2026-12-03 13:00 UTC (merge commit 40366e4). Not on `main` |
| fahamutech/fitflex-portal#276 | `feat/partner-addons-p4b-1203` → `release-candidate` | a7ad0ca (P4b), 5317486 (P4b.1), 4f5c36e (test fix) | Type-check and build: **pass**. Commercial centre job (real backend, this branch): **pass**. Three general browser shards and the build-flags job: **pass** (all six jobs green on 4f5c36e) | **merged** into `release-candidate` 2026-12-03 16:43 UTC (merge commit 75dce15). Not on `main` |
| fahamutech/fitflex (parent), documents | `docs/p4b1-1203` → `release-candidate` | pull request #154 | documents only | open, not merged |

The portal's commercial job runs against the backend branch of the same name, so it tests this portal with this backend.

Between the portal's CI run and its merge, `release-candidate` gained nine commits from other work (pull requests #274, #275, #277, #278). They merged with this branch without conflict. Before merging I built the combined code and ran the commercial, revenue and add-on browser tests on it against the merged backend: build pass, 28 passed, 1 skipped. The tree that was merged is identical to the tree that was tested. The general browser shards were not re-run on the combination before the merge; the `release-candidate` run after the merge covers them and had not finished when this was written.

Backend `release-candidate` run after the merge (40366e4): success.

Final diffs were read in full before the commits: no unrelated file, no secret, no credential, no personal data; generated files (`next-env.d.ts`, `tsconfig*`) were restored before committing. Nothing was promoted to `main`. No production database or environment was touched.

## 25. Security and privacy

- Partner routes take the billing account from the session; another account's add-on answers 404; staff answer 403; a body naming another partner is ignored.
- The simulator and preview write nothing and are read-only by construction (asserted).
- Failed-observation records hold a feature key and an error text only, never request content.
- No secret, credential, token or personal data is in the code, the fixture, the documents or this report. Screenshots show test accounts.
- The add-on code does not touch payment tables, payouts, settlements, commissions, check-in, AzamPay or user accounts (asserted by a source check).
- The test catalogue loader refuses any database that is not an isolated CI database.
- Self-review against the project's contract, wording and security checklists: every new route goes through the route guard with a named scope or the partner-self check; no hardcoded English in the new screens and no missing wording key; portal types match the backend answers exercised by the browser tests. One robustness finding (BL-40). No independent security review was run in this phase; one is recommended before real invoicing.

## 26. Backlog

Updated in `backlog-2026-12-01.md`. Closed: BL-2, BL-26, BL-27, BL-28, BL-29. In progress: BL-4, BL-7. New: BL-32 proration, BL-33 quantity as one instance, BL-34 failed-observation alert e-mail, BL-35 self-service promotion placement, BL-36 caps register, BL-37 filters on older revenue lists, BL-38 payment for an add-on that can no longer start, BL-39 mobile suite stall (it completed this time; kept open until it is understood), BL-40 date filters on the add-on report answer 503 instead of 400 when malformed (found in my own review after the code was frozen).

## 27. Outstanding decisions

The register is in the traceability document (section 5, D-1 to D-24, and section 9, D-25 to D-27). The ones that block publishing any commercial product:

| # | Decision |
|---|---|
| D-1 | Member engagement tools: three benefits or one bundle |
| D-2 | Featured placements: staff-delivered service now, or wait for self-service |
| D-3 | What "advanced" analytics and reports add beyond what exists |
| D-4 | Campaign packs: monthly allowance first, or wait for consumption (P4c) |
| D-6 | Vendor tool add-ons while the vendor switches are off in production |
| D-7, D-8 | Five capability placements and the communication allowances from P3 |
| D-9 | The full list of system caps |
| D-10, D-11, D-15, D-19 | Defaults built in this phase, to confirm |
| D-17 | Metric definitions |
| D-24 | Price ladder: add-ons versus the next plan |
| D-25, D-26, D-27 | New in this phase |

## 28. Legal and tax dependencies

Unchanged and all still open: tax treatment and fiscal receipts (BL-14); partner subscription agreement, refund and cancellation terms, including add-ons, proration and unused value (BL-15); real invoice numbering (BL-16); retention (BL-19); partner privacy notice for usage analysis (BL-9). Legal texts are drafts pending Tanzanian counsel. Swahili for every new admin string is the English text pending native review (BL-6); no translation was written.

## 29. Risk register

| Risk | Level | Mitigation |
|---|---|---|
| The benefit rule makes most of the proposed catalogue unsellable to free partners today | Expected | It is the instruction; products become sellable when partners are on plans with limits. Decision D-26 |
| A payment approved for an add-on that can no longer start | Low | Activation fails safely and shows in reconciliation as paid, not applied; remedy by approved credit (D-10, BL-38) |
| Add-ons moved to a new subscription after an upgrade run to the new period end without a charge | Low, test only | Recorded as an event; needs proration to change (D-25, BL-32) |
| Only one system cap is registered | Medium before any plan with limits | BL-36 |
| A lower quantity takes effect at the first lifecycle run after the period begins, not at the exact second | Low | Daily run; documented |
| Report "collected by source" excludes part-paid invoices | Low | Shown as its own figure; documented definition |
| Self-service switch set by mistake | Low | Off by default, needs three other switches, test-only database ceiling still refuses real documents |
| Two earlier-phase defects were found here | — | Fixed and tested; a reminder that the lifecycle needs an independent review before real invoicing |

## 30. Rollback

1. Switches: `PARTNER_ADDONS` off removes every add-on route and the resolver ignores add-ons. They are off everywhere today.
2. Code: revert the two merge commits (portal first, then backend).
3. Database: `knex migrate:down` for `20270225090000` on a database with no real records. On release-candidate databases only test rows exist.

## 31. Estimates

| Item | Estimate |
|---|---|
| P4b.1 as delivered | about 5 working days of equivalent effort |
| P4c (consumption ledger, pack balances, metered add-ons, reconciliation) | 6 to 8 days |
| Proration (after terms are approved) | 3 to 4 days |
| Caps register and remaining filters (BL-36, BL-37) | 1 to 2 days |
| Partner screens for add-ons (P6, portal and app, with the trainer web area) | 8 to 12 days |

## 32. Recommended P4c scope

1. Consumption ledger: append-only, one idempotency key per billable event, written in the transaction of the event it bills, reconcilable against source data. Shadow observations are never read by it.
2. Pack balances on top of the ledger; only then may a pack be described as consumable.
3. Metered add-ons: rating, period close, invoice lines with their source identity, dispute and correction path.
4. Reconciliation views for usage, and the tests that prove nothing is billed twice.
5. Before starting: decisions D-4 (packs) and D-8 (allowances), and BL-36 (caps).

## 33. Known gaps (standing reminders)

- Trainer and vendor settlement payouts are still made by hand. Nothing in this phase changes commissions, settlements or payouts.
- Legal texts are drafts pending Tanzanian counsel. No tax position is assumed.
- Every partner monetisation switch is off. AzamPay is sandbox only and is not used by partner billing.
- No device check was done; partner screens do not exist yet.

## 34. Stop

P4b.1 stops here. P4c will not be started without your explicit authorisation.
