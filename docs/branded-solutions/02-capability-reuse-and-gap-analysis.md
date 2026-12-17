# FBS-0 · 02 — Capability reuse matrix and gap analysis

Deliverables 3 (reuse matrix) and 4 (functional and technical gaps). Evidence paths are in [01](01-current-state-architecture.md). Status labels: **Live**, **Main-dormant** (merged, flag off), **RC** (release-candidate only), **Proposed**, **Absent**.

Reuse verdicts:
- **Reuse** — usable as it is for FBS.
- **Extend** — usable after an additive change (new column, scope, filter, setting).
- **Build** — nothing suitable exists.

## 1. Reuse matrix

| Capability area | What exists (evidence) | Status | Verdict for FBS | Note |
|---|---|---|---|---|
| Identity (one person, many roles) | `Person`, personas, linking (`db/migrations/20261030…`, `20261101…`, `20261103…`) | Main-dormant | **Reuse** | Shared member identity across gyms already designed |
| Organisation membership | `OrgMembership` gym roles `owner/staff/trainer/member`, lifecycle statuses (`20261105090000-org-membership.cjs`) | Main, derived | **Extend** | Add org-level rows (`orgType` for the gym business) and branch roles; make it authoritative |
| Membership-based authorisation | `src/auth/org-authz.mjs`, `IDENTITY_AUTHZ_MIGRATION.md` (14 of 38 guard sites) | Main, off | **Extend** | Finish migration, run shadow, then enforce |
| Gym record | `Gym` table + partner fields | Live | **Extend** | Becomes the *branch*; gains `organizationId` |
| Gym lifecycle and commerce gate | `gym-state.mjs`, `gym-commerce-gate.mjs`, ownership hooks | RC | **Reuse** | Defines "verified tenant" precondition |
| Gym claiming / verification | gym-directory Phase 2, partner KYC | RC / Live | **Reuse** | Tenant activation requires claimed + KYC |
| Owner multi-gym selection | `operator-gym-selection.mjs` | Live | **Reuse** | Same pattern for branch picker |
| Gym staff with ACL | `owner-staff-service.mjs` scopes | Live | **Extend** | Add role presets (manager, receptionist) and branch scoping |
| Direct vs FitFlex member distinction | `member-status.mjs` | Live | **Reuse** | Core of PRIVATE/HYBRID/NETWORK behaviour |
| Direct memberships, renewal, manual check-in | `member-management-service.mjs` | Live | **Reuse** | My Gym membership card source |
| Custom gym passes (gym-designed products, group passes) | `gym-pass-service.mjs` | Main (portal on) | **Reuse** | Gym's own membership catalogue |
| Network pass (FitFlex tiers) | `subscription-service.mjs`, `check-in-rules.mjs` | Live | **Reuse** | NETWORK / HYBRID acceptance |
| QR check-in (member QR, gym QR, browser) | `qr-token.mjs`, `check-in-service.mjs`, `web-checkin-service.mjs` | Live | **Reuse** | Needs per-gym acceptance rule by participation model |
| Visit limits | BL-012 in `check-in-rules.mjs`; pass visit caps from `constants.mjs` | Live | **Reuse** | |
| Membership freeze | — | Absent | **Build** | |
| Classes, schedule, reservations, waiting list | only events waitlist; `classAttendance` is self-logged | Absent | **Build** | Largest functional gap for a gym-operations product |
| Trainer discovery and booking | `trainer-*` services, booking races fixed | Live | **Extend** | Filter to the gym's trainers in My Gym |
| Workout / training plans | `services/training/*` | Live | **Reuse** | |
| Activity and progress | `activity-service.mjs`, `member-progress.mjs` | Live | **Reuse** | |
| Member ↔ gym data-sharing consent | `gym-sharing-service.mjs` | Live | **Extend** | Add consent for branded data use and network exposure |
| Announcements, campaigns, push/SMS/WhatsApp, preferences | communications M1–M12, `communication-tenancy.mjs` | Live (WhatsApp dormant) | **Reuse** | DB-level tenant guard already exists |
| Gym challenges | `challenge-service.mjs` | Live | **Reuse** | |
| Gym events | events module (organiser-centred) | Live | **Extend** | Gym as organiser / gym-scoped listing |
| Loyalty / rewards | loyalty M1 | RC, dormant | **Reuse later** | Depends on M2+ |
| Merchandise | shop, vendor tools, "shop-merch" admin | Live | **Extend** | Gym-as-vendor or gym-scoped catalogue |
| Reviews, feedback | gym reviews | Live | **Extend** | Complaints / support tickets absent |
| Member support / complaints | — | Absent | **Build** | Could start as a gym-scoped inbox thread |
| Guest passes | custom passes cover couples/groups; no single-visit guest pass entity | Partial | **Extend** | Day pass via `ratePerDay` exists |
| Referral programme | friend invitations only | Absent | **Build** (later) | |
| Gym logo and hero photo | partner media (`partner-media-service.mjs`, portal `owner/brand-media`) | Main (partly on) | **Extend** | Seed of Brand Studio |
| Public gym page | `/g` (`web-gym-profile-service.mjs`) | Live | **Extend** | Seed of branded web entry |
| Member web portal | `/m` | Main-dormant | **Evaluate** | Candidate branded web app (decision D-FBS-09) |
| Runtime theming (mobile) | `FFTokens` static const | Absent | **Build** | Token indirection layer |
| Runtime theming (portal) | CSS variables in `app/globals.css` (`--color-*`) | Live | **Extend** | Variables can be overridden at runtime |
| Plans, features, limits, overrides | `partner-plans.mjs` + tables | Main-dormant | **Extend** | New feature keys `branded.*`; possibly new subject type |
| Commercial arrangements, cohorts, two-person approval | `partner-commercial-*` | Main-dormant | **Reuse** | Manual enterprise deals |
| Partner billing, invoices, grace, add-ons | `partner-billing-*`, `partner-addons.mjs` | Main-dormant (TEST docs only) | **Reuse** | Branded packages as plans + add-ons |
| Usage metering (active members, messages) | P4c usage | RC | **Reuse later** | For active-member pricing |
| Corporate wellness | B2B modules | Live | **Reuse** | Corporate sponsor node; HYBRID channel |
| Hotel partnerships | — | Proposed (canon only) | **Build** (later) | Treat as a B2B organisation type + pass channel |
| Settlements (gym, trainer, vendor) | settlement engine, statements | Live (payouts manual) | **Reuse** | Must stay separate from FBS subscription fees |
| AzamPay | payments integration | Live sandbox | **Reuse** | Gym-member payments go through the same flow |
| Audit log | `AuditLog` append-only (`20270202090000-audit-log-append-only`) | Live | **Reuse** | Add tenant id to entries |
| Admin portal modules | `app/admin/*` (owners, gym-directory, commercial, kyc, audit, settings, users) | Live / Main | **Extend** | Branded Solutions = new admin area reusing these |
| Push routing | `push_service.dart`, device tokens, one Firebase project | Live | **Extend** | Must carry tenant context for in-app routing; native white-label needs per-app FCM |
| Analytics / crash reporting | none | Absent | **Build** if needed | Tenant-isolated analytics design needed before any SDK (needs approval: new dependency) |
| i18n EN/SW | mobile `i18n.dart`, portal i18n | Live | **Reuse** | Brand content needs bilingual fields |
| CI/CD | per-repo GitHub Actions; one app id; one keystore | Live | **Extend** | Flavour pipeline only for native white-label |

## 2. Gap analysis

### 2.1 Structural (technical) gaps

| # | Gap | Impact | Evidence |
|---|---|---|---|
| G-01 | No gym **organisation / brand** entity above `Gym`; chain = owner's `gymIds` | Cannot express "brand with branches", transfer a gym business between owners, bill a business, or brand by organisation | A-1 in 01 |
| G-02 | Authorisation still mostly legacy (`gymIds` on row, ACL in JWT up to 7 days stale) | Tenant isolation depends on each service; revoked staff keep access until token expiry | `IDENTITY_AUTHZ_MIGRATION.md`; 24 `requireGymAcl` sites |
| G-03 | No branch-level roles (manager, receptionist presets) | Chains cannot delegate per branch | `GYM_STAFF_ACL_SCOPES` flat list |
| G-04 | No participation model on gym | Cannot run PRIVATE gyms safely; network acceptance implied for every active gym | no field in `Gym` / `gym-state.mjs` |
| G-05 | No tenant context in requests | Branded app/web cannot ask "content for brand X" | no header/param found |
| G-06 | No versioned brand configuration store | Brand Studio has nowhere to save drafts / publish / roll back | — |
| G-07 | Mobile colours compile-time | No runtime branding | `FFTokens` 3,851 refs |
| G-08 | Portal is static export | Branded domains resolved client-side; no per-host SSR/meta | `next.config.mjs` |
| G-09 | Single native identity, one Firebase project, no flavours | Native white-label needs build matrix, per-app push and signing | 01 §1, §6 |
| G-10 | Entitlements are never enforced; billing subject is the owner, not the business | Packages cannot yet gate features; a chain changing owner moves its billing | `partnerPlansEnforceMode()`; `PartnerBillingAccount.subjectType` ∈ `gym_owner, trainer, vendor` |
| G-11 | Key foundations RC-only (gym directory, P4c usage, loyalty) | FBS must start from RC and waits on their promotion | 01 §7 |
| G-12 | No tenant-isolated analytics; no crash reporting | Cannot give gyms usage dashboards or operate many branded apps | `pubspec.yaml` |
| G-13 | iOS universal links not configured | Branded onboarding links open the browser on iPhone | no `.entitlements` with associated domains |

### 2.2 Functional gaps (member and gym operations)

| # | Gap | Needed by |
|---|---|---|
| F-01 | Class scheduling, booking, capacity, waiting list, attendance | My Gym (FBS-4), PRIVATE gyms |
| F-02 | Membership freeze / pause with date shift | My Gym (FBS-2) |
| F-03 | Pending membership association (member claims "I am a member of gym X", gym confirms) | Existing-member onboarding (FBS-2) |
| F-04 | Preferred home gym / gym switcher in the app | My Gym (FBS-2) |
| F-05 | Gym-specific onboarding QR / invite link that pre-selects the gym | FBS-2 |
| F-06 | Member support / complaints inbox | FBS-4 |
| F-07 | Referral programme | FBS-4 (later) |
| F-08 | Hotel channel (hotel guest passes, settlement) | FBS-8 / separate |
| F-09 | Gym-scoped merchandise catalogue | FBS-4 |
| F-10 | Brand Studio (colours, banners, ordering, preview, publish, rollback, moderation) | FBS-3 |
| F-11 | Admin Branded Solutions module (tenants, packages, domains, builds) | FBS-1/5/6/7 |
| F-12 | Tenant offboarding, data export, retention rules for gym-owned data | FBS-1 (policy) / FBS-8 |

### 2.3 What is *not* a gap (avoid rebuilding)

- Messaging a gym's own members with tenant guard (communications).
- Gym-designed membership products and group passes (custom passes).
- Direct-member vs network-visitor distinction (member-status).
- Directory-only gyms being unable to trade (commerce gate, RC).
- Two-person approval for commercial changes (partner commercial).
- Per-gym member data-sharing consent (gym-sharing).
- Public gym page with whitelisted fields (`/g`).
