# FBS-0 · 04 — Roles and permissions matrix

Deliverable 7. **Proposed.** Built on Identity V2 `OrgMembership` (`db/migrations/20261105090000-org-membership.cjs`) and the existing staff ACL scopes (`src/services/owner-staff-service.mjs` `GYM_STAFF_ACL_SCOPES`). Every decision is server-side; the client only hides what the server would refuse.

## 1. Roles and where they live

| Role | Scope | Stored as | Exists today? |
|---|---|---|---|
| FitFlex super-admin / admin | platform | `User.userType = admin` + admin scopes (`portal-user-service.mjs`) | Yes |
| FitFlex support (read-mostly, time-boxed) | platform → one tenant | admin scope `tenant_support` + a **support grant** row (tenant, reason, expiry, approver) | **New** |
| Organisation owner | organisation | `OrgMembership(orgType=gym_org, role=org_owner)` | New (today: `gym_operator` per gym) |
| Organisation admin | organisation | `role=org_admin` | New |
| Organisation finance | organisation | `role=org_finance` | New |
| Branch owner (legacy owner of one gym) | branch | `OrgMembership(gym, owner)` | Yes (derived) |
| Branch manager | branch | `OrgMembership(gym, manager)` with preset ACL | New role value |
| Receptionist | branch | `OrgMembership(gym, staff)` with preset ACL `members, checkins` | Yes (as staff + ACL) |
| Trainer | branch | `OrgMembership(gym, trainer)` | Yes (derived from `TrainerProfileGym`) |
| Member | branch link | `GymMemberLink` (+ derived `OrgMembership(gym, member)`) | Partly (derived from `direct_sub`) |
| Corporate sponsor HR | B2B organisation | `B2BOrganizationUser` | Yes |

## 2. Permission matrix

Legend: **Y** allowed · **B** own branch(es) only · **O** own record only · **R** read only · **—** not allowed · **G** only with a support grant.

| Capability | FitFlex admin | Support | Org owner | Org admin | Org finance | Branch manager | Receptionist | Trainer | Member |
|---|---|---|---|---|---|---|---|---|---|
| Create / activate / suspend tenant | Y | — | — | — | — | — | — | — | — |
| Change participation model | Y (approve) | — | request | — | — | — | — | — | — |
| Edit organisation profile | Y | G | Y | Y | — | — | — | — | — |
| Add / remove branches | Y | — | request | request | — | — | — | — | — |
| Brand Studio: edit draft | R | G | Y | Y | — | — | — | — | — |
| Brand Studio: publish | Y (if approval required) | — | Y | Y | — | — | — | — | — |
| Manage org-level staff | Y | — | Y | Y (not owners) | — | — | — | — | — |
| Manage branch staff | Y | — | Y | Y | — | B | — | — | — |
| View members | Y (audited) | G | Y | Y | R (billing fields) | B | B (search + check-in fields) | B (own clients) | O |
| Add / import members | — | — | Y | Y | — | B | B (single add) | — | — |
| Confirm membership association | — | — | Y | Y | — | B | B | — | — |
| Sell / renew membership | — | — | Y | Y | — | B | B | — | O (self-purchase) |
| Freeze membership | — | — | Y | Y | — | B | — | — | O (request) |
| Check members in | — | — | Y | Y | — | B | B | — | O (self-scan) |
| Classes: schedule | — | — | Y | Y | — | B | — | B (own classes) | — |
| Classes: book | — | — | — | — | — | B (on behalf) | B (on behalf) | — | O |
| Announcements / campaigns | — | — | Y | Y | — | B | — | — | — |
| Reports and analytics | Y | G | Y | Y | Y (finance) | B | — | O | O |
| Payouts / settlement statements | Y | — | Y | — | Y | — | — | O (own) | — |
| FitFlex subscription, invoices | Y | — | Y | — | Y | — | — | — | — |
| Data export (tenant) | Y (approve) | — | request | — | — | — | — | — | O (own data) |
| See other tenants' data | Y (audited) | — | — | — | — | — | — | — | — |

## 3. Rules that make the matrix safe

1. **Membership status gates everything.** Only `active` memberships grant (as `org-authz.mjs` already does); `suspended`, `requested`, `left`, `removed` grant nothing.
2. **ACL read per request, not from the JWT.** Today staff ACLs ride in the JWT for up to 7 days (`IDENTITY_AUTHZ_MIGRATION.md`); FBS requires the membership read path (`V2_ORG_AUTHZ=true`) for every FBS route.
3. **Branch scoping is computed, not passed.** Services receive `effectiveOperator(req, …).gymIds` restricted to the memberships that grant the scope; a `gymId` from the client is only a selector checked against that list (`resolveOperatorGymSelection`).
4. **Org roles inherit down, never sideways.** An org admin acts on the org's branches only; nothing at org level crosses to another organisation.
5. **Support access is explicit.** Support reads a tenant only through a support grant with reason, expiry and approver, and every read is audited with the grant id.
6. **Members are never exposed across tenants by package.** Network visibility of a member to another gym follows the participation model and the member's own consent (§ [09](09-security-and-privacy.md)), never a subscription tier.
7. **Last-owner protection.** Removing the last `org_owner` is refused (mirrors the gym ownership sync rule in `src/bootstrap/gym-ownership-hooks.mjs`).

## 4. Staff role presets (proposed, editable per tenant)

| Preset | Scopes (existing names) |
|---|---|
| Branch manager | `members, checkins, payments, trainers, gyms, communications, loyalty_redeem, loyalty_manage` + new `classes`, `brand_view` |
| Receptionist | `members, checkins` + new `classes_book` |
| Sales | `members, payments` |
| Marketing | `communications` + new `brand_edit` |

New scope names (`classes`, `classes_book`, `brand_view`, `brand_edit`) are additions to `GYM_STAFF_ACL_SCOPES`; existing staff receive none of them by default (same rule the loyalty scopes used, D-R11).
