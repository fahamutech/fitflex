# Partner Monetisation — P3 Completion Report (Shadow Enforcement and Commercial Intelligence)

Date: 2026-12-01

**State: built, tested and pushed to feature branches with pull requests open into `release-candidate`. Nothing is merged, nothing is on `main`, nothing is deployed, no flag is set. No production database or server was touched. Nothing charges a partner, nothing restricts one, and no billable usage exists.**

Labels: **[EXISTING]** before P3 · **[NEW]** built in P3 · **[FUTURE]** proposed, not built.

---

## 1. P2 remediation and pull request status

| Item | Result |
|---|---|
| Diff review against scope | Backend and portal P2 diffs reviewed before commit; only commercial files plus additive edits to wiring, flags, scopes, nav, i18n and the Users page. |
| Secrets, credentials, local configuration | None committed (checked file names and added lines on every commit). |
| Reconciled with release-candidate | Both branches merged with the latest release-candidate, no conflicts. |
| Migration ids unique | `20270221090000` (P2) and `20270222090000` (P3) are unique on release-candidate. |
| Backend / portal compatibility | Portal branches carry the same name as their backend branches; the CI job pairs them and runs the portal against that backend. |
| Tests after reconciliation | P2 backend full suite 4284 / 4284; P2 CI green on both pull requests. |
| Records kept on roll-back | Roll-back is "switch the module off"; the migrations' `down` is documented as never to be run where real commercial records exist. Decided requests, events and approved plan versions cannot be edited or deleted (database triggers). |

**Governance corrections (your section 2), all in P2's pull requests:**

- **2.1 Registry approval.** A new feature is always *planned* and *not covered by "everything"*. What a feature grants (covered by "everything", default limit, built or planned, retired, partner types, dependencies) changes only through an approved `feature_change` request. Names and descriptions stay single-person and audited. A feature named by a plan version in force cannot be withdrawn (`feature_in_use`).
- **2.2 Protected commitments.** An override below what a live protected arrangement promises is **refused** (`409 protected_commitment`, with what was promised and where). Approval cannot waive it. Changing the promise is `arrangement_amend`: a supporting document, an effective date and a second person; the earlier terms are kept. Ending a protected arrangement or leaving a protected cohort also needs a document.
- **2.3 Usability.** Registry-backed searchable pickers replace typed keys; approvals show readable before-and-after values, the partner's name and partners affected; cohort editing; a request-based default-plan change; conflicts explained before approval.
- No administrator, super-admin included, can decide their own request (service and database).

**Pull requests (all open, none merged):**

| PR | Contents | CI |
|---|---|---|
| [fitflex-functions#395](https://github.com/fahamutech/fitflex-functions/pull/395) | P2 backend + governance | Backend tests pass |
| [fitflex-portal#266](https://github.com/fahamutech/fitflex-portal/pull/266) | P2 portal + CI job | All six checks pass, including the new commercial job and every existing build-flag suite |
| [fitflex-functions#397](https://github.com/fahamutech/fitflex-functions/pull/397) | P3 backend, stacked on #395 | Backend tests pass |
| [fitflex-portal#269](https://github.com/fahamutech/fitflex-portal/pull/269) | P3 portal, stacked on #266 | All six checks pass |

**Merge order:** functions#395 → portal#266 → functions#397 → portal#269. The P3 pull requests show P2's commits until P2 is merged.

---

## 2. CI workflow changes

`fitflex-portal/.github/workflows/portal-checks.yml` (authorised by you on 2026-11-30):

- New job **"Playwright e2e (commercial centre, real backend)"**: Postgres service, a backend checked out from the fitflex-functions branch with the **same name** as the portal branch when one exists (otherwise release-candidate), `PARTNER_PLANS`, `PARTNER_COMMERCIAL` and (P3) `PARTNER_PLANS_ENFORCE=shadow` on, test accounts seeded by the suite itself. If the backend in use has no commercial routes yet the job is skipped with a warning rather than failed.
- The flag-off suite joined the existing build-flag job.
- No deploy workflow was changed.

Result on portal#266: type-check and build, three e2e shards, build-flag suites (all 15 runs), commercial job: all pass.

---

## 3. P3 implementation summary [NEW]

- **Traceability matrix** for the D-2 catalogue: `traceability-matrix-2026-12-01.md`.
- **Registry:** 48 entries (was 25). Limits say whether they count *stock* or *flow*; five capabilities are marked *never restricted*; ten proposed capabilities that do not exist are *planned*; three P2 entries with no partner entry point were corrected to *planned*.
- **Operational default plans** are now explicit lists (version 2), giving exactly what "everything" gave.
- **Proposed Basic / Growth / Pro** exist as simulation-only drafts: never offered, cannot be published, cannot be a default.
- **Shadow evaluation:** 35 watchers beside existing partner routes. They run after the response, never change it, and record what a proposed plan would say.
- **Enforcement rules** by scope, approved by two people. Shadow is the most any setting, rule or database row can be.
- **Observation store** with idempotent writes, daily totals, 90-day retention of detail.
- **Commercial dates:** registration, verification, activation, launch, fixed. An unknown date is never replaced by another.
- **Ownership rules (R-11):** commitments review before a billing-owner change; owners with no gym left are kept and listed for review; location use follows the gyms an owner has.
- **Cache:** 30 seconds at most per process, never past a start or end date, cleared on every approved change.
- **Monetisation Insights** in the Commercial Centre: overview, feature adoption, plan impact, revenue estimate, default-plan comparison, CSV export; an Enforcement rules section; commercial dates on the simulator.

Not built, as instructed: charging, invoices, `PaymentRequest` or AzamPay changes, add-on purchases, usage billing, live restrictions, partner-facing prompts, any change to commissions, settlements or payouts.

---

## 4. Architecture and data model

| Table | Status | Purpose |
|---|---|---|
| P1 and P2 tables | [EXISTING] | unchanged in shape; `PartnerFeature` + `limitKind`, `neverGated`; `PartnerPlan` + `purpose` |
| `PartnerEnforcementRule` | [NEW] | scope, mode (`off` / `shadow` only), dates, reason, requester, approver |
| `PartnerShadowObservation` | [NEW] | one row per observed use or attempt; no request content |
| `PartnerShadowDaily` | [NEW] | totals per day, partner, feature, kind, outcome; kept after detail is cleared |
| `PartnerCommercialDate` | [NEW] | approved activation / commercial start date per partner, with history |
| `PartnerAddOn…`, `PartnerCharge`, `PartnerInvoice` | [FUTURE] | add-ons, charges, invoices |

**Evaluation path for a watched request:** route guards and handler run as before → response sent → billing subject resolved from the stored account → effective mode (server ceiling + rules) → plan to measure against (own plan, else proposed Basic) with arrangements, cohorts and overrides applied → count (stock from data, flow from the month's observations) → outcome recorded. Detail: `fitflex-functions/docs/partner-shadow-api.md`.

---

## 5. Feature registry and traceability matrix

Full matrix: `docs/plans/partner-monetisation/traceability-matrix-2026-12-01.md`. Summary:

| Partner type | Built | Planned | Never restricted | Watched entry points |
|---|---|---|---|---|
| Gym | 12 | 4 | 2 | 11 |
| Trainer | 7 | 5 | 1 | 6 |
| Vendor | 13 | 2 | 2 | 18 |

A test asserts every watched key is in the registry and built, every watched route exists, and every watcher is mounted.

Points the matrix raises for you: five capabilities your list did not place (I put them where they take nothing away, to confirm); photographs above the system's cap of 10 per gym; "basic sales reporting" and "multi-branch reporting" have no separate implementation; communication allowances have no numbers; trainers have no web portal at all.

---

## 6. Operational default versus simulated plans

| | Operational default (`free` v2) | Proposals (`sim_basic / growth / pro`) |
|---|---|---|
| Partners on it | all | none |
| Contents | every built capability, unlimited, named | your D-2 lists, built capabilities only |
| Can be published or made default | — | No (service refusal and database check) |
| Price | none | none |

Comparison report (`GET …/insights/default-plans`, Insights → Default plans): for gym, trainer and vendor, version 1 → version 2, **lost: none, gained: none**. A feature registered afterwards resolves to "No" on the default plan (tested).

---

## 7. Files

**Backend (`feat/partner-commercial-p3-1201`, commit 33038a7)** — created: `db/migrations/20270222090000-partner-commercial-shadow.cjs`, `src/services/partner-shadow-service.mjs`, `src/shared/partner-shadow-map.mjs`, `functions/partner-shadow.mjs`, `specs/partner-shadow.specs.mjs`, `docs/partner-shadow-api.md`. Modified: `src/shared/partner-commercial.mjs`, `src/services/partner-plan-service.mjs`, `src/services/partner-commercial-service.mjs`, `src/bootstrap/services.mjs`, and the two earlier partner specs.

**Portal (`feat/partner-commercial-p3-1201`)** — created: `src/components/commercial/sections-insights.tsx`. Modified: `commercial-centre.tsx`, `sections-config.tsx`, `sections-partners.tsx`, `src/lib/partner-commercial.ts`, `src/lib/i18n-partner-commercial.ts`, the Playwright config, setup and spec.

**No existing route file, payment file, auth file or mobile file was changed.**

---

## 8. API

Eight new admin routes under `/admin/partner-commercial` (`/insights/overview`, `/adoption`, `/impact`, `/revenue`, `/observations`, `/default-plans`, `/export`, `/enforcement-rules`) and three new request kinds (`enforcement_rule_set`, `enforcement_rule_end`, `commercial_date_set`). Documented in `docs/partner-shadow-api.md` §9 and §4.

---

## 9. Migration

`20270222090000-partner-commercial-shadow.cjs`, additive: four tables, three columns, widened checks, 23 registry rows, three corrections, version 2 of the three default plans (version 1 closed and kept), nine simulation drafts. Applied, rolled back and re-applied on an isolated database. **On deploy it publishes the explicit default versions; with flags off nothing reads them.** `down` must not be run where real commercial records exist.

---

## 10. Shadow evaluation examples (from the automated tests, test accounts)

| Partner | Feature | Holds / did | Measured against | Outcome |
|---|---|---|---|---|
| Trainer, 3 active clients | Active clients | 3 | proposed Basic (5) | within plan |
| Trainer, 7 active clients | Active clients | 7 | proposed Basic (5) | **would exceed limit** |
| Same trainer, later given their own plan (50) | Active clients | 7 | their own plan (50) | within plan |
| Trainer | Training plan builder | used | proposed Basic | **would restrict** (Growth in the proposal) |
| Trainer with a protected arrangement for the builder | Training plan builder | used | proposed Basic + arrangement | **protected** |
| Trainer | Settlement history | opened | — | never restricted |
| Gym owner, 1 gym then 2 | Gym locations | 1, then 2 | proposed Basic (1) | within plan, then would exceed |
| Staff of two gyms with different owners | Attendance reports | no gym named | — | **unresolved** (no owner is attributed) |
| Same staff, gym named | Attendance reports | — | that gym's billing owner | attributed to the right owner |

In every case the partner's request was answered exactly as before and their real plan was the operational default.

---

## 11. Dashboard screenshots

`docs/plans/partner-monetisation/screens/` (26 files; names kept from P2, new ones numbered on):

| Screen | File |
|---|---|
| Insights — overview | `13-insights-overview.png` |
| Insights — feature adoption | `14-insights-adoption.png` |
| Insights — plan impact | `15-insights-impact.png` |
| Insights — revenue estimate | `16-insights-revenue.png` |
| Insights — default plans | `17-insights-default-plans.png` |
| Enforcement rules | `18-enforcement-rules.png` |
| Commercial dates on the simulator | `19-commercial-dates.png` |
| Readable approvals (P2 remediation) | `08-approvals-readable.png` |
| Registry-backed picker (P2 remediation) | `06-arrangement-feature-picker.png` |
| Override refused for a protected commitment | `07-override-refused-protected.png` |

---

## 12. Revenue simulation example

From the test run (test accounts, **test figures, not FitFlex prices**): gyms; Basic TZS 0, Growth TZS 50,000, Pro TZS 120,000 a month; conversion assumption 50%.

| Plan | Partners it is the lowest fit for | Counted as prospects |
|---|---|---|
| Basic (proposal) | 0 | 0 (a free tier is nobody's subscription) |
| Growth (proposal) | 0 | 0 |
| Pro (proposal) | 1 | 1 |

1 of 2 partners fit none of the plans. Estimated TZS 60,000 a month, TZS 720,000 a year. **Actual revenue: TZS 0.** Each partner is counted once; the prices are stored nowhere; the screen and the data both say it is an estimate and that use is not willingness to pay.

---

## 13. Permissions

| Action | `partner_plans` | `partner_commercial` | `partner_commercial_approve` | `audit` |
|---|---|---|---|---|
| Read insights, rules, observations, exports | Yes | Yes | Yes | No |
| Ask for a rule, a commercial date, a registry change, an amendment | No | Yes | No | No |
| Approve someone else's request | No | No | Yes | No |
| Approve own request | No | No | **No** (super-admins too) | No |
| Read commercial history | Yes | Yes | Yes | Yes |
| Partners and members | none | | | |

---

## 14. Performance and cache

Measured on the isolated database, one vendor, 300 requests per run:

| Measure | Result |
|---|---|
| Resolver, uncached | 8 queries (was about 10 in P2; registry, plan, launch date, account dates and partner rows now load together) |
| Resolver, cached | 0 queries |
| One observation, cache warm | 7 queries, after the response has been sent |
| `GET /vendor/orders`, module off | median 2.4 ms, p95 3.0 ms (second run: 2.0 / 3.7) |
| Same, shadow on | median 1.0 ms, p95 2.2 ms |

The request times are within run-to-run noise: the watcher adds no measurable time to a request because its work happens after the response. 352 requests in the run produced 3 stored observations; the rest were recognised as repeats.

Cache: 30 seconds at most per process; never past a start or end date in the answer; cleared by every approved request and every direct registry or cohort edit in the process that handled it. **Maximum stale window across processes: 30 seconds.** Tested: reuse, expiry, invalidation on approval, and a ten-second promotion not served from the cache after it ended.

Not cached: rule and registry lookups inside an observation (two small queries each time). Acceptable while observation runs after the response; worth caching before real traffic.

---

## 15. Test results

| Run | Result |
|---|---|
| Backend: `specs/partner-shadow.specs.mjs` | 16 / 16 |
| Backend: all partner specs together | 54 / 54 |
| **Backend: full suite, fresh isolated database** | **4300 / 4300, 0 failed, 0 skipped** |
| Portal: commercial centre, flag on, real P3 backend | 14 / 14 |
| Portal: flag off | 1 / 1 |
| Portal: type-check and build | pass |
| CI on functions#397 | Backend tests pass (15m25s) |
| CI on portal#269 | All six checks pass: type-check and build, e2e 1/3, 2/3, 3/3, commercial centre against the real P3 backend, build-flag suites |
| Mobile | no mobile code changed; no mobile test run |

Acceptance criteria:

| # | Criterion | Evidence |
|---|---|---|
| 1 | P2 remediation | Section 1 |
| 2 | Commercial tests in CI | Section 2; job green on portal#266 |
| 3 | Traceability matrix | Separate document |
| 4 | Default entitlements preserved | Comparison report; test "default plans are explicit lists that lose nothing" |
| 5 | Proposals separate from operational defaults | `purpose = simulation`; cannot publish or default (tested) |
| 6 | Every guarded key in the registry | Test "every watched key is registered…" |
| 7 | Security and ACL unchanged | Test "watching changes no response": identical status and body with the module off, shadow and "enforce"; 401 and 403 stay; guard lint specs pass |
| 8 | Correct hypothetical outcomes | Tests in section 10 |
| 9 | Nothing blocked | Same test as 7; `actualRestrictions` always 0 |
| 10 | Partner and gym isolation | Test "gym context…"; P1 and P2 isolation tests |
| 11 | Protected commitments | `protected_commitment` refusal; amendment flow |
| 12 | Billing ownership | Commitments review; owner-without-gyms check; P2 transfer tests |
| 13 | Commercial dates | Test "commercial dates…" |
| 14 | Expired entitlements excluded | P2 expiry tests; cache test with a lapsed promotion |
| 15 | Concurrent limit evaluation | Twelve concurrent repeats store one; stock counted from data |
| 16 | Retries do not inflate use | Same test; idempotency key through HTTP |
| 17 | Reports reconcile | Test "insights reconcile with the observations…" |
| 18 | Cache invalidation and expiry | Test "cache…" |
| 19 | Failures do not disrupt | Test "a broken commercial evaluation never reaches the partner" |
| 20 | Regression | Backend 4300 / 4300; portal CI |
| 21 | No charge, invoice or billable usage | Test "nothing was charged, restricted or made billable" |
| 22 | No production deployment | Nothing merged |

---

## 16. Privacy and security

- An observation holds ids, a feature key, numbers and a verdict. The table has no column that could hold a name, phone, email, amount, body or payload (asserted by a test). No member, customer, health, training or payment data is collected.
- Staff use is attributed to the organisation's billing subject, never to the staff member; unresolved cases are stored against an `unresolved:` marker, not a guessed owner.
- Failure logs carry ids and the feature key only.
- Admin-only access with the existing scopes; partners never see observations or simulations; simulated prices are not stored and not shown to partners.
- Watchers verify the token with the existing function and cannot grant or refuse access.
- Retention: 90 days of detail, then daily totals only.
- Open point for counsel: partners are not yet told that feature use is analysed for commercial planning. Worth a line in the partner privacy notice before `PARTNER_PLANS_ENFORCE=shadow` is set on a live server.

---

## 17. Defects and limitations

| # | Item |
|---|---|
| L-1 | **Not every entry point is watched.** 35 routes cover every built monetisable capability at one main route each. Secondary routes (for example gym staff created through invitations, vendor stock adjustments) are not watched. Stock limits are still right, because they are counted from the data. |
| L-2 | Flow counts are per calendar month of stored observations; with no request key, a partner and feature are counted at most once a minute. |
| L-3 | The plan impact and revenue calculations resolve every partner of a type one by one. Fine for hundreds of partners; needs batching for thousands. |
| L-4 | Activation dates must be entered and approved one partner at a time. There is no bulk tool. |
| L-5 | The portal and mobile screen columns in the matrix come from reading the code, not from running each screen. |
| L-6 | Trainers have no web portal (parity gap PG-1). Not addressed in P3. |
| L-7 | Rule and registry lookups inside an observation are not cached. |
| L-8 | The Enforcement rules screen creates global, partner-type and feature rules; cohort and single-partner rules are available through the API only. |
| L-9 | No Swahili was written; registry names carry `[SW-PENDING]`. |
| L-10 | Design QA was by reviewing the captured screens against the portal design system. |
| L-11 | Not verified: any of this on a deployed server; Flutter web. |

---

## 18. Risk register

| # | Risk | Status |
|---|---|---|
| R-1 | Taking features away from partners | Mitigated: nothing enforced; default = everything, now explicit; proposals cannot be published |
| R-10 | Wildcard default plans | **Closed** in P3 |
| R-11 | Owner-level subscription and gym changes | **Rules implemented** as you set them |
| R-12 | Real partners classified without records | Mitigated; none classified |
| R-15 [NEW] | The proposal would move many partners above Basic (photographs, staff, products) | Visible in Insights → Plan impact; a business decision before any enforcement |
| R-16 [NEW] | Proposed limits above system caps (30 photographs against a cap of 10) | Needs a product change first |
| R-17 [NEW] | Ten proposed capabilities do not exist | Registered as planned; excluded from offers |
| R-18 [NEW] | Shadow observation on a live server before partners are told | Privacy-notice line; counsel |
| R-19 [NEW] | Deploying P3 publishes default-plan version 2 in production | Harmless with flags off; noted for the release |
| R-5, R-6 | VAT, fiscal receipts, subscription terms | Open; before P4 |
| R-3 | AzamPay sandbox only | Open; before P5 |

Standing gaps, unchanged: AzamPay is sandbox-only; trainer and vendor payouts are made by hand; partner legal texts are drafts pending Tanzanian counsel; Swahili awaits native review; these flags are off.

---

## 19. Roll-back and keeping records

1. `PARTNER_PLANS_ENFORCE=off` (or unset): watchers stop writing at once.
2. `PARTNER_PLANS` unset: everything is off. Portal flag unset: the page is not found.
3. Revert application code if needed. Records stay.
4. Never run the migrations' `down` where real commercial records exist.

---

## 20. Estimates

| Phase | Days |
|---|---|
| P1, P2, P3 | done |
| P4 Billing, manual (charges, invoices, notices, lifecycle job, terms) | 8–10 |
| P4b Add-ons · P4c Usage charges | 5–6 · 4–5 |
| P5 AzamPay for plans | 3 |
| P6 Partner screens (portal and app; a trainer web area if wanted: +6–8) | 9–10 |
| P7 Enforcement by cohort, with UAT | 4–5 |
| **Remaining** | **≈ 33–39** (+6–8 with a trainer web area) |

---

## 21. Recommended P4 scope

Still no enforcement; first money path, by hand:

1. `PartnerCharge` and `PartnerInvoice` (numbered, VAT fields, PDF), built from plan, add-on and one-time charges; nothing raised for an account with an exemption or a commitment that says otherwise.
2. Manual payment: invoice → "I have paid" notice → finance confirmation with a second approver, through the existing payment record and approval path, as a new product type.
3. Lifecycle job: trial end, renewal invoice, past due, grace, return to the default plan; reminders.
4. Subscription terms as a new partner agreement, text from counsel.
5. Admin screens for invoices and notices.

Needed first: prices and billing periods (D-3), trial and grace (D-4, D-5), refunds and proration (D-6), VAT and fiscal receipt treatment and the terms (D-12), and your answers to the matrix's open points. Before any live shadow observation: the privacy-notice line.

**Stopped after P3. Awaiting your authorisation for P4, and your word on merging the four pull requests into `release-candidate`.**
