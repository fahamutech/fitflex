# P5c entry gate: read-only assessments (2026-12-16)

Instruction: "P5b.1 Conditional Acceptance and P5c Entry Gate", items 3 (R-14, other paths), 5 (R-01), 6 (observation backlog), 7 (CIC traceability).
Everything here was assessed from code and isolated test databases only. **No production data was read. No permission was changed.**

---

## 1. R-01: platform-wide segregation of duties (read-only)

The owner has approved the principle. Nothing below has been changed.

### 1.1 How access is granted today

- Staff accounts carry `aclPermissions` (scopes) from `PORTAL_ACL_SCOPES` in `src/services/portal-user-service.mjs`.
- A staff member with the `users` scope can create staff accounts and grant or remove scopes, but **only scopes they hold themselves** (`acl_grant_exceeds_own`).
- A super-admin can grant anything.
- P5b.1 (R-01): the partner checker scopes `partner_commercial_approve`, `partner_billing_verify`, `partner_billing_approve` and `partner_finance_approve` can be granted **by a super-admin only** (`SUPER_ADMIN_GRANT_ONLY_SCOPES`). This stays.

### 1.2 Self-approval paths that remain

Most approval workflows refuse the same **account** acting as maker and checker, but none can tell two accounts of the same **person** apart. A person who holds a maker scope, the matching checker scope and `users` can create a second account with the checker scope and approve their own work.

| Workflow | Maker scope | Checker scope | Same-account refusal in code | Checker grantable by non-super-admin |
|---|---|---|---|---|
| Partner commercial | `partner_commercial` | `partner_commercial_approve` | yes | **no** (P5b.1) |
| Partner billing payments | `partner_billing_verify` | `partner_billing_approve` | yes | **no** (P5b.1) |
| Partner financial adjustments | `partner_finance_adjust` | `partner_finance_approve` | yes | **no** (P5b.1) |
| Gym settlements | `settlements_prepare` | `settlements_approve`, then `settlements_pay` | yes (`cannot_pay_own_approval`) | yes |
| Refunds (when `REFUND_SPLIT_SCOPES` is on) | `payments` | `refunds_approve`, `refunds_pay` | yes | yes |
| B2B billing | `b2b_billing` | `b2b_billing_approve`; `b2b_payments` records money | yes; second approver behind `MONEY_SECOND_APPROVER` (off) | yes |
| Promotions | `promotions` | `promotions_approve` | yes | yes |
| Moderation | `moderation` | `moderation_decide` | n/a (one decision) | yes |
| Gym directory | `directory` | `directory_manage` | publish by the manager | yes |
| Account recovery | — | `account_recovery` | one decision | yes |
| KYC | — | `kyc` | one decision | yes |
| Staff accounts | — | `users` | grants only own scopes | yes |

### 1.3 Who is affected

This can only be listed from the live staff table, which this gate may not read. The query below lists accounts that hold both sides of a pair, or a checker scope together with `users`. Run it only with the owner's approval, read-only:

```sql
SELECT id, email, "aclPermissions" FROM "User"
WHERE "userType" IN ('admin', 'staff') AND (
  ("aclPermissions" ? 'settlements_prepare' AND "aclPermissions" ? 'settlements_approve') OR
  ("aclPermissions" ? 'settlements_approve' AND "aclPermissions" ? 'settlements_pay') OR
  ("aclPermissions" ? 'refunds_approve' AND "aclPermissions" ? 'refunds_pay') OR
  ("aclPermissions" ? 'b2b_billing' AND "aclPermissions" ? 'b2b_billing_approve') OR
  ("aclPermissions" ? 'promotions' AND "aclPermissions" ? 'promotions_approve') OR
  ("aclPermissions" ? 'users' AND ("aclPermissions" ?| array['settlements_approve','refunds_approve','b2b_billing_approve','promotions_approve','kyc','account_recovery'])));
```

The column and operator names must be checked against the live schema before it is run; it was written against the CI schema.

### 1.4 Proposed approach (needs approval; not built)

1. Extend super-admin-only granting to every checker scope: `settlements_approve`, `settlements_pay`, `refunds_approve`, `refunds_pay`, `b2b_billing_approve`, `b2b_payments`, `promotions_approve`, `moderation_decide`, `directory_manage`, `kyc`, `account_recovery`.
2. Optionally refuse to hold a maker scope and its checker scope on one account. This must start as a report only, because live accounts may already hold both.
3. Migration: run the §1.3 report, let the owner decide account by account, then switch the rule on. No scope is removed automatically.
4. Each scope grant and removal is already audited; add the granting person's own scopes to the audit record.

---

## 2. R-14: idempotency outside reservations

The fix for reservations shipped in this gate: the same request returns the original, and a different request with the same key is refused with `idempotency_key_conflict`.

| Operation | Today | Risk | Proposal |
|---|---|---|---|
| Partner payment notice | One notice per reference; a second notice with the same reference is refused `reference_already_used` (R-09/R-13) | Low | None |
| Commercial request | A pending request of the same kind for the same subject is refused `request_already_pending`; the gate added an advisory lock and in-transaction re-check (R-12) | Low | None |
| Financial request | No duplicate check: a double submit makes two pending requests. Most kinds are refused when the second is applied (state already changed), but `account_credit` and `debit_adjustment` would apply twice if both are approved | Low (a second person sees both) | Optional `Idempotency-Key` on create, using the reservation rule, or refuse a pending request with the same kind and canonical payload. Owner decision |
| Usage capture keys | Source id is unique per meter and source | Assess with R-16 | — |

---

## 3. Observation backlog (prohibition kept)

Production observation stays prohibited. None of these block P5c.

| Item | State | Prepared next step |
|---|---|---|
| R-07 per-run key storage | Key is destroyed at kill, completion or window end. It still lives in the same database as the records | Move to the BFast secret store (K-1). Needs BFast to confirm a per-run secret API, or a key-encryption key in the environment. Owner and BFast decision |
| R-08 lookup rate limit | Lookups are audited (accounts returned plus a hashed term). No rate limit | Per-person limit in the database (a count of `partner_lookup` audit rows in the last N minutes, refused with 429). N and the window are owner decisions; not built |
| R-16 capture failure isolation | See §3.1 | Option B below, if approved |
| BFast roles and pools | Two least-privilege roles are defined (P5b.1 R-06); creating them in production needs BFast | BFast ticket with the role SQL from P5b.1 |
| Secret management | No observation secret exists in production | Decide with R-07 |
| Account legal holds and removal after key destruction | Legal hold place and release are two-person (P5b). Removal after key destruction is designed, not run | Owner approval of a retention period. **No automated deletion is authorised** |
| Retention and privacy authorisation | No production retention period is approved | Counsel and owner |
| Controlled observation exports | Exports exist for the test intelligence reports only (`GET /export`, audited) | Same control for observation outputs when authorised |
| Swahili | Every new label is an English placeholder (`sw = en`) | Native-speaker review |

### 3.1 R-16: capture trigger failure

The four capture triggers (`CommunicationCampaign`, `CommunicationMessage`, `PartnerAddOnInstance`; a fourth function, for vendor import rows, has no table attached) insert one outbox row in the **same transaction** as the gym's own write, with no exception handling. If that insert fails, the gym's write fails too.

- **Today (fail-closed):** no billable event is lost, but a capture fault blocks a gym's operation. Capture is off by default and can be killed by one person (P5b).
- **Option B (proposed):** catch the failure inside the trigger (a savepoint), write a minimal failure row (source and source id only, no content) and let the gym's write succeed. The source adapters, which already re-read the source tables by cursor, then recover the missed event. Nothing is silently lost (the failure row and the adapter both record it), and no charge is ever made on a failure. **Not built: needs approval.**
- **Not proposed:** swallowing the error without a record. That would silently lose billable events.

---

## 4. CIC traceability

| Item | Where | Evidence |
|---|---|---|
| Adoption | `GET /admin/partner-intelligence/adoption` (`partner-intelligence-service.mjs` `adoption`) | `specs/partner-intelligence-p5b.specs.mjs` |
| Eligible vs active | same endpoint: eligible accounts per partner type vs accounts with use | same spec |
| Plan and add-on simulation | `POST /simulate/plans`, `POST /simulate/allowance`, draft simulation plans | same spec; plans are simulation-only and can never be sold (`simulation_plan`) |
| Protected arrangements | upgrade candidates count protected accounts apart; commercial changes check protected commitments (`protected_commitment`) | P4b/P5b specs |
| Discounts and exemptions | simulation inputs (exemption, discount) and arrangement discounts at rating time | `partner-usage.specs.mjs` (discount and waived outcomes) |
| Complimentary usage | add-on grants with source `complimentary`; complimentary units are a simulation input | `partner-addons.specs.mjs`, intelligence spec |
| Delivery failure costs | provider validation (accepted, delivered, failed) and the simulated failure rate; failed deliveries are shown as cost, never billed | intelligence spec |
| Controlled exports | `GET /export` (finance view scope, audited, test data) | intelligence spec |
| `services.completed` | Excluded from adoption and usage signals (`EXCLUDED_METERS`). **The gate also enforces that it can never be billable:** a draft or publication that would make it billable is refused with `meter_never_billable` (commit 54b153d, test included) | `partner-usage.specs.mjs` "CIC services.completed …" |

No new monetisation model and no real price were introduced.
