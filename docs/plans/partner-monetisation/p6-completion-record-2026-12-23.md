# Partner Monetisation P6: Full Partner Commercial Experience, completion record (23 Dec 2026)

This records what P6 built, where each acceptance criterion stands, and what is still open. Everything is **dormant**: every switch is off. Nothing here charges a partner, calls live AzamPay, issues a real invoice, or changes member subscriptions, commissions, settlements or payouts. All PRs go into `release-candidate` only. Nothing is merged without the owner's separate authorisation. P7 has not started.

Related: [P6.0 discovery and architecture](p6-0-discovery-and-architecture-2026-12-23.md) (information architecture, state wording, role matrix, slice plan).

## 1. Branches (feat/partner-p6-1223 in each repo)

| Repo | What it carries |
|---|---|
| fitflex-functions | P5c.1 follow-ups F-1..F-5. Centre API (overview, entitlements, plan catalogue, preview, self-service plan actions, notices, terms, billing enquiries plus FitFlex admin enquiry routes). Migration `20270501090000-partner-billing-enquiries`. Security review fixes. Specs. `docs/partner-centre-api.md` |
| fitflex-portal | `/owner/billing`, `/trainer/billing` and `/vendor/billing`, each with 6 tabs. Admin "Partner enquiries" view under Revenue. e2e `tests/e2e/partner-centre.spec.ts` (9 tests, 2 of them on mocked responses) |
| fitflex-mobile | The same centre in the owner, trainer and vendor apps, reached from an entry tile. Widget tests `test/partner_centre_test.dart` (16 tests plus a screenshot group) |
| fitflex (docs) | This record and the P6.0 document |

**Migration order:** one new migration, `20270501090000-partner-billing-enquiries.cjs`. It is the latest on `release-candidate` at the time of writing, so nothing on RC has a later timestamp. It must deploy after `20270430091500-partner-provider-payments.cjs`. Its rows carry a CHECK `isTest = true`, so going live needs a further migration (see §9).

## 2. Screen inventory

The portal and mobile have the same tabs, actions and refusal codes. Staff see only Overview and Plan ("what the plan includes").

| Tab | Content | Owner | Staff |
|---|---|---|---|
| Overview | Plan, lifecycle state, entitlement counts, protected-benefit flag, money strip (payable now, open invoices, non-cash credit, under review), recent notices, TEST banner | ✓ | Plan and counts only |
| Plan | What you have (every capability with included / limited / unlimited / not included / planned and its origin), subscription line (state, period, trial/grace end, booked cancel or change), catalogue with per-plan action, preview, confirm, withdraw, cancel at period end, resume, schedule or clear a downgrade | ✓ | Capabilities only (origin shown as plan / default / other) |
| Billing | Invoices with a status filter (All / To pay / Paid / Cancelled), invoice detail (lines, totals, payments noted, credit), PDF (TEST, not fiscal), pay (manual "I have paid"; mobile-money prompt only when the server offers it, sandbox label), payment tracker with bounded back-off, payment history (13 partner states), payment confirmation (not a fiscal receipt), account credit | ✓ | — |
| Add-ons | Held add-ons (status, quantity, period end, "ends at period end", redundant, fulfilment state, stop or keep). Catalogue (price, eligibility, not for sale). Ordering after a server preview, only with `PARTNER_ADDONS_SELF_SERVICE` on | ✓ | — |
| Usage | Allowances per meter (operational or billable, unlimited marked, Free-plan unlimited explained), packs (left and expiry), authorised extra budget, rates, periods, disputes | ✓ | — |
| Help | Billing enquiries (8 categories, contextual links to an invoice, payment, add-on or usage event), thread with FitFlex replies (no staff names), notices, terms and policy (drafts, nothing to accept) | ✓ | — |
| Admin: Partner enquiries (portal Revenue) | List and filter, read the thread, reply as FitFlex, close. A reply changes no financial record | Finance (`partner_billing`); read with `partner_finance_view` | — |

Screenshots: portal `p6-screenshots/portal/` (real local backend, TEST data; `10-` and `11-` use mocked responses). Mobile `p6-screenshots/mobile/` (mocked repository, labelled). Both live under `.claude/reports/` on the owner's machine.

## 3. Mobile ↔ portal parity

| Capability | Portal | Mobile | Note |
|---|---|---|---|
| Centre for gym owner, trainer, vendor | ✓ | ✓ | Mobile routes exist only when the build flag is on |
| Staff limited view | ✓ | ✓ | |
| Plan catalogue, preview, confirm, withdraw | ✓ | ✓ | |
| Cancel at period end, resume, downgrade, clear | ✓ | ✓ | |
| Trial | ✓ | ✓ | Only when policy offers it and the account never had one |
| "Account setup needed" preview (no tax configuration) | ✓ | ✓ | |
| Gym billed to another owner | ✓ | ✓ | Notice; actions hidden; server refuses |
| Invoices, filter, detail | ✓ | ✓ | |
| Invoice PDF | download | opens (web) / share sheet (Android, iOS) | Allowed difference |
| Manual "I have paid" | ✓ | ✓ | |
| Mobile-money prompt (sandbox only, switch off) | ✓ | ✓ | Shown only when the server says it is available |
| No-answer protection (no "Pay", no resend, never "failed") | ✓ | ✓ | |
| Payment history, 13 states, confirmation, credit | ✓ | ✓ | |
| Add-ons held, stop or keep | ✓ | ✓ | |
| Add-on ordering after preview | ✓ | ✓ | Server switch off |
| Usage centre | ✓ | ✓ | |
| Enquiries, thread, notices, terms | ✓ | ✓ | |
| Admin enquiry console | ✓ | — | Admin-only; not a partner feature |

## 4. Partner-specific capability matrix

| | Gym owner (billing owner) | Gym co-owner billed elsewhere | Gym staff | Trainer | Vendor owner | Vendor staff |
|---|---|---|---|---|---|---|
| See the plan and capabilities | ✓ | ✓ | ✓ (origin hidden) | ✓ | ✓ | ✓ (origin hidden) |
| Money, invoices, pay, credit | ✓ | ✓ (own account) | ✗ 403 | ✓ | ✓ | ✗ 403 |
| Start or change a plan | ✓ (switch) | ✗ 409 `billed_to_another_owner` | ✗ 403 | ✓ (switch) | ✓ (switch) | ✗ 403 |
| Order add-ons | ✓ (switch) | ✓ (existing P4 route; see open item O-6) | ✗ | ✓ (switch) | ✓ (switch) | ✗ |
| Enquiries | ✓ | ✓ | ✗ 403 | ✓ | ✓ | ✗ 403 |

Who is billed comes from the existing P1 rules: designated owner, then payout owner, then oldest owner. Staff get no billing or buying authority through employment, affiliation or payout relationships.

## 5. API changes (rule 6 call-outs)

- **New partner routes** (all `PARTNER_COMMERCIAL_CENTRE`; actions also need `PARTNER_SUBSCRIPTION_SELF_SERVICE` and `PARTNER_BILLING`):
  - `GET /partner/centre`
  - `GET /partner/centre/entitlements`
  - `GET /partner/centre/plans`
  - `POST /partner/centre/subscription/preview`
  - `POST /partner/centre/subscription/{subscribe|trial|schedule-change|clear-scheduled-change|cancel|resume|withdraw}`
  - `GET /partner/centre/notifications`
  - `GET /partner/centre/terms`
  - `GET|POST /partner/centre/enquiries`
  - `GET /partner/centre/enquiries/:id`
  - `POST /partner/centre/enquiries/:id/messages`
- **New admin routes:** `GET /admin/partner-billing/enquiries`, `GET /admin/partner-billing/enquiries/:id`, `POST …/:id/reply`, `POST …/:id/close`.
- **Changed function signature:** `partner-billing-lifecycle` `subscribe` and `startTrial` take `source` (`'admin'` by default; `'self'` from the centre). Admin behaviour is unchanged.
- **Changed lifecycle rule:** `startTrial` refuses `payment_already_pending` while a paid request waits for payment (security review M-3). Before this, paying afterwards collided with the trial and left the money paid-but-unapplied.
- **Changed responses:** `GET /partner/billing/invoices` and `GET /partner/billing/invoices/:id` now return partner fields only (security review H-1). Removed: staff ids, provider transaction ids (notice `reference`), evidence, finance notes, request ids, charge ids, billing-account ids. Admin shapes are unchanged. Only the P6 clients read these partner routes.
- **New export:** `partnerPlanService.gymIdsOf`.
- **Untouched:** no change to pricing constants, the payout engine, check-in or `src/auth/*`.

## 6. Switches (all default off; none turned on anywhere outside test runs)

| Layer | Switch |
|---|---|
| Backend | `PARTNER_COMMERCIAL_CENTRE` (new), `PARTNER_SUBSCRIPTION_SELF_SERVICE` (new), `PARTNER_BILLING_PROVIDER_ALLOCATION_PAUSED` (new, F-2; on = paused) |
| Portal | `NEXT_PUBLIC_PARTNER_COMMERCIAL_CENTRE` (new) |
| Mobile | `--dart-define=PARTNER_COMMERCIAL_CENTRE=true` (new) |
| Existing, respected, not changed | `PARTNER_PLANS`, `PARTNER_COMMERCIAL`, `PARTNER_BILLING*`, `PARTNER_BILLING_PROVIDER*`, `PARTNER_BILLING_PROVIDER_AMOUNT_ATTESTED` (**stays off**), `PARTNER_ADDONS(_SELF_SERVICE)`, `PARTNER_USAGE`, `PARTNER_PLANS_ENFORCE` |

The portal e2e run turns the backend switches on for TEST accounts on an isolated `fitflex_e2e_*` database only. With the centre switch off, every route answers 404 `feature_disabled`, and every existing partner screen works as before (spec "dormant by default"; full regressions in the completion report).

## 7. Acceptance criteria traceability (AC-01..AC-80)

Status key:
- **Met**: built and tested.
- **Met (dormant)**: built and tested, but behind a switch that is off.
- **Partial**: some of it is built; the note says what is missing.
- **Gated**: needs a provider, counsel, a native speaker or a device, outside P6.

Evidence key:
- **B**: backend `specs/partner-centre.specs.mjs` plus the existing P1–P5c specs named.
- **P**: portal e2e `tests/e2e/partner-centre.spec.ts`.
- **M**: mobile `test/partner_centre_test.dart`.

| AC | Criterion | Status | Evidence / note |
|---|---|---|---|
| AC-01 | Centre for authorized gym owners | Met (dormant) | P owner journeys; B co-owner and billing-owner test; mobile route `/owner/billing` |
| AC-02 | Centre for authorized trainers | Met (dormant) | B (trainer is the main spec persona); M; portal `/trainer/billing` |
| AC-03 | Centre for authorized vendors | Met (dormant) | B vendor owner and vendor staff test; portal `/vendor/billing` (Settings group); M |
| AC-04 | Correct billing-account context | Met | B: staff inherit the vendor's or gym's plan; another account sees none; the gym co-owner billed elsewhere is refused (M-4) |
| AC-05 | Plan and lifecycle state | Met | Subscription line `displayState`; B upgrade, trial, cancel, resume and downgrade tests; mobile `awaiting_issue` |
| AC-06 | Effective entitlements | Met | B entitlements test (included, unlimited, planned, origin); P owner Free plan |
| AC-07 | Protected benefits preserved | Met | `protectedTerms` and `protectedBenefits` for the owner. The lifecycle refuses `covered_by_commercial_arrangement` (arrangement id no longer exposed, L-1). Staff see no terms. Partner-facing protected labels come from P6-E3 |
| AC-08 | Dynamic plan catalogue | Met | B catalogue from the server (prices with TEST tax, action per plan) |
| AC-09 | Accurate plan comparison | Met | Each plan's capabilities resolved alone by the server; shown side by side in Plan |
| AC-10 | Unavailable plans cannot be bought | Met | B: simulation and unpriced plans are never sold; `request_pending` blocks a second request |
| AC-11 | Subscription activation | Met (dormant) | B: request leads to a draft invoice that finance issues; payable only once issued; benefits only after a verified payment (P4/P5 specs). P journey to "I have paid" |
| AC-12 | Trial eligibility and activation | Met (dormant) | B: trial once per account, no charge, refused while a paid request is pending (M-3) |
| AC-13 | Upgrade | Met (dormant) | B upgrade test: the higher plan is a request, the current plan is kept until verified payment, and `replacesSubscriptionId` links them |
| AC-14 | Downgrade | Met (dormant) | B: scheduled at period end, nothing changes before, can be cleared |
| AC-15 | Renewal | Met | Renewal is the existing server lifecycle (FitFlex issues the renewal invoice; `renewal_approaching` notice). The centre shows the period end and renewal invoices. There is no partner renewal button: by design, finance issues invoices |
| AC-16 | Scheduled cancellation | Met (dormant) | B: cancel at period end, paid period kept, no refund, `already_scheduled` |
| AC-17 | Resumption | Met (dormant) | B: resume, `nothing_to_resume` |
| AC-18 | Expired subscription recovery | Met (dormant) | B expiry test: plans offered again and a new request accepted. Lapsed invoices are not payable (`invoice_not_payable`; no Pay button) |
| AC-19 | Effective-date and price disclosures | Met | B preview: `effective`, `effectiveAt`, estimate with TEST tax, credit, "nothing charged"; "account setup needed" when there is no tax configuration |
| AC-20 | Partner-specific add-on catalogue | Met | Existing `/partner/addons` per partner type; shown in Add-ons |
| AC-21 | Boolean feature eligibility | Met | Server eligibility (`addon_already_included`, `addon_feature_required`); P order of a TEST boolean add-on |
| AC-22 | Capacity add-on eligibility | Met | Server (`addon_exceeds_operational_cap`, `addon_quantity_exceeded`); quantity stepper; P4 specs |
| AC-23 | Recurring add-on management | Met | Stop at period end or keep (portal and mobile); P4 cancel/resume routes |
| AC-24 | One-time add-on purchase | Met (dormant) | Ordering supports `one_time` prices (period "One-time"); order is `payment_pending` until verified payment |
| AC-25 | Prepaid pack purchase | Met (dormant) | `fixed_pack` and `consumption_pack` order through the same flow; pack balance and expiry in Usage |
| AC-26 | Premium service purchase | Met (dormant) | `professional_service` orders show their fulfilment state (pending, scheduled, delivered) |
| AC-27 | Time-limited promotion management | Partial | Time-limited and promotional add-ons are **granted by FitFlex approval** (server: `addon_not_for_sale`, "granted by approval"). Partners see them with their end date and status. Partner self-management of promotions is not a P6 capability (no owner rule allows it) |
| AC-28 | Redundant benefit prevention | Met | Server refuses `addon_already_included` and `addon_already_unlimited`; preview warns about held add-ons a change makes redundant |
| AC-29 | Dependencies and incompatibility | Met | Server `addon_dependency_missing` and `addon_incompatible`, worded in both clients |
| AC-30 | Active, pending, expired add-on visibility | Met | Held list with status badge, period end, "ends at period end" |
| AC-31 | Protected paid value and renewal consequences | Met | Preview `protectedCommitments`; "stop at period end" keeps the paid period; no refund |
| AC-32 | Billing overview | Met | B money strip (payable, open, credit as non-cash, under review); P |
| AC-33 | Invoice list and filtering | Met | Status filter (All / To pay / Paid / Cancelled) on both clients |
| AC-34 | Invoice details and documents | Met | Detail (lines, totals, payments, credit notes) and PDF (TEST, not fiscal) on both; P and M |
| AC-35 | Server-authoritative amount and tax | Met | Checkout sends no amount; preview and invoice totals come from the server; no tax assumed (account setup needed) |
| AC-36 | Supported payment methods | Met | `payment-methods` from the server; push shown only when available; manual always |
| AC-37 | Manual payment | Met | P "I have paid" journey; nothing counts until two people at finance check it |
| AC-38 | Mocked provider checkout | Met (dormant) | P5c specs (mock provider); P mocked states; M push form. **Mocked: not provider validation** |
| AC-39 | Payment status tracking | Met | Tracker with back-off 5, 10, 20, 40 s then manual refresh (both) |
| AC-40 | Unknown outcome protection | Met | Unknown or expired outcome shown as "no answer yet", never "failed"; no Pay and no resend; a checkout timeout is "no answer yet" (M-1, M-2; P and M tests) |
| AC-41 | Held-payment messaging | Met | Billing "held" notice; "under review" and "being checked" states |
| AC-42 | Definitive failure and controlled retry | Met | "Failed" only when the server says so; retry after refusal with a new key; server cooldown |
| AC-43 | Rate limit and cooldown | Met | 429 with `retryAfterSeconds` and Retry-After worded per code; self-service plan requests capped (L-2) |
| AC-44 | Payment history | Met | Payments list with states (P mocked 13; M) |
| AC-45 | Confirmation vs receipt | Met | "Payment confirmation" view is labelled "not a fiscal receipt"; the PDF is a TEST document |
| AC-46 | Non-cash credit visibility | Met | Credit shown with its note ("not cash, not withdrawable"); B `creditIsCash: false` |
| AC-47 | Excess payment and credit reconciliation | Met | Confirmation shows "applied to invoice" and "became account credit" (M test) |
| AC-48 | Paid-but-unapplied visibility | Met | State `paid_not_applied` with explanation (P mocked; M) |
| AC-49 | Reversal status | Met | State `reversed` (P mocked; M) |
| AC-50 | No premature fulfilment | Met | B: the default plan stays until verified payment; add-on order `payment_pending` and not active (P checks the DB) |
| AC-51 | Included allowances | Met | Usage per meter |
| AC-52 | Consumption and remaining | Met | Used and left per meter |
| AC-53 | Unlimited representation | Met | "Unlimited" and "Unlimited on the Free plan" |
| AC-54 | Pack balance and expiry | Met | Packs: left and expires |
| AC-55 | Authorised postpaid budget | Met | Budget left of cap (authorisation stays with FitFlex; self-service off) |
| AC-56 | Usage charges and periods | Met | Rate per unit, periods with status |
| AC-57 | Essential vs commercial usage | Met | Each meter is marked operational (never charged) or billable. Essential notices are never charged |
| AC-58 | Commercial notification visibility | Met (dormant) | Notices in Help, safe fields only; **delivery off** |
| AC-59 | Support and dispute entry points | Met | 8 enquiry categories, contextual links (invoice detail "Ask FitFlex"), usage disputes (existing) |
| AC-60 | Terms and policy transparency | Met | Terms tab: policy explained; `legalStatus: draft_pending_counsel`, `acceptanceRequired: false` |
| AC-61 | Billing-account ownership | Met | B: owner only; staff 403; stored role re-checked |
| AC-62 | Staff purchasing restrictions | Met | B staff 403 on plans, preview, actions, enquiries; P gym staff |
| AC-63 | Cross-account refusal | Met | B: another account's invoice, enquiry or related record is 404; nothing leaks in the overview |
| AC-64 | No sensitive provider data | Met | H-1 fixed (invoice partner view); attempts show the last 3 phone digits only; phone never kept by the clients |
| AC-65 | Server-side price and eligibility | Met | Every price, tax, eligibility and action is decided by the server |
| AC-66 | Idempotent financial actions | Met | Checkout idempotency key per tap, kept on no-answer; one pending request at a time |
| AC-67 | No unauthorised enforcement | Met | P6 adds no enforcement; `PARTNER_PLANS_ENFORCE` untouched (shadow) |
| AC-68 | Free access preserved | Met | B: the Free default gives everything built; nothing changes with switches off |
| AC-69 | Default-off switches | Met | B "dormant by default"; client switches off by default |
| AC-70 | Member and marketplace payments preserved | Met | Full backend suite green (completion report); no shared code changed |
| AC-71 | Mobile and portal parity | Met | §3 |
| AC-72 | English localisation | Met | Every string keyed; English complete |
| AC-73 | Kiswahili | Gated | Every key present in Swahili as `[SW-PENDING]` placeholders pending native review (no generated Swahili) |
| AC-74 | Accessible interaction and errors | Met | Labelled controls, radiogroup, `aria-pressed` filter, alerts, readable states (not colour only) |
| AC-75 | Responsive portal | Met | Tables become sheets on phones; phone-width checks in the existing e2e suite |
| AC-76 | Small-screen mobile | Met | Mobile screenshots at phone size; no horizontal overflow in tests |
| AC-77 | Loading, empty, offline, failure | Met | Skeleton, empty text, retry; "switched off" page |
| AC-78 | Financial interruption and recovery | Met | No-answer handling, back-off, refresh, server recovery (P5c.1 F-1..F-5) |
| AC-79 | Regression and CI | Met | See the completion report (full suites, CI on PRs) |
| AC-80 | Docs, UAT, handover | Met / Gated | This record and the report; synthetic UAT done; **physical-device UAT not done** |

## 8. Synthetic personas (all TEST accounts on isolated databases)

| # | Persona | Where it is exercised |
|---|---|---|
| 1 | Free partner | P owner on the Free plan; B entitlements (Free gives everything built) |
| 2 | Paid-plan partner | B zero-priced plan active, then lifecycle; B upgrade from an active plan |
| 3 | Protected arrangements | B refusal `covered_by_commercial_arrangement` (no id exposed); protected terms for the owner only (existing P2/P3 specs cover arrangement creation) |
| 4 | Trial | B trial test (once, no charge; refused while a request is pending) |
| 5 | Multiple add-ons | P4 portal e2e (several add-ons); centre add-on list (P order; M) |
| 6 | Unlimited allowances | B `trainer.clients` unlimited; Usage marks unlimited |
| 7 | Outstanding invoices | B money strip; M two invoices |
| 8 | Account credit | M confirmation with credit; overview credit as non-cash |
| 9 | Unresolved payment | P mocked no-answer (no Pay, no resend); M timeout and outcome-unknown tests |
| 10 | Paid-but-unapplied | P mocked state; M states |
| 11 | Scheduled change | B downgrade scheduled and cleared |
| 12 | Unauthorized staff | B vendor staff; P gym staff |
| 13 | Unrelated partner | B: another trainer sees nothing; 404 on others' invoices and enquiries |

## 9. Independent security review (read-only) and resolution

Scope: commercial authorization, billing-account isolation, financial actions, client-server trust, payment state, sensitive data, switches, entitlement bypass, preservation of existing partner functionality.

| # | Severity | Finding | Resolution |
|---|---|---|---|
| H-1 | High (pre-existing, P4/P5c) | Partner invoice detail returned staff ids, the provider transaction id as the notice reference, evidence, finance notes, request ids | **Fixed.** Partner-only invoice and notice views; spec asserts none of them leave |
| M-1 | Medium | Portal showed "Pay" while a payment was unresolved | **Fixed.** No Pay for unresolved or lapsed invoices (P mocked test) |
| M-2 | Medium | A checkout timeout read as "did not work, try again" | **Fixed** on both clients: "no answer yet, do not pay again", key kept, no resend (P and M tests) |
| M-3 | Medium | Subscribe, then trial, then pay left the money paid-but-unapplied | **Fixed.** Trial refused while a request is pending (B) |
| M-4 | Medium | A gym co-owner billed elsewhere could self-subscribe | **Fixed.** Read-only for plans, 409 `billed_to_another_owner`; preview and notice (B) |
| L-1 | Low | Arrangement id in refusals; staff saw commercial origin and end dates | **Fixed** (B) |
| L-2 | Low | Enquiry flooding, cap race, account rows while billing off, unbounded request loop | **Fixed.** 3 partner messages in a row and 50 per enquiry; cap serialised; refused while billing off; 10 plan requests per 24 h (B) |
| — | Info (pre-existing) | `/partner/addons*` and `/partner/usage` still return some internal ids (`requestId`, `agreementRef`, `fulfilledBy`, `reviewedBy`) | **Open item O-5** (not P6 code; same fix pattern as H-1) |
| — | Info (pre-existing, P1 decision) | `billingOwnerOfGym` uses the payout owner as a fallback | **Owner decision D-6.** It decides only who is billed, never staff authority |

## 10. Open items and owner decisions

| # | Item |
|---|---|
| D-1 (P6-E1) | Owner to confirm partner self-service plan changes before `PARTNER_SUBSCRIPTION_SELF_SERVICE` is ever turned on |
| D-2 | `PARTNER_ADDONS_SELF_SERVICE` (existing P4 switch) remains off; the ordering UI is ready |
| D-3 | Accounts need a tax jurisdiction set by finance before any paid plan or add-on can be ordered ("account setup needed" until then) |
| D-4 | Technical safeguards chosen without a policy rule: 3 follow-ups before a FitFlex reply, 50 messages per enquiry, 5 open enquiries, 10 plan requests a day. Owner may change them |
| D-5 | Gym co-owners billed elsewhere: P6 refuses their own plan changes. Confirm, or allow a separate plan |
| D-6 | Keep or drop the payout-owner fallback in `billingOwnerOfGym` (P1) |
| O-1 | Live AzamPay: sandbox credentials were never supplied; the provider path is mocked. **Mocked runs are not provider validation** |
| O-2 | Legal texts: drafts pending Tanzanian counsel; nothing asks for acceptance |
| O-3 | Swahili: every new key is a `[SW-PENDING]` placeholder pending native review |
| O-4 | Physical-device UAT (Android, iOS) not done; web and widget tests only |
| O-5 | Partner add-on and usage responses: strip internal ids (pre-existing; follow-up) |
| O-6 | Add-on ordering by a gym co-owner billed elsewhere goes through the existing P4 route, which does not apply the M-4 rule (switch off) |
| O-7 | Enquiry rows are `isTest`-only by CHECK; a migration is needed before real use |
| O-8 | Delivery of commercial notifications stays off (separate authorisation) |
| O-9 | Trainer and vendor settlement are still manual; flags stay off; KEK, fingerprint key and alert routing are not set |
