# FitFlex Africa — Partner Monetisation Architecture Assessment

Date: 2026-11-29 · Status: assessment only, nothing implemented, nothing changed in any repo.
Evidence base: `origin/main` of `fitflex-functions` (261b961), `fitflex-portal` (54221bc), `fitflexmobile` (f2cee60), read from exported snapshots; parent repo `canon/` and `docs/`.

Labels used throughout: **[EXISTS]** = in the code on `main` today · **[PROPOSED]** = new, not built · **[DECISION]** = needs the owner (or counsel) before building.

Not assessed: the public marketing website (not one of the three repos), the live server's environment values, and the production database (rule: no production SQL).

---

## 1. Current architecture (with evidence)

### 1.1 Stack as it actually is

| Layer | What exists | Evidence |
|---|---|---|
| Backend | Node.js (ESM) on `bfast-function`, one file per domain in `functions/` (104 files), services in `src/services/` (155), pure rules in `src/shared/`. Hosted on BFast (`fitflex_faas`). | `package.json`, `README.md`, `bfast.json` |
| Database | PostgreSQL through Knex; 167 migrations in `db/migrations`; collections wired in `src/bootstrap/collections.mjs`, column allow-lists in `src/infra/knex-store.mjs`. | `knexfile.cjs`, `knex-store.mjs:688-705` |
| Auth | Firebase Authentication proves identity only; the API issues its own JWT (7 days in production) carrying `userType`, `aclPermissions`, etc. Guards: `requireAuth(...roles)`, `requireAcl(scope)`, `requireGymAcl` / `requireGymAccess`. | `src/auth/jwt.mjs`, `src/auth/org-authz.mjs` |
| Portal | Next.js 15 static export (`output: 'export'`) on Firebase Hosting; areas `/admin`, `/owner`, `/vendor`, `/hr`, `/org`, `/organizer`, `/m`, `/g`. Build-time `NEXT_PUBLIC_*` flags. | `next.config.mjs`, `firebase.json`, `src/lib/flags.ts`, `deploy-hosting.yml` |
| Mobile | Flutter (member, owner, trainer, vendor shells), `http` client against the same API, Firebase Auth + Messaging. | `pubspec.yaml`, `lib/screens/{owner,trainer,vendor,partner}` |
| Payments | AzamPay only (owner decision 2026-11-17): mobile-money push, bank checkout and hosted page (last two flagged off). Signed callback at `POST /webhooks/azampay`. Sandbox credentials on the server; live not yet. | `PAYMENTS_AZAMPAY.md`, `functions/webhooks.mjs`, `src/integrations/payments/azampay.mjs` |
| Messaging | Beem SMS, Meta WhatsApp connector (dormant), FCM push, email via verification senders. | `src/integrations/sms`, `src/integrations/whatsapp` |
| Scheduling | `rule:` cron exports in `functions/jobs.mjs` (30+ jobs) with a `job_runs` collection. | `functions/jobs.mjs` |
| CI | Backend tests on an isolated Postgres 16 (`fitflex_ci`), 351 spec files; portal checks + Playwright; mobile analyze + test. | `.github/workflows/backend-tests.yml` |

**Correction to the governance text in `CLAUDE.md`:** it describes a "Supabase backend" and a "React-based portal". The code shows a Node/Postgres backend on BFast and a Next.js portal. Supabase survives only as a leftover in `sms-service.mjs` comments (SMS moved off it on 2026-10-09). The plan below is written for the real stack.

### 1.2 Partner roles, organisations and permissions [EXISTS]

| Partner | Acting user types | "Organisation" record today | Staff / permissions |
|---|---|---|---|
| Gym | `gym_operator` (owner), `gym_staff` | `Gym` rows (`ownerId`), owner's `User.gymIds`. No single "gym business" row: an owner with several gyms is one User with several Gyms. | `aclPermissions` per staff member (`members`, `checkins`, `gyms`, `payments`, `trainers`, `communications`); `OrgMembership` (gym, owner/staff) exists and is derived from the legacy fields. Enforcement mode is `off / shadow / enforce` via `V2_ORG_AUTHZ`. |
| Vendor | `vendor`, `vendor_staff` | `Vendor` table, id = the vendor's `User.id`; store profile on the User row. | `vendorRole`, `vendorPermissions`; `OrgMembership` (vendor). |
| Trainer | `trainer` | `TrainerProfile` — an individual. **There is no "trainer business" entity and no trainer staff.** | none |
| Event organizer | `event_organizer`, `organizer_staff` | organizer record | organizer roles |
| Corporate | `corporate_hr`, B2B org users | `CorporateAccount`, `B2BOrganization`, `B2BOrganizationUser` | org permissions (`billing.read`, `billing.pay`, …) |
| FitFlex staff | `admin` with `portalUser` | — | 33 ACL scopes in use, e.g. `payments`, `settings`, `kyc`, `audit`, `settlements_prepare/approve/pay`, `refunds_approve/pay`. |

A shared partner "subject" convention already exists: `SUBJECT_TYPES = ['gym','trainer','vendor']` and `SUBJECT_TYPE_OF_ROLE` in `src/shared/partner-media-rules.mjs`; the KYC module anchors one `PartnerKycCase` per partner (`functions/partner-kyc.mjs`, roles `gym_operator`, `trainer`, `vendor`, `event_organizer`).

### 1.3 What is reusable for subscriptions [EXISTS]

| Need | Existing capability | Where | Fit |
|---|---|---|---|
| Payment record + approval | `PaymentRequest` (pending → approved / rejected / cancelled), one decision path `adminPaymentService.decide()` used by both staff and the AzamPay callback; per-product hooks (`onBookingPayment`, `onOrderPayment`, `onPassPayment`, `onEventOrderPayment`). | `admin-payment-service.mjs:20-150`, `shared/payment-product.mjs` | High: add one product type and one hook. |
| Verified provider notification | RSA-signed AzamPay callback; checks reference, transaction id, exact amount, not-already-used; held money goes to the audit log; idempotent. | `functions/webhooks.mjs`, `mobile-money-service.mjs` | High, unchanged. |
| Manual verification | Staff approve a `PaymentRequest` in `/admin/payments`; optional second approver (`MONEY_SECOND_APPROVER`); unique reference key (`manual-payment.mjs`). B2B has an "I have paid" notice that finance confirms (`B2BPaymentNotice`). | `admin-payments.mjs`, `B2B_COLLECTIONS.md` | High. Note: members' pay-by-hand was removed on 2026-11-17; the B2B notice route remains. |
| Invoices | B2B invoice engine: numbered documents (`B2BDocumentCounter`, `FF-INV-YYYY-NNNNNN`), due dates, payments + allocations, credit/debit notes, statements, reminders at −3/0/+7/+14/+30 days. Vendor PDF documents (`vendor-document-pdf.mjs`). | `b2b-finance-service.mjs`, `b2b-collections-service.mjs` | Medium: the pattern is right, the tables are org-specific. Reuse the design and the PDF helper, not the tables. |
| Member subscription lifecycle | `Subscription` with `payment_pending / active / scheduled / expired`, renewal notifier job, scheduled renewals. | `subscription-service.mjs`, `shared/subscription-status.mjs` | Low: member-specific; do not overload. Borrow the state ideas only. |
| Versioned, approved pricing | `PassTierVersion` (draft → approved, `effectiveFrom/To`, `createdBy/approvedBy`, reason). | migration `20261027090000` | High as a template for plan versions. |
| Feature switches | Environment flags, all off by default (`src/shared/feature-flags.mjs`, ~60 flags); routes answer `404 feature_disabled`. Global only, not per partner. | `feature-flags.mjs` | Used as the kill switch for the new module; not an entitlement system. |
| Shadow → enforce roll-out | `orgAuthzMode()` runs the old and new rule side by side and logs disagreements before enforcing. | `feature-flags.mjs`, `org-authz.mjs` | High: copy for entitlement enforcement. |
| Route-exact guards | `routeGuard(method, guards)` (needed because bfast mounts guards by path prefix). | `shared/route-guard.mjs` | Required for any new guard. |
| Usage limits | Only static constants (e.g. `MAX_DELIVERY_AREAS`, `DEFAULT_MAX_OPEN_SALES`) and in-memory rate limiters. **No per-partner quota or usage metering exists.** | `shared/*.mjs` | Gap. |
| Audit | `AuditLog` (actor, action, target, before, after, reason), append-only by database trigger; viewer at `/admin/audit` (`audit` scope); required-reason option. Append-only event tables per module (`PartnerKycEvent`). | `audit-log-service.mjs`, migration `20270202090000` | High, unchanged. |
| Admin interface | Portal `/admin/*` with ACL-scoped pages; maker-checker patterns for settlements, refunds, pricing. | portal `app/admin` | High. |
| Notifications | `notification-service`, `partner-notifier` (push + inbox to gyms, trainers, vendors), SMS, email. | services | High. |

### 1.4 Business context that constrains the design

- Canon: revenue is "blended, commission-anchored"; **"Gym SaaS/license fee" is listed as post-MVP** (`canon/00-master-brain/business-model.md`). No plan names, prices or feature splits for Free/Growth/Premium exist anywhere in canon or docs. They must not be invented.
- Founding Partner offer promises a 0% commission period (`canon/05-sales-partnerships/founding-partner-offer.md`); a subscription fee introduced on top needs to be reconciled with what partners were told.
- Standing gaps that touch this work: AzamPay is sandbox-only; trainer and vendor settlements exist but payouts are made by hand; partner agreement texts are drafts pending Tanzanian counsel; most flags are off; Swahili awaits native review.

---

## 2. Modules affected

| Area | Module | Change type |
|---|---|---|
| Backend | new `functions/partner-plans.mjs`, `functions/admin-partner-plans.mjs`; new services `partner-plan-service`, `partner-entitlement-service`, `partner-billing-service` | New |
| Backend | `src/shared/feature-flags.mjs` | Add flags (additive) |
| Backend | `src/shared/payment-product.mjs`, `admin-payment-service.mjs`, `bootstrap/services.mjs` | Add product type `PARTNER_PLAN` + one hook. **Rule-6 area (payment path).** |
| Backend | `functions/mobile-money.mjs` (`payerGuard`) | Allow `gym_operator` / `vendor` to pay their own plan invoice. **Rule-6: endpoint guard change.** |
| Backend | `functions/jobs.mjs` | One new daily job |
| Backend | `bootstrap/collections.mjs`, `infra/knex-store.mjs`, `db/migrations` | New tables only; one nullable column on `PaymentRequest` |
| Backend | Partner route files that will carry a guard (candidates: `owner-staff`, `communications`, `promotions`, `gym-passes`, `vendor-*`, `shop` vendor routes, `trainer-clients`, `training`, `partner-media`) | Add guard per approved feature; no logic change |
| Backend | `partner-agreements.mjs` | New agreement kind for subscription terms (text from counsel) |
| Portal | `/admin/partner-plans`, `/admin/partner-subscriptions`; `/owner/plan`, `/vendor/plan`; upgrade prompts; `Shell.tsx` nav; `flags.ts`; i18n files | New pages + additive |
| Mobile | Plan page per partner shell, upgrade prompt component, `api_client.dart` error mapping for `plan_required` / `plan_limit_reached`, `i18n.dart` | New + additive |
| Not touched | Check-in, member passes, settlement and payout engines, pricing constants, KYC decisions, `src/auth/*` core | — |

---

## 3. Proposed data model [PROPOSED]

All new tables; no existing column is altered except one nullable addition.

**Subject.** A subscription belongs to a *billing subject*: `(subjectType, subjectId)` with `subjectType ∈ gym_owner | vendor | trainer`. Vendor → `Vendor.id`; trainer → trainer's `User.id`; gym → the owner account (D-1, decided 2026-11-29: one plan per owner; number of gyms is a limit).

```
PartnerPlan
  key (free|growth|premium) + partnerType (gym|trainer|vendor)   unique
  name, nameSw, rank (for upgrade/downgrade ordering), status (active|retired)

PartnerPlanVersion                      -- same shape as PassTierVersion
  id, planId, version, priceTzs, billingPeriod (monthly|quarterly|annual)
  trialDays, graceDays
  entitlements  jsonb   { features: { "<key>": true }, limits: { "<key>": 25 | -1 } }
  status (draft|approved|retired), effectiveFrom, effectiveTo
  createdBy, approvedBy, approvedAt, reason

PartnerBillingAccount                   -- one per subject; the row locked for every state change
  id, subjectType, subjectId (unique pair), billingEmail, billingPhone, tin, createdAt

PartnerSubscription
  id, billingAccountId, planVersionId
  status  trialing | active | past_due | grace | cancelled | expired
  currentPeriodStart, currentPeriodEnd, trialEndsAt
  cancelAtPeriodEnd, cancelledAt, cancelReason
  pendingPlanVersionId  (downgrade or price change that starts next period)
  source  self | admin | comp
  partial unique index: one non-terminal subscription per billing account

PartnerPlanInvoice
  id, number (document counter on issue), billingAccountId, subscriptionId
  kind  new | renewal | upgrade_proration | adjustment
  periodStart, periodEnd, amountTzs, vatRate, vatTzs, planSnapshot jsonb
  status  draft | issued | paid | void, issuedAt, dueAt, paidAt
  paymentRequestId

PaymentRequest  (existing)   + partnerInvoiceId  text null      -- the only change to an existing table

PartnerPaymentNotice                    -- "I have paid" for manual verification (B2BPaymentNotice pattern)
  id, invoiceId, amountTzs, method, reference, referenceKey (unique while open), paidOn,
  status submitted | confirmed | rejected, submittedBy, decidedBy, decidedAt, reason

PartnerEntitlementOverride
  id, billingAccountId, key, value (bool | int), reason (required)
  requestedBy, approvedBy (≠ requestedBy), startsAt, expiresAt, revokedAt, revokedBy

PartnerUsageCounter                     -- metered usage only (e.g. messages sent this period)
  billingAccountId, key, periodStart, used     unique (account, key, periodStart)

PartnerSubscriptionEvent                -- append-only (trigger), like PartnerKycEvent
  id, billingAccountId, subscriptionId, at, actor, kind, before, after, reason
```

Design points:

- **No Free rows needed.** A subject with no subscription resolves to the approved Free plan version. Existing partners need no back-fill and nothing changes for them on deploy.
- **Entitlements live on the plan version**, so changing what Growth includes is a new approved version with a start date, not an edit of history. Invoices snapshot the plan they billed.
- **Stock limits are counted live** (active products, staff seats, gyms, open campaigns) from the existing tables; only flow limits (per period) use `PartnerUsageCounter`. This avoids counters drifting from reality.
- **Money stays in `PaymentRequest`.** One payment record type, one decision path, one audit trail, one finance screen.
- Deleting a user/gym must not cascade into invoices or events (follow the "account deletion keeps records" migration `20270201090000`).

---

## 4. API and event flow [PROPOSED]

Conventions follow the codebase: flag off → `404 feature_disabled`; role/ACL → `403`; state conflicts → `409`.

### 4.1 Partner endpoints (`gym_operator`, `vendor`, `trainer`; staff read-only)

| Method | Path | Purpose |
|---|---|---|
| GET | `/partner/plans` | Plans for my partner type: price, period, entitlements (texts EN + SW). |
| GET | `/me/partner-plan` | Current plan, status, period dates, resolved entitlements, usage vs limits, anything over limit. |
| POST | `/me/partner-plan/change` `{planKey, period}` | Upgrade now (creates invoice + payment request) or schedule a downgrade for period end. |
| POST | `/me/partner-plan/cancel` · `/resume` | Cancel at period end; undo before it ends. |
| GET | `/me/partner-plan/invoices` · `/:id` · `/:id/pdf` | Invoice history. |
| POST | `/me/partner-plan/invoices/:id/payment-notice` | "I have paid" (manual route). |
| POST | `/me/payments/:id/mobile-money` *(existing)* | Pay the invoice's payment request by AzamPay push. |

### 4.2 Admin endpoints

| Scope | Path | Purpose |
|---|---|---|
| `partner_plans` | `GET/POST /admin/partner-plans`, `/versions` | Draft plan versions. |
| `partner_plans_approve` | `POST /admin/partner-plans/versions/:id/approve` | Second person approves price/entitlements with a start date. |
| `partner_plans` | `GET /admin/partner-subscriptions`, `/:id` | List, filter by status, see history and usage. |
| `partner_plans` | `POST /admin/partner-subscriptions/:id/{extend,comp,cancel,change}` | Staff actions, reason required. |
| `partner_plans` + `_approve` | `POST /admin/partner-overrides`, `/:id/approve`, `/:id/revoke` | Entitlement override, two people, optional expiry. |
| `payments` | `POST /admin/partner-payment-notices/:id/decision` | Confirm or reject a notice (calls `adminPaymentService.decide`). |

### 4.3 Flows

**Upgrade, AzamPay.** change → lock billing account → invoice `issued` + `PaymentRequest(pending, partnerInvoiceId)` → partner taps Pay → AzamPay push → signed callback → existing checks → `decide(approve)` → new hook `onPartnerPlanPayment` (inside the decision, idempotent): invoice `paid`, subscription `active` with new period, event row, audit row, notification. A failed or expired prompt releases the request for retry; the plan does not change.

**Upgrade, manual.** Same until the payment request; partner submits a notice → finance confirms in admin (second approver if the flag is on) → same `decide(approve)` → same hook. A rejected notice leaves the invoice open.

**Renewal.** Mobile money has no stored mandate, so renewal is invoice-based: a daily job issues the renewal invoice N days before `currentPeriodEnd` and reminds the partner (schedule borrowed from B2B collections). Paid before the end → period rolls forward from the old end date. Unpaid at the end → `past_due` → after `graceDays` → falls back to Free (`expired`).

**Trial.** `trialing` with `trialEndsAt`; one trial per billing account ever (recorded in events). At the end: paid → `active`, otherwise Free.

**Downgrade / cancel.** Takes effect at period end; no refund by default **[DECISION D-6]**. Data is kept (section 5.4).

**Daily job `partnerPlanLifecycle`.** Trial endings, renewal invoices, reminders, past_due → grace → expired, expiry of overrides. Each step is a conditional update so a re-run or two servers cannot apply it twice.

---

## 5. Server-side protection of paid features [PROPOSED]

### 5.1 One resolver
`partnerEntitlementService.resolve(req.user)` → finds the billing subject from the session (staff resolve to their gym's owner / their vendor, never to themselves) → plan version entitlements → apply live overrides → `{ features, limits, plan, status }`.

- Read from the database with a short per-process cache (≤ 60 s) and explicit invalidation on any subscription or override write. **Entitlements are not put in the JWT**: tokens live 7 days and would keep paid access after a lapse.
- Unknown feature key → deny (fail closed) for gated routes; resolver error → `503`, never silent allow.

### 5.2 Two enforcement points
1. **Feature guard** on the route: `routeGuard('post', [requireAuth(...), requireEntitlement('vendor.reports')])` → `403 { error: 'plan_required', feature, minimumPlan }`.
2. **Limit check in the service**, inside the same transaction as the insert, with the billing-account row locked: `409 { error: 'plan_limit_reached', limit, used, max }`. A route guard alone cannot stop two parallel requests from both passing a count.

Clients hide or badge features from `GET /me/partner-plan`, but that is presentation only; the server decides.

### 5.3 Roll-out mode
`PARTNER_PLANS` (module on/off) and `PARTNER_PLANS_ENFORCE = off | shadow | enforce`, copied from `orgAuthzMode`. In `shadow` every would-be refusal is logged with ids only and counted per route, and nothing is blocked. That log is the evidence of who would be affected before enforcement is switched on.

### 5.4 Things that are never gated
Sign-in, KYC, agreements, check-in and visit recording, settlement statements and payouts, orders and bookings already in progress, refunds, reading and exporting one's own existing data, account deletion, and the plan/billing pages themselves.

**After a downgrade:** nothing is deleted or hidden from the partner. Items over a limit stay readable and exportable; creating more is refused; **[DECISION D-7]** whether over-limit items already live (e.g. the 26th product on a 25-product plan) stay public or are paused, and who chooses which.

### 5.5 Isolation
Every query is keyed by the billing account derived from the session, never from a request parameter. Partner routes take no `subjectId`. Admin routes need the new scopes. Specs assert partner A gets `404` for partner B's invoice, notice and subscription ids.

---

## 6. Phased backlog

| Phase | Scope | Depends on | Acceptance criteria |
|---|---|---|---|
| **P0 Decisions** | Owner answers D-1…D-12 (section 8.2); feature catalogue per partner type; counsel on VAT/fiscal receipt and subscription terms. | — | Written decisions in `docs/`; no code. |
| **P1 Foundation (dormant)** | Migrations for all section-3 tables; plan + entitlement services; resolver; `GET /partner/plans`, `GET /me/partner-plan`; admin read list; flags. Seeded Free plan = everything partners can do today. | P0: D-1 only | Flag off: every new route 404, full existing suite unchanged. Flag on (CI): every partner resolves to Free; isolation specs pass; migration up/down clean on CI DB. |
| **P2 Admin plans + overrides** | Plan versions (draft/approve), overrides with two people, subscription events, audit rows; portal `/admin/partner-plans`, `/admin/partner-subscriptions`. | P1 | Maker ≠ checker enforced; override expiry works; every action in `AuditLog` with reason; staff can grant a comp plan by hand. |
| **P3 Shadow enforcement** | `requireEntitlement` + limit checks wired to the approved catalogue in `shadow`. | P1, catalogue | No response changes in shadow (asserted); would-be refusals counted per route; report of affected partners. |
| **P4 Billing, manual** | Invoices, numbering, PDF, payment notice, `PARTNER_PLAN` product type + hook, lifecycle job (trial, renewal invoice, past_due, grace, expiry), notifications. | P2, D-3…D-6, counsel | Notice confirmed → plan active exactly once; duplicate reference refused; lapse → Free with data intact; all states reachable in specs with a fake clock. |
| **P5 AzamPay** | Partner roles allowed on the pay routes; callback settles plan invoices. | P4; AzamPay live credentials for production | Sandbox payment activates plan; duplicate, late, wrong-amount and unsigned callbacks change nothing; held money visible to staff. |
| **P6 Partner screens** | Portal `/owner/plan`, `/vendor/plan`; mobile plan page for owner, trainer, vendor; upgrade prompts; EN + marked SW placeholders. | P4 (P5 for Pay now) | Design-QA and Flutter-web UAT on RC against an isolated backend; no hardcoded English. |
| **P7 Enforce** | Switch to `enforce` per partner type after owner go-ahead and notice period. | P3 evidence, P6, D-8 | Refusals match shadow counts; never-gated list verified; rollback = one env value. |
| **P8 Later** | Proration, annual plans, coupons, automated dunning, AzamPay disbursement tie-ins, fiscal receipt integration. | — | Per item. |

---

## 7. Testing strategy

Backend specs run only against the isolated CI database (`FITFLEX_USE_CI_DB=1`; own database for this branch because it adds schema).

| Area | Cases |
|---|---|
| **Payment failures** | Prompt declined / timed out → request released, plan unchanged, retry works. Callback `failure`. Amount lower, higher, with cents → held, not applied. Callback for a cancelled or already-void invoice → held. Hook throws after approval → decision rolled back or re-applied idempotently (mirror the booking-refusal tests). |
| **Duplicate events** | Same callback twice; callback after manual approval; manual approval after callback; two finance users confirming one notice at once; same reference on two notices; lifecycle job run twice and on two processes. Expect exactly one period extension and one invoice `paid`. |
| **Upgrades** | Free → Growth → Premium; upgrade during trial; upgrade while `past_due`; upgrade with a pending downgrade; entitlements visible immediately after payment (cache invalidation). |
| **Downgrades / lapse** | Scheduled downgrade applies at period end only; over-limit data still readable and exportable; create refused with `plan_limit_reached`; re-upgrade restores without data loss; cancel then resume. |
| **Trials / renewals** | One trial per account; renewal invoice issued once; paid early keeps the original end date + period; grace boundary to the second (EAT). |
| **Limits under concurrency** | N parallel creates at limit −1 → exactly one succeeds. |
| **Organisation isolation** | Partner A cannot read or act on B's plan, invoices, notices; staff resolve to their own organisation; gym staff of gym X never unlock gym Y; admin without scope refused; member role refused everywhere. |
| **Overrides** | Maker = checker refused; expiry; revoke; override beats plan; reason required. |
| **Existing functionality** | Whole current suite green with flags off **and** with `PARTNER_PLANS=on, ENFORCE=shadow`; member pass, gym plan, trainer, shop and event payments through `decide()` unchanged (regression specs on `productTypeOfPayment` ordering); never-gated routes reachable on an expired plan. |
| **Portal / mobile** | Playwright for admin and partner plan pages (new flag spec added to the suite list, per the RC CI rule); Flutter widget tests; web UAT on RC with seed accounts. Needs a real device: push notifications of lapse/renewal. |

---

## 8. Risks, decisions, estimates

### 8.1 Risks

| # | Risk | Mitigation |
|---|---|---|
| R-1 | Gating features partners use for free today feels like a take-away and may breach the Founding Partner promise. | Free = today's behaviour at launch; shadow report; notice period; grandfathering decision D-8. |
| R-2 | Payment path is shared with member money. A mistake in the new hook could affect pass payments. | New product checked by its own id column; additive hook with no-op default (the pattern used for events); regression specs; rule-6 call-out in the PR. |
| R-3 | AzamPay is sandbox-only; callback signing in sandbox is unverifiable. | Manual verification first (P4); AzamPay for plans only after live credentials. |
| R-4 | Stale access after a lapse (caches, 7-day JWT). | Entitlements never in the token; ≤ 60 s cache with invalidation. Multiple server processes each hold their own cache, so the TTL is the worst case. |
| R-5 | Tax: a subscription fee is a FitFlex sale; VAT treatment and fiscal (EFD/VFD) receipt duty are unconfirmed. | Counsel/accountant before P4; invoice carries VAT fields from day one. |
| R-6 | Legal texts for subscription terms, auto-lapse and refunds do not exist; all partner texts are still drafts. | New agreement kind, stamped draft until counsel signs off. |
| R-7 | No "trainer business" entity; "organisation-level" for trainers is really the individual. | Bill the trainer account now; the billing-account table allows a business entity later without re-modelling. |
| R-8 | Gym authority is mid-migration (`V2_ORG_AUTHZ`); subject resolution for staff must work in both modes. | Resolve through `effectiveOperator`; test in `off` and `enforce`. |
| R-9 | Shared checkouts and a busy RC: migrations with clashing timestamps have happened before. | Worktree, unique timestamp checked against RC head before merge. |

### 8.2 Decisions needed [DECISION]

| # | Question | Recommendation |
|---|---|---|
| D-1 | Gym plan per owner account or per gym? | **DECIDED 2026-11-29 (owner): per owner account.** Number of gyms is a limit on the plan. |
| D-2 | Which features and limits sit in Free / Growth / Premium, per partner type? | Owner to define. Candidate gateable modules found in code: staff seats, member messaging campaigns, promotions/boosts, custom gym passes, vendor POS/documents/reports/import/purchases, product count, flash sales/banners, trainer client count and plan builder, partner photos, analytics. |
| D-3 | Prices and billing periods (TZS; monthly only at first?). | Owner; none exist in canon. |
| D-4 | Trial: length, which plan, once per partner? | — |
| D-5 | Grace period and what happens at lapse (Free vs read-only). | Fall back to Free, keep data. |
| D-6 | Refunds / proration on upgrade, downgrade, cancel. | No refunds, no proration in v1; upgrade starts a new period. |
| D-7 | Over-limit live items after downgrade: stay live, or partner picks which to pause? | Stay live, no new ones, for v1. |
| D-8 | Existing and Founding partners: grandfathered, free period, or same as new? | — |
| D-9 | Manual payment for partners: allowed again (members' pay-by-hand was removed 2026-11-17)? | Yes, through an invoice + notice like B2B organisations. |
| D-10 | Does a paid plan change commission or settlement rates? | Keep separate in v1; do not touch the payout engine. |
| D-11 | Who may grant overrides and comps; two people always? | New scopes, two people. |
| D-12 | VAT-inclusive pricing, fiscal receipts, subscription terms. | Counsel / accountant. |

### 8.3 Estimates

Assumptions: one builder session at a time per repo with owner review between phases; catalogue of ≤ 15 features and ≤ 8 limits; monthly billing only; no proration; EN + placeholder SW; AzamPay behaviour as documented; estimates are build + test, excluding waiting on decisions, counsel and AzamPay live approval. Working days.

| Phase | Backend | Portal | Mobile | Total |
|---|---|---|---|---|
| P1 Foundation | 3–4 | 0.5 | — | 3.5–4.5 |
| P2 Admin plans + overrides | 3 | 3 | — | 6 |
| P3 Shadow enforcement | 2–4 (by catalogue size) | — | — | 2–4 |
| P4 Billing, manual | 5–6 | 2 | — | 7–8 |
| P5 AzamPay | 2 | 0.5 | 0.5 | 3 |
| P6 Partner screens | 0.5 | 3 | 4–5 | 7.5–8.5 |
| P7 Enforce + UAT | 1 | 1 | 1 | 3 |
| **Total** | | | | **≈ 32–37 days** |

Confidence: medium for P1–P3 (well-trodden patterns in this codebase), lower for P4–P5 (tax, legal and provider unknowns).

---

## 8A. Architecture refinements (owner review, 2026-11-29) [PROPOSED unless marked P1]

The owner accepted the architecture with the refinements below. Where this section differs from sections 3–6, this section wins.

### 8A.1 Billing subject (D-1, decided)

| Partner | Billing account | Staff |
|---|---|---|
| Gym | One per **gym owner account**; gym locations are an entitlement limit (`gyms.locations`). | Gym staff inherit the plan of the gym's billing owner. |
| Trainer | One per individual trainer. | none |
| Vendor | One per vendor business (`Vendor.id` = the vendor's `User.id`). | Vendor staff inherit the vendor's plan. |

Inheriting a plan never widens what a staff member may do: role and ACL checks run first and unchanged; the entitlement is an additional condition.

A gym can have more than one owner account (`gym-payout-owner.mjs`). The gym's **billing owner** is, in order: `Gym.payoutOwnerId` when it names one of the gym's open owner accounts; else the gym's oldest open owner account (`Gym` has no owner column of its own: ownership is the owner's `gymIds`). This is deterministic and is recorded on the answer so support can see whose plan applied.

**Future business-level and branch-level billing.** `PartnerBillingAccount` is keyed by `(subjectType, subjectId)` and nothing else refers to a User or Gym directly. A later `subjectType` of `gym_business` or `gym_branch` (and a `parentAccountId` column for a branch that defers to a business) can be added without touching subscriptions, entitlements or charges. P1 creates the table with the three subject types above and a check constraint that a later migration widens.

### 8A.2 Configurable plans (P1)

Plans are data, not code. `PartnerPlan` rows are identified by a free `key` per `partnerType`; **no enum, constraint or code path names "free", "growth" or "premium"**. The only special plan is the one flagged `isDefault` for its partner type (exactly one, enforced by a partial unique index): it is what a partner without a subscription resolves to. Free, Growth and Premium are simply the first rows an administrator configures. P1 seeds one default plan per partner type; creating further plans and approving versions is P2 (admin write paths).

### 8A.3 Add-ons and charges (documented, not built)

```
PartnerAddOn            key + partnerType (unique), name, status            -- a feature sold on its own
PartnerAddOnVersion     addOnId, version, priceTzs, billingPeriod | null (one-time),
                        entitlements jsonb (same shape as a plan version), status, effectiveFrom/To, approvals
PartnerSubscriptionAddOn  billingAccountId, addOnVersionId, status, currentPeriodStart/End,
                        quantity, cancelAtPeriodEnd                         -- independent of the plan's period
PartnerCharge           id, billingAccountId, kind, sourceType + sourceId, description,
                        quantity, unitPriceTzs, amountTzs, periodStart/End, status
                        (pending | invoiced | waived | void), invoiceId
```

`PartnerCharge` is the single unit of "something FitFlex bills a partner for". Every charging model produces charges, and an invoice is a set of charges:

| Charging model | Source of the charge | `kind` |
|---|---|---|
| 1. Recurring subscription | `PartnerSubscription` at each period | `plan` |
| 2. Recurring add-on | `PartnerSubscriptionAddOn` at each period | `addon` |
| 3. One-time charge | An admin action or a one-time add-on version | `one_time` |
| 4. Usage-based | `PartnerUsageCounter` closed at period end × the version's unit price | `usage` |
| 5. Transaction commission | **Not a charge.** Stays in the settlement and payout engines, untouched. | — |

`PartnerPlanInvoice` in section 3 is therefore renamed **`PartnerInvoice`**, with lines that point at charges. Commissions and settlement calculations never read plan tables; a plan may only influence them through an explicit, separately approved rule (D-10), not through shared code.

**Merging entitlements.** The resolver computes, in this order:

1. the plan version (or the default plan version);
2. each active add-on version, merged in: a feature is on if **any** source turns it on; a limit is the **plan limit plus the add-on's increment** when the add-on declares `mode: "add"`, or the **larger** of the two when it declares `mode: "max"` (unlimited, −1, always wins);
3. approved overrides, which **replace** the value for that key (they can raise or lower) while they are live.

The answer keeps a `sources` list per key (plan / add-on / override) so support can explain any outcome. P1 implements steps 1 and 3 as reads (the override table is created and read; nothing writes to it yet); step 2 is a documented extension point with no table.

**P1 as built (2026-11-29):** five tables (`PartnerPlan`, `PartnerPlanVersion`, `PartnerBillingAccount`, `PartnerSubscription`, `PartnerEntitlementOverride`). The usage-counter, event, invoice, notice, add-on, charge, cohort and arrangement tables are deliberately left to the phase that first writes to them. Technical reference: `fitflex-functions/docs/partner-plans-api.md`.

### 8A.4 Other partner categories

`partnerType` and `subjectType` are text columns checked against a list. Event organizers and corporate partners are added by widening those two checks, seeding a default plan and adding a subject resolver for their user types; no table changes. Corporate organisations already have their own invoice engine (`B2B*` tables) for sponsored benefits; a platform fee for them would be a `PartnerCharge` on a billing account of `subjectType = organization`, leaving the B2B benefit invoices as they are. Not part of P1: those user types get `404 partner_type_not_supported`.

### 8A.5 Enforcement configuration

Kept: the global kill switch `PARTNER_PLANS` and the mode `PARTNER_PLANS_ENFORCE = off | shadow | enforce`.

Designed for later (P3): a database table instead of more environment values, so a change is audited and needs no restart:

```
PartnerEnforcementRule   scope (global | partner_type | feature | cohort), partnerType, featureKey, cohortId,
                         mode (off | shadow | enforce), startsAt, endsAt, reason, requestedBy, approvedBy
PartnerCohort / PartnerCohortMember   named groups of billing accounts (e.g. "founding partners", "pilot gyms")
```

Most specific rule wins (cohort > feature > partner type > global); the environment mode is a ceiling, so `off` there disables everything whatever the table says. P1 ships only the two environment values, and the mode is **read and reported but nothing is enforced**.

### 8A.6 Founding partners and commercial arrangements

Covered by three mechanisms, none of which needs special-case code:

- **Complimentary or promotional access:** a subscription with `source = comp | promo`, zero price and an end date; or a time-boxed override.
- **Grandfathered plans:** a subscription stays on the plan *version* it was sold on; retiring a version stops new sales, it does not move existing subscribers.
- **Partner-specific terms:** `PartnerCommercialArrangement` (billing account, kind, terms jsonb, document reference, startsAt/endsAt, approvedBy) which the charge builder consults before raising any charge (e.g. "no platform fees until …").

Rule for every later phase: no charge is raised for a billing account while an arrangement or a founding-partner commitment says otherwise; the existing Founding Partner offer is loaded as arrangements before any charging is switched on (D-8).

### 8A.7 Revised phases and estimates

| Phase | Change from section 6 | Days (was) |
|---|---|---|
| P1 Foundation | + configurable plan keys, default-plan flag, billing-owner rule for co-owned gyms, sources in the answer | 4.5–5.5 (3.5–4.5) |
| P2 Admin plans + overrides | + create arbitrary plans, cohorts, commercial arrangements, comp/promo subscriptions | 8–9 (6) |
| P3 Shadow enforcement | + enforcement rules by type / feature / cohort | 4–6 (2–4) |
| P4 Billing, manual | built on `PartnerCharge` + `PartnerInvoice` lines; one-time charges included | 8–10 (7–8) |
| P4b Add-ons | new: add-on catalogue, purchase, entitlement merge | 5–6 (—) |
| P4c Usage charges | new: metering close-out and usage lines | 4–5 (—) |
| P5 AzamPay | unchanged | 3 |
| P6 Partner screens | + add-on shelf | 9–10 (7.5–8.5) |
| P7 Enforce + UAT | by cohort | 3–4 (3) |
| **Total** | | **≈ 48–58 (32–37)** |

Same assumptions as section 8.3. The increase is almost entirely add-ons, usage charging and cohort-level enforcement.

---

## 8B. P2 design as built (owner authorisation 2026-11-30)

Technical reference: `fitflex-functions/docs/partner-commercial-api.md`. Completion report: `p2-completion-2026-11-30.md`.

### 8B.1 Data model added in P2 [NEW]

```
PartnerFeature                 registry: key, partner types, boolean | limit, default access, dependencies, availability
PartnerCommercialRequest       maker-checker request: kind, payload, reason, effective date, warnings, requester, decider, before/after
PartnerSubscriptionEvent       append-only history of every approved change
PartnerCohort / …Member        named groups (founding, existing, pilot, early_adopter, strategic, standard, custom); dated membership kept as history
PartnerCommercialArrangement   approved terms for one account or one cohort: plan_grant, grandfather, feature_grant, fee_exemption, discount;
                               start = fixed date | partner onboarding | commercial launch (+ offset), duration and/or end date, agreement reference, protected
PartnerGymBillingOwner         who is billed for a gym, with dates, reason, requester and approver (never the payout owner field)
PartnerCommercialSetting       commercial launch date
```

P1 tables gained rules, not behaviour: approved plan versions are immutable and never overlap; every partner type always keeps a usable default plan (database constraints).

### 8B.2 D-1a: billing owner and payout owner are separate

Implemented in P2 without touching payout code. A designated billing owner must be an open owner account of the gym, is set by an approved request, and is kept with its history. Until a gym has one, the temporary fallback (payout owner, else oldest owner) answers. No transfer moves a subscription, an invoice or a commitment: those belong to the owner's billing account. **Open before enforcement:** what happens to an owner-level subscription when that owner stops owning one of several gyms it covers (proposed: nothing moves; the gym's staff follow the new billing owner's plan; staff are shown which gym they are acting for). Listed as a pre-enforcement check on the Overview screen.

### 8B.3 Staff of gyms with different billing owners

No gym is ever picked. `409 gym_context_required` with the staff member's own gym ids unless `?gymId=` is given; the gym must be theirs; ACL checks stay separate. `entitlementsFor()` returns the same refusal to future guards.

### 8B.4 D-8: commercial policy for founding and other partners

No fixed complimentary period exists anywhere. Each commitment is a record: a cohort (optionally protected), an arrangement (account or cohort) or a granted subscription, each with dates, an agreement reference and an approval trail. Periods can run from onboarding, from the commercial launch date or from an agreed date. **No real partner has been classified**: cohorts are empty until someone adds a member through an approved request, and a protected cohort warns the approver when no supporting record is given.

### 8B.5 D-11: two people

Scopes: `partner_plans` (view), `partner_commercial` (prepare), `partner_commercial_approve` (approve), `audit` (history). Nobody decides their own request, super-admins included (service and database). Covers plan publication and pricing, complimentary and promotional subscriptions, extensions, cancellations, arrangements, overrides and revocations, cohort membership, billing-owner transfers and the launch date.

### 8B.6 Wildcard strategy before P3

Today the default plans grant `"*"`. Two protections exist now: (1) `"*"` covers only registry features marked `included` (existing capabilities), so a feature registered later is never granted through it; (2) the Overview lists "no plan grants everything" as a check that is not yet clear. Before enforcement: publish a version 2 of each default plan that lists every implemented feature explicitly (same access, no `"*"`), verify with the simulator that every partner resolves to the same access, then require that every guard key exists in the registry (a test will assert it).

### 8B.7 Revised estimates

| Phase | Days |
|---|---|
| P1 Foundation | done |
| P2 Commercial Management Centre | done |
| P3 Shadow enforcement (registry-keyed guards, wildcard replacement, rules by type / feature / cohort, short cache) | 6–8 |
| P4 Billing, manual (charges, invoices, notices, lifecycle job) | 8–10 |
| P4b Add-ons · P4c Usage charges | 5–6 · 4–5 |
| P5 AzamPay | 3 |
| P6 Partner screens | 9–10 |
| P7 Enforce + UAT by cohort | 3–4 |
| **Remaining** | **≈ 38–46** |

---

## 8C. P3 design as built (owner authorisation 2026-11-30; built 2026-12-01)

Full report: `p3-completion-2026-12-01.md`. Matrix: `traceability-matrix-2026-12-01.md`. API: `fitflex-functions/docs/partner-shadow-api.md`.

- **Operational default plans are explicit lists** (version 2 of each `free` plan; version 1 closed and kept). Same access as before; a capability registered later is not included until an approved change adds it.
- **Proposed Basic / Growth / Pro** are stored as `purpose = simulation` drafts (`sim_basic`, `sim_growth`, `sim_pro` per partner type). They cannot be published, offered or made a default. No price is stored.
- **Registry** carries `limitKind` (stock or flow) and `neverGated`. 48 entries; ten are planned (not built) and are never offered.
- **Shadow evaluation** runs beside 35 existing partner routes as guard-only mounts that act when the response has finished. It cannot change a response. Outcomes: within plan, would restrict, would exceed limit, protected, never restricted, unresolved.
- **Enforcement rules** (`PartnerEnforcementRule`) by scope: account > cohort > feature > partner type > global. The highest mode any rule, setting or row can hold is `shadow` (service and database check). `PARTNER_PLANS_ENFORCE=enforce` is treated as shadow.
- **Observations**: ids, feature key, counts and verdict only; idempotent by key; daily totals; detail kept 90 days.
- **Commercial dates**: registration, verification, activation, launch, fixed. Default reference is operational activation, entered and approved per partner. An unknown date leaves the arrangement pending; it is never replaced by another date.
- **Ownership (R-11)**: a billing-owner change flags commitments for review; an owner left with no gym is kept and listed; payout owner is untouched.
- **Cache**: 30 seconds per process, never past a start or end date, cleared on every approved change.
- **Insights** (admin only): overview, adoption, plan impact, revenue estimate (each partner counted once, prices typed in and not stored), default-plan comparison, CSV export.

Still not built: charging, invoices, payment changes, add-ons, usage billing, live restrictions, partner-facing prompts.

## 8D. P4 design as built (owner authorisation 2026-12-01; built 2026-12-01 to 2026-12-03)

Full report: `p4-completion-2026-12-03.md`. API and data model: `fitflex-functions/docs/partner-billing-api.md`. Backlog: `backlog-2026-12-01.md`.

- **Development and isolated testing only.** Six new switches, all off (`PARTNER_BILLING` and `_INVOICING`, `_PAYMENTS`, `_JOBS`, `_NOTIFICATIONS`, `_PROVIDER`). Enforcement stays `PARTNER_PLANS_ENFORCE`, capped at shadow. Billing and enforcement are independent.
- **Test ceiling:** every financial table checks `"isTest" = true`. A real document cannot be stored until a later migration lifts it.
- **Charge ledger** (`PartnerCharge`) with a unique deterministic `sourceKey`. Sources built: subscription activation, renewal, one-time, adjustment. Add-on and usage sources are reserved and refused.
- **Arrangements first:** commitment → exemption → single best discount → hold on conflict. What was weighed is stored on the charge.
- **Invoices** numbered under a row lock (`TEST-INV-<year>`), immutable once issued (trigger); corrections by void, credit note or adjustment.
- **Tax** is configuration only: versioned per jurisdiction, nothing assumed.
- **Payments:** a notice is verified by one person and approved by another through `adminPaymentService.decide` as product `PARTNER_BILLING` (`PaymentRequest.partnerNoticeId`). One transaction for payment, allocation, invoice and credit; activation in a savepoint, exactly once, retryable.
- **Maker-checker** for every sensitive financial change (`PartnerFinancialRequest`); nobody decides their own, super-admins included.
- **Lifecycle:** trialing, payment_pending, active, past_due, grace, cancelled, expired; explicit transitions; an idempotent hourly run; Africa/Dar_es_Salaam with an anchor day.
- **Not built:** add-ons, usage charging, provider collection, refund disbursement, partner screens, sending notifications.
- **Shadow observations are never a charge source.** Usage charging needs its own consumption ledger (BL-11).

## 8E. P4 closure and P4b add-ons as built (owner instruction 2026-12-03)

Full report: `p4b-completion-2026-12-03.md`. API: `fitflex-functions/docs/partner-addons-api.md`.

- **Payment isolation is central and guarded.** `src/shared/payment-product.mjs` holds the helpers that say which payment requests are a member's; `specs/payment-reader-isolation.specs.mjs` fails when a new reader of `PaymentRequest` is not classified.
- **Reversal:** a guided reconciliation case per reversed payment; access is never removed automatically; the decision is recorded and corrections use the existing approved workflows.
- **Add-ons (P4b)** sit on the billing account, not on a subscription, so a partner on the free default plan can hold one. Switch: `PARTNER_ADDONS` (needs `PARTNER_BILLING`).
- **One payment engine:** an add-on order is a `PartnerCharge` (`addon_recurring` / `addon_one_time`) on a `PartnerInvoice`, paid by a payment notice.
- **Entitlement merge:** plan → arrangements → add-ons (grant, then raise, then add × quantity) → overrides. Add-ons never lower anything.
- **Metered add-ons and usage charging are not built** (P4c): a metered version can be drafted, never approved.

## 9. Recommended smallest safe first step

**P1, backend only, dormant behind `PARTNER_PLANS` (off by default):**

1. Migrations for the new tables (no change to any existing table yet; the `PaymentRequest` column waits for P4).
2. Plan and entitlement services with the resolver; one seeded, approved **Free** version per partner type whose entitlements equal today's behaviour.
3. Two read-only routes: `GET /partner/plans`, `GET /me/partner-plan`; one admin read list.
4. Specs: flag off → 404 and the full existing suite untouched; flag on → everyone resolves to Free; isolation; migration up/down on an isolated CI database.

Why this one: it adds tables and read paths only, takes no money, blocks nothing, changes no existing endpoint, and can sit on `release-candidate` and even `main` without any partner or member noticing. It needs just one decision (D-1) and gives every later phase something real to build and test against.

Before P1 starts I need: D-1, and your go-ahead on scope. Everything after P1 waits on D-2…D-12.
