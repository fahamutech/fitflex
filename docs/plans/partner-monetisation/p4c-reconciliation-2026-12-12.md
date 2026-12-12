# Partner Monetisation — P4c requirements reconciliation

Date: 2026-12-12. Written before any P4c implementation, as Instruction 4 asks.

## 1. Receipt

All four P4c instructions were received in full on 2026-12-12:

1. Closure, Decisions and Scope.
2. Metering and Consumption Architecture.
3. Rating, Billing and Commercial Administration.
4. Execution Authorization.

## 2. Baseline (fetched 2026-12-12, before any P4c change)

| Repository | release-candidate | main | Release-candidate CI |
|---|---|---|---|
| fitflex-functions | df56ea9 (#405) | c051d61 (#406 promotion, 2026-12-12) | Backend Tests: success |
| fitflex-portal | b92c93c (#297) | 806d3e5 (#298 promotion) | Portal Checks on b92c93c: running at the time of writing; 9f95a70 success |
| fitflex-mobile | ddb484e (#344) | f9688b4 (#345 promotion) | (not queried) |
| fitflex (parent) | 1bb18e6 (#154) | c56321b (#161) | — |

Parent `release-candidate` submodule pointers: functions dad3704, portal 5ae11c1, mobile 2f6dbbd. They are behind every repository's `release-candidate`. Re-pointing them is the parent repository's release step and is not part of P4c; I record it here only.

Newest migration on functions `release-candidate`: `20270225090000-partner-addons-p4b1.cjs`. P4c migrations will use ids after it, checked for uniqueness (sixteen older ids are shared by two files each; knex keys on the file name, so that is not a fault, but no new P4c id will repeat any existing one).

### Overlapping work from other sessions

| Item | Effect on P4c |
|---|---|
| **fitflex-functions#407 (open)**: every `onGuard` becomes one function. Since about 2026-12-10 the production BFast runtime answers 500 on routes whose guard is an array | P4c routes will use `routeGuard` like the P4 routes, which #407 turns into one function. My specs must read guards the way #407 expects. Whoever merges second reconciles. Merging and hotfixing #407 is the owner's decision with that session |
| fitflex-functions#340 (open, vendor import test ordering) | None |
| Portal Phase 2B (S9 responsive and accessibility, #297) | P4c portal screens follow the same lime/forest system and phone-width rules |

## 3. P4b.1 closure

| Item | State |
|---|---|
| fitflex-functions#399 | Merged into `release-candidate` 2026-12-03 (40366e4). On `main` since the #402 promotion |
| fitflex-portal#276 | Merged into `release-candidate` 2026-12-03 (75dce15). On `main` since the #292 promotion |
| fitflex#154 (documents) | Merged into parent `release-candidate` 2026-12-03 (1bb18e6) |
| Post-merge CI | Functions `release-candidate` green on 40366e4 and every later commit. Portal run on 75dce15: all six jobs green, including the three general browser shards (the concern in the acceptance update) |
| Portal–backend compatibility | The portal commercial job runs the portal against a real backend on every portal run; green on 75dce15 and since |
| Outstanding P4b.1 pull requests | None |

The mandatory remediation from Instruction 1 section 2 is **not done yet**. It is the first slice of the work (section 8).

## 4. Contradictions and tensions, with how I will resolve them

| # | Between | Resolution |
|---|---|---|
| C-1 | "Premium report generation" as a meter (I2 §1) and "never meter access to existing partner data" (I2 §10) | Existing reports and exports (vendor sales, B2B, settlement statements, training exports) are access to the partner's own data and are **never** metered. A premium-report meter can only apply to a new report that does not exist today, so it is synthetic only |
| C-2 | "Completed professional services" as a meter (I2 §1) and P4b, where a service is a one-time add-on charged on purchase | Metering completion as well would charge twice. The service meter is a **non-billable** record of delivery (it closes the fulfilment loop and feeds reconciliation). It can only become billable for a future postpaid service model, which would need its own approval |
| C-3 | "Bulk product processing" as a meter and vendor import, an existing capability (behind `VENDOR_TOOLS`, off in production) | A real adapter is possible (import batches are durable and counted). The meter starts **not billable**; charging for a capability vendors already hold needs a commercial decision |
| C-4 | "Sponsored impressions / clicks" as meters and how they are recorded | Impressions and clicks are sent by the apps, deduplicated and capped per session. They are not verifiable, so they are **not billable**: synthetic adapter only, with a finding in the assessment |
| C-5 | "Premium API access" as a meter and the API clients that exist | `ApiClient` and `ApiClientUsageDay` exist only for event organisers, who are not a monetisation partner type (gym, trainer, vendor). Synthetic only |
| C-6 | Allowances "by plan version" (I2 §6) and "preserve the operational Free plan" (I1 §3) | A new meter has no allowance on today's Free plans. Without a rule, every free partner's first message would count as uncovered usage. See decision P4C-D1 |
| C-7 | "Explicitly authorised postpaid overage" (I2 §8, I3 §6) and "partner-facing screens are P6" (I3 §11) | No partner screen exists to authorise anything. See decision P4C-D2 |
| C-8 | "Write consumption or an outbox event in the same transaction as the authoritative operation" (I2 §4) and "do not change unrelated payment products or modules" | The communications dispatcher and vendor import already write a durable, uniquely identified row in the same transaction as the operation (`CommunicationMessage`, `SmsLog`, `VendorImportBatch`, the add-on fulfilment record). I will treat those rows as the outbox and read them with idempotent adapters, rather than change the communications or import code. If you want the dispatcher itself to write usage rows, say so: it is a change to the gym communications module |

## 5. Missing instructions (I will use the default shown unless you say otherwise; none of these blocks the start)

| # | Gap | Default |
|---|---|---|
| M-1 | Whether tax counts towards a budget | Budgets compare **gross** amounts (tax included), so the warning matches what the partner would pay. Configurable per test policy |
| M-2 | Rounding for non-integer quantities | Quantities are stored at the meter's precision (an integer for every meter proposed). Money stays integer TZS through the existing BigInt arithmetic: `quantity × unit price`, discount and tax with the existing half-up rules, rounded once per charge line |
| M-3 | Retention of usage records | Kept indefinitely by default, like financial records, until counsel sets the period (BL-19). Usage records hold no message content or personal data, so retention is a financial-record question, not a privacy one |
| M-4 | Late-arriving events after a period closes | They go into the **next open period** with a visible "late" marker and a reference to the period they belong to. A closed period is never reopened silently; moving usage back needs an approved correction |
| M-5 | Reservation lifetime | 15 minutes by default (configurable per meter version); an expired reservation releases its quantity automatically and is recorded |
| M-6 | Warning delivery | Warnings are recorded as test notification rows, like P4 billing notices; none is sent (sending is P6) |

## 6. Decision register

Exact wording of every decision from the P4b.1 traceability document, with the current implementation and its status after the P4c instructions.

| # | Decision (exact wording) | Recommendation given (exact wording) | Current implementation | Status after P4c Instruction 1 |
|---|---|---|---|---|
| D-1 | Member engagement tools: three benefits or one bundle (O-2) | Three, plus an optional bundle | Three registry capabilities exist (`gym.member_messaging`, `gym.message_campaigns`, `gym.engagement_insights`); a version can grant several, so a bundle is possible. The test product stays a draft | **Resolved by I1 §3** (individually defined, configurable bundles) |
| D-2 | Featured placements: sell as a staff-fulfilled service now, or wait for self-service placement | Wait, or sell only with an explicit fulfilment status and no automatic promise | Placement capabilities are `partial` and cannot be sold; professional services carry a fulfilment status | **Resolved by I1 §3**: staff-delivered promotional services are a separate service product with a fulfilment status; automated placements stay unavailable |
| D-3 | Advanced analytics / multi-branch reporting / advanced sales reports / business analytics / client insights: what each adds beyond what exists | Keep all planned until specified and built | All `planned`; cannot be published | **Resolved by I1 §3** (stay unavailable) |
| D-4 | Promotional campaign packs: consumable (P4c) or a monthly allowance | Monthly allowance first (capacity), packs after P4c | Packs raise a limit for N days; nothing is consumed | **Partly resolved**: not consumable until consumption is reliably recorded. Campaign consumption can become reliable in P4c (campaign messages are durable records), but the campaign capability itself is unlimited on the Free plan; see P4C-D1 |
| D-5 | Templates sold separately or with the plan builder | Separate, with a feature dependency | Built: `requires_feature` rule | Open, not material, not blocking |
| D-6 | Vendor tool add-ons while `VENDOR_TOOLS` and `SHOP_FLASH_SALES` are off in production | Not sellable until the switches are on; treat "switch off" as not deliverable | Built: refused as `feature_switched_off` | **Resolved by I1 §3** |
| D-7 | The five capabilities I placed in the P3 matrix (still unconfirmed) | Confirm or move | As placed | Open, not blocking P4c |
| D-8 | Communication allowances have no numbers (campaigns a month per plan) | Numbers per plan before any plan or add-on on them | Plans state campaigns a month; no message allowance exists | **Mechanism resolved by I1 §3** (by plan, channel, meter, period). Numbers still open: test fixtures only |
| D-9 | Operational caps: the list of system maximums and whether any may ever be raised (gym photographs 10) | Register the caps; no raise without its own change | One cap registered | Required as BL-36 in P4c slice 0 |
| D-10 | A paid add-on that can no longer activate at payment time | Keep the payment as account credit with a review item; never lose it | Activation fails safely inside the payment's transaction; the notice shows `activationStatus: failed` and appears in reconciliation as "paid, not applied"; a person can retry; no automatic credit | **Specified by I1 §2** (BL-38): status, reason, revalidation, approved alternative fulfilment or credit review, duplicate-credit protection, immutable history, independent approval, no automatic refund. Built in slice 0 |
| D-11 | Redundant add-on after an upgrade: stop renewal at period end, or keep until the partner cancels | Stop the next renewal, keep the paid period, raise a credit review; never cancel protected or complimentary benefits | Built as recommended, setting `redundantAddOnRenewal` (default `stop_at_period_end`) | **Open**. Consistent with "preserve existing paid value", but not approved. Not blocking P4c |
| D-12 | Quantity increases: several instances (today) or one instance whose quantity changes | One instance per product with co-termed quantity; simpler invoices | Several instances (more capacity is a new order) | Open, not material, not blocking |
| D-13 | Who marks a professional service as delivered | Billing administrator, with a note; partner sees the status | Built as recommended | Open, not material. The P4c service meter reads this record |
| D-14 | A required decision reference on every publication | Yes: a short text field kept with the approval | Optional field | Open, not material |
| D-15 | First period of a subscription-aligned add-on until proration exists | Future activation at the next subscription renewal by default; an approved initial-period price as the alternative | Built as recommended | **Open**. Not blocking P4c |
| D-16 | Does a new order join an open draft invoice | Join a draft of the same account, currency and tax configuration; never an issued one | Built as recommended. P4c usage charges will use the same rule | Open, not material |
| D-17 | Metric definitions (section 6) | Approve or amend | Built as proposed | Open. P4c adds usage metric definitions for the same approval |
| D-18 | A separate switch for partner self-service ordering | Yes, off by default | Built, off | Open, not material |
| D-19 | Partner cancellation at period end: immediate booking or a request staff approve | Immediate booking at period end, with resume; ending now stays a two-person request | Built as recommended (partner route exists; self-service ordering is off) | **Open**. Not blocking P4c |
| D-20 | Where the monetisation documents are version-controlled, and whether screenshots go in | Parent repo, `docs/plans/partner-monetisation/`, screenshots of test accounts only | Done (fitflex#154) | Open, not material |
| D-21 | Trainers have no web portal (required before commercial launch) | Scope it with the parity register; outside P4b.1 | Since built by another workstream (trainer web portal live 2026-12-06) | Largely overtaken |
| D-22 | Ten capabilities proposed in D-2 of P3 that are not built | Stay planned | Planned | **Resolved by I1 §3** |
| D-23 | Product family of each product (section 4) | As proposed | Families are data | Open, not material |
| D-24 | Price ladder: sum of add-ons versus the next plan's price | Check in the simulator before any price is approved | Simulator shows plan and add-on prices; no comparison | **Resolved by I1 §3** as a feature: compare add-on combinations with the next tier and show uneconomic ones. Built in P4c |
| D-25 | After an upgrade, add-ons that follow the subscription run to the new period end without a charge for the difference (no proration). Confirm, or wait for proration (BL-32) | (none given) | Built that way | **Open**. Consistent with I1 §3 ("preserve existing paid value … proration outside P4c") but not an approval. Not blocking P4c |
| D-26 | A free partner may buy only what adds something. Under today's free plan that is: services, and capabilities not included by default. Confirm this reading of Instructions 1 and 3 | (none given) | Built that way | **Consistent with I1 §3** ("preserve the Free plan", "prevent duplicate or redundant benefits"). I treat it as confirmed unless you say otherwise. It matters for P4c: see P4C-D1 |
| D-27 | `PARTNER_ADDONS_SELF_SERVICE`: who may switch it on, and when (not before P6 and counsel) | (none given) | Off | Open. Not blocking (it stays off) |

### New decisions that genuinely block parts of P4c

| # | Decision | Why it blocks | My recommendation |
|---|---|---|---|
| **P4C-D1** | What allowance does a partner have for a new meter when their plan does not mention it, above all on today's operational Free plans? | Allocation cannot be built without it. "Zero" would turn every free gym's next SMS campaign into uncovered usage (no charge in P4c, but a flood of exceptions); "unlimited" means P4c usage only ever applies to test partners on test plans | **Unlimited** on the operational default plans (they stay exactly as they are). **Zero** on every other plan unless the plan version sets an allowance. Simulation plans set their own |
| **P4C-D2** | Who may authorise postpaid overage while no partner screen exists (I3 §11 puts them in P6)? | Overage authorisation is acceptance criterion 27 | An administrator records the **partner's** written authorisation (reference to the document or message), with an amount cap and an expiry, approved by a second person. The partner API route for it is built but stays behind the self-service switch (off) |
| **P4C-D3** | When does an SMS or WhatsApp message count as consumed: accepted by the provider, or confirmed delivered? | The default completion rule of the two most likely meters | **Confirmed delivered only.** Accepted-but-undelivered and "unknown" (no report after the provider's retries) are non-billable exceptions; the provider's cost, if known, is recorded separately and not passed on. Each meter version can state a different rule, which then needs approval |

**Answered by the owner on 2026-12-12:**

| # | Decision |
|---|---|
| P4C-D1 | **Unlimited on the operational default (Free) plans** for every meter they do not mention; zero on every other plan unless its version sets an allowance |
| P4C-D2 | **An administrator records the partner's written authorisation** (reference, amount cap, expiry), approved by a second person. The partner route is built behind the self-service switch, which stays off |
| P4C-D3 | **A message counts as consumed when the provider accepts it**, whether or not a delivery report follows. A message the provider refuses or that is never sent is never consumption. Delivery reports are still recorded and reconciled, and undelivered messages are reported separately, so the choice can be revisited with evidence |

## 7. Dependencies

| Dependency | Effect |
|---|---|
| No provider cost data (Beem SMS, Meta WhatsApp) exists in the system | "Provider costs" and "estimated margin" will show "not available" until a cost table is filled in by approval |
| WhatsApp business sending is on `release-candidate` only and the Meta account is not set up | The WhatsApp adapter is real but can only be exercised with the fake provider |
| SMS delivery reports come from polling Beem (`deliveryStatus` pending → delivered / undelivered / unknown) | The SMS adapter confirms consumption when the report arrives, not when the message is sent |
| Tax, invoicing and retention positions (BL-14, BL-16, BL-19) | Unchanged: test configurations only |
| functions#407 | Merge order with P4c (see section 2) |

## 8. Order of work and stopping points

| Slice | Content | Stop and report? |
|---|---|---|
| 0 | P4b.1 remediation: caps register (BL-36), paid-but-unapplied workflow (BL-38), date validation (BL-40), override-vs-add-on tests, observation-failure sanitisation, failed-observation alert (BL-34), filters on older revenue lists (BL-37), reconciliation row actions | No |
| 1 | Meter registry and versions, consumption ledger, real adapters (SMS, campaign messages by channel, vendor import batches, service fulfilment) and synthetic adapters for the rest; meter assessment | No |
| 2 | Allowances, consumable packs, reservations, allocation | No |
| 3 | Rate versions, rating, periods, usage charges on consolidated invoices | No |
| 4 | Spending controls, reconciliation, disputes and corrections, add-on versus next-tier comparison | No |
| 5 | Usage Management Centre (14 sections) and reports | No |
| 6 | Partner API contracts, performance and concurrency runs, pull requests, completion report | Yes: stop before P5 |

Slices 2 and 3 depend on P4C-D1 and P4C-D2. P4C-D3 affects only the default completion rule of the two message meters.

## 9. Size

P4c is larger than P4 and P4b.1 together: about 15 new tables, roughly 60 routes and 14 portal sections. I expect it to take several working sessions. I will keep this document and the traceability matrix current so work can resume cleanly, and I will not open pull requests until the acceptance criteria can be met.
