# P5c — Instruction reconciliation and design (2026-12-23)

Status: **sandbox implementation, dormant.** Authorised by the replacement P5c Instructions 1–4 of 4 (received 2026-12-23), owner decisions P5C-1..P5C-5 (`p5c-decision-register-2026-12-15.md`).
Scope: partner invoice payment through the **AzamPay sandbox**. Everything ships with every new switch off. Nothing here touches `main`, production, live AzamPay or real partner money.

## 1. What the code had before P5c (verified in `fitflex-functions` release-candidate 8387f39)

| Area | Found | File |
|---|---|---|
| Partner invoices, notices, allocation, credit, activation | P4 engine: notice `submitted → verified → approved`, two people; `allocatePayment` splits exact / partial / overpayment / void / lapsed / already-paid; overpayment and non-payable money become `PartnerCreditEntry` (non-cash); activation runs in a savepoint (`settleSafely`), failure opens a "paid, not applied" case | `src/services/partner-billing-service.mjs`, `src/shared/partner-billing.mjs` |
| PaymentRequest classification | `partnerNoticeId` set → product `PARTNER_BILLING`; generic admin, refund and held-payment paths answer `use_partner_billing`; `adminPaymentService.decide` refuses a partner request that is `automated` or not on channel `partner_billing` | `src/shared/payment-product.mjs`, `src/services/admin-payment-service.mjs` |
| Reference isolation (R-13) | trigger `payment_reference_cross_product_guard`: a provider transaction approved for one product family cannot be approved for the other; partner side applies only to notices with method `mobile_money` | migration `20270308120000` |
| Notice immutability (R-11) | trigger `partner_notice_guard`: paid fields fixed, people set once, status only forward; verifier ≠ submitter; approver ≠ verifier ≠ submitter | migrations `20270223090000`, `20270308120200` |
| Test ceiling | every partner financial document `isTest = true` (CHECK) | migration `20270223090000` |
| AzamPay | MNO checkout, bank checkout, hosted page; RSA-signed callback checked in `/webhooks/azampay`; sandbox unless `AZAMPAY_ENV=live` with explicit hosts | `src/integrations/payments/azampay.mjs`, `functions/webhooks.mjs` |
| Ownership | `partnerPlanService.subjectOf`: trainer, vendor and gym operator are `self`; vendor staff and gym staff resolve to someone else's account (`self: false`) | `src/services/partner-plan-service.mjs` |
| Switch reserved for a provider | `PARTNER_BILLING_PROVIDER` ("P4 reads it and does nothing with it") | `src/shared/feature-flags.mjs` |
| Jobs | BFast `onJob` with `JobRun` rows and `pg_try_advisory_xact_lock` | e.g. `settlement-service.mjs` |

## 2. AzamPay capabilities (official developer docs, read 2026-12-23)

| Capability | Exists | Used by P5c |
|---|---|---|
| Token (`/AppRegistration/GenerateToken`) | yes | yes (existing client) |
| MNO checkout (USSD push), `externalId` ≤ 128 chars | yes | **yes — the only P5c channel** |
| Bank checkout (CRDB/NMB with OTP) | yes | no (deferred, §6) |
| Hosted checkout page (`externalId` exactly 30) | yes | no (deferred, §6) |
| Callback to merchant URL, RSA-SHA256 signature | yes | yes |
| **Status query for a collection** | **no** (only payouts have one) | — |
| **Settlement / statement API** | **no** | — |
| Public key for signature (`/azampay/v1/public-key`) | yes | yes (existing client) |

Callback fields: `utilityref` (our reference), `externalreference`, `transactionstatus`, `operator`, `transid`, `reference`, `amount` (string), `msisdn`, `mnoreference`, `clientId`, optional `user`/`password`, `signature`.
**Signed text:** `{utilityref}{externalreference}{transactionstatus}{operator}` (one page of the docs says only `{utilityref}{externalreference}`; the existing client verifies the documented 4-field form). **The amount is not signed. There is no currency field.**

## 3. Conflicts between the instructions and the code or provider, and how P5c resolves them

| # | Instruction says | Reality | Resolution |
|---|---|---|---|
| C-1 | Verify merchant, provider identity, reference, invoice, account, amount, currency, final status (P5C-1) | Signature covers reference + status + operator only; amount unsigned; no currency; no status query | Verified = signed callback (key from AzamPay) + our `clientId` + reference names a P5c attempt + environment matches + status `success` + **callback amount equals the attempt's server snapshot exactly**. Account and invoice come from **our** attempt row, never the callback. Currency = attempt snapshot (TZS), recorded as *not provider-attested*. A mismatched amount is never "verified": it is **held** for two-person reconciliation. |
| C-2 | Reconcile automated payments daily; use provider query if one exists | No collection query, no statement API | Reconciliation is internal (attempt vs. events vs. allocation vs. ledger) plus a **controlled two-person workflow** with evidence for anything held or missing. It never fabricates verification. |
| C-3 | Unsigned callbacks | Existing sandbox switch `AZAMPAY_SANDBOX_UNSIGNED_CALLBACKS` lets member payments act on unsigned callbacks | **P5c never acts on an unsigned callback**, sandbox included (P5C-1: independent authentication). It records the event only. |
| C-4 | Attempt states list (12 states) | `PaymentRequest` has pending/approved/rejected/cancelled | A new table `PartnerPaymentAttempt` holds the 12 states; a `PaymentRequest` (+ `PartnerPaymentNotice`) is written **only at verification**, already decided, so no partner `PaymentRequest` is ever pending under provider `azampay` (member sweeps cannot touch it). |
| C-5 | Automated approval vs. P4 maker-checker | P4 requires verifier ≠ approver ≠ submitter (DB checks) | P5C-1 approves automated verification for verified provider transactions. The automated notice is submitted by the paying partner, verified by `system:azampay-verifier`, decided by `system:partner-billing-allocator`: the DB rules still hold. Manual notices are unchanged. `adminPaymentService.decide` still refuses automated partner decisions (generic path not opened). |
| C-6 | Reuse R-13 reference isolation | R-13 partner side applies to notices with method `mobile_money` | Automated notices use method `mobile_money` and `reference` = AzamPay `transid`, so R-13 and `partner_notice_reference_uq` apply unchanged. |
| C-7 | "Do not collect phone numbers" vs. MNO checkout needs a phone | — | The phone is sent to AzamPay for the push only; we store the operator and the **last three digits**; logs carry the same mask. |
| C-8 | Separate switches for initiation, admin, reconciliation, partner checkout | One reserved switch | `PARTNER_BILLING_PROVIDER` stays the master; new `PARTNER_BILLING_PROVIDER_INITIATION`, `…_CHECKOUT`, `…_ADMIN`, `…_RECONCILE`, all off. Callbacks for attempts that already exist are always processed (switching off never strands money). |
| C-9 | Production credentials must be refused in sandbox | Credentials cannot be told apart by value | P5c refuses to initiate unless the AzamPay configuration is `sandbox`; `AZAMPAY_ENV=live` → `provider_environment_not_sandbox`. Each attempt records its environment; a callback is only accepted in the environment its attempt was made in. |
| C-10 | Real sandbox test (AC-51) | No AzamPay credentials in any local `.env` (names checked, not values); the only configured AzamPay app is the BFast production server | Real-sandbox evidence **not produced**; the client contract is exercised against a local mock with recorded field shapes. Classified as untested (environment), not as passed. |

## 4. Assumptions (A) and decisions taken inside the authorisation (D)

- **A-1** AzamPay sends `utilityref` = the `externalId` we sent on MNO checkout (as the member flow already relies on).
- **A-2** `transid` is unique per successful collection (used as the provider transaction id and the R-13 key).
- **A-3** Callback `amount` is whole shillings as a string; anything not an integer string cannot be verified automatically. A signed success like that is held as `unreadable_success` for two people, never dropped (independent review M3).
- **A-4** An MNO prompt is answered within 10 minutes (the member flow's `PROMPT_TTL_MS`); after 10 minutes an attempt with no callback is `expired`, **not failed**; a later signed success is still accepted and allocated.
- **D-1** Only MNO checkout in P5c; bank checkout and hosted page are deferred to a later phase (no material policy question; less surface).
- **D-2** One live attempt per invoice (unique index). A second checkout while one is live returns the live attempt (same key) or `attempt_in_progress` (different key). No silent second payment.
- **D-3** Idempotency key is required on checkout, scoped to the billing account, with the R-14 helpers (`validKey`, `requestHash`, advisory lock).
- **D-4** Held cases are resolved through the existing two-person request engine (new kind `provider_payment_resolve`), maker scope `partner_billing_reconcile` (new, narrow), checker `partner_finance_approve`.
- **D-5** Notification templates are prepared (deduplicated) and never sent; Swahili text is a marked placeholder pending native review (Engineering Rule 11).

## 5. Design

### 5.1 Data (migration `20270430091500-partner-provider-payments.cjs`, additive)
- `PartnerPaymentAttempt` — reference (30 chars, `pbk…`, unique), account, invoice, invoice number snapshot, **amount snapshot**, currency `TZS`, provider `azampay`, environment, channel `mno`, operator, phone mask, idempotency key + request hash (unique per account), status (12 states, CHECK + forward-only trigger), provider request reference, provider transaction id (unique), verification record (signed, checks, verified amount, event id), notice / payment request ids, allocation result, timestamps, `isTest = true`.
- `PartnerProviderEvent` — one row per callback, allowlisted fields only (no phone, no signature, no credentials), `dedupeKey` unique (`attempt:transid:status`, so the same transaction reported for a different attempt is held as a reference conflict, not dropped as a duplicate), `outcome` (`applied`, `duplicate`, `unmatched`, `unsigned_ignored`, `malformed`, `held`, `failure_recorded`, `late_failure_ignored`, `environment_mismatch`).
- `PartnerProviderCase` — held money or exceptions (`amount_mismatch`, `second_success`, `reference_conflict`, `allocation_retries_exhausted`, `success_after_failure`, `success_for_closed_attempt`, `unreadable_success`), one open case per (attempt, transaction), resolved only by a two-person request. A DB guard keeps what was reported fixed and closes a case only through that request (independent review).
- Request kind `provider_payment_resolve` added to `partner_fin_request_kind_ck`.
- Rollback refused while any attempt, event or case exists.

### 5.2 States
`created → initiating → pending_provider → verification_pending → verified → allocated` (or `paid_unapplied` when activation failed), with `failed`, `cancelled`, `expired`, `reconciliation_required`, `reversed`. A late signed success moves `expired`/`cancelled` → `verification_pending` (money is never refused); a success after a reported **failure** is held (`reconciliation_required`, case `success_after_failure`). `paid_unapplied` → `allocated` when the activation is finished later through P4 (the reconciliation run follows the notice). `allocated`, `paid_unapplied` → `reversed` only through the existing two-person `payment_reversal` request (the run follows the notice).

### 5.3 Transaction boundaries (no lock is held across a provider call)
1. **T1 checkout** — lock idempotency key; validate identity, ownership (`self` only), account and invoice status, balance, environment, switches, live attempt; insert attempt `initiating` with the server amount; commit.
2. **Provider call** — MNO checkout with timeout; no retry of initiation.
3. **T2** — `pending_provider` + provider request reference; a definite refusal → `failed`; timeout or 5xx → stays `pending_provider` with `initiationOutcome = unknown` (a timeout is not a failure).
4. **Callback T3** — record event + verification (`verification_pending`) under the attempt lock; commit. (A crash after this point loses nothing: the recovery job finds `verification_pending` and allocates.)
5. **Allocation T4** — lock attempt, then invoice; revalidate; write notice (`submitted → verified → approved`), decided `PaymentRequest`, allocation, credit, invoice, activation savepoint; attempt `allocated` / `paid_unapplied`; commit. Idempotent: an attempt with a notice is never allocated again.

### 5.4 Allocation matrix (through `allocatePayment`, unchanged)
| Invoice at allocation | Result |
|---|---|
| issued/partially paid, amount = balance | invoice paid, activation |
| amount < balance (balance changed since checkout) | partial; nothing activated |
| amount > balance | balance paid; excess → non-cash credit, once |
| paid (manual settlement or another success) | whole amount → credit, `payment_needs_review` |
| void / lapsed | whole amount → credit, `payment_needs_review` |
| consolidated invoice | same rules on the invoice total |
Invariant checked by the daily reconciliation: allocated + credited + held ≤ verified, per attempt and in total.
