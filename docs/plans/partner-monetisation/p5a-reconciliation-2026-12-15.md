# Partner Monetisation — P5a requirements reconciliation

Date: 2026-12-15. Written before any P5a code change, as Instruction 4 requires. Baseline: functions `release-candidate`
8d76b97, portal `release-candidate` 76ce220, functions `main` (Release 1) with migrations through
`20270225090000-partner-addons-p4b1`.

Nothing here is built yet. Everything P5a builds stays TEST-only, switched off and non-enforcing.

## 1. Receipt

All four P5a instructions were received in full on 2026-12-15:

| # | Title | Main content |
|---|---|---|
| 1 | Acceptance, Release Readiness and Scope | P4c conditionally accepted; Release 2 readiness work (no production operation); P5 split into P5a / P5b / P5c, only P5a authorised; development policies; boundaries |
| 2 | Consumption and Financial Integrity | Re-verify the 53 P4c criteria; durable source-event capture; spending authorisation; late events; SMS measurement; corrections and credits; period closure |
| 3 | Cost Management, Margin and Performance | Provider cost registry (BL-43); provider reconciliation; margin reports; pricing simulator; Cost and Margin section; BL-41; performance at 1k / 10k / 100k; BL-42 |
| 4 | Execution Authorization and Acceptance | Engineering rules; 47 acceptance criteria; pull requests into RC; P5b observation plan and P5c AzamPay assessment (documents only); completion report |

## 2. P4c acceptance criteria re-verified (Instruction 2 §1)

I re-read every criterion against the code on `release-candidate`, not against the P4c report. Classes:
**F** fully implemented and tested with the real code path · **P** partially implemented (what is missing is said) ·
**NT** implemented but not tested · **SY** tested only with injected (synthetic or fixture) events, not with events
produced by the real operation · **D** deferred · **NA** not applicable.

Most ledger tests call the usage service directly with fixture events. Only the adapter test (`source adapters: a
restart …`) starts from real source rows (`CommunicationMessage`). I mark a criterion SY when its only evidence is
injected events.

| # | Criterion | Class | Finding |
|---|---|---|---|
| 1 | P4b.1 closure | F | Slice 0 tests |
| 2 | Caps register complete | F | Register tested against registry and code |
| 3 | Free partner access unchanged | F | |
| 4 | Payment isolation intact | F | No payment code changed |
| 5 | Meters evaluated against implementation | F | |
| 6 | Planned/unreliable meters never billable | F | Database check |
| 7 | Meter definitions versioned | F | |
| 8 | Independent approval of meter changes | F | |
| 9 | Events append-only | F for events. **P** for ratings | Ratings are updated in place when a dispute re-rates uninvoiced usage (`partner-usage-service.mjs` `correct()`); the before/after is kept only in a billing event. P5a: re-rating becomes a void plus a new rating row |
| 10 | Deterministic source identities | F | |
| 11 | Duplicates never double-count | SY | Same key 20 times; correct, but injected |
| 12 | Failed operations not charged | F (messages) / SY (others) | Adapter test covers refused messages |
| 13 | Unauthorised usage not charged | SY | Overage cap is per authorisation; see defect P5A-X2 for account-wide caps |
| 14 | Internal recording transactionally reliable | **P** | Sources are durable rows, but the cursor reader has two gaps: (a) a row whose `updatedAt` commits more than 10 minutes late is skipped for good; (b) a row whose ingestion fails is logged and the cursor still moves past it (defect P5A-X3). `recordInTransaction` is unused |
| 15 | External confirmations reconciled | SY | Fake provider only; no real Beem delivery report in a test |
| 16 | Delayed / out-of-order events | **P** | Late events land in the next open month **and use that month's allowance** (defect P5A-X1). Contradicts Instruction 2 §4 |
| 17 | Included allowances allocate correctly | SY | |
| 18 | Unlimited stays unlimited | F | |
| 19 | Protected commitments | P | Exemptions and discounts yes; minimum commitment is designed only (BL-44) |
| 20 | Paid packs only after verified payment | F | |
| 21 | Complimentary packs no obligation | F | |
| 22 | No pack overdraw under concurrency | F | Two instances, per account-and-meter lock |
| 23 | Reservation/release idempotent | F | |
| 24 | Expired packs cannot fund | F | |
| 25 | Approved precedence | SY | |
| 26 | Prepaid not charged twice | F | |
| 27 | Overage needs explicit authorisation | F | |
| 28 | Spending limits simulated | **P** | Budgets count rated usage only, not pending reservations or held ratings; the lock is per meter, so an account-wide authorisation (no meter) can be overspent by two meters at once (defect P5A-X2) |
| 29 | Fixed-unit rating accurate | SY | |
| 30 | Historical prices immutable | F | |
| 31 | Exact arithmetic | F | |
| 32 | Period close idempotent | F | Not tested concurrently with ingestion, rating or disputes (Instruction 2 §7) |
| 33 | Late events transparent | P | Labelled, but attributed to the wrong month's allowance (P5A-X1) |
| 34 | Deterministic usage-charge identities | F | |
| 35 | Consolidated invoices | F | |
| 36 | Issued invoices immutable | F | |
| 37 | Reconciliation detects differences | F | 11 checks; no provider-cost checks (BL-43) |
| 38 | Disputed usage not invoiced | F | |
| 39 | Corrections preserve history | P | See #9 (ratings) |
| 40 | Duplicate credits prevented | **P** | One credit per dispute, but a second dispute on the same event can correct it again: `raiseDispute` checks the disputed quantity against the original quantity, not against what is left after earlier corrections, and `correct()` returns the original allocations again (defect P5A-X4). Also: invoiced usage always becomes **spendable account credit**, even when the invoice is unpaid, and the credit leaves out tax (defect P5A-X5) |
| 41 | Usage Centre in test mode | F | Five browser tests |
| 42 | Meter, pricing, allowance administration | P | Allowance and rate screens tested through the API only |
| 43 | Reporting keeps the figures apart | F | |
| 44 | Billing-account isolation | F | |
| 45 | Simulators no obligation | F | |
| 46 | No payloads or credentials stored | F | |
| 47 | Backend regression | F | 4,405 tests at P4c; to be re-run on the P5a head |
| 48 | Portal regression | F | To be re-run |
| 49 | Mobile regression | **NT** | Not run in P4c (no mobile change). Runs in P5a (Instruction 1 §1) |
| 50 | Performance and concurrency documented | F | 1,000 events only; P5a extends |
| 51 | Commercial CI against compatible backend | F | |
| 52 | No real partner charged | F | |
| 53 | No production deployment | F | |

Totals: 37 F, 9 P (criteria 9, 14, 16, 19, 28, 33, 39, 40, 42), 6 SY (11, 13, 15, 17, 25, 29), 1 NT (49), 0 D, 0 NA. Criterion 12 is counted as F (the message path is tested with real source rows).

### Defects found in P4c code (fixed in P5a, before anything new is built on top)

| # | Defect | Effect today | Fix |
|---|---|---|---|
| P5A-X1 | A late event uses the allowance of the month it arrives in | A December event confirmed in January eats January's allowance | Attribute to the month it happened (decision P5A-D1 sets the workflow) |
| P5A-X2 | An authorisation or budget without a meter is protected only by a per-meter lock | Two meters at once can rate past an account-wide cap | Account-level advisory lock taken before the meter lock, in one fixed order |
| P5A-X3 | An adapter row that fails to record is skipped when the cursor moves on | The usage is lost until someone reads the reconciliation list | Failed rows kept in a retry table; the cursor never passes an unrecorded row; plus the outbox (§4) |
| P5A-X4 | Repeated disputes can correct the same usage twice | Over-correction, double pack restoration, double credit | Cap at the remaining correctable quantity, under a lock on the event |
| P5A-X5 | Invoiced usage corrections always become spendable account credit, without tax | Credit for a bill nobody paid; tax not reversed | Depends on invoice state (decision P5A-D2); tax and discount reversed in proportion |

All five sit behind switches that are off, on test data only. None affects any partner today.

## 3. Contradictions and tensions

| # | Where | Tension | How I propose to resolve it |
|---|---|---|---|
| C1 | I1 §1 vs release plan §3 | The plan says Release 2 promotes **all of release-candidate** (Groups B and C). You approved Group B (P4c) only. Group C (gym directory) has its own open gates: check-in code (rule 6), the seven ownerless gyms, a database guard on 14 tables | Decision **P5A-D3** |
| C2 | I1 §1 "rehearse against a production-like schema" and "verify backup and recovery" vs "no production database operations" | A true copy of the production schema means reading production. Backups live in the BFast console, which I cannot see | Decision **P5A-D4** |
| C3 | I2 §4 vs P4c behaviour | P4c puts late events in the next open month (built and reported). P5a says use the original month's allowance and rate, under an approved policy | Fix P5A-X1; the workflow is decision **P5A-D1** |
| C4 | I2 §6 vs P4c behaviour | P4c turns every invoiced correction into account credit. P5a forbids spendable credit for an unpaid obligation without approved accounting treatment | Fix P5A-X5; the treatment is decision **P5A-D2** |
| C5 | I1 §3 "do not charge separately for campaign creation and communication consumption" vs the meter registry | Both a campaign meter (`comms.campaign`) and message meters exist. If both were ever billable, one campaign would be charged twice | Database rule: a campaign meter and the message meters cannot both have billable versions in force for one partner type, unless a contracted-service arrangement says otherwise. No decision needed |
| C6 | I2 §5 vs the SMS provider | Beem's send answer gives a request id and a recipient count only: **no segment count and no cost**. Delivery reports give a status only. Provider-confirmed billable quantities are not available | Record logical messages, a locally **estimated** segment count (GSM-7 or UCS-2, from the text length at send time, without storing the text) and the provider's acceptance. SMS meters stay non-billable until a provider statement confirms quantities (Instruction 2 §5 already says so). No decision needed |
| C7 | I3 §1 BL-43 "no real tariff assumed" vs the old BL-43 wording ("Beem SMS, Meta WhatsApp unit costs by date") | None in practice | The registry holds providers and services as data; only test fixtures get rates |
| C8 | I2 §2 "transactional consumption capture" vs "preserve concurrent development" | Writing usage in the same transaction as a message status change means editing communications code another workstream owns | Proposed: a database trigger on the source tables writes an outbox row in the source's own transaction. No communications code changes. See §4 |
| C9 | I3 §7 "multiple service instances" vs local test setup | | Several Node processes against one isolated database; reported as local figures only, never as production capacity |

## 4. Proposed approach to the main new work

**Durable capture (I2 §2).** A `PartnerUsageOutbox` table filled by `AFTER INSERT OR UPDATE` triggers on
`CommunicationMessage` (gym sender, entering accepted or failed), `CommunicationCampaign`, `VendorImportRow` (applied)
and the service-fulfilment row (delivered). The trigger writes one row per state change with a unique key, in the
source's own transaction, so a committed operation always has an outbox row and a rolled-back one never does. A
consumer claims rows with `FOR UPDATE SKIP LOCKED` (safe across instances), records them and marks them done; failures
stay claimable with a back-off and a retry count. The cursor adapters stay as a reconciliation sweep ("source row with
no outbox row / no ledger row"). The trigger costs one small insert per state change on those tables and runs even
while the switches are off; it stores ids and codes only. I will measure the cost and report it.

**Spending authorisation (I2 §3).** Three separate objects: warning thresholds (exist), financial authorisation
ceilings (account-wide and per meter, gross or net, with expiry and revocation) and operational restrictions (shadow
only, never enforced). Exposure = rated + held + pending reservations at the current rate, with tax and discount as the
budget's policy says. Usage beyond the authorisation becomes an `unauthorised_excess` exception with no charge, in
every case. Account lock first, then meter lock, always in that order.

**Late events (I2 §4).** Each event carries occurrence date, confirmation date, entitlement month (from occurrence),
rating date and invoice period. Allowance, pack validity, rate, authorisation and plan are those in force at the
occurrence. What happens when the entitlement month is already closed is decision P5A-D1.

**Corrections (I2 §6).** Cap per event at original minus everything already corrected, under a lock. Treatment by
invoice state is decision P5A-D2. Tax and discount reversed in proportion; pack restoration only into a pack that is
still valid, otherwise recorded as expired; one credit per correction, checked across all disputes on the event.

**Cost registry (I3 §1).** Tables: provider, provider service, provider rate version (immutable once approved,
maker-checker), provider cost event, provider statement, provider reconciliation. Estimated cost comes from the rate
version in force; actual cost only from a statement line or a provider-confirmed figure. Fixtures only.

**Portal.** A Cost and Margin tab in Revenue next to Usage, the ten sections listed in I3 §5, behind the existing
`NEXT_PUBLIC_PARTNER_USAGE` build switch plus a new `NEXT_PUBLIC_PARTNER_COSTS` (off). The account picker from Revenue
replaces typed account identifiers (BL-49).

## 5. Decisions needed before building

These affect what P5a builds. I have not treated any of them as approved.

| # | Decision | Options | My recommendation |
|---|---|---|---|
| **P5A-D1** | A late event whose month is already closed | (a) rate it against its own month's allowance and rate, and put the result on the next invoice as a labelled late adjustment automatically; (b) put it in a late-event review queue, where a person approves the adjustment before it is rated | **(b) review queue**, using the original month's allowance, pack and rate; approval by a second person; the closed month stays unchanged. If the month is still open, no review is needed |
| **P5A-D2** | Correcting usage that is already on an invoice | By invoice state: unpaid → a credit note against that invoice (reduces what is owed, never spendable); part-paid → credit note up to the unpaid balance, the rest as account credit; fully paid → account credit (non-cash, as P4 does). Or: always a review item for finance with no automatic credit | **By invoice state**, as listed, reusing the P4 credit-note and account-credit mechanisms; tax and discount reversed in proportion. Accountant review stays open (BL-14) |
| **P5A-D3** | What Release 2 contains | (a) P4c only (Group B), on a fix-style branch built from main with #411, #414 and the P4c-dependent fixes; (b) all of release-candidate (Groups B and C, as the plan says) once Group C's gates are closed | **(a) P4c only**: its migrations sort directly after main's last one, and Group C's gates are not mine to close |
| **P5A-D4** | Migration rehearsal and backups | (a) Rebuild the schema from main's migrations in an isolated database (no production access), rehearse up, down and up there, and you confirm in the BFast console that a backup exists and can be restored; (b) authorise one read-only, schema-only dump of production for the rehearsal | **(a)**; (b) only if you want the extra assurance, as its own authorisation |

**Answered by the owner on 2026-12-15** (all four as recommended):

| # | Decision |
|---|---|
| P5A-D1 | **Review queue.** A late event whose month is closed is rated against its own month's allowance, pack and rate only after a second person approves; the closed month is never changed. An event whose month is still open needs no review |
| P5A-D2 | **By invoice state.** Unpaid: credit note against that invoice. Part-paid: credit note up to the unpaid balance, the rest account credit. Fully paid: account credit (non-cash). Tax and discount reversed in proportion |
| P5A-D3 | **P4c only** in Release 2: a branch built from main with functions#411, #414 and the P4c-dependent fixes; the gym directory waits for its own gates |
| P5A-D4 | **Rebuilt schema.** Rehearse in an isolated database rebuilt from main's migrations; the owner confirms a restorable backup in the BFast console. No production access |

### Development policies from Instruction 1 §3 (recorded, not new decisions)

Free plan preserved; no separate charge for campaign creation and the messages it sends (C5); allowances configurable
by plan, meter, partner type and arrangement (built; quantities and prices undecided); gross budgets by default (built);
reconciliation window 3 days, configurable (built: billing policy); reservation lifetime 15 minutes, configurable
(built: per meter version); retention configurable with no default period (to build: a setting with no value means
"keep"; the period needs counsel, BL-19); provider-acceptance consumption (P4C-D3) kept, with delivery, provider cost
and billability as separate fields (to build); add-on versus next-tier comparison kept (built).

### Earlier decisions still open: exact wording and current implementation

| # | Decision (exact wording) | Recommendation given (exact wording) | Current implementation | Effect on P5a |
|---|---|---|---|---|
| D-11 | Redundant add-on after an upgrade: stop renewal at period end, or keep until the partner cancels | Stop the next renewal, keep the paid period, raise a credit review; never cancel protected or complimentary benefits | Built as recommended, setting `redundantAddOnRenewal` (default `stop_at_period_end`) | None. Margin reports will show such add-ons as they are |
| D-15 | First period of a subscription-aligned add-on until proration exists | Future activation at the next subscription renewal by default; an approved initial-period price as the alternative | Built as recommended | None |
| D-19 | Partner cancellation at period end: immediate booking or a request staff approve | Immediate booking at period end, with resume; ending now stays a two-person request | Built as recommended (partner route exists; self-service ordering is off) | None |
| D-25 | After an upgrade, add-ons that follow the subscription run to the new period end without a charge for the difference (no proration). Confirm, or wait for proration (BL-32) | (none given) | Built that way | Affects margin: the free extension is reported as complimentary cost |
| D-26 | A free partner may buy only what adds something. Under today's free plan that is: services, and capabilities not included by default. Confirm this reading of Instructions 1 and 3 | (none given) | Built that way | None |
| D-27 | `PARTNER_ADDONS_SELF_SERVICE`: who may switch it on, and when (not before P6 and counsel) | (none given) | Off | None (stays off) |
| D-8 | Communication allowance numbers | Numbers per plan before any plan or add-on on them | Mechanism built; test fixtures only | The simulator needs inputs; it takes them as parameters and invents none |
| D-4 | Promotional campaign packs: consumable or a monthly allowance | Monthly allowance first, packs after P4c | Not consumable | C5 covers the double-charge risk |
| P4C-Q3 | Retention of usage records | (built default: keep indefinitely) | Indefinite | Becomes a setting with no value until counsel decides |

D-5, D-7, D-12, D-13, D-14, D-16, D-17, D-18, D-20, D-23: open, no effect on P5a.

## 6. Missing requirements (I will use the default shown unless you say otherwise)

| # | Gap | Default |
|---|---|---|
| M1 | Which tax figure applies to a test budget when no tax policy exists | No tax added; the budget says "no tax policy" |
| M2 | Back-off for outbox retries | 1, 5, 30 minutes, then an exception after 5 failures |
| M3 | Late-event queue age before an alert | 7 days (ops alert job, like BL-34) |
| M4 | Margin report periods | Calendar months in East Africa Time, like usage periods |
| M5 | Simulator "uneconomic" threshold | Contribution margin below 0 is a warning; the threshold is a parameter with no business default |
| M6 | Warning delivery (BL-42) | Templates and per-account deduplication built; delivery adapter is a no-op recorder; no partner receives anything |

## 7. External dependencies

| Dependency | Needed for | Status |
|---|---|---|
| Accountant | Tax on corrections and credit notes, revenue recognition (margin reports label figures "test, not accounting") | BL-14 open |
| Counsel | Retention periods (BL-19), overage-authorisation wording | Open |
| Beem | Billable segments and cost per message (statement or API) | Not available today; SMS meters stay non-billable |
| Meta | WhatsApp production account (BL-46) | Open; fake provider only |
| BFast | Backup and restore confirmation (P5A-D4) | You, in the BFast console |
| Native Swahili reviewer | New admin strings (English placeholders) | Open |

## 8. Order of work and stopping points

1. Release 2 readiness (once P5A-D3 and P5A-D4 are answered): mobile regression and contract check, migration
   rehearsal, readiness evidence and runbooks. Report the proposed commits and migration plan, then **stop** for your
   approval of any production step. P5a continues meanwhile; it does not depend on Release 2.
2. Backend slice 1: fixes P5A-X1 to X5, BL-41, outbox and retry, spending authorisation, late-event workflow, SMS
   measurement fields, correction treatment, period-close concurrency tests.
3. Backend slice 2: cost registry, provider reconciliation, margin reports, simulator, warning templates (BL-42).
4. Portal: Cost and Margin section, account picker, e2e.
5. Performance and concurrency at 1k / 10k / 100k with several instances.
6. P5b observation plan and P5c AzamPay assessment (documents only).
7. Pull requests into release-candidate, CI, merge, completion report. **Stop** before P5b and P5c.

## 9. Size

Backend about 5–6 days of work, portal 2–3, testing and performance 1–2, documents and release readiness 1–2. The
100,000-event run takes about an hour at the P4c rate; I will report whether the isolated setup completed it.
