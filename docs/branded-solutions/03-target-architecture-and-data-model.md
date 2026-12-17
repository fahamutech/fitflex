# FBS-0 · 03 — Recommended target architecture and tenant data model

Deliverables 5 and 6. Everything here is **proposed**. Table and column names are working names for review, not approved schema.

## 1. Design principles

1. **Extend, don't fork.** One backend, one database, one portal, one Flutter codebase. No per-gym code branches.
2. **The tenant is the gym business, the branch is today's `Gym`.** Every existing gym keeps working unchanged; the new layer is additive and nullable until backfilled.
3. **Authority comes from memberships, never from the client.** A tenant id sent by an app or domain selects *presentation*; access is decided server-side from `OrgMembership` (Identity V2), finished and enforced.
4. **Participation ≠ package.** What a gym *shares* with the network (participation model) is a separate setting from what it *pays for* (entitlements).
5. **Dormant first.** Every slice ships behind a flag, defaults to today's behaviour, and is verified in shadow before it refuses anything.

## 2. Proposed architecture

```mermaid
flowchart TB
  subgraph Channels
    A1["FitFlex app<br/>(standard + My Gym mode)"]
    A2["Branded web app<br/>(same Flutter web build or /m,<br/>tenant from host or path)"]
    A3["Native white-label apps<br/>(build flavours, Enterprise only)"]
    A4["Portal: owner Brand Studio,<br/>org admin, FitFlex admin"]
  end
  subgraph Edge
    TR["Tenant resolver<br/>GET /public/tenants/resolve?host|slug|appId<br/>→ organisationId + published BrandConfig"]
  end
  subgraph Backend["fitflex-functions (unchanged runtime)"]
    TC["Tenant context middleware<br/>(presentation hint only)"]
    AZ["org-authz (Identity V2)<br/>membership-based, enforced"]
    EN["Entitlement resolver<br/>partner-plans + branded.* keys"]
    PM["Participation policy<br/>private | hybrid | network"]
    SV["Existing services<br/>members, passes, check-in, comms,<br/>training, challenges, shop, events"]
    NEW["New services<br/>organisations, brand config,<br/>member links, classes, freeze"]
  end
  DB[("PostgreSQL<br/>+ organizationId on gym-owned rows<br/>via Gym.organizationId")]
  A1 & A2 & A3 --> TR
  A1 & A2 & A3 & A4 --> TC --> AZ --> EN --> PM --> SV & NEW --> DB
```

Request rule: **tenant context narrows, it never widens.** A request carrying `X-FitFlex-Tenant: <orgSlug>` is answered with that tenant's branding and, for member endpoints, only that tenant's gyms; but whether the caller may read a member, a gym or a report is decided by `org-authz` regardless of the header.

## 3. Tenant hierarchy

```mermaid
flowchart TB
  PF["FitFlex platform<br/>(admins, support with scoped, audited access)"]
  PF --> ORG1["Gym organisation (tenant)<br/>e.g. a single-site gym"]
  PF --> ORG2["Gym organisation (tenant)<br/>e.g. a chain"]
  ORG1 --> BR1["Brand profile (1 per org in FBS-1..7)"]
  ORG2 --> BR2["Brand profile"]
  ORG1 --> G1["Branch = Gym"]
  ORG2 --> G2["Branch = Gym"] & G3["Branch = Gym"]
  ORG2 -. Enterprise, later .-> BR3["Additional brand (multi-brand)"]
  G2 --> ST["Branch staff: manager, receptionist, trainer"]
  G2 --> MEM["Member links (direct / network / sponsored)"]
  CS["Corporate sponsor = B2BOrganization (existing)"] -. sponsors .-> MEM
  HO["Hotel partner (future B2B org type)"] -. guest channel .-> G3
```

Recommendations:
- **One brand per organisation** until Enterprise needs more (decision D-FBS-03). A brand is a presentation profile, not a security boundary.
- **Branch = existing `Gym` row.** No new branch table; `Gym` gains `organizationId`.
- **Single-site gyms get an organisation too** (backfilled), so every code path has one shape.
- **Corporate sponsors stay in B2B.** Hotels become a new B2B organisation type later (FBS-8), not a gym tenant.

## 4. Data model (proposed, additive)

```mermaid
erDiagram
  GymOrganization ||--o{ Gym : "has branches"
  GymOrganization ||--|| BrandProfile : "presents as"
  BrandProfile ||--o{ BrandConfigVersion : "versions"
  GymOrganization ||--o{ OrgMembership : "org-level roles (new orgType)"
  Gym ||--o{ OrgMembership : "branch roles (existing)"
  Person ||--o{ OrgMembership : holds
  Person ||--o{ GymMemberLink : "associates with"
  Gym ||--o{ GymMemberLink : "home / linked gym"
  GymMemberLink }o--o| Subscription : "evidenced by"
  GymOrganization ||--o| PartnerBillingAccount : "billed as (new subject type)"
  GymOrganization ||--o{ TenantDomain : "served at"
  GymOrganization ||--o{ AppBuild : "native builds (FBS-7)"
  Gym ||--o{ ClassSchedule : "FBS-4"
```

### 4.1 New tables

| Table | Key columns | Notes |
|---|---|---|
| `GymOrganization` | `id`, `name`, `slug` (unique), `status` (`provisional`, `active`, `suspended`, `offboarding`, `closed`), `participationModel` (`network` default, `hybrid`, `private`), `channelAcceptance` jsonb (`networkPass`, `corporate`, `hotel`, …), `verifiedAt`, `verifiedBy`, `createdAt/By`, `suspendedReason`, `closedAt` | `active` requires ≥1 branch that is `claimed` and KYC-approved (see §6). Participation lives here with an optional per-branch override (decision D-FBS-05). |
| `BrandProfile` | `organizationId` (PK/FK), `publishedVersionId`, `draftVersionId`, `moderationStatus` | One per org |
| `BrandConfigVersion` | `id`, `organizationId`, `version` (int), `config` jsonb (validated schema), `state` (`draft`, `submitted`, `approved`, `published`, `superseded`, `rejected`), `createdBy`, `approvedBy`, `publishedAt` | Immutable once published; rollback = re-publish an earlier version |
| `GymMemberLink` | `id`, `personId`, `gymId`, `organizationId`, `kind` (`direct`, `network`, `sponsored`, `trial`, `guest`), `status` (`requested`, `invited`, `pending_gym`, `active`, `frozen`, `expired`, `left`, `declined`, `removed`), `source` (`subscription`, `member_claim`, `gym_invite`, `qr_onboarding`, `import`), `isPreferred` (bool), `consentVersion`, `consentAt`, `evidenceSubscriptionId`, timestamps | **Source of truth for association requests.** Needed because the existing `OrgMembership` sync (`src/services/org-membership-service.mjs` lines ~141–147) ends any live membership its legacy sources do not support, so a pending claim stored only in `OrgMembership` would be ended on the next sync. The sync then reads `GymMemberLink` as an additional source. |
| `MembershipFreeze` | `id`, `subscriptionId`, `startsOn`, `endsOn`, `reason`, `requestedBy`, `approvedBy`, `status` | Freeze shifts `expiresAt`; rules per gym (decision D-FBS-12) |
| `TenantDomain` | `id`, `organizationId`, `kind` (`path`, `subdomain`, `custom`), `value`, `status` (`pending_dns`, `verified`, `active`, `disabled`), `verifiedAt` | FBS-6 |
| `AppBuild` / `AppRelease` | `organizationId`, `platform`, `appId`, `version`, `buildNumber`, `storeStatus`, `signingOwner` (`client` / `fitflex`) | FBS-7, metadata only; no secrets in DB |
| `ClassType`, `ClassSchedule`, `ClassSession`, `ClassBooking`, `ClassWaitlistEntry` | per gym | FBS-4 |
| `TenantAuditView` | view over `AuditLog` filtered by `organizationId` in `before/after/target` | Audit already append-only |

### 4.2 Changes to existing tables (all nullable / defaulted)

| Table | Change | Backward compatibility |
|---|---|---|
| `Gym` | `organizationId` nullable FK; optional `participationOverride` | Null = behaves as today (treated as `network`) |
| `OrgMembership` | allow `orgType = 'gym_org'` with `organizationId`; gym roles add `manager`; org roles `org_owner`, `org_admin`, `org_finance`, `org_viewer` | Check constraints widened, never narrowed; existing rows untouched |
| `PartnerBillingAccount` | allow `subjectType = 'gym_organization'` | Existing `gym_owner` accounts keep working; migration path decided in D-FBS-14 |
| `PartnerFeature` registry | rows `branded.my_gym`, `branded.brand_studio`, `branded.web_app`, `branded.custom_domain`, `branded.native_app`, `branded.classes`, limits `branded.branches`, `branded.active_members`, `branded.staff_seats` | Data only; no hard-coded prices |
| `AuditLog` | add `organizationId` (nullable, indexed) | Old rows stay null |
| `DeviceToken` | add `appId` / `tenantContext` | Needed for native white-label push |

### 4.3 What is deliberately **not** added

- No per-tenant schema or per-tenant database (cost and operational overhead out of proportion for tens–hundreds of gyms; Postgres row-level filtering plus enforced authz is sufficient). Row-level security in Postgres is an *option* to evaluate in FBS-8 for defence in depth, not a starting requirement.
- No copy of member identity per gym: one `Person`, many `GymMemberLink`s.
- No reuse of `B2BOrganization` for gyms.

## 5. Membership association

```mermaid
stateDiagram-v2
  [*] --> requested: member says "I'm a member of X"
  [*] --> invited: gym invites by verified contact / imports list
  [*] --> active: purchase of a direct plan (evidence = Subscription)
  requested --> pending_gym: auto-match failed
  requested --> active: gym confirms (or verified-contact match + existing direct_sub)
  pending_gym --> active: gym confirms
  pending_gym --> declined: gym declines
  invited --> active: member accepts and consents
  invited --> declined: member declines / expires
  active --> frozen: approved freeze
  frozen --> active: freeze ends
  active --> expired: membership lapses
  expired --> active: renewal
  active --> left: member leaves
  active --> removed: gym removes (audited)
```

Rules:
- A link becomes `active` only with **evidence** (a paid/approved direct subscription, gym confirmation, or an accepted invite) — never because a member typed a gym name.
- Matching uses **verified contacts only** (`src/shared/verified-contacts.mjs` pattern from custom passes).
- Responses never reveal whether a typed contact has an account (custom-pass privacy rule reused).
- `isPreferred` is set only by the member (or by the app context of a standalone branded app). FitFlex never auto-redirects a member into a gym experience.

## 6. Tenant lifecycle and directory safety

| Org status | How it is reached | What it can do |
|---|---|---|
| `provisional` | Created by admin or backfill | Nothing member-facing; Brand Studio drafts only |
| `active` | Admin activation **and** ≥1 branch with `ownershipStatus = claimed`, `commercialStatus = active`, KYC approved | Everything its entitlements allow |
| `suspended` | Admin (audited, reason) or non-payment after grace | Members keep read access to their own history and may still check in on prepaid memberships (decision D-FBS-16); no new sales, no campaigns, branding falls back to FitFlex |
| `offboarding` | Contract ended | Data export window; members told; links converted per D-FBS-17 |
| `closed` | After retention period | Org-scoped data retained or anonymised per policy |

A gym whose `commercialStatus` is `none` (directory listing) or `ownershipStatus` is `unclaimed`/`claim_pending`/`disputed` **cannot** be attached to an active organisation, cannot hold org-level roles and cannot create member links. This reuses the commerce gate (`src/services/gym-commerce-gate.mjs`, RC).

## 7. Tenant resolution

| Channel | Resolver input | Notes |
|---|---|---|
| FitFlex app, My Gym | member's chosen `GymMemberLink` (`isPreferred` or selected) | No resolver call; normal auth |
| Branded web (path) | `/b/<orgSlug>/…` on the existing host | No DNS, no new hosting cost; recommended first |
| Branded web (subdomain/custom) | `window.location.host` → `GET /public/tenants/resolve?host=` | Static export means resolution is client-side; domain verification needed |
| Native white-label | compile-time `TENANT_ID` define + server check that the app id belongs to that tenant | One codebase, one flavour per app |

Resolver output is public, cacheable, and contains only the **published** brand config and public gym fields (same whitelist approach as `web-gym-profile-service.mjs`).

## 8. Performance and cost implications

- Additive columns and two to five small tables; indexes on `organizationId`, `(personId, status)`, `(gymId, status)`.
- Resolver responses are small JSON and cacheable (CDN/browser `max-age`), so branded traffic adds little backend load.
- Enforcing org-authz adds one membership read per gated request; it is already cached per request in `org-authz.mjs`; measure in shadow before enforcing.
- No new paid infrastructure is required for FBS-1 to FBS-6 with path-based branded web. Costs for custom domains and native apps are in [10](10-infrastructure-and-cost.md).
