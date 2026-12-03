# Partner Monetisation — P4b.1 requirements traceability

Opened 2026-12-03; closed for P4b.1 the same day. Covers Instructions 1 to 4. The **Status** column is the final status after the P4b.1 implementation (backend commit 2d5dcb7, portal commit 5317486); the *Existing* and *Missing* columns are kept as written before the work started, so the starting point stays visible.

P4b and P4b.1 are on pull requests fitflex-functions#399 and fitflex-portal#276 (branch `feat/partner-addons-p4b-1203` in both). Merge and CI status: see the completion report.

Acceptance status: **met** · **met (decision open)** = built with a default that the owner still has to confirm · **part** (what is left is stated) · **external** (needs accountant, counsel or a native reviewer).

File short names: `addon-svc` = `src/services/partner-addon-service.mjs`; `addons-shared` = `src/shared/partner-addons.mjs`; `billing-svc` = `src/services/partner-billing-service.mjs`; `lifecycle` = `src/services/partner-billing-lifecycle.mjs`; `resolver` = `src/shared/partner-commercial.mjs` + `src/services/partner-plan-service.mjs`; `addon-routes` = `functions/partner-addons.mjs`; `addon-spec` = `specs/partner-addons.specs.mjs`; `billing-spec` = `specs/partner-billing.specs.mjs`; portal `sections-addons` = `src/components/commercial/sections-addons.tsx`; `sections-revenue` = `src/components/commercial/sections-revenue.tsx`; e2e = `tests/e2e/partner-addons.spec.ts`, `partner-billing.spec.ts`.

---

## 1. Instruction 1 — decisions and scope

| ID | Requirement | Existing | Missing | Backend | Portal | Tests | Decision | Status |
|---|---|---|---|---|---|---|---|---|
| I1-1 | Keep refund, held-payment, account-recovery, payment-history and admin-list isolation | In release-candidate (functions#398) | — | `refund-service`, `held-payments-service`, `account-recovery-service`, `subscription-service`, `admin-payment-service`, `payment-product` | — | `payment-reader-isolation.specs`, billing-spec "partner billing never appears…" | Approved | **met** |
| I1-2 | Raise-then-add; maximum before additive; unlimited stays unlimited | Built | — | addons-shared `applyAddOns` | — | addon-spec "entitlements merge…" | Approved | **met** |
| I1-3 | Preserve protected commitments | P2 floor applies to overrides; add-ons only add | A test that an add-on, its expiry or its removal never lowers a protected value | resolver | — | to add | — | **met (test "commercial arrangements… protected commitment")** |
| I1-4 | Validate operational system caps separately | Not built | Cap register (per feature: the system's own maximum) and a check at order, grant and activation | addons-shared, addon-svc, registry | cap shown in forms | to add | Caps list to confirm (D-9) | **met (register holds one cap so far: gym photographs 10; BL-36)** |
| I1-5 | Prevent purchases that cannot deliver the entitlement | Planned and metered add-ons cannot be published | Refuse when the cap, a release flag that is off, or an already-unlimited value makes the benefit undeliverable | addon-svc `eligibilityFor` | reason shown | to add | — | **met** |
| I1-6 | Verify release-candidate CI after P4 merges | functions cff7834 success; portal e35129d success | — | — | — | CI | — | **met** |
| I1-7 | Flaky tests in the backlog | BL-30, BL-31 | — | — | — | — | — | **met** |
| I1-8 | Mobile whole-suite run is not a clean pass | Recorded as incomplete | One clean full run | — | — | mobile suite | — | **met** (one complete run on the release-candidate commit: 4,922 passed, 1 skipped, 0 failed; no device test) |
| I1-9 | Commit P4b foundation, draft PRs, reconciled, compatible | functions#399, portal#276, same branch name, on latest release-candidate | — | — | — | CI green | — | **met** |
| I1-10 | Safeguards: test-only, capped at shadow, no AzamPay / settlement / commission / payout change, no usage charging, no second payment engine | All hold | — | — | — | addon-spec last test; billing-spec | — | **met** |
| I1-11 | Keep the operational Free plan; separate Basic / Growth / Pro; no automatic migration | Free default = explicit lists (P3); `sim_*` plans are simulation-only | — | P3 migration | — | P3 specs | — | **met** |
| I1-12 | Validate add-ons against current operational entitlements **and** proposed commercial plans | Eligibility uses the partner's resolved plan only | Evaluate each add-on against the `sim_basic / growth / pro` versions too (redundant, incremental, blocked) | addon-svc, resolver preview | simulator, catalogue | to add | — | **met (simulator takes any plan version, including the simulation plans)** |
| I1-13 | Do not sell a benefit already fully included or unlimited | Not built | Duplicate / redundant check (see I2-12) | addon-svc | reason shown | to add | — | **met** |
| I1-14 | Traceability document | This file | Instruction 4 rows | — | — | — | — | **met** |

## 2. Instruction 2 — catalogue and entitlements

| ID | Requirement | Existing | Missing | Backend | Portal | Tests | Decision | Status |
|---|---|---|---|---|---|---|---|---|
| I2-1 | Proposed catalogue as test configuration; nothing seeded | Nothing seeded; add-ons are created through the admin API | A repeatable **test fixture** of the reconciled catalogue (not a migration) | new fixture script under `specs/` or `scripts/` | — | uses it | Catalogue decisions (section 5) | **met (fixture + loader, CI databases only)** |
| I2-2 | Reconcile every product against registry, matrix, backend, portal, mobile, ACL, caps, dependencies | Section 4 below (first pass from the registry and matrix) | Per-product check of portal and mobile screens and ACL by running them | — | — | — | — | **part (registry, backend, caps and dependencies checked by test; portal and mobile screens and ACL per product were read, not exercised one by one)** |
| I2-3 | Classify implemented / partially / planned; planned and partial not purchasable unless deliverable | `implementationStatus` implemented / planned from the registry | "Partially implemented" state; release-flag awareness (a built feature whose switch is off is not deliverable) | addons-shared, addon-svc | status shown | to add | — | **met** |
| I2-4 | No cap increase without authorisation | None made | — | — | — | — | — | **met** |
| I2-5 | Identify overlaps; recommend consolidation | Section 4.4 | — | — | — | — | D-1 to D-6 | **met (recommendations made; decisions open)** |
| I2-6 | Configurable product families (Promote, Intelligence, Teams, Engage, Commerce, Business Services) as data | `family` is a fixed list of nine technical categories | `PartnerAddOnFamily` table (key, name, order, status), managed in admin; add-ons point at it | migration, addon-svc | family manager, selector | to add | Family of each product (section 4) | **met** |
| I2-7 | Eligibility: partner type, plans, plan rank, cohort | Built | — | addons-shared `checkEligibility` | **API only** | addon-spec "eligibility…" | — | **met** |
| I2-8 | Eligibility: individual partner | Not built | Rule kind `account` (allow / deny one billing account) | migration (rule kind), addons-shared | partner picker | to add | — | **met** |
| I2-9 | Eligibility: required features | Not built | Rule kind `requires_feature` evaluated on resolved entitlements | same | registry selector | to add | — | **met** |
| I2-10 | Required and incompatible add-ons; min and max quantity; effective dates | Built | — | addons-shared | **API only** | addon-spec | — | **met** |
| I2-11 | Eligibility: operational caps | Not built | See I1-4 | — | — | — | — | **met** |
| I2-12 | Registry-backed selectors | Capability selector in the draft form | Selectors for plans, cohorts, partners, add-ons, features in the rule editors | — | sections-addons | e2e | — | **met** |
| I2-13 | An add-on never grants role, ACL, KYC or operational permission | True by construction: an add-on writes entitlements only; no route reads them to allow anything | A test that asserts it (a partner without the role / KYC / scope gets the same refusals with the add-on held) and a statement in the docs | — | — | to add | — | **met** |
| I2-14 | Boolean OR, maximum, additive, unlimited, non-entitlement services | Built | — | addons-shared | — | addon-spec | — | **met** |
| I2-15 | Approved replacements | Overrides (P2) replace after add-ons | Test of an override on a key an add-on also grants; documented precedence | resolver | — | to add | — | **part (overrides still apply after add-ons; no new test of an override on an add-on key)** |
| I2-16 | Source attribution for every effective entitlement | Plan, arrangement, add-on, override, registry default are named; an add-on lists its instances | All contributing sources for one value (plan 5 + raise 40 + 3×10), not only the last one | resolver | simulator | to add | — | **met** |
| I2-17 | Validate quantities and caps before purchase **and** activation | Quantity at order and at grant approval | Re-check at activation (payment approval); caps | addon-svc `applyCharge` | — | to add | What happens to a payment whose add-on can no longer activate (proposal: keep as credit + review, as for a failed activation) (D-10) | **met (decision open: D-10)** |
| I2-18 | Concurrent purchases and pending orders | Pending orders count toward the maximum; account row is locked in the order transaction | A concurrency test (N simultaneous orders never exceed the maximum) | addon-svc | — | to add | — | **met** |
| I2-19 | Refuse a Boolean add-on already included by the plan, another add-on, a grant or a protected arrangement | Not built | `addon_already_included` with the source; applies to order and grant | addon-svc | reason shown | to add | — | **met** |
| I2-20 | Detect overlapping pending purchases | Same product: counted by quantity. Different products granting the same feature: not detected | Overlap by granted key across live and pending instances | addon-svc | — | to add | — | **met** |
| I2-21 | Distinguish duplicate Boolean from incremental capacity | Merge methods differ; no purchase rule | Rule: `grant` duplicates refused; `add` allowed up to max and cap; `max` refused when the current value is already ≥ the amount | addon-svc | — | to add | — | **met** |
| I2-22 | Upgrade makes an add-on redundant: identify, explain, stop future renewal under an approved policy, keep prepaid value, credit review, keep records; never auto-cancel independent or protected benefits | Not built | Redundancy detection on plan change; policy field (versioned billing policy) `redundantAddOnRenewal: stop_at_period_end | keep`; review item; no automatic cancellation | lifecycle, addon-svc, policy | reconciliation view | to add | Policy default (D-11) | **met (decision open: D-11)** |
| I2-23 | Quantity increases | A second order adds a second instance up to the maximum | Decide: one instance with quantity changes, or several instances (today) (D-12); co-terming | addon-svc | — | to add | D-12 | **met (decision open: D-12; more capacity is a new order)** |
| I2-24 | Scheduled quantity reductions | Not built | `pendingQuantity` applied at the next renewal | migration, addon-svc, lifecycle | action | to add | — | **met** |
| I2-25 | Cancellation, resume, early renewal, expiry, grace, early termination with unused-value review | Built | — | addon-svc | sections-addons | addon-spec | — | **met** |
| I2-26 | Future activation | Not built | `startsAt` on an order or grant; the add-on counts from that date | migration, addon-svc, resolver | field | to add | — | **met** |
| I2-27 | Approved extensions | Not built | Request kind `addon_extend` (two people) | migration (kind), addon-svc | action | to add | — | **met** |
| I2-28 | Professional services: payment status separate from fulfilment status | A service is "active" once paid | `fulfilmentStatus` (pending, in progress, delivered, cancelled), who delivered, when; never an entitlement | migration, addon-svc | status + action | to add | Who marks delivery (proposal: billing administrator, with a note) (D-13) | **met (decision open: D-13)** |
| I2-29 | Packs: time-limited capacity, never represented as consumable before P4c | Pack = extra capacity for N days; admin hint says use is not counted | Wording review everywhere a pack appears (catalogue, order, invoice line, partner API); refuse "units" language | addon-svc descriptions | labels | to add | — | **met** |
| I2-30 | Consolidated decision register | Section 5 | Owner answers | — | — | — | — | **met (register updated below)** |
| I2-31 | Do not publish with unresolved material decisions | Publication is two-person | A "blocking decisions" check is a process rule, not code; proposal: a required `decisionRef` note on publication | — | — | — | D-14 | **met (`decisionRef` kept; process rule)** |

## 3. Instruction 3 — billing, administration and reporting

| ID | Requirement | Existing | Missing | Backend | Portal | Tests | Decision | Status |
|---|---|---|---|---|---|---|---|---|
| I3-1 | Independent monthly, quarterly, annual; fixed-duration; one-time | Built | — | addon-svc | — | addon-spec | — | **met** |
| I3-2 | Free partners hold independent recurring add-ons with no paid plan | Built | — | addon-svc | e2e | addon-spec, e2e | — | **met** |
| I3-3 | Subscription-aligned recurring billing; aligned add-ons renew with the base subscription | Not built | `billingAlignment: independent | subscription` on the version or order; aligned renewals raised with the subscription renewal | migration, addon-svc, lifecycle | selector | to add | First-period rule (I3-4) | **met** |
| I3-4 | No silent shortening of a paid period; until proration: approved initial-period price, future activation, or an independent full period | Independent full period only | The three options as an explicit, approved choice per add-on version | addon-svc, price table (`initial_period` price) | shown at order | to add | Which option is the default (D-15) | **met (decision open: D-15)** |
| I3-5 | Africa/Dar_es_Salaam and existing calendar rules | Built (shared with P4) | — | `partner-billing.mjs` | — | billing-spec "calendar…" | — | **met** |
| I3-6 | Consolidated invoices: subscription, recurring and one-time add-ons, discounts, tax, credits | `POST /invoices { billingAccountId }` already puts all of an account's pending charges with one tax configuration on one draft; orders and renewals each draft their own invoice | A consolidation rule (same account, currency, tax configuration, due window), used by orders and by the lifecycle run; credits applied on the consolidated invoice | billing-svc `draftInvoiceIn`, lifecycle, addon-svc | invoice view groups lines | to add | Whether a new order joins an open **draft** or always gets its own (D-16) | **met (decision open: D-16)** |
| I3-7 | Each charge keeps its deterministic source identity; no duplicate invoice or allocation | Built | — | billing-svc | — | billing-spec | — | **met** |
| I3-8 | Issued invoices immutable; never add a product to an issued invoice | Built (trigger) | — | P4 migration | — | billing-spec | — | **met** |
| I3-9 | Separate test invoice with an explainable reason when consolidation is not possible | Refusal `mixed_tax_configuration` only | A stored `separateReason` on the invoice | billing-svc | shown | to add | — | **met** |
| I3-10 | Benefits activate only when the invoice is fully settled; partial payment never activates | Built | A test with a **multi-line** invoice (subscription + add-ons) | billing-svc | — | to add | Line-level allocation stays out unless approved | **met** |
| I3-11 | Exemptions, discounts, founding and cohort benefits, complimentary, promotional, partner-specific, protected commitments applied correctly to add-ons | Exemption tested; discount and cohort paths shared with P4 | Add-on tests for discount, cohort arrangement, partner-specific arrangement, protected commitment | billing-svc `decideCharge` | — | to add | — | **met (exemption, partner discount, cohort discount, protected commitment tested on add-ons)** |
| I3-12 | Complimentary benefits create no financial obligation | Built | — | addon-svc | — | addon-spec | — | **met** |
| I3-13 | No automatic classification or grant to real partners | Nothing automatic | — | — | — | — | — | **met** |
| I3-14 | Admin: catalogue management | Built | Edit name / description; retire a product | addon-routes | sections-addons | e2e | — | **met** |
| I3-15 | Admin: version and price management | Draft, publish, price, retire | Version history view; compare versions; price history | — | sections-addons | e2e | — | **part (draft, publish, price, retire; the catalogue shows the version in force and its prices; no side-by-side version comparison)** |
| I3-16 | Admin: multiple entitlement grants per add-on | API accepts several; form offers one | Multi-grant editor | — | sections-addons | e2e | — | **met** |
| I3-17 | Admin: eligibility and dependency configuration | API only | Rule editors with selectors | — | sections-addons | e2e | — | **met** |
| I3-18 | Admin: partner add-on management | Order, cancel, resume, end | Quantity change, extension, future start, fulfilment | — | sections-addons | e2e | — | **met** |
| I3-19 | Admin: complimentary and promotional grants | Built | — | — | — | e2e | — | **met** |
| I3-20 | Admin: commercial approvals | Built (Financial approvals) | — | — | sections-revenue | e2e | — | **met** |
| I3-21 | Admin: add-on simulator | Not built | See I3-25 | — | — | — | — | **met** |
| I3-22 | Admin: revenue and adoption reporting | Counts only | See I3-27 | — | — | — | — | **met** |
| I3-23 | Admin: audit history | `GET /events` exists; no screen | History view with filters | — | sections-addons | e2e | — | **met** |
| I3-24 | Clear implementation status, publication status, periods, dates, quantities, dependencies, caps, entitlement impact; no raw keys | Status, period, quantity and "gives" are shown; add-on key is typed once at creation | Dates, dependencies, caps, impact; rule selectors | — | sections-addons | e2e | — | **met** |
| I3-25 | Combined entitlement and pricing simulator (partner, current or proposed plan, add-ons, quantities, arrangements, activation date, period) showing entitlements before and after with sources, added capacity, redundancy, eligibility / dependency / cap failures, protected commitments, recurring and one-time price, test tax, estimated consolidated invoice | P2 simulator resolves a partner with a preview plan; `availableFor` gives eligibility | A read-only `POST /simulate` that prices and resolves a proposed basket and writes nothing | addon-svc + resolver + `priceCharge` / `invoiceTotals` | simulator extension | to add (incl. "creates no row") | — | **met** |
| I3-26 | Simulator creates no financial obligation | — | Asserted by row counts before and after | — | — | to add | — | **met** |
| I3-27 | Reporting split: subscription, recurring add-on, one-time add-on, complimentary, discounted, receivables, collections, credits, renewals, cancellations, active add-ons, adoption, attachment rate | P4 overview does not split by source | Split by charge source; add-on metrics | lifecycle `overview`, addon-svc | overview, add-on report | to add | Metric definitions to approve (section 6) | **met** |
| I3-28 | Metric definitions and denominators documented | Section 6 (proposal) | Approval | docs | — | — | D-17 | **met (decision open: D-17)** |
| I3-29 | Recurring vs one-time; observed vs simulated vs invoiced vs collected | Invoiced vs collected separate; simulated lives in Insights | One report page that names all four side by side | — | reports | to add | — | **part (recurring vs one-time and invoiced vs collected are on the report; observed and simulated stay in Insights and are named there, not on the same page)** |
| I3-30 | Filters: partner type, partner, billing account, plan version, add-on version, cohort, arrangement, billing period, status, date range | API: partner type, partner, account, cohort, status, dates, plan version (some lists). Screens: partner type, status, dates | Add-on version, arrangement, billing period in the API; all of them in the screens | lifecycle list helpers, addon-svc | filter bar | to add | — | **met for the add-on report and partner add-on list; the older charge and invoice lists keep partner, type, status and dates (BL-37)** |
| I3-31 | Partner API: available add-ons, eligibility | `GET /partner/addons` | — | addon-routes | — | addon-spec | — | **met** |
| I3-32 | Partner API: price and entitlement preview | Not built | `POST /partner/addons/preview` (the simulator, scoped to the caller) | addon-routes | — | to add | — | **met** |
| I3-33 | Partner API: current add-ons and status | Held quantity only | `GET /partner/addons/mine` | addon-routes | — | to add | — | **met** |
| I3-34 | Partner API: purchase intent | `POST /partner/addons/orders` | A guard that it cannot be used live (it is test-only by the database ceiling; add an explicit "purchases disabled" switch) | addon-routes, flags | — | to add | Separate switch `PARTNER_ADDONS_SELF_SERVICE` (D-18) | **met** |
| I3-35 | Partner API: invoice information | P4 partner invoice routes | — | — | — | billing-spec | — | **met** |
| I3-36 | Partner API: renewal and cancellation **requests** | Not built for partners | `POST /partner/addons/:id/cancel-request` and `/resume`; early renewal | addon-routes | — | to add | Does a partner cancellation at period end need staff approval? (D-19) | **met (decision open: D-19)** |
| I3-37 | Billing-account isolation and existing ACLs | Built for the two routes | Same for the new ones; staff refused | — | — | to add | — | **met** |
| I3-38 | Live partner purchases not enabled | Test-only ceiling | Explicit switch (I3-34) | — | — | — | — | **met** |
| I3-39 | Portal can manage commercial products without mobile | API is channel-neutral | Screens are P6 | — | — | — | — | **met (contract)** |
| I3-40 | Backlog: missing revenue filters | — | I3-30 | — | — | — | — | **part (BL-37)** |
| I3-41 | Backlog: cohort and partner-specific enforcement rule interfaces (BL-2) | API only | Rule dialog scopes | — | `sections-insights` | e2e | — | **met** |
| I3-42 | Backlog: observation failure monitoring (BL-4) | Failures are logged | Count per day, shown in Insights, in the ops alert | `partner-shadow-service` | Insights | to add | — | **part (counted and shown; not in the ops e-mail job: BL-34)** |
| I3-43 | Backlog: reconciliation usability | Lists and the reversal guide | Actions from each row (open invoice, raise credit), filters, counts | — | sections-revenue | e2e | — | **part (attention counts and review reasons added; no new row actions)** |
| I3-44 | Backlog: remaining financial integration tests | P4 closure covered six workflows | Multi-line invoice, add-on discount paths, aligned renewal | — | — | to add | — | **met** |
| I3-45 | Guided reversal reachable in the admin portal | Yes: Revenue → Reconciliation → "Reversed payments to reconcile" | — | — | sections-revenue | e2e "a reversed payment opens a guided reconciliation…" | — | **met** |
| I3-46 | Version-control the backlog and traceability documents; no private records, credentials, secrets or database dumps | The files are in the parent repo's `docs/plans`, **not committed** | A docs pull request into the parent repo's release-candidate (proposal: `docs/plans/partner-monetisation/`); screenshots show test accounts only | parent repo | — | — | Location and whether screenshots are included (D-20) | **met** (parent repo pull request #154 into release-candidate, `docs/plans/partner-monetisation/`; not merged) |
| I3-47 | Record backlog items that need wider scope | Section 7 | — | — | — | — | — | **met** |

---

## 4. Catalogue reconciliation (validated by `specs/partner-addons.specs.mjs`, "the proposed 27-product TEST catalogue")

Source: the feature registry as migrated (P2, P3, P4b.1), the P3 traceability matrix, and each module's code. The registry side of every row is now asserted by a test that loads the fixture: availability, release switch, partner type, system cap, and whether publication is refused. **Portal, mobile and ACL per product were read in code, not exercised screen by screen (I2-2).** Fixture: `fitflex-functions/specs/fixtures/partner-addons-test-catalogue.mjs`. In the fixture the 9 built and the 6 switch-gated products are published as TEST add-ons (15); the other 12 stay drafts. The four featured placements are registered as `partial` since P4b.1.

Classification: **implemented** (the promised benefit exists and can be delivered) · **partial** (something exists but the promise as worded cannot be delivered by a purchase today) · **planned** (not built).

"Sellable in a test now" means: could be published as a test add-on whose promise is true. Even then, **on today's operational Free plan every built capability is already included and unlimited, so nothing below is an incremental benefit until a partner is on a plan with limits** (I1-13).

### 4.1 Gym owners

| Product (test price) | Registry key | Class | Kind | Sellable in a test now | Notes | Family (proposed) |
|---|---|---|---|---|---|---|
| Additional staff, +1, 5,000 / month | `gym.staff_seats` (limit, stock) | implemented | additive | Yes | Staff still need their own role and scopes; the add-on gives a seat, not a permission | Teams |
| Additional location, +1, 15,000 / month | `gym.locations` (limit, stock) | implemented | additive | Yes | A new gym still goes through approval and KYC | Teams |
| Advanced analytics, 15,000 / month | `gym.analytics_advanced` | planned | — | **No** | Nothing beyond attendance and retention exists | Intelligence |
| Additional photographs, +5, 5,000 / month | `gym.gallery_photos` (limit, stock) | implemented, **capped at 10** | additive | Only while plan limit + add-ons ≤ 10 | Proposal Basic 5 → one add-on reaches the cap; Growth 15 and Pro 30 exceed it already (R-16) | Promote |
| Custom gym passes, 10,000 / month | `gym.custom_passes` (flag `GYM_CUSTOM_PASSES`, on) | implemented | boolean | Yes | — | Commerce |
| Featured gym listing, 15,000 for 7 days | `gym.promotions` | **partial** | time-limited or service | **No** as an entitlement | Promotions exist but are run by FitFlex staff through moderation; a purchase places nothing automatically. Could be sold only as a staff-fulfilled service with a fulfilment status (I2-28) | Promote |
| Promotional campaign pack, 10,000 / pack | `gym.promo_campaigns` | planned | pack | **No** | Not built; and a consumable pack waits for P4c | Promote |
| Multi-branch reporting, 20,000 / month | `gym.multi_branch_reporting` | planned | — | **No** | Attendance reporting already spans an owner's gyms; no separate capability exists | Intelligence |
| Member engagement tools, 10,000 / month | `gym.member_messaging`, `gym.message_campaigns`, `gym.engagement_insights` | implemented, **boundary unclear** | boolean and/or capacity | After a decision | "Tools" is not one capability: messaging (on/off), campaigns a month (a number), retention insights (on/off) | Engage |

### 4.2 Trainers

| Product (test price) | Registry key | Class | Kind | Sellable in a test now | Notes | Family (proposed) |
|---|---|---|---|---|---|---|
| Additional active clients, +10, 5,000 / month | `trainer.clients` (limit, stock) | implemented | additive | Yes | — | Teams |
| Training plan builder, 8,000 / month | `trainer.plan_builder` | implemented | boolean | Yes | — | Engage |
| Reusable training templates, 5,000 / month | `trainer.plan_templates` | implemented | boolean | Yes | Useless without the plan builder: needs "requires feature" (I2-9) | Engage |
| Advanced client insights, 10,000 / month | `trainer.client_insights` | planned | — | **No** | — | Intelligence |
| Featured trainer profile, 10,000 for 7 days | `trainer.promotions` | **partial** | time-limited or service | **No** as an entitlement | As the gym listing | Promote |
| Group training management, 10,000 / month | `trainer.group_training` | planned | — | **No** | — | Engage |
| Business analytics, 10,000 / month | `trainer.business_analytics` | planned | — | **No** | — | Intelligence |
| Promotional campaign pack, 5,000 / pack | `trainer.promo_campaigns` | planned | pack | **No** | — | Promote |

### 4.3 Vendors

| Product (test price) | Registry key | Class | Kind | Sellable in a test now | Notes | Family (proposed) |
|---|---|---|---|---|---|---|
| Additional product listings, +25, 5,000 / month | `vendor.products` (limit, stock) | implemented | additive | Yes | — | Commerce |
| Additional staff, +1, 5,000 / month | `vendor.staff_seats` (limit, stock) | implemented | additive | Yes | — | Teams |
| Advanced sales reports, 10,000 / month | `vendor.reports` (flag `VENDOR_TOOLS`) | implemented, **switch off in production** | boolean | In test only | "Advanced" versus the existing reports is undefined; there is one reports capability | Intelligence |
| Bulk product import, 10,000 / month | `vendor.import` (`VENDOR_TOOLS`) | implemented, switch off | boolean | In test only | — | Commerce |
| Point of sale, 15,000 / month | `vendor.pos_sales` (`VENDOR_TOOLS`) | implemented, switch off | boolean | In test only | — | Commerce |
| Featured storefront, 15,000 for 7 days | `vendor.banners` (`SHOP_BANNERS`, on) / `vendor.promotions` (planned) | **partial** | time-limited or service | **No** as an entitlement | A vendor can propose a banner; placement is decided by staff | Promote |
| Featured product, 5,000 for 7 days | `vendor.promotions` | **partial** | time-limited or service | **No** | Staff-run promotion slots | Promote |
| Flash sale tools, 10,000 / month | `vendor.flash_sales` (`SHOP_FLASH_SALES`, off) | implemented, switch off | boolean | In test only | — | Promote |
| Purchase management, 15,000 / month | `vendor.purchases` (`VENDOR_TOOLS`) | implemented, switch off | boolean | In test only | Depends on stock records | Commerce |
| Business documents, 10,000 / month | `vendor.documents` (`VENDOR_TOOLS`) | implemented, switch off | boolean | In test only | Not a fiscal receipt (VFD is still with counsel) | Business Services |

Totals: 27 products. Implemented and deliverable: 9. Implemented behind a switch that is off in production: 6. Implemented with an unclear boundary: 1. Partial: 4. Planned: 7.

### 4.4 Overlaps and recommendations

| # | Overlap | Recommendation |
|---|---|---|
| O-1 | Gym "Advanced analytics", "Multi-branch reporting" and the existing attendance and retention reports | One Intelligence product once something beyond today's reports is built. Until then neither is sellable. Do not sell today's reports twice |
| O-2 | Gym "Member engagement tools" versus messaging, campaigns a month and retention insights | Define three distinct benefits: messaging (feature), extra campaigns (capacity, per month), retention insights (feature). Or one bundle add-on that grants all three (needs multi-grant, I3-16) |
| O-3 | "Featured listing / profile / storefront / product" and "Promotional campaign pack" (all partner types) versus the staff-run promotion module | One Promote family with a clear split: **placement for N days** (time-limited, staff-fulfilled until self-service exists) versus **campaign packs** (consumable, P4c). Neither is an automatic entitlement today |
| O-4 | Vendor "Featured storefront" versus "Featured product" versus "Flash sale tools" | Storefront = banner slot; product = promoted product slot; flash sale = a pricing tool, not a placement. Keep three products with those definitions |
| O-5 | Trainer "Training plan builder" and "Reusable templates" | Keep both; templates require the builder (dependency by feature, I2-9), or sell one "Coaching tools" bundle |
| O-6 | Trainer "Business analytics" versus "Advanced client insights" | Both planned. Decide whether they are one product before either is built |
| O-7 | Vendor "Advanced sales reports" versus the single reports capability | Either drop "advanced" and sell reports, or define what the advanced tier adds (not built) |
| O-8 | "Additional staff" for gyms and for vendors | Two products (different registry keys and partner types) with one family and one name pattern |
| O-9 | Add-ons versus the proposed Growth and Pro plans | Every Boolean add-on is redundant on a plan that includes the feature. The purchase rule (I2-19) and the simulator must say so; price ladders need checking so a plan upgrade is never dearer than the add-ons it replaces |

---

## 5. Consolidated decision register

Nothing commercial should be published while a **material** row is open.

| # | Decision needed | Material | My recommendation |
|---|---|---|---|
| D-1 | Member engagement tools: three benefits or one bundle (O-2) | Yes | Three, plus an optional bundle |
| D-2 | Featured placements: sell as a staff-fulfilled service now, or wait for self-service placement | Yes | Wait, or sell only with an explicit fulfilment status and no automatic promise |
| D-3 | Advanced analytics / multi-branch reporting / advanced sales reports / business analytics / client insights: what each adds beyond what exists | Yes | Keep all planned until specified and built |
| D-4 | Promotional campaign packs: consumable (P4c) or a monthly allowance | Yes | Monthly allowance first (capacity), packs after P4c |
| D-5 | Templates sold separately or with the plan builder | No | Separate, with a feature dependency |
| D-6 | Vendor tool add-ons while `VENDOR_TOOLS` and `SHOP_FLASH_SALES` are off in production | Yes | Not sellable until the switches are on; treat "switch off" as not deliverable |
| D-7 | The five capabilities I placed in the P3 matrix (still unconfirmed) | Yes | Confirm or move |
| D-8 | Communication allowances have no numbers (campaigns a month per plan) | Yes | Numbers per plan before any plan or add-on on them |
| D-9 | Operational caps: the list of system maximums and whether any may ever be raised (gym photographs 10) | Yes | Register the caps; no raise without its own change |
| D-10 | A paid add-on that can no longer activate at payment time | Yes | Keep the payment as account credit with a review item; never lose it |
| D-11 | Redundant add-on after an upgrade: stop renewal at period end, or keep until the partner cancels | Yes | Stop the next renewal, keep the paid period, raise a credit review; never cancel protected or complimentary benefits |
| D-12 | Quantity increases: several instances (today) or one instance whose quantity changes | No | One instance per product with co-termed quantity; simpler invoices |
| D-13 | Who marks a professional service as delivered | No | Billing administrator, with a note; partner sees the status |
| D-14 | A required decision reference on every publication | No | Yes: a short text field kept with the approval |
| D-15 | First period of a subscription-aligned add-on until proration exists | Yes | Future activation at the next subscription renewal by default; an approved initial-period price as the alternative |
| D-16 | Does a new order join an open draft invoice | No | Join a draft of the same account, currency and tax configuration; never an issued one |
| D-17 | Metric definitions (section 6) | Yes | Approve or amend |
| D-18 | A separate switch for partner self-service ordering | No | Yes, off by default |
| D-19 | Partner cancellation at period end: immediate booking or a request staff approve | Yes | Immediate booking at period end, with resume; ending now stays a two-person request |
| D-20 | Where the monetisation documents are version-controlled, and whether screenshots go in | No | Parent repo, `docs/plans/partner-monetisation/`, screenshots of test accounts only |
| D-21 | Trainers have no web portal (required before commercial launch) | Yes | Scope it with the parity register; outside P4b.1 |
| D-22 | Ten capabilities proposed in D-2 of P3 that are not built | Yes | Stay planned |
| D-23 | Product family of each product (section 4) | No | As proposed |
| D-24 | Price ladder: sum of add-ons versus the next plan's price | Yes | Check in the simulator before any price is approved |

---

## 6. Proposed metric definitions (for D-17)

All amounts are test amounts in this phase. "Invoiced" uses issued, non-void invoices; "collected" uses approved payment allocations.

| Metric | Definition | Denominator |
|---|---|---|
| Base subscription revenue | Net of invoice lines whose charge source is subscription activation or renewal | — |
| Recurring add-on revenue | Net of lines with source `addon_recurring` | — |
| One-time add-on revenue | Net of lines with source `addon_one_time` | — |
| Monthly recurring revenue | For each live paid subscription and each live purchased recurring add-on: latest net period price ÷ months in its period, × quantity | — |
| Complimentary / promotional add-ons | Count of live add-ons by source; value at list price shown separately as "not charged", never as revenue | — |
| Discounted add-ons | Count and discount amount of add-on charges with a discount > 0 | — |
| Outstanding receivables | Balance of issued, unpaid, non-lapsed invoices | — |
| Verified collections | Sum of allocations to invoices | — |
| Credits and adjustments | Credit notes, account-credit entries, approved adjustments, each on its own line | — |
| Renewals | Renewal charges applied in the period (subscriptions and add-ons separately) | Renewals due in the period → renewal rate |
| Cancellations | Subscriptions and add-ons that ended by cancellation in the period | Live at the start of the period → cancellation rate |
| Active add-ons | Add-ons in `active` or `grace` at the report date | — |
| Add-on adoption | Billing accounts holding ≥ 1 live add-on of a product | Billing accounts **eligible** for that product |
| Attachment rate | Billing accounts holding ≥ 1 live purchased add-on | Billing accounts with a live paid subscription; reported separately for free-plan accounts (denominator: active partners of the type) |
| Observed | Shadow observations (P3). Never revenue, never billable |
| Simulated | Insights estimates from typed prices. Never revenue |

---

## 7. Items that need wider scope than P4b.1 as instructed so far

| Item | Why |
|---|---|
| Self-service promotion placement (featured listing, profile, storefront, product) | A product feature in the promotion module, not billing |
| The seven planned capabilities | Product builds |
| Trainer web portal | P6 prerequisite |
| Raising any operational cap | Needs separate authorisation |
| Pack consumption, metered add-ons | P4c |
| Proration | Explicitly deferred |
| Evidence file upload, sending notifications | P6 |
| Tax and legal answers | External |

---

## 8. Instruction 4 — execution and acceptance

| # | Acceptance criterion | Evidence | Status |
|---|---|---|---|
| 1 | P4 post-merge CI verified | release-candidate: fitflex-functions cff7834 Backend Tests success; fitflex-portal e35129d Portal Checks success | met |
| 2 | Payment isolation intact | `payment-reader-isolation.specs`; billing spec; add-on source check (no payment table touched) | met |
| 3 | Refund and held-payment guards remain | unchanged files; isolation specs pass | met |
| 4 | All 27 catalogue entries evaluated | fixture + test "the proposed 27-product TEST catalogue" | met |
| 5 | Planned capabilities cannot be purchased | same test (publication refused; order and grant `addon_not_available`); "catalogue: … nothing sold that cannot be delivered" | met |
| 6 | Free partner access preserved | default plan untouched; tests assert `isDefaultPlan` and unlimited values after every step | met |
| 7 | Future plans separate from operational defaults | no plan seeded or changed; simulation plans stay simulation-only | met |
| 8 | Free partners can receive eligible test add-ons | "a partner on the free default plan buys an add-on…"; "free partners: an add-on is sold only when it adds something"; browser test | met |
| 9 | Redundant Boolean purchases prevented | `addon_already_included` (plan, add-on, commitment), `addon_overlaps_pending` | met |
| 10 | Unlimited entitlements handled | `addon_already_unlimited`; unlimited stays unlimited in the merge | met |
| 11 | Raise-then-add | "entitlements merge…"; "caps and concurrency: raise first then add" | met |
| 12 | Caps cannot be bypassed | draft refused above the cap; order refused alone, with waiting orders, and at once; photographs 5 + 5 = 10, never 15 | met |
| 13 | Concurrent purchases do not duplicate quantities | three orders at once: one accepted, one instance, one charge | met |
| 14 | Protected commitments remain protected | "commercial arrangements… protected commitment is never lowered, duplicated or touched" | met |
| 15 | Subscription-aligned billing works | "billing with the subscription…" (future start, first-period price, next renewal) | met |
| 16 | Independent cycles work | "recurring add-ons renew on their own period…" | met |
| 17 | Consolidated invoices reconcile | "consolidated invoices…"; lines add up; reconciliation balanced | met |
| 18 | Partial payment does not activate early | part payment on a two-line invoice: neither starts | met |
| 19 | Verified payment activates each add-on exactly once | activation events counted; retry is `not_applicable` | met |
| 20 | One-time add-ons do not renew | "one-time and time-limited add-ons…" | met |
| 21 | Complimentary grants create no charges | "complimentary and promotional add-ons…"; extension test | met |
| 22 | Expired add-ons are excluded | resolver ignores expired and cancelled add-ons (several tests) | met |
| 23 | Quantity changes follow effective-date rules | "changes over time…" (kept until the period begins) | met |
| 24 | Upgrades identify redundant add-ons | "after an upgrade…"; simulator `redundantHeld` | met |
| 25 | Unused prepaid value preserved for review | review raised once, nothing credited automatically | met |
| 26 | Service fulfilment distinct from payment | "changes over time…" (paid, pending, in progress, delivered) | met |
| 27 | Admin forms support multiple grants | draft dialog; browser test; backend test | met |
| 28 | Eligibility and dependencies configurable in the portal | rule editors; browser test (two rules saved, counted in the catalogue) | met |
| 29 | Simulator creates no obligations | every `Partner*` table and the audit log counted before and after; browser test | met |
| 30 | Revenue and adoption reporting available | "reports and the partner contract…"; browser test | met |
| 31 | Revenue filters work | each filter asserted (backend and browser) | met |
| 32 | Partner APIs enforce isolation | another partner: 404; staff: 403; body cannot name another account | met |
| 33 | Maker-checker remains effective | own request, own draft, wrong area all refused (P4b test; extension test) | met |
| 34 | Cache invalidation works | cache primed, payment approved, next answer has the add-on | met |
| 35 | Backend regression passes | local whole suite 4,358 of 4,358; CI Backend Tests pass on 2d5dcb7 | met |
| 36 | Portal build and regression pass | local: build pass, 28 browser tests pass, switch-off run pass. CI: build and commercial job pass; the general shards were still running when this was written | met locally; CI pending |
| 37 | Relevant mobile regression passes | whole suite on release-candidate 771ddaf: 4,922 passed, 1 skipped, 0 failed (no mobile code changed) | met |
| 38 | Commercial CI job passes against a compatible backend | portal#276 job "commercial centre, real backend" pass against the backend branch of the same name | met |
| 39 | No real partner charged or restricted | test-only database checks; enforcement capped at shadow; flags off | met |
| 40 | No production deployment | nothing promoted to main, nothing deployed | met |

## 9. Decision register after P4b.1

Rows D-1 to D-24 in section 5 stand. What changed:

| # | Now |
|---|---|
| D-2, D-6 | Enforced as recommended: partly built and switched-off capabilities cannot be sold. The owner can still decide otherwise per product |
| D-9 | One cap registered (gym photographs, 10). The rest of the register is BL-36 |
| D-10, D-11, D-12, D-13, D-15, D-16, D-18, D-19 | Built with the recommended default; each is one setting or a small change if the owner decides differently |
| D-14 | `decisionRef` is kept with a version and its publication; it is optional, not required |
| D-20 | Proposed location used: parent repo `docs/plans/partner-monetisation/` |
| D-25 (new) | After an upgrade, add-ons that follow the subscription run to the new period end without a charge for the difference (no proration). Confirm, or wait for proration (BL-32) |
| D-26 (new) | A free partner may buy only what adds something. Under today's free plan that is: services, and capabilities not included by default. Confirm this reading of Instructions 1 and 3 |
| D-27 (new) | `PARTNER_ADDONS_SELF_SERVICE`: who may switch it on, and when (not before P6 and counsel) |
