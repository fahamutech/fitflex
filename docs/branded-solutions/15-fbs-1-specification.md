# FBS-0 · 15 — Detailed FBS-1 implementation specification

Deliverable 18. **Not approved — do not start until the FBS-0 pack is reviewed.** Repo: `fitflex-functions` (portal for one admin view). Branches from `origin/release-candidate` in worktrees; PRs into `release-candidate`; nothing to `main`.

## 1. Goal

Introduce the gym organisation (tenant) layer and make tenant isolation provable — with **no change in behaviour** while flags are off and no change for any existing user when on, until enforcement is switched deliberately.

## 2. Slices (each independently testable, each its own PR)

| Slice | Content | Behaviour change when merged | Flag |
|---|---|---|---|
| **1.0 Authorisation coverage** | Move the 24 remaining `requireGymAcl` sites (`functions/owner-gyms.mjs` ×12, `checkins.mjs` ×4, `gym-sharing.mjs` ×3, `challenges.mjs`, `communications.mjs`, `gym-reviews.mjs`, `owner-settlements.mjs`, `social.mjs`) onto `requireGymAccess`/`effectiveOperator`; update `IDENTITY_AUTHZ_MIGRATION.md` tables; extend `specs/identity-i5-membership-authz.specs.mjs` | None with `V2_ORG_AUTHZ` unset (legacy decides) | existing `IDENTITY_V2`, `V2_ORG_AUTHZ` |
| **1.1 Isolation suite** | Two-tenant fixture; for each owner/staff route: other tenant's ids → refused, identical error body; removed/suspended membership → refused under membership mode | None (tests only) | — |
| **1.2 Organisation table** | Migration `GymOrganization` + `Gym.organizationId` (nullable FK, index) + `participationModel` default `network` + `channelAcceptance` jsonb; service with pure rules (`src/shared/organization-rules.mjs`) | None (nothing reads it) | `FBS_TENANCY` |
| **1.3 Backfill** | `scripts/fbs-organization-backfill.mjs` dry-run → report (gyms, owner groups, proposed orgs, conflicts); `--apply` creates one `provisional` org per gym; multi-gym grouping only from an admin-approved mapping file | Data only, on request | — |
| **1.4 Org memberships** | Widen `OrgMembership` constraints: `orgType` `gym_org`, `organizationId` column, roles `org_owner/org_admin/org_finance/org_viewer`; gym role `manager`; `org-authz` learns org → branch inheritance; last-owner refusal | None unless `FBS_TENANCY` + membership mode | `FBS_TENANCY` |
| **1.5 Member links** | `GymMemberLink` table; `org-membership-service.mjs` treats links as a source (so pending rows are not ended by sync); service for create/confirm/decline with verified-contact matching; **no member UI** | None (no route exposed while flag off) | `FBS_MEMBER_LINKS` |
| **1.6 Tenant context + admin view** | Middleware parsing `X-FitFlex-Tenant` into `req.tenantHint` (never used by authz); spec that a forged header changes nothing; `GET /admin/tenants`, `GET /admin/tenants/:id` (admin scope); portal `/admin/tenants` read-only list | Admin-only view when flag on | `FBS_TENANCY`, `FBS_TENANT_ADMIN`, `NEXT_PUBLIC_FBS_TENANT_ADMIN` |
| **1.7 Participation shadow** | `check-in-rules.mjs` evaluates "gym accepts this subscription type" and logs `would_refuse` only | None (log only) | `FBS_PARTICIPATION=shadow` |

Recommended first slice: **1.0** (lowest risk, highest isolation value, no schema change). It is a `src/auth`-adjacent change and must be called out in the PR (CLAUDE.md rule 6).

## 3. Data definitions (draft)

```text
GymOrganization
  id text PK
  name text not null
  slug text unique not null           -- lowercase, [a-z0-9-]{3,60}
  status text not null default 'provisional'
         check in ('provisional','active','suspended','offboarding','closed')
  participationModel text not null default 'network'
         check in ('private','hybrid','network')
  channelAcceptance jsonb not null default '{"networkPass":true,"corporate":true,"hotel":false}'
  verifiedAt timestamptz, verifiedBy text
  suspendedReason text, closedAt timestamptz
  createdBy text not null, createdAt, updatedAt

Gym
  + organizationId text null references GymOrganization(id) on delete restrict
  + index (organizationId)

GymMemberLink
  id text PK
  personId text not null references Person(id)
  gymId text not null references Gym(id)
  organizationId text null references GymOrganization(id)
  kind text check in ('direct','network','sponsored','trial','guest')
  status text check in ('requested','invited','pending_gym','active','frozen','expired','left','declined','removed')
  source text check in ('subscription','member_claim','gym_invite','qr_onboarding','import')
  isPreferred boolean not null default false
  evidenceSubscriptionId text null
  consentVersion text null, consentAt timestamptz null
  decidedBy text null, decidedAt timestamptz null
  createdAt, updatedAt
  unique (personId, gymId) where status in ('requested','invited','pending_gym','active','frozen')
  unique (personId) where isPreferred and status = 'active'
```

Activation rule for an organisation (`organization-rules.mjs`): `status → active` only if at least one branch has `ownershipStatus = 'claimed'`, `commercialStatus = 'active'`, and an approved KYC case; otherwise refuse with `organization_not_verified`. Directory-only gyms (`commercialStatus = 'none'`) can never be attached to an `active` organisation.

## 4. API (admin, read-only in FBS-1)

| Method | Path | Guard | Response |
|---|---|---|---|
| GET | `/admin/tenants` | admin + scope `gyms` (existing admin scope naming to confirm) | list: id, name, slug, status, participationModel, branchCount, ownerCount |
| GET | `/admin/tenants/:id` | same | org + branches (whitelisted gym fields) + memberships (ids, roles, statuses) |

Flag off → `404 feature_disabled` before sign-in check (same pattern as `partnerPlansOn`).

## 5. Tests

- Unit: `organization-rules` (activation, participation acceptance), link state machine.
- Service/DB specs on the CI DB only (`FITFLEX_USE_CI_DB=1`; verify DB name matches `fitflex_ci…` before running; own DB per schema-changing branch per memory note).
- Migration up → down → up.
- Isolation suite (1.1) in legacy, shadow and enforce modes.
- Regression: full `npm test` unchanged with all FBS flags off.
- Portal e2e for `/admin/tenants` added with `testIgnore` + suite line (new flag spec pattern).

## 6. UAT (isolated backend, seed accounts only)

1. Admin with flag on sees all seed gyms as provisional organisations after backfill.
2. Owner of two seed gyms sees exactly the same owner screens as before.
3. Staff removed from a branch is refused on next request in membership mode.
4. Request with `X-FitFlex-Tenant` of another tenant returns the same data as without it.

## 7. Rollback

Flags off; down migrations drop new tables/columns (data was derived or admin-created); `V2_ORG_AUTHZ` back to shadow/off.

## 8. Definition of done

All slices merged to RC with green CI; isolation report attached; `IDENTITY_AUTHZ_MIGRATION.md` updated; contract-checker, security review and i18n audit done; admin view Swahili placeholders present; owner review recorded; nothing promoted to `main` without go-ahead.
