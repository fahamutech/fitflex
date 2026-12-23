# P6.0 — Partner Commercial Experience: discovery, UX architecture and reconciled plan (23 Dec 2026)

**Source:** owner instructions "P6 Full Partner Commercial Experience" 1–4 of 4 (23 Dec 2026), saved verbatim in `.claude/reports/p6-instructions/`. All four were received and are reconciled here before any implementation.

**Restrictions in force (Instruction 1 §3, Instruction 4 §8):**
- Everything is dormant, test-only and behind default-off switches.
- No real payments, invoices, live AzamPay, production observation, enforcement, charging, deployment, migration or `main` promotion.
- No change to member subscriptions, commissions, settlements or payouts.
- No automatic refunds or mandates.
- The operational Free plan and existing partner access are preserved.

## 1. Baseline (latest release-candidate, 23 Dec 2026)

| Repository | RC head | Notes |
|---|---|---|
| fitflex-functions | `41ae563` | P1–P5c.1 merged (P5c.1 = functions#491) |
| fitflex-portal | `fd0bd0d` | P2–P5c.1 admin Commercial Centre / Revenue Centre; **no partner-facing commercial screen** |
| fitflexmobile | `aac9c25` | **No commercial screen** of any kind |
| fitflex (parent) | `103f169` | Submodule pointers stale (`74cfae7` / `90b8e24` / `6e7693d`): re-pointed in the P6 docs PR (Instruction 3 §11) |

Worktrees: `.wt-fn-p6-1223`, `.wt-portal-p6-1223`, `.wt-mob-p6-1223`, `.wt-docs-p6-1223`. The branch in each is `feat/partner-p6-1223` (parent: `docs/p6-1223`).

## 2. What exists today (verified in code)

### 2.1 Partner-facing backend routes

| Area | Routes | Switch | Who |
|---|---|---|---|
| Plans | `GET /partner/plans`, `GET /me/partner-plan` | `PARTNER_PLANS` | Owners **and** staff (staff inherit; never told whose account) |
| Add-ons | `GET /partner/addons`, `GET /partner/addons/mine`, `POST /partner/addons/preview`, `POST /partner/addons/orders`, `POST /partner/addons/:id/cancel`, `/resume`, `/renew` | `PARTNER_ADDONS`; orders and renew also need `PARTNER_ADDONS_SELF_SERVICE` | Billing-account owner; staff 403 |
| Billing | `GET /partner/billing/invoices`, `/invoices/:id`, `/invoices/:id/pdf`, `POST /invoices/:id/payment-notices`, `POST /payment-notices/:id/withdraw` | `PARTNER_BILLING` (+ `_PAYMENTS` for notices) | Owner; staff 403 |
| Provider payments (P5c/P5c.1) | `GET /partner/billing/payment-methods`, `/payments`, `POST /invoices/:id/checkout`, `GET /invoices/:id/payment-attempts`, `/payment-attempts/:id`, `/payment-attempts/:id/receipt` | `PARTNER_BILLING_PROVIDER` + `_CHECKOUT` (+ `_INITIATION` to push) | Owner |
| Usage (P4c) | `GET /partner/usage`, `/usage/events`, `/usage/preview`, `POST /usage/disputes`, `POST /usage/overage-authorizations` | `PARTNER_USAGE`; overage requests need self-service | Owner |

### 2.2 Gaps found (need narrow, compatible backend contracts: Instruction 2 §8)

| # | Gap | Resolution in P6 |
|---|---|---|
| G-1 | No partner-readable feature labels or availability: the plan catalogue returns raw keys such as `trainer.clients` | New `GET /partner/centre/plans` and `/entitlements`: registry-labelled, with classification (included / limit / unlimited / not included / add-on eligible / higher plan / planned / unavailable). Simulation and unpriced plans are never sellable. |
| G-2 | No partner subscription actions: `startTrial`, `subscribe` (upgrade), `cancel`, `resume` and `scheduleChange` (downgrade) exist only as admin routes | New `/partner/centre/subscription/*` routes calling **the same lifecycle functions**. They are behind the new `PARTNER_SUBSCRIPTION_SELF_SERVICE` switch (off) and owner-only. Invoices stay **draft until finance issues them** (existing maker-checker, as add-on self-service does). `source = 'partner_self_service'`. |
| G-3 | No pre-confirmation disclosure for plan changes | New `POST /partner/centre/subscription/preview`: effective date, current vs new benefits, price, test tax, payable, credit available, add-on overlap, review needed. Writes nothing. |
| G-4 | No single overview read | New `GET /partner/centre`: context (owner or staff, partner type), lifecycle state, renewal, trial/grace, scheduled change, outstanding, credit, under review, paid-not-applied, recent payments, unread notices, and which sections the server has switched on. |
| G-5 | Billing notifications are written (`PartnerBillingNotification`, delivery off) but cannot be read by partners | New `GET /partner/centre/notifications` (own account; template plus safe fields only; delivery stays off). |
| G-6 | No billing support channel (only a static `/support` page and usage disputes) | New `PartnerBillingEnquiry`: partner create/list own (8 categories, auto references), admin list/reply/close (`partner_billing`). Usage disputes keep their P4c route. |
| G-7 | No partner-readable terms or policy summary | New `GET /partner/centre/terms`: billing policy (trial, grace, renewal lead), credit policy, verification policy, dispute handling, and **draft legal status** (counsel pending). No acceptance is captured as final. |
| G-8 | Arrangements: partners cannot see protected benefits | Entitlements read shows `protected: true` with the arrangement's **partner-facing label and end date only**. Cohort rules, approval notes and document references are never exposed. |

### 2.3 P5c.1 follow-ups carried into P6 (Instruction 3 §11)

| # | Item | Plan |
|---|---|---|
| F-1 | Concurrent checkout vs late case creation | `verify()`/`hold()`/`failure()` take the invoice row lock before inserting a case; checkout re-checks open cases after its own invoice lock. Concurrency spec. |
| F-2 | Emergency suspension of automated allocation | New `PARTNER_BILLING_PROVIDER_ALLOCATION_PAUSED` (off = not paused). When on, signed callbacks and verifications are recorded, but neither the callback nor the job allocates; health and figures show the backlog. Unpausing lets the job allocate once. |
| F-3 | Key rotation vs destination limit continuity | Destination windows count across **every configured key version** (the destination key is computed per version). |
| F-4 | Verified-but-not-allocated reconciliation | The reconciliation job alerts on verified-not-allocated attempts older than the threshold (`provider_verified_not_allocated`); figures already report them. |
| F-5 | Held coverage across all product categories | The product spec runs **every category twice**: the default held path and the attested path. |
| F-6 | Latest mobile RC contract regression | Run on the mobile RC head at close. |
| F-7 | Parent integration references | The P6 docs PR re-points the parent submodules to the merged RC heads. |

### 2.4 Clients

- **Portal:** partner areas are `/owner/*` (gym owner and gym staff), `/trainer/*` and `/vendor/*`, plus the admin Commercial and Revenue Centres. Navigation lives in `src/components/Shell.tsx`, with flags in `src/lib/flags.ts` and i18n tables per module.
- **Mobile:** role shells live in `lib/screens/{owner,trainer,vendor}`; shared components are `lib/shared/components` (`FfCard`, `FfMetricCard`, `FfSegmented`, `FfEmptyState`, `FfErrorState`, `FfSkeleton`, `FfSheet`, `FfPill`, …). Flags are compile-time `--dart-define`s; i18n is `lib/shared/i18n.dart`.

## 3. Capability-to-screen matrix

Key: **E** existing backend contract, **N** new P6 contract. Every new capability is planned. **Disabled** means the switch is off. **Ineligible** means the server refuses with a reason. **Planned** means a registry `availability = planned` feature.

| # | Capability | Partner types | Backend API | Mobile today | Portal today | P6 change | Permission | Switches | Dependencies / limits | Acceptance |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Current plan | gym owner, trainer, vendor (staff read-only) | E `/me/partner-plan`; N `/partner/centre` | none | none | Overview card + Plan tab | owner full; staff inherited view | PARTNER_PLANS, PARTNER_COMMERCIAL_CENTRE | Free default for everyone without a subscription | AC-04, 05 |
| 2 | Entitlements | all | N `/partner/centre/entitlements` | none | none | "What you have" list with sources | owner; staff (operational only) | same | Never refuses anything (`restrictionsApplied: false`) | AC-06, 07, 67 |
| 3 | Feature availability | all | N (registry availability) | none | none | Badges: Included / Not on your plan / Planned / Unavailable | — | — | `planned` and `partial` never purchasable | AC-09, 10 |
| 4 | Usage limits | all | N entitlements (limits) | none | none | "Up to N" / "Unlimited" | — | — | Operational caps shown where set | AC-53 |
| 5 | Plan catalogue | owners | E `/partner/plans`; N `/partner/centre/plans` | none | none | Compare plans | owner | + billing for prices | Simulation plans and unpriced periods are not sellable | AC-08, 09, 10 |
| 6 | Subscription lifecycle | owners | N `/partner/centre/subscription/*` (wraps the lifecycle) | none | none | Subscribe/upgrade, trial, downgrade at period end, cancel at period end, resume, recover | owner | PARTNER_BILLING + PARTNER_SUBSCRIPTION_SELF_SERVICE | Draft invoice issued by finance; no proration; no immediate cancel | AC-11..19 |
| 7 | Add-on catalogue | owners | E `/partner/addons`, `/preview` | none | none | Store by family | owner | PARTNER_ADDONS (+ self-service to order) | `checkBenefit` reasons shown | AC-20..22, 28, 29 |
| 8 | Premium services | owners | E add-ons (one-time services) | none | none | Store "Services" + delivery status | owner | same | Delivery is manual (staff) | AC-26 |
| 9 | Prepaid usage packs | owners | E add-ons (consumption packs) + `/partner/usage` | none | none | Store + Usage balances | owner | PARTNER_ADDONS, PARTNER_USAGE | Balance only after a verified payment | AC-25, 54 |
| 10 | Usage allowances | owners | E `/partner/usage` | none | none | Usage tab | owner | PARTNER_USAGE | All 12 meters non-billable by default | AC-51..53, 56, 57 |
| 11 | Postpaid authorisations | owners | E `/partner/usage` (budgets, overage authorisations) | none | none | Read-only budget card; request when self-service is on | owner | PARTNER_USAGE (+ self-service) | P4C-D2: an admin records authorisation | AC-55 |
| 12 | Invoices | owners | E `/partner/billing/invoices*` | none | none | Invoice list, filters, detail, PDF | owner | PARTNER_BILLING | TEST documents; PDF is not fiscal | AC-33..35 |
| 13 | Payment methods | owners | E `/partner/billing/payment-methods` | none | none | Pay sheet | owner | PARTNER_BILLING_PROVIDER_CHECKOUT | Push only while initiation is on (sandbox) | AC-36 |
| 14 | Payment attempts | owners | E checkout + attempts | none | none | Pay flow + status | owner | provider switches | 13 states; outcome unknown is never "failed" | AC-38..43, 50 |
| 15 | Receipts | owners | E `/payment-attempts/:id/receipt`, invoice PDF | none | none | Confirmation view ("not a tax receipt") | owner | same | Fiscal receipts out of scope (VFD/EFD) | AC-45 |
| 16 | Account credit | owners | E `/partner/billing/payments` (`accountCreditTzs`), invoices (credit) | none | none | Credit card + history | owner | PARTNER_BILLING | Non-cash; applied by a person (P5C-4) | AC-46, 47 |
| 17 | Payment reconciliation | owners | E `attempt.reconciliation`, `paidNotApplied` | none | none | "Under review" / "Paid, not applied yet" banners | owner | same | People resolve; partners never act on finance cases | AC-41, 48, 49 |
| 18 | Protected arrangements | owners | N entitlements `protected` + label | none | none | "Protected" tag + end date | owner | PARTNER_COMMERCIAL | No internal notes or cohort rules | AC-07, 31 |
| 19 | Commercial notifications | owners | N `/partner/centre/notifications` | none | none | Notices list in the centre | owner | PARTNER_BILLING_NOTIFICATIONS **not** required to read; delivery stays off | Existing templates only | AC-58 |
| 20 | Billing support | owners | N `/partner/centre/enquiries` (+ usage disputes E) | none | none | Help tab, contextual "Get help" | owner | PARTNER_COMMERCIAL_CENTRE | No finance case details exposed | AC-59, 60 |

**Not offered by design:**
- Proration.
- Immediate cancellation of a paid period.
- Cash refunds or withdrawals of credit.
- Automatic top-ups or mandates.
- Buying planned or partial features.
- Staff purchasing.

## 4. Information architecture

### 4.1 Portal: one "Plans & billing" item per partner area (no duplication)

The item is `/owner/billing`, `/trainer/billing` or `/vendor/billing`. All three render one shared `PartnerCommercialCentre` with tabs (state in `?tab=`, static-export friendly):

1. **Overview:**
   - plan and state card;
   - money strip: payable now, credit (non-cash), under review, paid-not-applied;
   - next renewal;
   - scheduled change;
   - notices;
   - shortcuts.
2. **Plan:**
   - what you have (entitlements with sources and protected tags);
   - compare plans;
   - change, trial, cancel or resume, each with a preview dialog.
3. **Add-ons:**
   - store by family, with eligibility reasons;
   - my add-ons (active, pending, scheduled, expiring, packs, services, paid-not-applied);
   - preview before order.
4. **Billing:**
   - invoices (filters: status, date, search);
   - invoice detail (lines, tax, allocations, credit notes, PDF);
   - pay (method, network, number);
   - payments history;
   - credit.
5. **Usage:**
   - meters with included / used / remaining / unlimited;
   - packs and expiry;
   - budget and authorised overage;
   - charges by period;
   - disputes.
6. **Help & terms:**
   - enquiries (new, list);
   - policy explanations;
   - draft-terms notice.

Staff (gym staff, vendor staff) see the same item, opening a **read-only "Your plan" view** (inherited entitlements only, no prices, invoices or purchases), as the server allows.

### 4.2 Mobile

A "Plans & billing" tile/entry is added to each partner home or menu:
- owner: the owner shell's business menu;
- trainer: the trainer home;
- vendor: the vendor home.

It opens `CommercialCentrePage`, which has a segmented control with the same six sections. Each heavy list is its own pushed route:
- invoice detail;
- the pay sheet;
- attempt status;
- add-on detail and preview;
- plan comparison;
- the enquiry form.

## 5. Screen inventory and API mapping

| Screen (portal = mobile) | Reads | Writes |
|---|---|---|
| Centre overview | `GET /partner/centre` | — |
| Entitlements | `GET /partner/centre/entitlements` | — |
| Plan comparison | `GET /partner/centre/plans` | — |
| Plan change preview/confirm | `POST /partner/centre/subscription/preview` | `POST /partner/centre/subscription` (subscribe/upgrade), `/trial`, `/schedule-change`, `/cancel`, `/resume` |
| Add-on store | `GET /partner/addons` | `POST /partner/addons/preview` |
| Add-on order confirm | preview | `POST /partner/addons/orders` (self-service) |
| My add-ons | `GET /partner/addons/mine`, `GET /partner/addons` | cancel, resume; order after `POST /partner/addons/preview` (PARTNER_ADDONS_SELF_SERVICE, off) |
| Invoices | `GET /partner/billing/invoices` | — |
| Invoice detail | `GET /partner/billing/invoices/:id`, `/payment-attempts` | — |
| Invoice document | `GET …/pdf` | — |
| Pay: choose method | `GET /partner/billing/payment-methods` | — |
| Pay: mobile money | — | `POST …/checkout` (idempotency key) |
| Pay: manual notice | — | `POST …/payment-notices`, withdraw |
| Payment status | `GET /partner/billing/payment-attempts/:id` (refresh on demand plus a bounded back-off of 5, 10, 20 and 40 s, then manual) | — |
| Payment confirmation | `GET …/receipt` | — |
| Payments and credit | `GET /partner/billing/payments` | — |
| Usage | `GET /partner/usage`, `/usage/events` | `POST /partner/usage/disputes` |
| Notices | `GET /partner/centre/notifications` (delivery off; shown in the centre only) | — (no read tracking was built; see the completion report) |
| Help | `GET /partner/centre/enquiries`, `/terms` | `POST /partner/centre/enquiries` |

## 6. Commercial state matrix (partner-facing wording keys)

| Backend state | Partner label | Actions offered |
|---|---|---|
| no subscription (default plan) | "Free plan: everything available today" | Compare, trial if eligible, subscribe |
| trialing | "Trial until {date}" | Subscribe, cancel at trial end |
| payment_pending + draft invoice | "Waiting for FitFlex to issue your invoice" | Withdraw request |
| payment_pending + issued invoice | "Pay to start {plan}" | Pay, withdraw (only if draft) |
| active | "Active, renews {date}" | Upgrade, downgrade at period end, cancel at period end |
| active + cancelAtPeriodEnd | "Ends {date}" | Resume |
| active + pendingPlanVersionId | "Changes to {plan} on {date}" | Clear scheduled change |
| past_due / grace | "Renewal unpaid: benefits kept until {date}" | Pay renewal |
| cancelled / expired | "Ended: back on the Free plan" | Subscribe again (recovery) |

**Payment attempt stages (P5c `stage` + `reconciliation`):**

| Stage | Wording |
|---|---|
| initiating | "Starting…" |
| waiting_for_phone | "Approve on your phone" |
| pending_provider | "Waiting for AzamPay" |
| verification_pending / verified | "Checking your payment" |
| under_review | "Received: two FitFlex staff are checking it" |
| outcome_unknown | "We're checking this payment. Please don't pay again." |
| failed | "Didn't go through. Try again in {n}s" |
| fulfilled | "Paid" |
| paid_not_applied | "Paid: benefits not applied yet" |
| reversed | "Reversed" |
| credit | "Extra kept as account credit (not cash)" |
| partially paid (invoice) | — |

## 7. Role and permission matrix

| Action | Gym owner / trainer / vendor (billing-account owner) | Gym staff / vendor staff | Other partner | Admin |
|---|---|---|---|---|
| See plan and entitlements | ✓ | ✓ inherited, operational only | ✗ | admin routes |
| Prices, invoices, payments, credit, usage, notices, enquiries | ✓ own | ✗ (403) | ✗ (404) | admin routes |
| Subscribe / trial / change / cancel / resume | ✓ when self-service is on | ✗ | ✗ | admin routes |
| Order add-ons | ✓ when add-on self-service is on | ✗ | ✗ | admin |
| Pay | ✓ | ✗ | ✗ | records manual payments |

The billing owner is resolved by the existing `subjectOf` and `findAccount` (D-1/D-1a). Employment, affiliation or payout relationships grant nothing.

## 8. Localization and accessibility

- **English:** every string is keyed.
- **Swahili:**
  - Portal: English text in the sw table, marked `[SW-PENDING-NATIVE-REVIEW]` in the module header.
  - Mobile: the `sw` map entries mirror English, with a header marker.
  - No generated translations (Engineering Rule 11).
  - The UI never claims approval.
- **Money:** amounts are formatted with the existing helpers (`formatTsh` / `tzs()`), never `TZS ${x}`.
- **Accessibility:**
  - real buttons and links, labelled form fields, `role="status"` for payment states, `aria-live="polite"` for refresh;
  - focus moves to the dialog heading;
  - colour is never the only signal (labels plus icons);
  - 44 px touch targets on mobile, readable at 320 px width;
  - text scales to 200% without clipping key amounts.
- **Low bandwidth:**
  - one overview read, with sections loaded lazily per tab;
  - skeletons, not spinners;
  - no polling loops beyond the bounded back-off;
  - an offline banner with retry.

## 9. Mobile ↔ portal parity

The same server contracts, actions and refusal codes are used on both clients. Only layout may differ.

**Known, allowed differences:**
- **Invoice PDF:** portal downloads; mobile opens it with the existing `pdf-open` helper.
- **Tables vs cards:** the portal uses tables at desktop width and cards on phones; mobile always uses cards.

## 10. Switch inventory (all default off)

| Layer | Switch | Effect |
|---|---|---|
| Backend | `PARTNER_COMMERCIAL_CENTRE` (needs `PARTNER_PLANS`) | `/partner/centre/*` reads, notices, enquiries, terms |
| Backend | `PARTNER_SUBSCRIPTION_SELF_SERVICE` (needs `PARTNER_BILLING` + centre) | Partner subscription actions |
| Backend | `PARTNER_BILLING_PROVIDER_ALLOCATION_PAUSED` | F-2 emergency pause (on = paused) |
| Portal | `NEXT_PUBLIC_PARTNER_COMMERCIAL_CENTRE` | The "Plans & billing" item and pages |
| Mobile | `--dart-define=PARTNER_COMMERCIAL_CENTRE=true` | The entry tile and pages |

**Existing switches respected and never turned on:**
- PARTNER_PLANS, PARTNER_COMMERCIAL, PARTNER_BILLING (+ _INVOICING, _PAYMENTS, _PROVIDER, _CHECKOUT, _INITIATION, _AMOUNT_ATTESTED);
- PARTNER_ADDONS (+ _SELF_SERVICE);
- PARTNER_USAGE;
- PARTNER_PLANS_ENFORCE (never above shadow).

A client switch only hides the entry. Every route checks its own server switch and the account.

## 11. Reconciled implementation sequence (slices; PRs into release-candidate only)

| Slice | Content | Repos |
|---|---|---|
| P6.0 | This document; P5c.1 follow-ups F-1..F-5 | docs, functions |
| P6a | `/partner/centre` overview + entitlements + plans reads; portal and mobile centre shell, Overview and Plan ("what you have") | functions, portal, mobile |
| P6b | Plan comparison, subscription preview and self-service actions; confirm dialogs | functions, portal, mobile |
| P6c | Add-on store, preview, order, my add-ons, packs, services, contextual links (no enforcement) | portal, mobile (backend existing) |
| P6d | Invoices, detail, PDF, pay (manual + mocked provider), status, confirmation, payments, credit | portal, mobile (backend existing) |
| P6e | Usage centre, disputes, notices read | functions (notices), portal, mobile |
| P6f | Help: enquiries (partner + admin), terms and policy | functions, portal (admin + partner), mobile |
| P6g | Parity check, a11y, Swahili placeholders, synthetic UAT across 13 personas, screenshots, independent security review, full regression, completion report | all |

**PR shape:** one PR per repo (functions, portal, mobile, docs) on `feat/partner-p6-1223`, built slice by slice in commits. This is the same pairing the portal CI uses to pick the functions branch. Merging needs the owner's separate authorisation (Instruction 4 §8).

## 12. Escalations and decisions (none blocking; recorded for the owner)

| # | Item | How P6 handles it |
|---|---|---|
| P6-E1 | Partner-initiated subscription changes are a new partner permission. | Narrow contract per Instruction 2 §8, behind its own off switch; finance still issues every invoice; owner only. **Owner to confirm before the switch is ever turned on.** |
| P6-E2 | Billing enquiries need a new table (no ticket system exists). | Minimal `PartnerBillingEnquiry` (no money effect; admin reply/close). |
| P6-E3 | Partner-facing arrangement labels. | Only a `partnerLabel` (or a generic "Protected benefit") and the end date are shown. |
| P6-E4 | Trials by self-service. | Only when the billing policy offers trials and the account never had one (existing engine rules). |
