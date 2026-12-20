# P5a completion report: commercial integrity and technical hardening

Date: 2026-12-15. Status words used throughout: **implemented** (built and tested), **test-only** (built, runs on
test data or behind an off switch), **future** (not built), **undecided** (needs an owner, counsel or provider answer).
Everything P5a built is **test-only**: every new switch is off, nothing charges a partner, issues a real invoice, tops
anything up, refunds cash, restricts an operation, sends a notification or calls a provider. P5b and P5c are **not
started**.

## 1. Receipt

All four P5a instructions were received in full on 2026-12-15 and acknowledged one by one. The requirements
reconciliation was written **before** any code (`p5a-reconciliation-2026-12-15.md`): defects P5A-X1..X5,
contradictions C1..C9, missing requirements M1..M6, decisions P5A-D1..D4. The owner answered P5A-D1..D4 the same day,
all as recommended.

## 2. Traceability (Instruction 4 §2, 47 criteria)

| # | Criterion | Status | Evidence |
|---|---|---|---|
| 1 | P4c gaps reconciled | implemented | Reconciliation §3: 53 P4c criteria re-classified; X1..X5 fixed (§4 below) |
| 2 | Release 2 readiness evidence | test-only | `docs/release/release-2-p4c-runbook-2026-12-15.md`; §5 below. CI on the exact main-bound head **not run** (needs your OK to open the PR into main) |
| 3 | P4c-dependent fixes included | implemented | Release branch = main + #411 + #414 + main 4a93787 |
| 4 | Mobile regression + contract | implemented | 2106 + 2821 pass, 1 skipped; P4c/P5a add routes only, no app call changes |
| 5 | Durable capture guarantees | implemented | Outbox in the source transaction; spec "durable capture…" (rollback leaves nothing, competing consumers record once) |
| 6 | Internal transactional recording | implemented | Database triggers write the outbox row in the same transaction as the source row |
| 7 | External confirmation recovery | test-only | Delivery status updates re-enter through the outbox; retries with back-off; no live provider callback in P5a |
| 8 | Duplicate consumption impossible | implemented | Unique source identity; `SKIP LOCKED` claim; replay of 1,000 events wrote 0 rows; P4c "20 times, 8 at once" spec |
| 9 | Delayed events recovered | implemented | Failed rows retried 1/5/30/120 min, never skipped (fixes X3); sweep still runs as a safety net |
| 10 | Authorisation separate from enforcement | implemented | Caps decide what is **charged**; nothing is blocked (enforcement stays shadow) |
| 11 | Unauthorised excess never a charge | implemented | Usage beyond cover becomes an exception allocation without charge |
| 12 | Account-wide budget safe across meters | implemented | Account lock before meter lock (fixes X2); spec "account-wide authorisation caps all meters together" |
| 13 | Pending reservations in exposure | implemented | `spendingFor` counts held ratings and pending reservations at the current rate |
| 14 | Gross and net policies | implemented | `includesTax` (default gross); spec covers both |
| 15 | Late-event attribution | implemented | P5A-D1 review queue; spec "P5A-D1" |
| 16 | Historical rate and allowance kept | implemented | Late event funded with its own month's allowance and rate (spec: 1 allowance + 3 overage at the month's rate = TZS 150) |
| 17 | Closed periods immutable | implemented | Database guard; spec "the closed month is untouched" + P4c "periods only move forward" |
| 18 | SMS quantity validated | test-only | GSM-7 / UCS-2 segment counting tested; real Beem quantities **not** verified (no statement) → SMS stays non-billable by a publish guard |
| 19 | Acceptance vs billability | implemented | `deliveryStatus`, `providerUnits` and billability are separate fields; accepted = consumed (P4C-D3) |
| 20 | Provider-billed non-billable ops recorded | implemented | Cost category `non_billable`; reconciliation item `failed_but_billed` |
| 21 | Repeated disputes cannot over-correct | implemented | Fixes X4; spec "repeated partial disputes" |
| 22 | Corrections ≤ original obligation | implemented | `correction_exceeds_charge`, `already_fully_corrected` |
| 23 | Unpaid / part-paid corrections | implemented | P5A-D2; spec: part-paid → reduce 200 + account credit 390 |
| 24 | Tax and discount through corrections | implemented | Proportional (spec: tax 54 on 354; tax 90 on 590) |
| 25 | Pack restoration and expiry | implemented | Restored to the pack, or counted expired if the pack ended |
| 26 | Reconciliation cannot bypass validation | implemented | Unreconciled usage is held at close; release only by a two-person request that re-checks it; resolving an exception changes no money |
| 27 | Provider cost registry | test-only | BL-43 tables, routes, specs |
| 28 | Approved cost rates immutable | implemented | Database guard; spec uses the strict (no bypass) transaction |
| 29 | Estimated vs actual | implemented | Ledger kinds estimate / actual / correction; margin keeps them apart |
| 30 | Provider reconciliation in test mode | test-only | Nine kinds found in spec; e2e reconciles a fixture statement |
| 31 | Included and complimentary cost reported | implemented | Margin rows `includedAllowanceCost`, `complimentaryCost` |
| 32 | Prepaid consumption not double-counted | implemented | Pack sale counted when invoiced; pack consumption is cost only |
| 33 | Margin calculations documented + tested | implemented | Definitions returned with each figure; spec with fixed numbers (§11) |
| 34 | Simulator creates no obligation | implemented | Spec compares table counts before/after; e2e compares overview counts |
| 35 | Cost and Margin Centre in test mode | test-only | Portal 10 subsections; e2e 6 tests incl. phone width |
| 36 | Unsafe settings need an authorised exception | implemented | Simulator returns `commercialException.required: true, approved: false` |
| 37 | BL-41 | implemented | Spec at pool width 10; **fails with pool starvation when the fix is undone** (checked) |
| 38 | Concurrency | implemented | Hot account, many accounts, reservations, simultaneous close from 4 processes (§13) |
| 39 | Performance at 1k/10k/100k | test-only | §13; isolated laptop database, not a production figure |
| 40 | Backend regression | implemented | Full suite 4560/4561, the one failure was mine and is fixed; usage specs 45/45 after merging RC |
| 41 | Portal regression | implemented | Commercial e2e 39 pass, 1 skipped by design; type-check clean |
| 42 | Mobile regression | implemented | As #4 |
| 43 | CI | see §17 | |
| 44 | No access changes | implemented | No ACL widened. The partner search still needs plans/commercial permission; finance-only staff keep the typed account field (BL-50) |
| 45 | No real charges | implemented | `isTest = true` checks on every new financial table; no provider call |
| 46 | No production | implemented | No production database, setting or deployment touched |
| 47 | No P5b / P5c | implemented | Documents only |

## 3. P4c gap closure

| P4c defect | Fix | Test |
|---|---|---|
| X1 late event used the arrival month's allowance | Review queue, own month's allowance and rate | P5A-D1 spec |
| X2 account-wide cap only per-meter locked | Account advisory lock first | account-wide spec + concurrency |
| X3 failed adapter row skipped | Outbox + retry; cursor never passes an unrecorded row | retry spec |
| X4 repeated disputes over-correct | Cap at the correctable quantity, net per funding source | X4 spec |
| X5 invoiced corrections always spendable credit, no tax | By invoice state, tax and discount in proportion | P5A-D2 specs (P4c dispute spec rewritten) |
| BL-41 extra pooled connection | Plan resolution on the transaction | BL-41 spec |
| BL-42 warnings not designed | Templates + deduplication, suppressed, never sent | BL-42 spec |
| BL-43 no cost registry | Built | 7 cost specs |
| BL-49 typed account ids | Partner picker where permitted | e2e |

## 4. Decision register

**Answered 2026-12-15:** P5A-D1 review queue; P5A-D2 by invoice state; P5A-D3 Release 2 = P4c only; P5A-D4 rebuilt
schema, owner confirms backup.

**Still open (exact wording in the reconciliation §5, unchanged):**

| # | Open question | Built today | Effect |
|---|---|---|---|
| D-11 | Redundant add-on after an upgrade | stop renewal at period end (setting) | none on P5a |
| D-15 | First period of a subscription-aligned add-on | future activation at next renewal | none |
| D-19 | Partner cancellation at period end | immediate booking at period end, with resume | none |
| D-25 | No proration of following add-ons after an upgrade | extension without charge | shown as complimentary cost in margin |
| D-26 | What a free partner may buy | services and non-default capabilities | none |
| D-27 | Who may switch on `PARTNER_ADDONS_SELF_SERVICE`, and when | off | none |
| D-8 | Communication allowance numbers | mechanism only, no numbers | simulator takes inputs, invents none |
| D-4 | Campaign packs consumable or monthly | not consumable | none |
| P4C-Q3 | Retention of usage records | kept indefinitely; **setting not built** (future) | needs counsel (BL-19) |
| New P5A-Q1 | Real provider tariffs and statements (Beem first) | registry empty; fixtures only | SMS stays non-billable |
| New P5A-Q2 | Revenue recognition policy | margin shows "not worked out yet" | accountant (BL-14) |
| New P5A-Q3 | May finance-only staff search partners? | no (unchanged) | BL-50 |

Technical defaults used (configurable, not business decisions): back-off 1/5/30/120 min then exception after 5; outbox
lease 5 min; margin warning threshold 0 %; reconciliation tolerance as a parameter; EAT calendar months. **Not built:**
the M3 late-review age alert (future).

## 5. Release 2 readiness (P4c only)

Proposed commits: `9f67c4a` (#411), `760abf6` (#414), merged with main `4a93787` (#431). Migrations
`20270226090000` and `20270226090100`, additive, unique, sorted after main's last. Rehearsal on a schema rebuilt from
main: up/down/up passed. Full backend suite on main + #411 + #414: 4413/4413. Rerun on the head with main 4a93787
(`aeae0df`): 4415/4415. Mobile regression passed. Switches default off; test-only database checks intact. Runbook with deployment,
verification and rollback: `docs/release/release-2-p4c-runbook-2026-12-15.md`. **Stopped before any production step.**
Open: CI on the exact main-bound head (needs a PR into main), your BFast backup confirmation, your BFast settings check.

## 6. Durable source-event capture

| Meter | Source (authoritative) | Transaction boundary | Identity | Guarantee | Recovery | Max delay |
|---|---|---|---|---|---|---|
| comms.sms / whatsapp / push | `CommunicationMessage` | trigger in the send/status update | message id | outbox row commits with the source | retry + sweep | next job run (hourly) or on demand |
| comms.campaign | `CommunicationCampaign` sent | trigger | campaign id | same | same | same |
| vendor.bulk_import_rows | `VendorImportRow` applied | trigger | row id | same | same | same |
| services.completed | add-on fulfilment delivered | trigger | fulfilment id | same | same | same |

Source rows are not deleted by the app; if one disappears before ingestion the outbox opens `missing_source`. Capture
is off unless both usage switches are on; the job copies the switch into the database even when off. Tested: rollback
before commit (nothing captured), competing consumers (once), restart / lost cursor (P4c spec), retries to give-up,
switch off. Not tested: delays longer than the outbox lease under a real crash of the drain process (simulated by lease
expiry only).

## 7. Spending authorisation

Three separate things: **warnings** (50/80/100 % by default, recorded, never sent), **financial authorisation** (an
approved cap, gross by default, account-wide or per meter, with expiry and revocation), **operational restriction**
(none: enforcement stays shadow). Usage the cap does not cover is recorded as an exception allocation and is never
charged. Example from the spec: cap TZS 118 gross, rate 10 + 18 % tax → exactly 10 units are charged across two meters
used at once; the 11th is an exception.

## 8. Late-event example (spec P5A-D1)

Allowance 3, rate 50. In November the partner uses 2. November closes. In January an event of 4 units arrives that
happened in November: nothing is funded; a review item waits. A second person approves: 1 unit from **November's**
remaining allowance, 3 overage at **November's** rate = TZS 150, rated in the open January period. November's period row
is byte-for-byte unchanged. A rejected late event is recorded without charge.

## 9. SMS measurement

160 GSM-7 characters = 1 segment, 161 = 2 (153 each); 70 UCS-2 = 1, 71 = 2 (67 each); `{ } [ ] ~ \ ^ | €` count twice.
Text is used to count and then discarded. Whether Beem bills the same segments is **not verified**: publishing a billable
SMS or WhatsApp version is refused until it is. Delivery status, provider units and billability are separate.

## 10. Corrections and credits (P5A-D2)

| Invoice state | Example from the specs | Result |
|---|---|---|
| Draft | dispute decided while the invoice is a draft | refused `invoice_not_issued` |
| Issued, unpaid | 3 units, TZS 354 incl. 54 tax | credit note `reduce_balance` 354 (tax 54); no spendable credit |
| Part-paid | charge 590 incl. 90 tax, 390 paid | credit note 200 against the balance + account credit 390; tax reversed 90 in proportion |
| Paid | | account credit (non-cash) |

Repeated disputes: second dispute capped at what remains; packs restored once; never a cash refund.

## 11. Provider cost architecture

ERD and rules: `fitflex-functions/docs/partner-usage-api.md` → "Cost registry". Seven tables:
provider, service, rate version, cost event, statement, statement line, reconciliation + item. Registry ships empty.

Reconciliation example (spec): a statement with six lines against usage estimates opens one item for each kind
(missing provider cost, missing source, quantity mismatch, unexpected, duplicate, failed-but-billed,
accepted-undelivered, cost difference, unverified tariff), records six actual costs totalling 100, and a two-person
resolution adds a correction of −20. Running it again opens nothing.

## 12. Margin definitions and calculation

Definitions are returned with every figure (table in the API doc). Spec example for one test month: overage rated 200,
estimated cost 150, complimentary cost 90; after invoicing and a reconciled statement, actual cost 160 replaces the
estimate → gross contribution 40, contribution margin 20 %. Collected stays 0 because nothing was paid; recognised
revenue is "not worked out yet".

## 13. Performance and concurrency

Isolated database `fitflex_ci_perf_p5a_1215`, Apple M5 (10 cores, 16 GB), Node 22, local Postgres (max 100
connections). Four Node processes, each an application instance with its own pool of 10, 8 operations in flight each.
50 accounts, 5 billable meters with rates, allowances and caps; cost estimation on. **Not a production figure.**

| Scenario | Ops | Errors | Throughput | p50 / p95 / p99 ms | DB connections (peak) | Lock waits (peak) | Worker memory |
|---|---|---|---|---|---|---|---|
| One account, one meter, 1k | 1,000 | 0 | 225 /s | 123 / 163 / 268 | 40 | 31 | 179 MB |
| One account, one meter, 10k | 10,000 | 0 | 117 /s | 251 / 430 / 450 | 40 | 31 | 190 MB |
| 50 accounts × 5 meters, 1k | 1,000 | 0 | 722 /s | 26 / 83 / 149 | 37 | 12 | 175 MB |
| 50 accounts × 5 meters, 10k | 10,000 | 0 | 1,170 /s | 18 / 61 / 282 | 37 | 13 | 219 MB |
| 50 accounts × 5 meters, 100k | 100,000 | 0 | 469 /s | 30 / 182 / 451 | 41 | 13 | 294 MB |
| Replay of the 1k (restart) | 1,000 | 0 | 1,198 /s | 7 / 20 / 54 | 37 | 1 | 172 MB |
| Reservations on one pack (reserve + confirm or release) | 2,000 | 0 | 562 /s | 52 / 87 / 143 | 43 | 31 | 190 MB |
| Close 50 periods from 4 processes at once | 200 | 0 | 1.4 s total | 63 / 131 / 308 | 37 | 12 | 200 MB |
| Outbox: 5,000 messages, 4 drainers | 5,000 | 0 | 312 messages/s | batch 2.1 s / 3.9 s | 27 | 3 | 188 MB |

Correctness under load: replay wrote **0** new ledger rows; the pack ended with exactly 1,000 consumed and 0 reserved;
closing from four processes at once made 250 usage charges with **0 duplicates**; the outbox drained to 0 with 5,000
ledger rows. Reconciliation over everything took 0.3 s; cost estimation of 123,000 allocations took 5 s.

Against P4c's ~33 events/s (one process, sequential): 7× to 35× higher, mostly from parallel instances and BL-41.
Limits found: a single hot account is serialised by its lock by design and slows as its month grows (225 → 117 /s from
1k to 10k events); throughput across many accounts fell from 10k to 100k as tables grew (1,170 → 469 /s). Both are worth
watching in P5b; neither lost or duplicated anything. Not measured: real network latency, a managed database, BFast
instance limits.

## 14. Admin screenshots

`docs/plans/partner-monetisation/screens/p5a/costs-*.png` (11): overview, providers, services, rates, ledger,
reconciliation, simulator, margin, approvals, audit, phone width. Taken by the e2e run on test data.

## 15. API documentation and permission matrix

`fitflex-functions/docs/partner-usage-api.md` (P5a sections, routes and permission table). In short: read routes for
any partner finance or commercial reader; providers, services and draft rates need `partner_commercial`; estimates,
statements and reconciliation need `partner_billing`; publishing a rate needs a different `partner_commercial_approve`
person; resolving a difference needs a different `partner_finance_approve` person. No partner-facing route was added.

## 16. Files and migrations

Backend (fahamutech/fitflex-functions#434): migrations `20270305120000-partner-usage-p5a.cjs`,
`20270305120100-partner-costs-p5a.cjs`; new `src/services/partner-cost-service.mjs`, `src/shared/partner-costs.mjs`,
`functions/partner-costs.mjs`, `specs/partner-usage-p5a.specs.mjs`, `specs/partner-costs.specs.mjs`,
`scripts/perf/partner-usage-load.mjs`, `scripts/perf/partner-usage-worker.mjs`; changed partner usage, billing and plan
services, shared usage/billing modules, feature flags, bootstrap, usage routes, P4c usage spec, API doc.

Portal (fahamutech/fitflex-portal#339): new `sections-costs.tsx`, `lib/partner-costs.ts`, `lib/i18n-partner-costs.ts`,
`tests/e2e/partner-costs.spec.ts`; changed `sections-usage.tsx`, `sections-revenue.tsx`, `flags.ts`, `i18n.ts`,
`i18n-partner-usage.ts`, `partner-usage.spec.ts`, both Playwright configs.

Docs (this PR): reconciliation, this report, P5b plan, P5c assessment, Release 2 runbook, screenshots.

## 17. PR and CI status

| PR | Head tested by CI | CI | Merged into release-candidate |
|---|---|---|---|
| fahamutech/fitflex-functions#434 | `1c9a454` | Backend unit tests: pass (4569 tests) | **yes**, `48dffb7` (2026-12-15) |
| fahamutech/fitflex-portal#339 | `2dc949e` | Type-check and build, e2e 1/3, 2/3, 3/3, build flags, commercial centre with real backend: all pass | **yes**, `f49c622` (2026-12-15) |
| fahamutech/fitflex#187 (docs) | | no checks in this repo | merged after this table |

The run on the previous backend head `5ef3564` had one failure outside P5a: gym directory test E-19
(`gym-directory-p2-corrections.specs.mjs:340`, two identical Quick Add sends at the same moment, one answered
`possible_duplicate` 409 instead of 201). It passed on the next head. Recorded as a flaky test for the gym directory
workstream (BL-54); not changed here. Nothing is on `main`; nothing is deployed.

## 18. Security and privacy

No new partner-facing route. Every new admin route is behind its switch, admin auth and explicit ACL scopes. Maker and
checker are enforced in the request engine (nobody decides their own request). The ledger and outbox hold ids, codes and
quantities: no message text, phone numbers or provider payloads (tested). Statement lines refuse unknown fields and
phone-like references. Error text stored on outbox rows is sanitised (tested: no `+255`). New financial tables carry the
database test-only check and append-only guards. No credential or personal data committed. Not reviewed by a second
person yet.

## 19. Remaining defects and backlog

| # | Item | Status |
|---|---|---|
| BL-50 (new) | Finance-only staff cannot search partners, so they keep typed account ids | future; needs your access decision |
| BL-51 (new) | Late-review age alert (M3) | future |
| BL-52 (new) | Retention setting (no value = keep) | future; period needs counsel (BL-19) |
| BL-53 (new) | Hot-account throughput falls as its month grows (per-account totals recomputed) | future; measure in P5b |
| BL-54 (new) | Gym directory E-19 concurrent Quick Add test is flaky in CI (another workstream) | report to that workstream |
| BL-44 | Advanced rating models | future unless you approve a requirement |
| BL-46 | Meta WhatsApp production | open |
| BL-14 / BL-19 | Accountant on tax and recognition; counsel on retention | open |

## 20. Legal, tax and provider dependencies

Counsel: retention, overage-authorisation and notice wording, P5b observation lawful basis (legal texts are still drafts
pending Tanzanian counsel). Accountant: credit-note tax treatment, revenue recognition. Beem: billable segments and
statements. Meta: WhatsApp production. AzamPay: live KYC (still sandbox). Native Swahili reviewer: all new admin text.

## 21. Rollback and data preservation

Switches off = nothing runs. Code: revert the PRs on RC. Data: both P5a migrations have `down` steps. Rehearsed on a
clean isolated database: down, down (every P5a table gone), up. Rehearsing on a used database found that `down` failed
once requests of the new kinds existed; it now **refuses with a reason** instead of deleting approval history (P4c's
`down` has the same limit, unchanged). P5a adds nullable columns to P4c usage tables (event, allocation, rating, overage
authorisation) and new guards; `down` removes them. P4 billing history is not altered.

## 22. P5b proposal

`p5b-observation-plan-2026-12-15.md`: read-only production observation into an isolated store behind a new off switch,
masked staging dry run first, no billing writes, drop-schema rollback. About 6–8 working days after approval.

## 23. P5c assessment

`p5c-azampay-assessment-2026-12-15.md`: partner invoices cannot be paid by AzamPay today by design
(`use_partner_billing`); a separate purpose and channel is proposed, with five owner decisions and AzamPay live KYC as
preconditions. About 8–10 working days after approval.

## 24. Revised estimates

P5a took one long working day of build plus review; the earlier 9–13 day estimate assumed sequential work. Next, if
approved: Release 2 promotion 0.5 day of work plus your console checks; P5b 6–8 days; P5c 8–10 days plus AzamPay waiting.

## 25. Reminders

Every switch stays off (`PARTNER_USAGE*`, `PARTNER_USAGE_COSTS`, `NEXT_PUBLIC_PARTNER_COSTS`). Trainer and vendor
settlements are still paid by hand. AzamPay is sandbox. Legal texts are drafts pending Tanzanian counsel. Swahili is
pending native review. **Stopped after P5a: P5b and P5c need your explicit authorisation.**
