# R-01: approver ("checker") scope assignment, platform workstream plan

Date: 2026-12-16. Owner instruction: P5c Entry Gate Acceptance §4.

**Status:** this is the plan only.
- No permission, account or code has been changed for R-01.
- No production data has been read: the account-by-account assessment below needs the owner to run the read-only query in A3.
- This workstream runs separately and does not hold up P5c.

## A1. What is already in place

Since P5b.1, these partner monetisation checker scopes can be granted only by a super-admin:
- `partner_commercial_approve`
- `partner_billing_verify`
- `partner_billing_approve`
- `partner_finance_approve`

The rule is in `src/services/portal-user-service.mjs`, `SUPER_ADMIN_GRANT_ONLY_SCOPES`. A staff member who holds `users` gets `checker_scope_super_admin_only` and an audit row if they try to grant one of these, whether on invite or on edit.

Two rules apply to every scope:
- No one can change their own scopes.
- Only a super-admin can change a super-admin.

## A2. Scopes this workstream would add to the super-admin-only list

| Area | Approver / second-person scope | Maker scope it checks | Why it matters |
|---|---|---|---|
| Gym settlements | `settlements_approve`, `settlements_pay` | `settlements_prepare` | Releases partner money |
| Refunds | `refunds_approve`, `refunds_pay` | `payments` (raise) | Returns member money; split is behind `REFUND_SPLIT_SCOPES` (off) |
| B2B billing | `b2b_billing_approve` | `b2b_billing`, `b2b_payments` | Corrections to company invoices |
| Promotions | `promotions_approve` | `promotions` | Discounts paid by FitFlex or partners |
| KYC | `kyc` (decides) | — | Opens payouts to a partner |
| Account recovery | `account_recovery` | — | Hands an account to whoever asks |
| Moderation | `moderation_decide` | `moderation` | Lower money risk; proposed only if the owner wants it |

The proposed change is one line: add these scopes to `SUPER_ADMIN_GRANT_ONLY_SCOPES`, with a test for each.
- Nothing is revoked. Accounts that hold a scope today keep it.
- The only change is who can grant it from now on.
- It is not built yet. It waits for the owner's approval of this plan.

## A3. Account-by-account assessment (owner runs; read-only)

The query below lists every staff account that holds a maker or checker scope in these areas. It also shows the maker/checker pairs held by the same person.
- It returns account ids and scopes only. Emails stay in the database: the owner can look them up in the portal.
- It changes nothing. It is wrapped in a read-only transaction.

```sql
BEGIN READ ONLY;
WITH s(scope) AS (VALUES ('settlements_prepare'),('settlements_approve'),('settlements_pay'),('refunds_approve'),('refunds_pay'),('payments'),
  ('b2b_billing'),('b2b_billing_approve'),('b2b_payments'),('promotions'),('promotions_approve'),('kyc'),('account_recovery'),
  ('moderation'),('moderation_decide'),('users'),
  ('partner_commercial'),('partner_commercial_approve'),('partner_billing_verify'),('partner_billing_approve'),('partner_finance_adjust'),('partner_finance_approve'))
SELECT u.id, u."portalUser" AS "staffNotSuperAdmin", u."accountStatus",
  array(SELECT x FROM unnest(u."aclPermissions") x WHERE x IN (SELECT scope FROM s) ORDER BY x) AS scopes,
  ('settlements_prepare' = ANY(u."aclPermissions") AND ('settlements_approve' = ANY(u."aclPermissions") OR 'settlements_pay' = ANY(u."aclPermissions"))) AS settle_both_sides,
  ('b2b_billing' = ANY(u."aclPermissions") AND 'b2b_billing_approve' = ANY(u."aclPermissions")) AS b2b_both_sides,
  ('promotions' = ANY(u."aclPermissions") AND 'promotions_approve' = ANY(u."aclPermissions")) AS promo_both_sides,
  ('partner_finance_adjust' = ANY(u."aclPermissions") AND 'partner_finance_approve' = ANY(u."aclPermissions")) AS partner_fin_both_sides,
  ('users' = ANY(u."aclPermissions")) AS can_grant_scopes
FROM "User" u
WHERE u."userType" = 'admin' AND u."aclPermissions" && (SELECT array_agg(scope) FROM s)
ORDER BY u.id;
ROLLBACK;
```

How to read the result, account by account:
- **Holds both sides of a pair** (`*_both_sides` true): the engine already stops one person approving their own request. Even so, recommend keeping only the side the person actually does.
- **Holds `users` and is not a super-admin:** after this change they can still grant maker scopes, but not checker scopes. Recommend no change unless they should not manage staff at all.
- **Holds a checker scope and no longer does that job:** recommend that the owner removes it. This is never done by Claude.
- **Disabled or suspended accounts that still hold scopes:** recommend removing the scopes as housekeeping. Owner decision.

I will write the per-account recommendations once the owner shares the query output (ids and scopes only). The recommendations will change nothing by themselves.

## A4. Order of work (after the owner approves this plan)

1. Owner runs A3. I write per-account recommendations.
2. Code: extend `SUPER_ADMIN_GRANT_ONLY_SCOPES`, with tests for invite and edit, and add a portal message for the refusal. Ships through RC like any change.
3. Owner applies any access removals by hand in the portal, account by account.
4. Promotion to main only with the owner's separate approval.
