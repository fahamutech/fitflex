# FitFlex Branded Solutions (FBS) — FBS-0 executive assessment

Status: **FBS-0 discovery and documentation only.** No code, schema, flags, data or deployments were changed. Prepared 2026-12-17 from `release-candidate` heads functions `7af4db4`, portal `fc0479e`, mobile `6e7693d` (see [01 §Evidence baseline](01-current-state-architecture.md)).

## Document map

| # | Deliverable | File |
|---|---|---|
| 1 | Executive assessment | this file |
| 2 | Current-state architecture | [01](01-current-state-architecture.md) |
| 3, 4 | Capability reuse matrix; gap analysis | [02](02-capability-reuse-and-gap-analysis.md) |
| 5, 6 | Target architecture; tenant data model | [03](03-target-architecture-and-data-model.md) |
| 7 | Roles and permissions | [04](04-roles-and-permissions.md) |
| 8 | Member journeys (My Gym) | [05](05-member-journeys-my-gym.md) |
| 9 | Brand Studio | [06](06-brand-studio.md) |
| 10 | Participation, subscription and entitlement matrix | [07](07-commercial-and-entitlements.md) |
| 11 | White-label feasibility | [08](08-white-label-feasibility.md) |
| 12 | Security and privacy | [09](09-security-and-privacy.md) |
| 13 | Infrastructure and cost | [10](10-infrastructure-and-cost.md) |
| 14 | Phased roadmap | [11](11-implementation-roadmap.md) |
| 15 | Prioritised backlog | [12](12-product-backlog.md) |
| 16 | Risk and dependency register | [13](13-risk-and-dependency-register.md) |
| 17 | Pilot proposal | [14](14-pilot-proposal.md) |
| 18 | FBS-1 specification | [15](15-fbs-1-specification.md) |
| 19 | Decisions for the owner | [16](16-decisions-for-owner.md) |
| — | FBS-1.0 / FBS-1.1 completion report (added 2026-12-17, after owner review) | [17](17-fbs-1-0-1-1-completion-report.md) |

Mermaid diagrams: current architecture (01 §1, §8), proposed architecture (03 §2), tenant hierarchy (03 §3), data model (03 §4), membership association (03 §5), member onboarding (05 §3), brand config lifecycle and branded application configuration (06 §3), roadmap sequence (11 §1), money flows (07 §4).

## Answers

### 1. How ready is FitFlex for multi-tenant branded solutions?

**Partly ready at the data and authorisation layer, not ready at the presentation and packaging layer.** Evidence, not a percentage:

- Ready to build on: one-person-many-roles identity and `OrgMembership` with lifecycle statuses (main, dormant); a membership-based authorisation layer with shadow/enforce modes (main, off, 14 of 38 guard sites migrated); a database-level guard that stops a gym messaging anyone but its direct members (live); the direct-member vs network-visitor distinction (live); gym-designed membership products (main); per-gym member data-sharing consent (live); plans/features/limits/overrides/add-ons with two-person approval (main, dormant); a commerce gate that stops directory-only gyms trading (RC only).
- Not ready: there is no entity for a gym *business* above the single gym (a chain is an owner's `gymIds` array); isolation is enforced service by service and staff ACLs ride in a JWT for up to 7 days; the Flutter app's colours are 3,851 compile-time constant references; there is one app identity, one Firebase project and no build flavours; no classes, freeze or support inbox; entitlements are never enforced and partner billing produces TEST documents only.

### 2. Which existing capabilities can be reused?

Identity V2 and `OrgMembership`; org-authz; gym lifecycle and commerce gate (RC); KYC; direct memberships, renewals, custom passes; QR, gym-QR and browser check-in with BL-012; communications with tenant guard; challenges, training plans, activity; trainer booking; gym sharing consent; partner media (logo/hero) and `/g` page; member portal `/m`; partner plans, commercial arrangements, billing, add-ons; settlement engine and statements; AzamPay; audit log; admin portal shell; EN/SW i18n. Full matrix: [02 §1](02-capability-reuse-and-gap-analysis.md).

### 3. Which components require enhancement?

`OrgMembership` (org-level and manager roles; authoritative), org-authz (remaining 24 legacy sites, then enforce), `Gym` (organisation link, participation), check-in rules (participation acceptance), partner plans (`branded.*` keys, organisation billing subject, enforcement for those keys), partner media → Brand Studio, `/g` → branded web entry, push payloads (tenant routing), mobile theming (brand-slot indirection), audit log (tenant id), staff scopes (classes, brand).

### 4. Which components must be built from scratch?

Gym organisation entity and backfill; member association (`GymMemberLink`) with evidence and consent; tenant context and public resolver; versioned brand configuration with moderation and rollback; My Gym mode in the app; membership freeze; classes (schedule, booking, waitlist, attendance); support/complaints inbox; tenant suspension/offboarding/export; support grants; custom domain verification; native flavour pipeline; tenant-scoped analytics. Hotels and referrals are later.

### 5. Most significant architectural risks

1. Cross-tenant leakage while isolation remains per-service and legacy authz is still the default (R-01, R-02).
2. Building on foundations that are RC-only or dormant (gym directory, P4c usage, loyalty, Identity V2) (R-03).
3. Mobile theming refactor colliding with the open Design System v1.0 PR (R-04) and with governance rule 9 on brand colours (R-05).
4. Native white-label: store-policy rejection and linear release overhead (R-08, R-09).
5. Unclear data-ownership position for gym member records pending counsel (R-12).

### 6. Minimum commercially viable product

**Branded Gym Experience inside the FitFlex app** for HYBRID/PRIVATE gyms: verified tenant (FBS-1), My Gym with the gym's logo and colour, membership card, QR check-in, purchase/renewal via existing passes and AzamPay, attendance history, branch info, gym trainers and gym announcements (FBS-2), sold through a manual commercial agreement on the existing partner-commercial machinery (FBS-5a). Classes, web app and native apps are not in the MVP.

### 7. What can be demonstrated to prospective gyms earliest?

Immediately, without new code (verify on a test account first): the `/g` gym web page from a printed QR with browser check-in, gym-designed custom passes and purchase, owner-set logo and hero photo, owner push messages to direct members, owner Members and check-in screens. Add a clickable My Gym design prototype from the design stage. First *new* demo: My Gym on Flutter web from RC after FBS-2.

### 8. Recommended implementation sequence

FBS-1 (tenancy + isolation) → FBS-5a (entitlement keys, manual agreements) → FBS-2 (My Gym) → FBS-3 (Brand Studio) → FBS-6 (branded web, path-based first) → FBS-4 (classes and engagement) → FBS-5b/c (billing go-live, metering) → FBS-8 (enterprise) → FBS-9 (automation) → FBS-7 (native, Enterprise only). Reasons in [11 §1](11-implementation-roadmap.md).

### 9. Decisions requiring your approval

22 decisions in [16](16-decisions-for-owner.md). The ones that unblock FBS-1: D-FBS-01 (approve pack and sequence), D-FBS-02 (tenant = organisation above gym), D-FBS-04 (backfill every gym), D-FBS-05 (participation level), D-FBS-10 (Identity V2 shadow), D-FBS-22 (first slice). The owner's rulings of 2026-12-17, and where they differ from these recommendations, are in [16](16-decisions-for-owner.md) §2.

### 10. Recommended first implementation slice

**FBS-1.0 — Authorisation coverage:** move the 24 remaining legacy `requireGymAcl` guard sites onto the existing org-authz compatibility layer, with no behaviour change while `V2_ORG_AUTHZ` is unset, followed by the two-tenant isolation suite (1.1). It changes no schema, is reversible, and is the precondition for every tenant feature. Detail: [15 §2](15-fbs-1-specification.md).

## Assumptions and unverified items

- Live flag states and "live" labels come from memory notes, not from production (FBS-0 did not access production).
- Store-policy statements (Apple 4.2.6/4.3, Google repetitive content), iOS web-push support, Firebase Hosting custom-domain limits and third-party fees are general knowledge and marked **(verify)**.
- Effort figures are rough build-week estimates.
- Package contents in 07 are discussion groupings, not decided.

## Known gaps to keep in view (CLAUDE.md rule 8)

Trainer and vendor settlement statements exist but payouts are manual; gym settlement job runs in shadow; AzamPay is sandbox; partner billing is TEST-only; legal texts are drafts pending Tanzanian counsel; Swahili awaits native review; most money and identity flags are off.
