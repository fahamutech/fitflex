# Partner Monetisation — P4c completion report (usage-based monetisation)

Date: 2026-12-13. Phase: P4c. **P5 has not been started** and waits for your explicit authorisation.

Everything here is test-only, behind switches that are off, and non-enforcing. No real partner was charged, invoiced,
topped up, refunded or restricted. Nothing was promoted to `main` and nothing was deployed. No AzamPay, commission,
settlement, payout, check-in or `src/auth` code changed.

Related documents (same folder): `p4c-reconciliation-2026-12-12.md` (receipt, contradictions, decision register, written
before building), `p4c-traceability-2026-12-13.md` (53 acceptance criteria and the required tests, with evidence),
`backlog-2026-12-01.md`. Backend design and API: `fitflex-functions/docs/partner-usage-api.md`.

**Status update 2026-12-15** (section 37 has the detail): P4c is complete and merged into `release-candidate` in all three
repositories (functions#411, portal#305, docs fitflex#167). It is **not on `main`** and not deployed: the fix-only
Release 1 to `main` on 2026-12-15 left it out on purpose. Putting P4c on `main` needs your explicit go-ahead; P5 needs
your explicit authorisation. Nothing in P4c has changed since the merge.

How to read this report: **Implemented** = built, tested, switched off. **Test-only configuration** = exists only in
tests (no real rate, allowance or pack anywhere). **Future** = designed, not built. **Undecided** = waits for you.

---

## 1. Confirmation of the four instructions

All four P4c instructions were received in full on 2026-12-12 and acknowledged one by one: (1) closure, decisions and
scope; (2) metering and consumption architecture; (3) rating, billing and commercial administration; (4) execution
authorisation. Contradictions between them (C-1 to C-8) and gaps (M-1 to M-6) are in the reconciliation document with
the resolution used. You answered the three blocking decisions on 2026-12-12 (section 3).

## 2. P4b.1 closure verification

| Item | State |
|---|---|
| functions#399, portal#276, fitflex#154 | Merged into `release-candidate` 2026-12-03; #399 and #276 on `main` since the #402 / #292 promotions |
| Post-merge CI | Functions and portal `release-candidate` green on and after the merges (portal: all six jobs, including the three browser shards) |
| Portal–backend compatibility | The portal "commercial" CI job runs the portal against a real backend; green since |
| Mandatory remediation (I1 §2) | Done as slice 0, first commit of the backend pull request: BL-36 caps register, BL-38 paid-but-unapplied workflow, BL-40 date validation, overrides vs add-ons, observation-failure sanitisation, plus BL-34 alert and BL-37 filters |

BL-38 as specified: each case shows financial status (paid) and fulfilment status (not applied / applied / given another
way / credited) separately, the failure reason as a short code, a fresh revalidation (read-only), and three resolutions,
each an approved request by a second person: retry (offered only if the revalidation passes), an approved alternative
(with a reference), or an account credit (at most the amount paid, once per payment, enforced by a unique key). Payment
history is never edited. Nothing is refunded automatically.

## 3. Decision register

Every earlier decision (D-1 to D-27) with its exact wording and current implementation is in the reconciliation
document §6. Changes since then:

| # | Status now |
|---|---|
| D-4 Promotional campaign packs | Still **not consumable**. Campaign consumption is now reliably recorded (`comms.campaign` meter, implemented, not billable), so the remaining question is commercial: whether campaigns should ever be counted against a pack |
| D-8 Communication allowance numbers | Mechanism built (by plan, add-on, arrangement, cohort or account; per meter = channel; per month or once). **Numbers undecided**: test fixtures only |
| D-9 Operational caps | Done (BL-36): register in `src/shared/operational-caps.mjs`, checked by tests against the registry and the code |
| D-10 Paid add-on that can no longer activate | Done as specified by I1 §2 (BL-38, section 2) |
| D-24 Add-ons versus the next plan | Built: the add-on simulator compares the plan plus recurring add-ons with the next buyable tier and marks the basket "uneconomic" when the next tier costs the same or less and covers everything. Staff only; never shown to partners as an upgrade prompt |
| D-11, D-15, D-19, D-25, D-26, D-27 | **Still open, not approved**. Built defaults unchanged (see reconciliation §6). None blocks P4c. I have not treated any of them as approved |
| D-5, D-7, D-12, D-13, D-14, D-16, D-17, D-18, D-20, D-23 | Open, not material |
| P4C-D1 | Decided 2026-12-12: unlimited on the operational default (Free) plans for meters they do not mention; zero elsewhere unless set. Built |
| P4C-D2 | Decided 2026-12-12: an administrator records the partner's written authorisation (reference, cap, expiry ≤ 1 year), a second person approves; partner route behind the self-service switch (off). Built |
| P4C-D3 | Decided 2026-12-12: a message is consumed when the provider accepts it; undelivered ones are reported. Built |

New questions raised by P4c (none blocks this phase):

| # | Question | Default built |
|---|---|---|
| P4C-Q1 | Should budgets compare amounts with or without tax? | With tax (gross), per budget (`includesTax`) |
| P4C-Q2 | Reconciliation window after month end | 3 days (billing policy `usageReconciliationWindowDays`) |
| P4C-Q3 | Retention of usage records | Indefinite until counsel sets a period (BL-19) |
| P4C-Q4 | Reservation lifetime | 15 minutes per meter version |

## 4. Requirements traceability

`p4c-traceability-2026-12-13.md`: all 53 acceptance criteria with the test or rule that meets each, and the 29 required
targeted tests. Criteria that depend on runs (41, 47–49, 51) are answered in sections 24 and 29 here.

## 5. Meter candidate assessment

Twelve candidates, assessed against the code on `release-candidate` 60ec4e4. All twelve are seeded by the migration with
version 1 approved and **not billable**.

| Meter | Partner | Implementation | Source and completion rule | Why |
|---|---|---|---|---|
| `comms.sms` | gym | implemented | `CommunicationMessage` (sms), provider accepted (P4C-D3) | Durable, uniquely identified row written with the send; Beem delivery reports reconciled |
| `comms.whatsapp` | gym | implemented | `CommunicationMessage` (whatsapp), provider accepted | Same; the Meta production connection is not set up (BL-46) |
| `comms.push_promotional` | gym | implemented | marketing push / in-app, sent | Same row; no provider cost |
| `comms.campaign` | gym | implemented | `CommunicationCampaign` (marketing), sent | One per campaign |
| `vendor.bulk_import_rows` | vendor | implemented | `VendorImportRow` applied | Durable rows; vendor tools are off in production |
| `services.completed` | all | implemented | add-on fulfilment delivered | Record of delivery only: the service is paid when bought; billing it again would charge twice (C-2) |
| `promo.impressions` | all | unreliable | client-reported, capped per session | Not verifiable: can never be billable |
| `promo.clicks` | all | unreliable | client-reported | Same |
| `reports.premium` | all | synthetic | none exists | Existing reports are the partner's own data and are never metered (C-1) |
| `ai.operations` | all | synthetic | none exists | No AI operation exists |
| `api.premium_calls` | all | synthetic | API clients exist only for event organisers | Not a partner type (C-5) |
| `promo.listing_days` | all | synthetic | no listing-duration record | |

## 6. Implemented versus planned meters

Implemented (real adapter, switched off): 6. Unreliable (never billable): 2. Synthetic (test events only, never billable): 4.
Making any meter billable needs a new version marked billable (implemented only, refused otherwise by the database), a
second person's approval, a rate, and an allowance or authorisation. Never metered at all (refused as
`essential_operation`): authentication, security, KYC, check-in, order fulfilment, settlement, refunds, payments, own-data access.

## 7. Operational caps register

`src/shared/operational-caps.mjs`. Ten registry capabilities (one has a system maximum: gym photographs 10; nine were
searched and have none, so their limits are purely commercial) and nine operation caps (SMS length 306 characters, 100
recipients per provider request, 12 delivery checks, 2 marketing campaigns per member per week, 100 training plans per
trainer, partner photo 15 MB / 50 megapixels, logo 4,000 px, 1,000,000 stock units per import row). Each entry names the
constant that enforces it; a test fails if the register and the code disagree. No cap was raised.

## 8. Architecture and ERD

The ERD, ledger, allocation, packs, rating, periods, spending controls, reconciliation, disputes, reporting and routes are
in `fitflex-functions/docs/partner-usage-api.md`. In short:

```
source row (message, campaign, import row, service)  ──adapter (cursor, 10-min overlap)──▶  PartnerUsageEvent (append-only, unique key)
                                                                                                │ allocate (advisory lock per account+meter)
                                                         unlimited / allowance / pack / overage / exception  ◀┘
                                                                                                │ overage only
                                                               PartnerUsageRating (rate in force, half-up) ──period close──▶ PartnerCharge (source usage) ──▶ draft PartnerInvoice (P4)
```

It reuses billing accounts, arrangements, the plan and add-on versions, `PartnerCharge`, `PartnerInvoice`, payment
verification, the two-person request engine and the billing audit log. There is no second payment engine: a usage
charge is paid like any other P4 test invoice.

## 9. Consumption event lifecycle

`attempted → pending_confirmation → verified | non_billable`, then derived stages `eligible` (funded), `rated`,
`disputed`, `corrected`, `invoiced`. The database allows status to move forward only and the confirmation time to be set
once. Failed, refused, unauthorised or platform-error operations are `non_billable` and are never funded. Provider cost,
when known, is stored on the event, separately from the price.

## 10. Allowance allocation rules

Order: allowances (lowest priority number first; plan version, add-on version, arrangement, cohort, account), then packs
(earliest expiry first, then earliest start, then id), then authorised overage (limited by the authorisation's remaining
cap), then an exception (never charged). Unlimited (P4C-D1 or an unlimited allowance) funds everything. Example from the
tests: 20 units with 2 allowance left, three packs of 5 and an overage cover of TZS 70 at TZS 35 → allowance 2, packs 5+5+5,
overage 2, exception 1.

## 11. Pack balance lifecycle

A consumption pack is an add-on of kind `consumption_pack`. Bought: the pack row is created only when the add-on activates
after a verified and approved payment. Complimentary: by an approved `addon_grant`, no charge. Balance = bought +
complimentary + corrections − consumed − reserved − expired (database `CHECK` ≥ 0). Reserve → confirm or release, each
idempotent by key; an expired reservation is released by the job. A pack expires at its end date; carry-forward is
`none` or `next_pack` per version. Every movement is an append-only pack event. Warnings at 50/80/100 % used are recorded.
No automatic purchase or top-up exists.

## 12. Rating models and examples

Built: per unit, allowance + overage, prepaid packs. Designed only (refused as `rating_model_not_built`): graduated,
volume, minimum commitment, channel, time of day, bundled allowance, contracted rate (BL-44).

Owner's fixture (test configuration only): 200 units a month included, overage TZS 35 a unit, pack 500 = TZS 15,000,
pack 250 = TZS 8,000, postpaid overage off, automatic top-up off.

| Case | Result |
|---|---|
| 230 units in a month on the fixture plan, overage authorised | 200 from allowance; 30 × 35 = TZS 1,050 rated |
| Same, with a 500-unit pack held | 200 allowance, 30 pack; nothing rated (the pack was paid when bought) |
| Rate changed from 35 to 40 on the 15th | Units before the 15th stay at 35; later units at 40; one charge line per rate version at close |
| Fee exemption on the account | Overage rated with 100 % discount: TZS 0 charged; the usage stays in the ledger |
| 30 % discount | 10 units × 35 = 350 rated, 30 % discount applied on the charge |

Money is integer TZS; quantities are thousandths; `quantity × unit price` is rounded half-up once per rating.

## 13. Spending control examples

| Control | Example |
|---|---|
| Overage authorisation | Partner letter "PU-001", cap TZS 350, expires in 30 days: 10 units of overage at 35 are funded; the 11th becomes an exception, not a charge |
| Budget | Budget TZS 100 on a meter at TZS 10 a unit; 16 units used at once (8 at a time): warnings at 50, 80 and 100 % recorded once each; all 16 operations ran |
| Maximum exposure | Preview verdict `over_budget_would_warn` when unpaid usage would pass it; nothing is blocked |
| Preview | "5 units now" → funding plan, rate, net amount, budget effect; writes nothing |

## 14. Consolidated usage invoice example

Month closed for a trainer with 10 rated units (4 + 6) at TZS 35 and 3 disputed units: one `PartnerCharge` (source
`usage`, key `usage:<period>:<meter>:<rate version>`, quantity 10, unit price 35) joined to the account's open draft
invoice; the disputed 3 units held and not invoiced; closing again changes nothing. An issued invoice is never added to.

## 15. Late-event example

An event for November recorded on 5 December after November closed goes to the December period, marked late, with
`belongsToMonth = 2026-11`; it shows as "Late: belongs to 2026-11" in the ledger and in the "Late" report figure. The
closed November period is not touched (the database refuses it).

## 16. Dispute and correction examples

| Case | Result |
|---|---|
| Dispute on uninvoiced overage | Ratings held; accepted for 3 units → a negative correction event of −3 pointing at the original; overage re-rated; original untouched |
| Dispute on pack-funded usage | Accepted → the pack's units are given back (pack event `corrected`) |
| Dispute on invoiced usage | Accepted → one account credit (`PartnerCreditEntry`, source `usage_correction`, unique per dispute); a second attempt is refused `already_credited`; never a cash refund |
| Rejected | Holds released; nothing else changes |

## 17. Reconciliation examples

One exception per difference, idempotent: a verified event with no allocation (`unallocated`); allocations that do not add
up to the event (`quantity_mismatch`); overage with no rating (`unrated`); a rating at a price other than its rate
version (`price_mismatch`); two charges for one period/meter/rate (`duplicate_charge`); a source row without a ledger
entry and the reverse (adapters on); a message accepted but never delivered (`undelivered_message`, reported under
P4C-D3); a paid pack not applied; a dispute open more than 7 days. Resolving one records a reason and changes no
financial record.

## 18. Permission matrix

| Action | Scope |
|---|---|
| Read the Usage Centre and reports | `partner_finance_view`, `partner_billing`, `partner_billing_verify`, `partner_billing_approve`, `partner_finance_adjust`, `partner_finance_approve`, `partner_commercial`, `partner_commercial_approve` |
| Create meters, draft meter versions | `partner_commercial` |
| Request meter publish/retire, rates, allowances | `partner_commercial` (maker); `partner_commercial_approve` (a different person) |
| Request overage authorisations, budgets, dispute decisions, BL-38 resolutions | `partner_finance_adjust` / `partner_billing` (maker); `partner_finance_approve` (a different person) |
| Reservations, synthetic events, confirmations, periods, reconciliation, exceptions, raising disputes | `partner_billing` |
| Partner routes | The signed-in gym owner, trainer or vendor, own billing account only; staff refused |

Nobody, including a super-admin, approves their own request.

## 19. API documentation

`fitflex-functions/docs/partner-usage-api.md` (routes, payloads, errors). 30 HTTP routes in `functions/partner-usage.mjs`
plus the hourly cron `partnerUsageJob`; BL-38 routes in `functions/partner-billing.mjs`.

## 20–22. Screenshots

In `screens/p4c/` (test accounts and test data only): `usage-overview.png` (overview and the report figures with their
definitions: reporting), `usage-meters.png` (meter registry: administration), `usage-ledger.png` (consumption ledger),
`usage-reconciliation.png` (reconciliation), `usage-phone.png` (phone width, read-only person),
`49-addons-simulator.png` (add-on simulator with the next-tier comparison). No separate screenshot of the rating
preview: it is exercised by the e2e test (section 25).

## 23. Files and migration

Backend (fitflex-functions): new `db/migrations/20270226090000-partner-unapplied-p4c0.cjs`,
`db/migrations/20270226090100-partner-usage-p4c.cjs`, `src/services/partner-usage-service.mjs`,
`src/shared/partner-usage.mjs`, `src/shared/operational-caps.mjs`, `src/shared/date-filters.mjs`,
`src/shared/safe-error.mjs`, `functions/partner-usage.mjs`, `docs/partner-usage-api.md`, `specs/partner-usage.specs.mjs`,
`specs/operational-caps.specs.mjs`; changed: billing, lifecycle, add-on and shadow services, `src/shared/partner-billing.mjs`,
`partner-addons.mjs`, `partner-commercial.mjs`, `feature-flags.mjs`, `src/bootstrap/services.mjs`,
`functions/partner-billing.mjs`, `functions/partner-shadow.mjs`, and five existing spec files.

Portal (fitflex-portal): new `src/components/commercial/sections-usage.tsx`, `src/lib/partner-usage.ts`,
`src/lib/i18n-partner-usage.ts`, `tests/e2e/partner-usage.spec.ts`; changed `sections-revenue.tsx` (Usage tab, BL-38
queue), `flags.ts` (`PARTNER_USAGE_ADMIN`), `i18n.ts`, `playwright.config.ts`, `playwright.partner-commercial.config.ts`,
the commercial e2e set-up.

Migrations are additive: 1 new table for BL-38, 16 for usage, wider check constraints (add-on kind
`consumption_pack`, 9 request kinds), 12 seeded meters, guards for meter versions, rates, events and periods. Full
`up → down → up` verified on a fresh database. Down drops only what these migrations created.

## 24. Automated regression results

| Run | Result |
|---|---|
| Backend full suite, fresh isolated CI database (2026-12-13) | 4,405 tests: 4,398 passed, 7 failed. All 7 fixed afterwards (section 31) |
| The 7 affected backend spec files re-run on a recreated database | 122 / 122 passed |
| Migrations `up → rollback --all → up` on a fresh database | Clean (175 migrations) |
| Backend CI on functions#411 (whole suite on GitHub) | Passed (11 min 31 s) |
| Portal commercial e2e (commercial, billing, add-ons, usage) against the P4c backend, fresh database | 33 passed, 1 skipped (the flag-off case, run by the general suite). Two earlier runs failed: one reused the previous run's database; one hit a race in an existing test (fixed: the partner is picked by name) |
| Portal production build, all partner switches on | Passed |
| Portal type check | Passed |
| Portal CI on portal#305 | All six jobs passed: type-check and build, three browser shards, build-flag browser run, commercial centre against the real backend |
| Mobile | **Not re-run.** P4c changes no mobile code; last whole-suite run on release-candidate: 4,922 passed, 1 skipped (BL-39: run in two parts) |

## 25. Usage Management Centre in test mode

Exercised by `tests/e2e/partner-usage.spec.ts` on a real backend and database with the usage and synthetic switches
on: the 12 seeded meters shown as not billable; a meter created and its version drafted by one person; the maker's own
approval refused; a second person's approval puts the version in force; three synthetic events for a test trainer shown
in the ledger with the partner, idempotent on retry; a dispute raised and listed; rating preview and reconciliation
leave no charge; the paid-not-applied queue shown; a read-only finance person sees no action buttons at 390 px wide.

Screenshots (`screens/p4c/`) were taken in that run. The ledger screenshot shows the stage label "Funded" for events
paid from an exception; the label was renamed **"Allocated"** after the screenshot (the "Funded by" column gives the
real source), so the screen now reads "Allocated".

## 26. Performance results

Workload (documented in the spec): 1,000 events for one account and meter, ingested and allocated 8 at a time on one
machine (MacBook, local Postgres, pool max 10), then one period closed. Result on 2026-12-13: ingest and allocate 30.0 s (about 33 events a second, 30 ms each), period close 0.14 s. An earlier run on the same machine took about 18 s.
Limitations: single machine, one account (the worst case for the per-account lock), no network latency; BL-41 (one extra
pooled connection per usage transaction) caps useful concurrency at about 8 per process.

## 27. Concurrency results

| Test | Result |
|---|---|
| Same source event 20 times, 8 at once, and again later | 1 ledger row, 1 allocation |
| 25 uses, 8 at a time, across two service instances, against a 10-unit pack | exactly 10 consumed, 15 to overage/exception, balance never negative |
| Reservations with the same key at once | one reservation |
| 16 uses at once against a budget | warnings 50/80/100 written once each |
| Adapter re-run after a lost cursor, and a second instance | no new ledger rows |

## 28. Financial integrity assessment

Append-only ledger, allocations, pack events (database guards); deterministic keys from source event to charge;
advisory lock per account and meter; balance `CHECK`; rates and approved versions immutable; closed periods immutable;
usage charges only through the P4 engine onto draft invoices; issued invoices immutable; corrections as new rows and at
most one credit; disputed and unreconciled usage held; `isTest = true` on every row; `actualRevenueTzs` always 0. Residual
risks in section 32.

## 29. Security and privacy assessment

No message text, title, body, payload, provider response, credentials, medical or training detail is stored in usage
records: the ledger has ids, codes and quantities only (tested). Failure reasons are short codes (tested in shadow and
billing). Every admin route needs an admin with a listed scope; partner routes resolve the caller's own account and answer
404 for anyone else's event. No new secret, no new external call.

## 30. Pull requests and CI

| Repository | Pull request | State |
|---|---|---|
| fitflex-functions | fahamutech/fitflex-functions#411 (slice 0 195eb78 + P4c f126b21) | CI passed; **merged into `release-candidate`** 2026-12-13 (1f134cc) |
| fitflex-portal | fahamutech/fitflex-portal#305 (cad8e26) | CI passed (all six jobs, incl. the commercial centre against backend `release-candidate` with P4c); **merged into `release-candidate`** 2026-12-13 (83fe351) |
| fitflex (docs) | fahamutech/fitflex#167 (9d724b5, 1cb926b) | **Merged into `release-candidate`** 2026-12-13 (d19f059) |

Nothing on `main`. Nothing deployed.

## 31. Known defects

None open in P4c code. Found and fixed during the full run: usage read routes listed scopes as a spread array, which the
scope-registry test cannot read (now literals); the add-on vs next-tier comparison counted the base plan twice and used
the partner's own plan rank instead of the previewed plan's (fixed, tested). Two older specs asserted that no usage
table exists; they now assert that nothing writes to them and that no shadow observation becomes usage.

Found after the merge: the slice-0 test "failed observations at the alert level" (BL-34) failed now and then. The test
before it records four failures without waiting for them; the last could land after its clean-up, so the next test
counted three instead of two. Test only, no application defect. Fixed by fahamutech/fitflex-functions#414 (merged into
`release-candidate` 2026-12-13, 476bc5a; 8 of 8 passes with the race forced). #414 is not on `main` because it needs the
P4c code.

## 32. Updated backlog and risk register

Backlog: BL-34, BL-36, BL-37, BL-38, BL-40 done; BL-41 to BL-49 added (connection per usage transaction, warnings not
sent, provider cost table, unbuilt rating models, partner screens, Meta connection, unverifiable impressions, direct
recording unused, account picker).

| Risk | Likelihood | Effect | Mitigation |
|---|---|---|---|
| Adapters switched on with real volume before BL-41 | Low (off) | Slower allocation under load | Fix BL-41 first; job runs adapters sequentially |
| A meter made billable without provider cost | Medium | Price below cost | BL-43 before any message meter is billable |
| Free plan change removes P4C-D1 "unlimited" | Low | Free partners' usage becomes exceptions | Any plan version change is a reviewed request; test asserts P4C-D1 |
| Partners misunderstand pack expiry | Medium (when live) | Disputes | Expiry and carry-forward shown per pack; counsel and P6 copy |
| Swahili text unreviewed | Certain | Staff screens in English | Native review (portal convention: English shown until reviewed) |

## 33. Legal and tax dependencies

Unchanged and still open: tax treatment and fiscal receipts (BL-14), invoice numbering (BL-16), retention (BL-19),
consumer terms for packs, expiry and overage authorisation (counsel), written-authorisation wording (P4C-D2). Legal texts
are drafts pending Tanzanian counsel.

## 34. Rollback and data preservation

Switch `PARTNER_USAGE` off: every usage route answers 404 and the job does nothing; the portal tab is hidden unless the
build sets `NEXT_PUBLIC_PARTNER_USAGE`. All rows are test rows; the down migrations drop only P4c tables and restore the
earlier check constraints. Rolling back the portal does not need the backend rolled back, and the reverse. Nothing in
production holds usage data.

## 35. Revised remaining estimates

| Phase | Estimate |
|---|---|
| P5 (as recommended below) | 3–4 working sessions |
| P6 partner screens (usage, packs, warnings, authorisations) | 4–6 sessions, after counsel text |
| Before any live usage charge | BL-41, BL-43, counsel, tax, owner decisions on numbers, live payment collection decision |

## 36. Recommended P5 scope

To be authorised by you; nothing started. Recommendation: (1) the decisions still open (D-11, D-15, D-19, D-25, D-26,
D-27, allowance numbers D-8); (2) BL-41 and BL-43; (3) a live read-only shadow of usage on real (test-data) production sources
with the adapters on and nothing billable, to measure volumes and reconciliation quality before any price is set;
(4) a provider-cost table and margin report. Partner screens stay in P6.

## 37. Status refresh, 2026-12-15

| Item | State |
|---|---|
| functions `release-candidate` | Contains P4c (1f134cc). CI on the merge commit: passed. Eight later merges by other work (gym directory, AzamPay slow reply, owner counters, #414); none touches the usage service, routes or P4c migrations. Every completed CI run since: passed. The newest head (45f9636) was still running at the time of writing |
| portal `release-candidate` | Contains P4c (83fe351). CI on the merge commit: passed. Later merges (gym directory, Phase 2B fixes, organiser and trainer fixes) touch no usage screen or usage client. Two later runs failed one browser test each, both outside P4c (events reward-desk ledger, the known flake BL-31; member-portal activity); runs after them passed |
| parent `release-candidate` | Contains the P4c documents (d19f059) |
| `main`, all three repositories | **P4c not included.** Release 1 (functions#420 3a77322, portal#327 b35e5d1, parent fitflex#179) promoted fixes only, on 2026-12-15 |
| Production | Nothing deployed from P4c. No P4c migration has run on production. Every usage switch off |
| Release plan | The RC-to-main plan of 2026-12-14 lists P4c as Release 2, Group B, with the gate "owner go-ahead to put P4c on `main`" still open. Release 2 also carries the gym-directory work and the shared gates there (back-up, migrations in order, switches confirmed off, full CI on the exact head) |

### What is pending

| # | Item | Who |
|---|---|---|
| 1 | Review this report and accept P4c (or list changes) | You |
| 2 | Go-ahead to put P4c on `main` (Release 2, Group B). Two migrations (`20270226090000-partner-unapplied-p4c0`, `20270226090100-partner-usage-p4c`) would then run on production; all switches stay off | You |
| 3 | Open decisions: D-11, D-15, D-19, D-25, D-26, D-27; allowance numbers (D-8); campaign packs (D-4); new questions P4C-Q1 to Q4 (section 3) | You |
| 4 | Native Swahili review of the Usage Centre strings (English placeholders today) | Native reviewer |
| 5 | Counsel: pack expiry, overage authorisation wording, retention (BL-19); tax and invoice numbering (BL-14, BL-16) | Counsel / accountant |
| 6 | Before any meter can be billable: BL-41 (one extra connection per usage transaction) and BL-43 (provider cost table) | Build, after your go-ahead |
| 7 | Not verified: a live (production) run of anything in P4c. Mobile suite not re-run (no mobile change) | — |

### What is next

1. Nothing proceeds without you. P5 is not started.
2. If you accept P4c: say whether it joins Release 2 (to `main`) now or waits.
3. If you authorise P5: the recommendation is section 36 (decisions, BL-41 and BL-43, a read-only shadow of real usage
   volumes with nothing billable, provider costs and margin). Partner screens stay in P6.

## Standing reminders

Trainer and vendor settlement payouts are still made by hand. Legal texts are drafts pending Tanzanian counsel. Every
monetisation switch is off in production. AzamPay is on sandbox.
