# P5c gate controls: payment-reference isolation (R-13) and overage reconciliation (BL-53)

Date: 2026-12-16. Owner authorisation "P5c Entry Gate Acceptance and Sandbox Implementation Authorization", §3 and §9.
Code: fahamutech/fitflex-functions#445, migration `20270308120000-payment-reference-isolation.cjs` (R-13) and
`20270308120400-partner-usage-overage-reconciliation.cjs` plus `reconcileOverage` in
`src/services/partner-usage-service.mjs` (BL-53).

**The R-13 trigger is not behind a flag. It runs on every `PaymentRequest` approval, for every product.** Owner
approved this for development on 2026-12-16. Promoting it to production needs separate approval (§3).

## Part A: R-13 payment-reference isolation

### A1. Internal reference uniqueness
- Every `PaymentRequest` has its own primary key.
- One partner payment notice can have only one `PaymentRequest` (`paymentrequest_partnernoticeid_uq`).
- Each product's own reference keys stay as they were and are not changed by R-13:
  - member manual references: `paymentrequest_member_reference_key_unique`;
  - shop orders: `paymentrequest_order_reference_confirmed_unique`;
  - events: `eventpayment_provider_transaction_unique`.

### A2. Manual reference uniqueness
- A partner reference is stored as `referenceKey`: upper-case, with spaces and punctuation removed.
- It is unique among live notices (`partner_notice_reference_uq`, statuses submitted, verified and approved).
- Bank, cheque and cash references are unique only within partner billing. The same letters on a member's mobile-money payment are a different thing and are never blocked (spec R-13 test 1).

### A3. Provider transaction uniqueness
A mobile-money transaction can approve one payment only, whichever product it was for:
- A member, shop or event approval is refused if an approved partner mobile-money notice has the same key (error `23505` / `paymentrequest_cross_product_reference`).
- The reverse is also refused.
- The check takes an advisory lock on the key (`payment-reference:<key>`), so two approvals at the same moment cannot both pass (concurrency test).

Provider uniqueness is not weakened: every existing per-product index still applies.

### A4. Product classification

| Row | Treated as | Checked against |
|---|---|---|
| `PaymentRequest` with `partnerNoticeId`, notice method `mobile_money` | partner provider transaction | approved non-partner references |
| `PaymentRequest` with `partnerNoticeId`, method bank, cheque or cash | partner manual reference | nothing cross-product (A2 only) |
| `PaymentRequest` without `partnerNoticeId` (member, shop, event) | provider transaction | approved partner mobile-money notices |
| reference starting `ADMIN_` | admin-recorded, not a provider transaction | skipped |
| provider `sponsor_invoice` | FitFlex's own invoice number (review F7) | skipped |
| reference empty after normalising | nothing to compare | skipped |

### A5. Historical compatibility
- The trigger fires only when a row becomes approved, or when an approved row's reference changes.
- Rows already approved are never re-checked. An update that leaves `status` and `reference` unchanged is allowed. Historical records therefore stay valid without a data migration.
- The migration is additive. Its `down` removes only the trigger and its function.

### A6. Cross-product duplicate protection
Covered by the R-13 specs in `specs/partner-billing.specs.mjs`:
- a collision in each direction;
- a duplicate within one product;
- two accounts using one transaction;
- concurrent approvals;
- the F6 Unicode key case.

`specs/payment-reader-isolation.specs.mjs` lists every reader of `PaymentRequest`: queries, views, materialized views, triggers and database functions (F9). It fails if a new reader appears unclassified.

### A7. Existing payment-product regression
- Full backend suite on a fresh database: see the P5c completion report for the run that includes the review fixes. The earlier run was 4654/4654.
- Member pass, shop, event, B2B billing and refund specs all pass with the trigger in place.

### A8. Production preflight collision assessment (owner runs it; read-only)
Before promotion, someone with production access runs the query below. It lists approved rows whose normalised references would now collide across products. **I have not run it: production access is not authorised.** If it returns no rows, promotion cannot reject any historical pattern. Any rows it returns need a decision first. The trigger never re-checks them, but they show that such collisions happen in practice.

```sql
-- READ ONLY. Approved rows whose normalised reference appears both on a partner mobile-money notice and on a
-- non-partner payment. Returns counts and ids only, no personal data.
WITH k AS (
  SELECT p.id, p."partnerNoticeId" IS NOT NULL AS partner,
         CASE WHEN p."partnerNoticeId" IS NOT NULL THEN n."referenceKey"
              ELSE regexp_replace(upper(p.reference), '[^A-Z0-9]', '', 'g') END AS key
  FROM "PaymentRequest" p LEFT JOIN "PartnerPaymentNotice" n ON n.id = p."partnerNoticeId"
  WHERE p.status = 'approved' AND p.reference IS NOT NULL AND p.reference NOT LIKE 'ADMIN\_%'
    AND p.provider IS DISTINCT FROM 'sponsor_invoice'
    AND (p."partnerNoticeId" IS NULL OR n.method = 'mobile_money'))
SELECT key, count(*) FILTER (WHERE partner) AS partner_rows, count(*) FILTER (WHERE NOT partner) AS other_rows,
       array_agg(id) AS payment_ids
FROM k WHERE key <> '' GROUP BY key
HAVING count(*) FILTER (WHERE partner) > 0 AND count(*) FILTER (WHERE NOT partner) > 0;
```

Partner billing is not live, so this is expected to return no rows today.

### A9. Recovery when a legitimate payment is rejected
A rejection rolls back the approval. The payment stays as it was (pending or verified): no money is lost, nothing is approved, and the payer is not told anything automatically.

1. On a partner notice, the approver sees `reference_used_by_another_payment` (409). On a member, shop or event approval, the database refuses with constraint `paymentrequest_cross_product_reference`; that path returns its existing duplicate-reference error, and its exact wording has not been checked on every product.
2. Finance takes the provider statement (AzamPay or the network) and checks whether these are really two different transactions. They are different only if the network, amount, time and payer all differ.
3. **If it is the same transaction, the rejection was right.** It is a duplicate or a misuse. Record it as an exception; do not approve.
4. **If they are two genuine transactions** (for example, two networks that issued the same transaction number), a second finance person records the payment with the network named in the reference, such as `MPESA-<number>`. The normalised key is then different. The approval is two-person as usual, with the statement evidence attached in the reason.
5. Every such case goes in the reconciliation exceptions log. If it happens more than rarely, the key should include the provider and network. That would be a schema change needing approval.

No code path deletes or edits an approved row to get around the check, and none should be added.

## Part B: BL-53 overage running-total reconciliation

### B1. What is kept
- `PartnerUsageOverageAuthorization` keeps a running total of overage use (`usedNetTzs`, rating count). It is written under the account-wide lock (`partner_usage_account:<id>`), which every rating writer holds.
- Calculations stay exact: `RECOUNT_SQL` recomputes the total from the rating rows themselves.
- **Exposure while an alert is open:** the cap check uses `max(running, exact)`. Known drift can only make the check stricter; it can never allow more exposure.

### B2. Frequency
- **Proposed:** once per lifecycle run (the scheduled job), for all accounts. Also on demand: `POST /admin/partner-usage/overage/reconcile` (operate scope), optionally for one account.
- **Scheduled (dormant):** the hourly `partner-usage` job now reconciles after its sweep (branch `feat/partner-p5c-controls-1216`). The job only runs when `PARTNER_USAGE` and `PARTNER_BILLING_JOBS` are on; both are off.

### B3. Alert handling
1. The reconciliation takes a read-only snapshot (REPEATABLE READ).
2. Each difference is confirmed again under the account lock (review F8).
3. A confirmed difference opens at most one alert per authorisation (`PartnerUsageOverageUseAlert`, partial unique on open).
4. It also records a `usage_overage_total_mismatch` event.
5. **No message is sent.** `GET /admin/partner-usage/overage/alerts` (read scope) lists open alerts with the running and exact figures.
6. To close an alert, one person files `usage_overage_use_repair` and a second approves it. The approval locks the account, recounts, writes the exact figure and closes the alert.
7. No partner is charged, refunded or restricted by an alert.

### B4. Stale reconciliation detection (built, branch `feat/partner-p5c-controls-1216`)
- Each completed run writes a `PartnerBillingEvent` of kind `usage_overage_reconciled`: scope, rows checked, differences, alerts opened, start and finish. No personal data.
- `GET /admin/partner-usage/overage/alerts` returns `reconciliation { lastFullRunAt, staleAfterHours, stale, neverRun }`. The threshold is `PARTNER_USAGE_RECONCILE_STALE_HOURS`; the default of 26 hours is a test value for the owner to confirm.
- Live usage charging must not start while reconciliation is stale. That is part of the "operational monitoring before live charging" condition in §9.

### B5. Recovery
- **Running total too high:** the partner is refused overage they are entitled to. This is safe financially. A repair restores the right figure.
- **Running total too low:** the cap check already uses the exact figure while the alert is open, so no extra exposure arises. A repair corrects the stored total.
- **Repair itself fails:** the transaction rolls back, the alert stays open and the check stays strict. Retry it.
- **A rating written between snapshot and repair:** the repair recounts under the lock, so the figure it writes is current.

### B6. Before live charging (§9)
1. Scheduled reconciliation (built, dormant).
2. The stale-run indicator (B4, built).
3. A named owner of the alert queue, with a response time.
4. The alert routed to the operations channel. This needs `OPS_ALERT_EMAILS` or equivalent; it is not configured for partner billing today.

Items 3 and 4 are not in place, and live charging is not authorised.

## Part C: R-14 request idempotency and business duplicates (owner §5)

Branch `feat/partner-p5c-controls-1216` (functions and portal). Reusable helper: `src/shared/request-idempotency.mjs`.

**Idempotency key.** Financial requests (`POST /admin/partner-billing/requests`) accept an optional key, either as an `Idempotency-Key` header or as `idempotencyKey` in the body.
- The key is 8 to 100 characters and belongs to the person who sent it.
- The same key with the same canonical request (kind plus payload) returns the original request: 200, `replayed: true`.
- The same key with a different request is refused: 409 `idempotency_key_conflict`, with the original request's id.
- Simultaneous sends with one key create exactly one request (advisory lock, plus a unique index on person and key).
- Partner usage reservations already followed this rule (P5c gate R-14).

**Business duplicates.** For kinds that move or owe money and can legitimately repeat, a later request that would do the same thing as an earlier one is flagged `possible_duplicate` in its summary. "The same thing" means the same kind, account and normalised payload. The earlier request must be pending, or approved within the last 24 hours (a test setting).
- These kinds are watched: `one_time_charge`, `credit_note`, `account_credit`, `debit_adjustment`, `unused_prepaid_credit`, `duplicate_payment_credit`, `refund_request` and `usage_correction`.
- A flagged request is never refused outright. To approve it, the approver must send `acknowledgeDuplicate`. The portal offers this as "Approve: not a duplicate", and the audit records which requests it was acknowledged against.
- The first request of a pair is approved normally.
- Kinds that consume a single state (reversal, void, cancel, reconcile, unapplied resolution) already refuse a second application, so they are not flagged.

**Payment initiation.** AzamPay payment attempts are part of P5c and will use the same helper.

**Not covered:**
- Member and B2B refunds outside partner billing. These belong to the R-01 platform workstream.
- Commercial requests. These already refuse a second pending request of the same kind for the same subject.

## Part D: R-08 finance lookup limits (owner §7)

Applies only to `/admin/partner-billing-lookup` (search and view). No other admin workflow is affected.
- **Per administrator:** 20 lookups a minute and 200 an hour. These are the owner's initial test settings, configurable with `PARTNER_LOOKUP_PER_MINUTE` and `PARTNER_LOOKUP_PER_HOUR`.
- **How it is counted:** from the person's own lookup audit rows, under a per-person lock, so simultaneous requests cannot slip past.
- **Over a limit:** 429 `rate_limited` (window, limit, retry-after), plus an audit row `partner_billing_lookup_rate_limited`. The refused lookup itself is not counted.
- **Search terms and results:** the minimum search term is 3 characters, as before. At most 20 results are returned (the owner's maximum is 25).
- **Bulk export:** the lookup has none. Any future bulk export needs its own permission.

## Part E: R-07 per-run key storage (owner §7)

Each observation run keeps its own random key, so pseudonyms stay per run and no identifier spans runs.
- **Storage:** the key is now stored only as AES-256-GCM ciphertext. It is encrypted under a key-encryption key held in the server's secret store as `PARTNER_OBSERVATION_KEY_ENCRYPTION_KEY` (32 bytes, base64). That key is never written to the database, a log or an audit row.
- **Fail closed:** approving or collecting a run without a valid key-encryption key is refused (`key_store_unavailable`, `key_store_mismatch`, `key_corrupt`). A key stored in clear by an older test run is refused too (`key_unwrapped_legacy`).
- **Destruction:** deleting the row still destroys the run key. The key-encryption key cannot recreate it.
- **What is not done:** the key-encryption key is not set anywhere outside the test suite. Setting it in any environment is an environment change for the owner.
- **Script affected:** the observation rehearsal script (`scripts/perf/partner-observation-rehearsal.mjs`) needs it set to approve a run.
- **Production observation stays prohibited.**

## Part F: R-16 capture isolation, option B (owner §6, design to be confirmed)

Built **dormant**: today's fail-closed behaviour is the default and is unchanged.
- **The switch:** `PartnerUsageCaptureSwitch.failureMode` is either `fail_closed` (the default) or `isolate`. No API changes it; it changes only once the owner confirms this design.
- **In `isolate` mode:**
  - If writing the outbox row fails, a minimal failure row is written instead, to `PartnerUsageCaptureFailure` (adapter name, source row id and SQLSTATE; no content, no person), and the partner's operation succeeds.
  - If the failure row cannot be written either, the operation fails. Nothing is ever lost silently.
- **Recovery:**
  - On each usage sweep, every failure row is queued on the existing outbox retry path. That path re-reads the authoritative source row by its id.
  - A source that no longer exists becomes `source_missing` plus an exception. It is never recorded or billed.
  - The adapter sweep also re-reads changed source rows by cursor, which is a second recovery path.
- **Visibility:** `captureStatus` shows the mode and how many failures are waiting.
- **Tested in isolation** (test-only fault trigger, CI database):
  - fail-closed by default;
  - isolate keeps the operation;
  - no content in the failure row;
  - concurrent recovery queues each failure once;
  - a vanished source is not recorded;
  - a fault in the failure row propagates.
- **Production observation and usage billing stay off.**
