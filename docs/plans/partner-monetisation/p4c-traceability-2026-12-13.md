# Partner Monetisation — P4c traceability (usage-based monetisation)

Date: 2026-12-13. Every item below is TEST-only, behind switches that are off (`PARTNER_USAGE`, `PARTNER_USAGE_ADAPTERS`,
`PARTNER_USAGE_SYNTHETIC` on the server; `NEXT_PUBLIC_PARTNER_USAGE` in the portal build). Nothing charges, invoices,
tops up, refunds or restricts a real partner.

Legend: **Met** = implemented and covered by an automated test named here. **Met (design)** = the requirement is met by a
rule that is in force, but no separate test exercises a case that cannot happen yet. **Partly** = what is missing is said.

Backend tests are in `fitflex-functions/specs/`: `partner-usage.specs.mjs` (U), `partner-addons.specs.mjs` (A),
`partner-billing.specs.mjs` (B), `partner-shadow.specs.mjs` (S), `partner-commercial.specs.mjs` (C), `operational-caps.specs.mjs` (K).
Portal browser tests: `fitflex-portal/tests/e2e/partner-usage.spec.ts` (E).

## 1. Acceptance criteria (Instruction 4 §3)

| # | Criterion | Evidence | Status |
|---|---|---|---|
| 1 | P4b.1 outstanding mandatory closure requirements are satisfied | Slice 0 (commit "P4c slice 0, closing P4b.1"): BL-36 caps register (K); BL-38 paid-but-unapplied cases (B "P4c BL-38 …"); BL-40 malformed dates → 400 (B "P4c BL-40 …"); override vs add-on (A "P4c: an approved override has the last word …"); observation failures keep a code only (S "P4c: a failed observation keeps only a short code …"); BL-34 alert (S "P4c BL-34 …"); BL-37 filters (B "P4c BL-37 …") | Met |
| 2 | The operational caps register is complete for relevant capabilities | `src/shared/operational-caps.mjs`; K "every limit capability in the feature registry is in the caps register …" and "every cap the register cites is the value the code enforces" | Met |
| 3 | Existing Free partner access remains unchanged | U "P4C-D1: on the Free default plan a meter the plan does not mention is unlimited …"; C and S "nothing was charged …" (every untouched partner keeps everything) | Met |
| 4 | Existing payment isolation remains intact | No change to AzamPay, `PaymentRequest`, member payments, settlements or payouts (diff). C "no payment request was created"; full backend regression | Met |
| 5 | Meter candidates are evaluated against actual implementation | Meter assessment (completion report §5); migration seeds 12 meters with their implementation status; U "registry: the twelve assessed meters exist …" | Met |
| 6 | Planned and unreliable meters cannot become billable | Database check on `PartnerUsageMeterVersion` (billable only when implemented); U "registry: … an unreliable meter can never be billable" | Met |
| 7 | Meter definitions are versioned | `PartnerUsageMeterVersion` with immutable-approved guard; U "a meter version is published by a second person only, and an approved version never changes" | Met |
| 8 | Commercial meter changes require independent approval | `usage_meter_version_publish/retire`, `usage_rate_set`, `usage_allowance_set/end` are commercial request kinds; U (same test); E "a meter is created and drafted by one person; its version is in force only after another approves" | Met |
| 9 | Consumption events are append-only | `partner_usage_event_guard` (no delete outside the CI bypass; identity immutable; status forward only); corrections are new negative rows; U "an accepted dispute is a correction: the original stays …" | Met |
| 10 | Source events have deterministic unique identities | `idempotencyKey(meter, sourceSystem, sourceEventId)` unique in the ledger; U "idempotent: …" | Met |
| 11 | Duplicate events cannot generate duplicate consumption | U "idempotent: the same source event recorded 20 times (8 at once), and again later, is one ledger row and one allocation"; E repeated synthetic event | Met |
| 12 | Failed operations do not create partner charges | U "failed, refused and pending operations are never funded …"; U adapters (a refused message is `non_billable`) | Met |
| 13 | Unauthorized usage does not create partner charges | Overage without an authorisation becomes an `unfunded_usage` exception, never a rating: U "precedence: … then an exception without charge" | Met |
| 14 | Internal source-event recording is transactionally reliable | Every real source is a durable row written in the operation's own transaction (`CommunicationMessage`, `CommunicationCampaign`, `VendorImportRow`, service fulfilment). Adapters read them with a cursor and a 10-minute overlap; the ledger key makes re-reads harmless. `recordInTransaction` is provided for operations that will record directly. U "source adapters: a restart, or a cursor lost before it was saved, re-reads messages without a second ledger entry" | Met (no operation calls `recordInTransaction` yet: all four real sources already have a durable row) |
| 15 | External confirmations are reconciled | `confirm` / `confirmByKey` move an event forward once; contradiction → `conflicting_confirmation` exception; reconciliation `undelivered_message` reports accepted-but-undelivered messages (P4C-D3). U "failed, refused and pending …", U "reconciliation finds …" | Met |
| 16 | Delayed and out-of-order events are handled | Late events go to the next open period with `late` and `belongsToMonth`; confirmation before or after recording both work. U "period close: … late usage goes to the next period"; U "failed, refused and pending …" | Met |
| 17 | Included allowances allocate correctly | U "precedence: …"; U pure allocation rules; fixture 200 units a month | Met |
| 18 | Unlimited allowances remain unlimited | `planAllocation({ unlimited })`; U "P4C-D1 …"; U pure allocation rules | Met |
| 19 | Protected commitments remain protected | Commercial terms decide overage at rating time: a protected fee exemption wins over a discount (shared `decideCharge`). U "commercial terms decide overage at rating time: a fee exemption waives it, a discount reduces it …"; protected plan and add-on promises from P4b.1 unchanged (A) | Met for exemptions, discounts and protected arrangements. Minimum-commitment rating is a designed-only model (§3) |
| 20 | Paid packs activate only after verified payment | Pack rows are created by the add-on engine's activation, which runs only on an approved, verified payment. U "a paid pack starts only after a verified, approved payment, and its usage is never charged again" | Met |
| 21 | Complimentary packs create no financial obligation | `addon_grant` (approved) creates the pack with no charge. U "precedence: …" asserts no charge, invoice or payment notice for the partner | Met |
| 22 | Concurrent consumption cannot overdraw pack balances | Advisory lock per account and meter; `CHECK` balance ≥ 0. U "concurrency: 25 uses, 8 at a time across two service instances, against a 10-unit pack consume exactly 10 …" | Met |
| 23 | Reservation and release are idempotent | U "packs: reserve / confirm / release are idempotent …" | Met |
| 24 | Expired packs cannot fund new consumption | U "packs: … An expired pack cannot fund new usage" | Met |
| 25 | Allocation follows approved precedence | Allowance → pack (earliest expiry first) → authorised overage → exception. U "precedence: …", U pure allocation rules | Met |
| 26 | Prepaid consumption is not charged twice | Pack-funded units are never rated. U "a paid pack starts only after … its usage is never charged again" | Met |
| 27 | Overage requires explicit authorization | P4C-D2: administrator records the partner's written authorisation (reference, cap, expiry ≤ 1 year), a second person approves. U "precedence: …" (overage capped by the authorisation, the rest an exception); partner self-service route 404 while off (U "partner routes …") | Met |
| 28 | Spending limits are simulated correctly | Budgets warn at 50/80/100 %, maximum exposure, never block. U "budget warnings under concurrency: …"; preview verdicts (`within_budget`, `over_budget_would_warn`, `unfunded_would_be_exception`) | Met |
| 29 | Fixed-unit rating is accurate | U "rating: the rate in force when it happened, integer TZS half-up …" | Met |
| 30 | Historical prices remain immutable | `partner_usage_rate_guard`; no backdating; U (same test) | Met |
| 31 | Rating uses exact monetary arithmetic | Quantities in thousandths (integers), money in integer TZS, half-up once per rating (`rateAmount`); U rating test and pure rules | Met |
| 32 | Period closure is idempotent | U "period close: … once"; closed period guard: U "periods only move forward: a closed period cannot be reopened or changed, even directly in the database" | Met |
| 33 | Late events are handled transparently | `late` + `belongsToMonth` on the event, shown in the ledger and report ("Late"). U period-close test | Met |
| 34 | Usage charges have deterministic source identities | `PartnerCharge.sourceType = 'usage'`, `sourceId = usage:<periodId>:<meterId>:<rateVersionId>`, unique. U period-close test | Met |
| 35 | Compatible usage charges consolidate into existing invoices | `draftOrJoin` (the P4b.1 rule): joins the account's open draft, never an issued invoice. U period-close test; A "P4b.1 consolidated invoices …" | Met |
| 36 | Issued invoices remain immutable | Unchanged P4 guard; corrections after issue are credits. U "an accepted dispute … invoiced usage becomes one credit"; A consolidated invoices | Met |
| 37 | Reconciliation detects missing and mismatched records | 11 checks (unallocated, quantity mismatch, unrated, price mismatch, duplicate charge, duplicate, missing ledger entry, missing source, undelivered message, paid unapplied, unresolved dispute). U "reconciliation finds what does not add up …" | Met |
| 38 | Disputed or unreconciled usage cannot be automatically invoiced | Ratings held (`held`, `disputed`); close leaves them out. U period-close test | Met |
| 39 | Approved corrections preserve original history | U "an accepted dispute is a correction: the original stays …" | Met |
| 40 | Duplicate credits are prevented | One `PartnerCreditEntry` per dispute (`already_credited`); BL-38 credit unique per notice. U dispute test; B "P4c BL-38 …" | Met |
| 41 | The Usage Management Centre is operational in test mode | Portal Revenue → Usage, 14 sections. E (five browser tests) | See completion report §25 for the run |
| 42 | Meter, pricing and allowance administration work | Portal sections Meter registry, Meter versions, Rates, Allowances (all requests go to Financial approvals). E meter test; U registry, rating and precedence tests | Met (allowance and rate screens exercised through the API in U; the browser test exercises meters and versions) |
| 43 | Usage reporting distinguishes consumption, rating, invoices and collections | Report with 19 separate figures and a definition for each; `actualRevenueTzs: 0`. U "partner routes: … the report keeps consumption, rating, invoicing and collection apart"; E overview | Met |
| 44 | Partner APIs enforce billing-account isolation | `/partner/usage*` resolve the caller's own account only; another partner's event is 404. U "partner routes: own account only …" | Met |
| 45 | Simulators create no financial obligations | Rating preview writes nothing (U commercial-terms test counts ratings before and after; E counts charges before and after); add-on simulator (A "P4b.1 simulator: … not one row written") | Met |
| 46 | Sensitive payloads and credentials are not stored in usage records | The ledger has no content or payload column; U "the ledger holds no message contents or payloads …"; U adapters (failure reason text not copied); S failed-observation code only | Met |
| 47 | Existing backend regression tests pass | Completion report §24 | See report |
| 48 | Portal integration, build and regression tests pass | Completion report §24 | See report |
| 49 | Relevant mobile regression tests pass | Completion report §24 (no mobile change in P4c) | See report |
| 50 | Performance and concurrency tests are documented | Completion report §26 and §27 | Met |
| 51 | Commercial CI runs against the compatible backend | Portal "commercial" CI job runs the portal against the functions `release-candidate`. The backend PR merges first, then the portal PR's CI is re-run | See report §29 |
| 52 | No real partner is charged, invoiced or restricted | Switches off; `isTest = true` check on every usage table; enforcement ceiling unchanged (shadow); C, S "nothing was charged …" | Met |
| 53 | No production deployment occurs | Pull requests target `release-candidate` only | Met |

## 2. Targeted tests (Instruction 4 §4)

| Required test | Where |
|---|---|
| Duplicate events | U idempotent |
| Concurrent events | U idempotent (8 at once), U concurrency (two service instances) |
| Provider retries | U idempotent (same source event 20 times, and again later) |
| Provider callback verification | U "failed, refused and pending …" (confirmation forward once; contradiction is an exception) |
| Missing confirmations | U "failed, refused and pending …" (pending never funded); reconciliation `undelivered_message` |
| Out-of-order events | U "failed, refused and pending …" (confirmation before recording); late events in U period close |
| Outbox recovery | U "source adapters: a restart, or a cursor lost before it was saved, re-reads messages without a second ledger entry" |
| Allowance exhaustion | U precedence |
| Pack reservation and release | U packs |
| Pack expiry | U packs |
| Concurrent pack consumption | U concurrency |
| Unlimited allowances | U P4C-D1; U pure rules |
| Commercial exemptions | U commercial terms |
| Protected commitments | U commercial terms (protected exemption); A P4b.1 protected promises |
| Rate changes | U rating |
| Rounding | U rating; U pure rules |
| Month-end and calendar boundaries | U "calendar: usage months are East Africa Time calendar months …" |
| Late-arriving consumption | U period close |
| Period close and reopen restrictions | U period close; U "periods only move forward …" |
| Consolidated invoices | U period close; A P4b.1 consolidated invoices |
| Prepaid pack double-charge prevention | U paid pack |
| Spending authorization | U precedence (cap and expiry); U partner routes (self-service off) |
| Budget concurrency | U "budget warnings under concurrency …" |
| Disputes | U dispute; E dispute raised and listed |
| Corrections | U dispute (negative correction, pack restored, one credit) |
| Financial reconciliation | U reconciliation |
| Partner isolation | U partner routes |
| Maker-checker controls | U meter version; E meter test (the maker's own approval refused) |
| Existing payment products | Full backend regression (completion report §24) |

## 3. Implemented, test-only, future and undecided

| Kind | Items |
|---|---|
| Implemented (switched off) | Meter registry and versions; append-only ledger; adapters for gym SMS/WhatsApp/marketing push, campaigns, vendor import rows, delivered services; allowances; consumption packs (add-on kind `consumption_pack`); reservations; allocation; per-unit rating with allowance + overage and prepaid packs; periods (EAT calendar months, 3-day reconciliation window); usage charges on consolidated draft invoices; budgets and overage authorisations (warnings only); reconciliation with 11 checks; disputes and corrections; report; partner read routes; Usage Management Centre; add-on vs next-tier comparison; BL-38 paid-but-unapplied queue |
| Test-only configuration | The owner's fixture (200 units a month included, overage TZS 35 a unit, pack 500 = TZS 15,000, pack 250 = TZS 8,000, postpaid overage off, automatic top-up off) exists only in tests. No rate, allowance or pack is configured in any real database. All 12 seeded meters are not billable |
| Future (designed, not built) | Graduated, volume, minimum commitment, channel, time-of-day, bundled allowance and contracted-rate models (refused as `rating_model_not_built`); partner screens (P6); sending warnings; automatic top-up (excluded); provider cost table; real AzamPay collection (excluded) |
| Undecided | See the decision register in the completion report §3 |
