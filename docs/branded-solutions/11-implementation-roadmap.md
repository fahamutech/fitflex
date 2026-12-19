# FBS-0 · 11 — Phased implementation roadmap

Deliverable 14. Every phase ships **dormant behind flags**, on feature branches into `release-candidate`, and stops for owner review before the next phase. Promotion to `main` happens only on the owner's explicit go-ahead (functions → portal → mobile → parent re-point).

Effort is a **rough engineering estimate in focused build-weeks** for the current way of working (one build session per repo, specs + e2e + review). It is not a commitment and excludes owner review time, counsel, device testing and store review.

## 1. Recommended sequence (changed from the provisional order)

```mermaid
flowchart LR
  P0[FBS-0 discovery] --> P1[FBS-1 tenancy foundation]
  P1 --> P2[FBS-2 My Gym]
  P1 --> P5a[FBS-5a entitlement keys<br/>+ manual agreements]
  P2 --> P3[FBS-3 Brand Studio]
  P3 --> P6[FBS-6 branded web]
  P2 --> P4[FBS-4 engagement + classes]
  P5a --> P5[FBS-5 billing go-live]
  P1 --> P8[FBS-8 enterprise / multi-branch]
  P6 --> P9[FBS-9 automation]
  P9 --> P7[FBS-7 native apps]
```

| Change | Reason (technical dependency) |
|---|---|
| FBS-5 split: 5a (entitlement keys + manual commercial agreements) runs right after FBS-1 | Branded features must be gateable from day one; the plan/override machinery already exists (main, dormant) |
| FBS-6 (web) before FBS-4 (engagement) | Branded web is the earliest sellable "own app" and only needs FBS-1..3 |
| FBS-7 (native) after FBS-9 (automation) | Per-app manual releases do not scale; store-policy risk; signing/push per app |
| Parts of FBS-8 (org layer, branch roles) pulled into FBS-1 | The org layer is the foundation; only enterprise extras stay in FBS-8 |
| Mobile brand-token indirection inside FBS-2 | Needed by My Gym, web and native alike |

## 2. External dependencies (all phases)

- Gym directory Phases 1–2 promoted to `main` (four gym states, commerce gate, claims) — currently RC only.
- Identity V2 enabled (`IDENTITY_V2`) and `V2_ORG_AUTHZ` moving off → shadow → enforce — owner decision.
- Partner monetisation Release 2 (functions#435, portal#341) and P4c usage — RC/open; needed for metered pricing only.
- Design System v1.0 (fitflex-mobile#313) — sequence with the mobile token work.
- Counsel answers for privacy/data ownership before member imports and offboarding go live.

---

## FBS-1 — Multi-tenant foundation

| Field | Content |
|---|---|
| Business objective | Represent each gym business as a verified tenant with branches and roles, isolated server-side, without changing any current behaviour |
| Functional scope | `GymOrganization` (+ backfill, one per gym, admin-confirmed grouping of multi-gym owners); `Gym.organizationId`; participation model field (default `network`); org-level memberships and branch `manager` role; `GymMemberLink` table (data + sync, no member UI); tenant context middleware (presentation-only); org-authz migration of remaining legacy guard sites; isolation spec suite; admin read-only Tenants list |
| Out of scope | Member UI, branding, billing, domains, classes, enforcement of participation at check-in (shadow log only) |
| Reusable | `OrgMembership`, `org-authz.mjs`, `org-membership-service.mjs`, `gym-state.mjs`, commerce gate, `AuditLog`, admin portal shell |
| Enhancements | widen `OrgMembership` constraints; org-authz for 24 remaining `requireGymAcl` sites; sync reads `GymMemberLink` |
| New | `GymOrganization`, `GymMemberLink`, tenant middleware, `/admin/tenants` (read) |
| Repos | functions (main work), portal (admin read view), parent (docs) |
| Modules | `src/auth/org-authz.mjs`, `src/services/org-membership-service.mjs`, `functions/owner-*.mjs`, new `src/services/organization-service.mjs` |
| Data model | additive tables/columns only; backfill script with dry-run report (pattern of `scripts/org-membership-sync.mjs`) |
| API | new admin GETs; no change to existing endpoint signatures (CLAUDE.md rule 6 call-out if any guard changes behaviour) |
| Security | `src/auth/*` change → explicit PR call-out; shadow before enforce; two-tenant isolation suite |
| Dependencies | gym directory P1 on RC (build on RC) |
| User stories | As FitFlex admin I can see every gym business and its branches. As an owner of three gyms my gyms appear under one organisation after admin confirmation. As a staff member removed from a branch I lose access on my next request. |
| Acceptance | With all FBS flags off, every existing spec passes unchanged. Backfill dry-run reports 0 unassigned active gyms. Isolation suite: 0 cross-tenant reads. Shadow mismatches 0 unexplained. |
| Flags | `FBS_TENANCY` (master, off), `FBS_TENANT_ADMIN` (admin views), reuse `IDENTITY_V2` + `V2_ORG_AUTHZ` |
| Tests | specs per service; isolation suite; migration up/down on CI DB; portal e2e for admin view |
| UAT | Admin opens Tenants list on isolated DB; owner with 2 gyms sees same screens as before |
| Rollback | flags off; migrations are additive (down drops new tables/columns); backfill is derived and re-runnable |
| Effort | 4–6 build-weeks |
| Risks | org-authz enforcement surfaces hidden reliance on legacy rows; grouping existing owners wrongly |
| Done | merged to RC, specs green on CI DB, isolation report, admin view e2e, docs updated, owner review |

Slices: see [15 FBS-1 specification](15-fbs-1-specification.md).

## FBS-2 — My Gym member experience

| Field | Content |
|---|---|
| Objective | Members of a branded gym use the FitFlex app with their gym's identity and membership in one place |
| Scope | My Gym entry, switcher, preferred gym, join/link flow, membership card, attendance, branch info, gym trainers, gym announcements (read), membership freeze (slice 2.5), gym onboarding link/QR, iOS universal links, brand-slot theming (logo + one colour from partner media) |
| Out | Classes, Brand Studio editing, web/native apps, referrals |
| Reusable | membership card, QR tab, passes, custom passes, renew, check-in, communications inbox, trainers tab, training plans |
| Enhancements | `homeGymId`/links in member APIs; push payload `gymId` routing; check-in reason `membership_frozen` |
| New | My Gym shell, link endpoints, freeze service, `BrandTheme` extension (brand slots only) |
| Repos | functions, mobile (main), portal (owner: confirm links, freeze approvals) |
| Data | `GymMemberLink` live; `MembershipFreeze` |
| API | `GET /me/gyms`, `POST /me/gyms/:gymId/link-requests`, `POST /me/gyms/:gymId/preferred`, owner `GET/POST /owner/member-links/*`, freeze endpoints (names indicative) |
| Security | verified-contact matching; masked responses; rate limits as custom passes |
| Dependencies | FBS-1; entitlement key `branded.my_gym` (5a) |
| Stories | 10 journeys in [05](05-member-journeys-my-gym.md) |
| Acceptance | journey criteria in 05 §6; no change to members without links |
| Flags | server `FBS_MY_GYM`; mobile `--dart-define=FBS_MY_GYM`; portal `NEXT_PUBLIC_FBS_MY_GYM` |
| Tests | service specs; Flutter widget tests per state; web UAT on isolated backend |
| UAT | scenarios 1–10 in 05 §4 with seed accounts; camera/push = "needs a real device" |
| Rollback | flags off → app shows today's screens; links remain as data |
| Effort | 6–9 build-weeks (incl. freeze and token indirection) |
| Risks | token refactor collides with fitflex-mobile#313; iOS links need Apple config |
| Done | RC merged, UAT pass, design-qa pass, Swahili placeholders present, owner review |

## FBS-3 — Brand Studio and customisation

| Field | Content |
|---|---|
| Objective | Gyms configure and publish their brand safely without FitFlex engineering |
| Scope | config schema, draft/submit/publish/rollback, validation (contrast, media, text), moderation hook, portal editor + phone preview, public resolver, app applies published config |
| Out | Native build settings, custom domains |
| Reusable | partner media, moderation, media rules, audit log |
| New | `BrandProfile`, `BrandConfigVersion`, `/owner/brand`, `/public/tenants/resolve`, admin review queue |
| Repos | functions, portal, mobile (apply config) |
| Data / API | new tables; public resolver (whitelisted output, cacheable) |
| Security | moderation, link allow-list, impersonation check, audit |
| Dependencies | FBS-1, FBS-2 theming |
| Acceptance | invalid config never publishes; rollback restores previous version in one action; suspended tenant shows FitFlex branding |
| Flags | `FBS_BRAND_STUDIO`, `NEXT_PUBLIC_FBS_BRAND_STUDIO` |
| Tests/UAT | validation specs; e2e publish/rollback; app renders each published version |
| Rollback | flags off; published configs ignored |
| Effort | 4–6 build-weeks |
| Risks | design-system rule 9 conflicts with tenant colours (D-FBS-07) |

## FBS-4 — Gym engagement and communication

| Field | Content |
|---|---|
| Objective | Give gyms the daily engagement tools members expect: classes, bookings, waitlists, promotions, support |
| Scope | 4a classes (types, schedule, sessions, capacity, booking, waitlist, attendance, reminders); 4b gym announcements composer in My Gym context (reuse communications); 4c gym challenges/events surfaced in My Gym; 4d support/complaints inbox; 4e guest passes; 4f referrals (later); loyalty tile when loyalty M2+ ships |
| Reusable | communications, challenges, events waitlist patterns, custom passes, loyalty (RC) |
| New | classes module, support inbox |
| Repos | all three |
| Security | class rosters scoped to branch; reminders through comms tenant guard |
| Dependencies | FBS-2 |
| Flags | `FBS_CLASSES`, `FBS_SUPPORT_INBOX`, … |
| Effort | 8–12 build-weeks (classes are the bulk) |
| Risks | scope creep; double-booking races (reuse trainer booking race fixes) |

## FBS-5 — Commercial management and billing

| Field | Content |
|---|---|
| Objective | Sell branded packages with trials, add-ons, upgrades and enforcement |
| Scope | 5a (early): `branded.*` feature keys, package plan versions as data, manual agreements, overrides; 5b: billing subject `gym_organization`; enforcement of `branded.*` only (shadow → enforce); grace → tenant suspension; 5c: active-member metering (needs P4c) |
| Reusable | partner plans, commercial, billing, add-ons, usage (RC) |
| Dependencies | FBS-1; Release 2 for metering; owner + counsel for real invoicing |
| Flags | reuse `PARTNER_*`; new `FBS_ENTITLEMENTS_ENFORCE` |
| Effort | 5a: 1–2; 5b: 3–5; 5c: 2–4 build-weeks |
| Risks | partner billing still TEST-only; enforcement mistakes block paying gyms |

## FBS-6 — Branded web applications

| Field | Content |
|---|---|
| Objective | Each branded gym gets an installable web app with its name/icon |
| Scope | path-based `/b/<slug>` first; per-tenant manifest + icons; tenant-restricted gym switcher; later subdomain/custom domain with DNS verification |
| Reusable | Flutter web build or portal `/m` (D-FBS-09); `/g`; AzamPay checkout page |
| New | resolver client, manifest generation, `TenantDomain` (custom domains) |
| Dependencies | FBS-3 |
| Flags | `FBS_WEB_APP`, `FBS_CUSTOM_DOMAINS` |
| Effort | 3–5 build-weeks (path); +2–4 for custom domains |
| Risks | Flutter web load time on low-end Android; iOS web push limits; hosting custom-domain limits (verify) |

## FBS-7 — Standalone Android and iOS applications

| Field | Content |
|---|---|
| Objective | Enterprise gyms get their own store apps from the shared codebase |
| Scope | flavour generation from `AppBuild` config, per-app Firebase registration, signing in CI secrets, per-app deep links, release train |
| Dependencies | FBS-9 automation, D-FBS-18 (store ownership), store policy check |
| Flags | build-time `TENANT_ID`; server check app id ↔ tenant |
| Effort | 4–6 build-weeks for the first app incl. pipeline; then per-app setup effort |
| Risks | Apple 4.2.6/4.3, Google repetitive content (verify); release overhead |

## FBS-8 — Enterprise and multi-branch

Scope: multi-brand per organisation, cross-branch reports, membership valid across branches, branch-level pricing, hotel channel as B2B org type, optional Postgres row-level security, SSO for enterprise staff (later). Effort 6–10 build-weeks. Depends on FBS-1, 5.

## FBS-9 — Automated onboarding, builds and releases

Scope: self-serve tenant onboarding wizard (after claim + KYC), automated brand checks, CI matrix for native builds, release dashboards in admin. Effort 4–8 build-weeks. Depends on FBS-3, 6.

## 3. Rollback policy common to all phases

1. Flags off restores previous behaviour (verified in every phase's UAT).
2. Migrations are additive; down migrations tested on the CI DB.
3. Enforcement switches go off → shadow → enforce and can return to shadow at any time.
4. Data created while a flag was on is kept (never deleted by rollback).
