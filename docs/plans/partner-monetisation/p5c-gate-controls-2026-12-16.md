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
- **Not yet scheduled:** today it runs only on demand. Wiring it into the scheduled run is part of the follow-up (B4). Usage charging is off, so nothing needs it before then.

### B3. Alert handling
1. The reconciliation takes a read-only snapshot (REPEATABLE READ).
2. Each difference is confirmed again under the account lock (review F8).
3. A confirmed difference opens at most one alert per authorisation (`PartnerUsageOverageUseAlert`, partial unique on open).
4. It also records a `usage_overage_total_mismatch` event.
5. **No message is sent.** `GET /admin/partner-usage/overage/alerts` (read scope) lists open alerts with the running and exact figures.
6. To close an alert, one person files `usage_overage_use_repair` and a second approves it. The approval locks the account, recounts, writes the exact figure and closes the alert.
7. No partner is charged, refunded or restricted by an alert.

### B4. Stale reconciliation detection (to build in the follow-up)
- **Gap today:** a reconciliation run leaves no record of itself, so a job that silently stops running cannot be detected.
- **Planned:** each run records when it started and finished, what it checked and how many differences it found, as a `PartnerBillingEvent` kind `usage_overage_reconciled` (no new table). The usage health view would then show the time of the last successful run and flag it as **stale** when it is older than a set threshold. The threshold is a setting; 26 hours for a daily job is proposed for testing only.
- Live usage charging must not start while reconciliation is stale. That is part of the "operational monitoring before live charging" condition in §9.

### B5. Recovery
- **Running total too high:** the partner is refused overage they are entitled to. This is safe financially. A repair restores the right figure.
- **Running total too low:** the cap check already uses the exact figure while the alert is open, so no extra exposure arises. A repair corrects the stored total.
- **Repair itself fails:** the transaction rolls back, the alert stays open and the check stays strict. Retry it.
- **A rating written between snapshot and repair:** the repair recounts under the lock, so the figure it writes is current.

### B6. Before live charging (§9)
1. Scheduled reconciliation.
2. The stale-run indicator (B4).
3. A named owner of the alert queue, with a response time.
4. The alert routed to the operations channel. This needs `OPS_ALERT_EMAILS` or equivalent; it is not configured for partner billing today.

None of these is in place yet, and live charging is not authorised.
