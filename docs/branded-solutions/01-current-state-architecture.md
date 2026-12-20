# FBS-0 · 01 — Current-state architecture assessment

Status: FBS-0 discovery, documentation only. Prepared 2026-12-17.

## Evidence baseline

All findings were read from the code, not from plans. Where a capability exists only on `release-candidate` (RC) it is marked **RC only**; RC is not production.

| Repo | `origin/main` | `origin/release-candidate` | RC ahead of main |
|---|---|---|---|
| `fitflex-functions` | `83def1a` | `7af4db4` | 122 commits |
| `fitflex-portal` | `1cc4024` | `fc0479e` | 95 commits |
| `fitflexmobile` | `e3ae71b` | `6e7693d` | 2 commits |
| parent `fitflex` | `8fa90a3` | `36431d6` | 65 commits |

Paths below are relative to each repo root. "Flag OFF" means the code path is dormant unless the named environment variable is set; production values were **not** inspected (rule: no production access in FBS-0), so live flag states come from memory notes and are marked *(memory, unverified)*.

Status vocabulary used throughout this pack:

| Label | Meaning |
|---|---|
| Proposed | Only in a plan or doc |
| Implemented (RC) | Code merged to `release-candidate`, not on `main` |
| Merged (main) | On `main`; may still be behind a flag that is off |
| Deployed / live | On `main` and its flag on in production *(from memory notes; not re-verified here)* |

## 1. Runtime topology

```mermaid
flowchart LR
  subgraph Clients
    MA["Flutter app (fitflexmobile)<br/>Android com.fitflexafrica.mobile<br/>iOS com.fitflexafrica.app<br/>roles: member, trainer, owner, staff, vendor"]
    FW["Flutter web build<br/>(same codebase, deploy-web.yml)"]
    PO["Next.js 15 portal (fitflex-portal)<br/>static export → Firebase Hosting<br/>/admin /owner /org /hr /trainer /vendor /organizer"]
    PUB["Public portal pages<br/>/g gym page · /m member portal · /gym-pass"]
  end
  subgraph Identity
    FB["Firebase Auth<br/>project fitflex-af-pilot<br/>(identity proof only)"]
  end
  subgraph Backend["fitflex-functions on BFast (Node)"]
    API["REST functions/*.mjs<br/>115 modules"]
    SVC["src/services/* (173 entries)<br/>src/shared/* pure rules"]
    AUTHZ["src/auth/* JWT, org-authz,<br/>QR tokens, PIN"]
  end
  PG[("PostgreSQL via Knex<br/>db/migrations (200 files)")]
  AZ["AzamPay (only provider)"]
  SMS["Beem SMS · Meta WhatsApp (dormant connector)"]
  FCM["FCM push (same Firebase project)"]
  MA & FW & PO & PUB --> API
  MA & PO --> FB
  API --> AUTHZ --> SVC --> PG
  SVC --> AZ & SMS & FCM
```

Evidence:
- Portal is a static export: `fitflex-portal/next.config.mjs` (`output: 'export'`), hosted by `firebase.json` rewrites to `/index.html`. **There is no server-side rendering**, so anything host-dependent (e.g. a branded domain) must be resolved in the browser at runtime.
- Backend store: `fitflex-functions/src/infra/knex-store.mjs` (`collection()` API over Postgres tables, `TABLE_MAP`), collections in `src/bootstrap/collections.mjs`.
- Mobile identity: `fitflexmobile/android/app/build.gradle*` (`applicationId = "com.fitflexafrica.mobile"`), `ios/Runner.xcodeproj/project.pbxproj` (`PRODUCT_BUNDLE_IDENTIFIER = com.fitflexafrica.app`), one scheme `Runner.xcscheme`, `lib/firebase_options.dart` (`projectId: 'fitflex-af-pilot'`).
- Mobile CI: `.github/workflows/build-flutter.yml`, `deploy-web.yml` (Firebase Hosting via `FirebaseExtended/action-hosting-deploy`), `distribute-android.yml`, `release-play-store.yml` (one upload keystore secret), `ios-testflight.yml`.

## 2. Identity, roles and authorisation

| Concept | Where | Status |
|---|---|---|
| `User` = persona row with `userType`, `gymId`, `gymIds[]`, `aclPermissions[]` | `db/migrations/20260805120000_init_schema.cjs` (User table) | Merged (main), live |
| User types in use | `member`, `trainer`, `gym_operator`, `gym_staff`, `vendor`, `vendor_staff`, `corporate_hr`, `event_organizer`, `organizer_staff`, `admin` (grep of `userType === '…'` in `src/`, `functions/`) | live |
| `Person` (one human) → many personas | `db/migrations/20261030090000-identity-foundation.cjs`, `…identity-linking.cjs`, `…identity-one-persona-per-type.cjs` | Merged (main), Identity V2 dormant *(memory)* |
| `OrgMembership` (Person × gym/vendor × role × status) | `db/migrations/20261105090000-org-membership.cjs`; roles gym: `owner, staff, trainer, member`; statuses `requested, invited, active, suspended, declined, left, removed` | Merged (main); **derived** from legacy sources by `src/bootstrap/org-membership-hooks.mjs` |
| Membership-based authorisation | `src/auth/org-authz.mjs`, `IDENTITY_AUTHZ_MIGRATION.md`; mode `V2_ORG_AUTHZ` = off / shadow / enforce under `IDENTITY_V2` (`src/shared/feature-flags.mjs` `orgAuthzMode`) | Merged (main), default **off** |
| Migration coverage | `functions/*.mjs`: 14 `requireGymAccess(` call sites vs 24 legacy `requireGymAcl(` call sites | Partial |
| Gym staff ACL scopes | `src/services/owner-staff-service.mjs` `GYM_STAFF_ACL_SCOPES` = `members, checkins, payments, trainers, gyms, shop, communications, loyalty_redeem, loyalty_manage` | live (loyalty scopes RC only) |
| Operator gym selection | `src/shared/operator-gym-selection.mjs` (`operatorGymIds`, `resolveOperatorGymSelection` → `not_your_gym`, `gym_required`) | live |
| Admin scopes / portal users | `src/services/portal-user-service.mjs`, `functions/admin-portal-users.mjs` | live |

**Finding A-1.** The *de facto* tenant boundary today is the **Gym**. An owner "chain" is just a `gym_operator` persona whose `User.gymIds` lists several gyms. There is no entity above the gym (no organisation, brand or chain). `grep -rn "parentGymId|gymGroupId|chainId|brandId|branchOf"` in `src/` and `db/` returns nothing.

**Finding A-2.** Server-side scoping is done service by service with `owner.gymIds` (308 references to `gymIds` in `src/services`). It is consistent but not centralised: isolation depends on each service remembering to filter. Identity V2's `effectiveOperator` is the intended central point but is enforced on only part of the routes and is off by default.

**Finding A-3.** `B2BOrganization` (`db/migrations/2026110*-b2b-*.cjs`, `src/services/b2b-service.mjs`) is a **corporate customer** (employer/sponsor), not a gym operator. It must not be reused as the gym tenant; it is reusable as the *corporate sponsor* node of the hierarchy.

## 3. Gym model and lifecycle

| Concept | Where | Status |
|---|---|---|
| `Gym` row (name, tier, location, hours, rates, commission, images, amenities, payout fields) | init schema `Gym` | live |
| Four state dimensions: `ownershipStatus`, `commercialStatus`, `listingVisibility`, `operatingStatus`; legacy `status` derived by trigger | `src/shared/gym-state.mjs`; `db/migrations/20270227090000-gym-directory-m1-state.cjs` … `20270306090000-…` | **Implemented (RC only)**, flags `GYM_DIRECTORY` off |
| Central commerce gate: directory-only / onboarding / suspended / closed / merged gyms sell and admit nothing in every mode | `src/services/gym-commerce-gate.mjs`, `gymCommerceGateMode()` (`GYM_COMMERCE_GATE` off/shadow/enforce) | RC only |
| Ownership sync: last owner leaving → unclaimed, suspended, unlisted, audited | `src/bootstrap/gym-ownership-hooks.mjs` | RC only |
| Directory fields hidden from owners | `withoutDirectoryFields()` in `gym-state.mjs` | RC only |
| Gym claiming (Phase 2) | `src/services/gym-directory-service.mjs`, `functions/gym-directory.mjs` | RC only, flags off |
| Partner KYC/KYB, payout gating | `src/shared/partner-kyc*.mjs`, `src/services/partner-kyc-service.mjs` | live *(memory)*; legal texts draft pending counsel |

**Finding A-4.** The protection the brief asks for — *a directory-only gym cannot become an active tenant or claim members without verification* — already exists in the gym-directory work (commerce gate + ownership states + claim process), but **only on RC**. FBS must build on it and therefore depends on its promotion to `main`.

## 4. Members, memberships and check-in

| Concept | Where | Status |
|---|---|---|
| `Subscription` types: `platform_pass` (FitFlex network), `direct_sub` (gym's own member), `trainer_pass`, plus visit types `roaming_topup`, `b2b_benefit` | `src/shared/member-status.mjs` (`DIRECT_SUB_TYPE`, `FITFLEX_VISIT_TYPES`); `src/services/subscription-service.mjs` | live |
| `Subscription.homeGymId` | init schema; 71 references in `src/services` | live |
| "Direct member" vs "FitFlex member" of a gym | `member-status.mjs` header: gyms may message direct members only; FitFlex visitors are listed but not messageable | live |
| Owner member CRUD, renew, manual check-in | `src/services/member-management-service.mjs`, `functions/owner-members.mjs` | live |
| Custom gym passes (individual/couple/group, one payment, per-person subscriptions, invite by verified contact) | `src/services/gym-pass-service.mjs`, `db/migrations/20270210090000-gym-custom-passes.cjs` | Merged (main); portal switch on *(memory)* |
| Derived subscription status, scheduled renewals | `src/shared/subscription-status.mjs` | live |
| QR check-in (rotating member QR, staff scan, member-scans-gym static QR), BL-012 checks | `src/auth/qr-token.mjs`, `src/services/check-in-service.mjs`, `src/shared/check-in-rules.mjs`; mobile `lib/screens/member/member_scan_gym_page.dart` | live |
| Browser check-in at the gym (`/g`) | `src/services/web-checkin-service.mjs`, portal `app/g/` | live *(memory)* |
| Membership freeze / pause | none found (`grep frozen|pausedAt|freezeUntil` hits only unrelated modules) | **Absent** |
| Class schedule, class booking, class waitlist | none found; only `classAttendance` as a member-logged activity in `src/services/gym-sharing-service.mjs`; waitlist exists only for events (`events-waitlist-service.mjs`) | **Absent** |
| Member ↔ gym activity-sharing consent (per gym, per category) | `src/services/gym-sharing-service.mjs` `GYM_PERMISSIONS` | live |
| Referral programme | none found in `src/services`, `src/shared` | Absent (friend invitations exist: `friend-invitation-service.mjs`) |

## 5. Engagement, commerce and money

| Capability | Evidence | Status |
|---|---|---|
| Gym communications (campaigns, templates, automations, preferences, push/SMS/WhatsApp), DB-level tenant guard | `src/services/campaign-service.mjs`, `communication-*`, `src/shared/communication-tenancy.mjs` (`assertGymRecipients` throws `TENANT_ISOLATION`) | live (push on) *(memory)*; WhatsApp connector dormant |
| Challenges, groups, leaderboards | `challenge-service.mjs`, `social-service.mjs` | live |
| Training plans, programmes, trainer engagement | `src/services/training/`, `trainer-*` | live; programmes catalogue flag off |
| Loyalty / FitFlex Rewards | `src/shared/loyalty-rules.mjs`, `db/migrations/20270309090000-loyalty-foundation.cjs` | **RC only**, dormant (M1) |
| Marketplace / shop, vendor tools | `shop-service.mjs`, `vendor-*` | live |
| Events / marathons | `events-*` | live (portal) *(memory)* |
| Corporate wellness (B2B) | `b2b-*` services and tables | live |
| Hotel partnerships | no code; canon only mentions hotels as an acquisition channel (`canon/03-market-intelligence/personas-and-segments.md`) | **Proposed only** |
| Partner plans, features/limits, overrides | `src/shared/partner-plans.mjs`, `db/migrations/20270220090000-partner-plans-foundation.cjs` | Merged (main), `PARTNER_PLANS` off |
| Commercial management (cohorts, arrangements, gym billing owner, two-person approval) | `db/migrations/20270221090000-partner-commercial-management.cjs` | Merged (main), off |
| Partner billing, invoices, lifecycle | `20270223090000-partner-billing.cjs`, `partner-billing-service.mjs` | Merged (main), off, TEST documents only |
| Add-ons | `src/shared/partner-addons.mjs`, `20270224…`, `20270225…` | Merged (main), off |
| Usage metering, costs, observation (P4c–P5b.1) | `20270226090100-partner-usage-p4c.cjs` … | **RC only**, off; Release 2 PRs functions#435 / portal#341 held |
| Entitlement enforcement | `partnerPlansEnforceMode()` — capped at shadow; "nothing reads them to refuse a request" (`partner-plans.mjs` header) | Not enforced anywhere |
| Gym settlement engine, trainer & vendor statements | `settlement-*`, `trainer-settlement-service.mjs`, `vendor-settlement-service.mjs` | live; payouts manual; gym settlement job shadow *(memory)* |
| AzamPay | `src/integrations/payments`, `PAYMENTS_AZAMPAY.md` | live in sandbox *(memory)* |

## 6. Presentation, branding and i18n

| Capability | Evidence | Status |
|---|---|---|
| Gym logo + hero photo owned by the partner | portal `app/owner/brand-media/page.tsx` (`NEXT_PUBLIC_PARTNER_OWN_MEDIA`), backend `partner-media-service.mjs`, `20270125090000-partner-media.cjs` | Merged (main); flags partly on *(memory)* |
| Public web gym page `/g` (whitelisted fields, signed QR, rate limited, `noindex`) | `src/services/web-gym-profile-service.mjs`, portal `app/g/page.tsx`, headers in `firebase.json` | live *(memory)* |
| Member web portal `/m` (gyms, passes, check-in, events, orders, trainers) | portal `app/m/*` (`NEXT_PUBLIC_MEMBER_PORTAL`) | Merged (main), dormant *(memory)* |
| Portal PWA manifest + service worker | `public/manifest.webmanifest`, `public/sw.js` | present (FitFlex branding) |
| Flutter web manifest | `fitflexmobile/web/manifest.json` (`"name": "fitflexmobile"`, `theme_color #183151`) | present, un-branded placeholder name |
| Mobile design tokens | `lib/shared/design_tokens.dart`: `class FFTokens` with 162 `static const` values; **3,851 `FFTokens.*` references in 298 files**; 87 raw `Color(0x…)` literals outside the tokens file; 515 `colorScheme.` references | Compile-time constants |
| Brand-name literals in mobile | 27 `'FitFlex'` string literals in `lib/` | hard-coded |
| Feature switches in mobile | `String/bool.fromEnvironment` (`API_BASE`, `GYM_CUSTOM_PASSES`, `EVENTS_DISCOVERY`, `PHOTO_HERO_UI`, `PARTNER_MEDIA_UI`, …) | build-time defines |
| i18n | mobile `lib/shared/i18n.dart` (17,633 lines, EN + SW maps); portal `lib/i18n`; server texts e.g. `gym-pass-texts.mjs`, `notification-texts.mjs` | live; Swahili pending native review *(memory)* |
| Product analytics / crash reporting SDKs | not in `pubspec.yaml` (no `firebase_analytics`, `firebase_crashlytics`) | **Absent** |
| Deep links | `android/app/src/main/AndroidManifest.xml` App Links on `fitflex-af-app.web.app` (`/friend-invite/`, `/event-claim/`); no iOS associated-domains entitlements file found | Android only |

**Finding A-5.** Runtime re-branding of the Flutter app is **not** possible today: colours are `static const` and referenced directly 3,851 times. Any branded experience (in-app, web or native) first needs a token indirection layer (e.g. a `ThemeExtension` with FitFlex defaults). This is the largest single mobile engineering item and touches the open design-system PR fitflex-mobile#313.

**Finding A-6.** Native white-labelling has no scaffolding: one application id per platform, one Xcode scheme, no Android `productFlavors`, one Firebase project, one Play upload key secret.

## 7. Open and unmerged work that FBS depends on or must not collide with

| Item | Where | Why it matters to FBS |
|---|---|---|
| Gym directory Phases 1–2 (four gym states, commerce gate, claims) | RC only (functions, portal) | FBS-1 "verified tenant" rules build on it |
| Identity V2 / org-authz enforcement | main, off; 24 legacy guard sites left | FBS-1 isolation relies on it |
| Partner monetisation P4c–P5c, Release 2 (functions#435, portal#341 "DO NOT MERGE") | RC only / open PRs | FBS-5 entitlements and billing extend it |
| Loyalty M1 (functions#447) | RC only | My Gym rewards tile |
| Design System v1.0 (fitflex-mobile#313, base `main`, open) | open PR | overlaps the mobile token refactor; must be sequenced, not duplicated |
| Identity plan doc (parent #9) | open PR | background for tenancy roles |
| Promotion PRs functions#456, portal#359, mobile#353 | open into `main` | unrelated; avoid editing the same files |

## 8. Current-state architecture summary

```mermaid
flowchart TB
  P[Person] -->|has personas| U1[User: member]
  P --> U2[User: gym_operator<br/>gymIds = g1, g2]
  P --> U3[User: gym_staff<br/>gymIds + aclPermissions]
  U2 -. derived .-> OM1[OrgMembership owner @g1]
  U2 -. derived .-> OM2[OrgMembership owner @g2]
  U3 -. derived .-> OM3[OrgMembership staff @g1]
  U1 -->|direct_sub homeGymId=g1| S1[Subscription]
  U1 -->|platform_pass| S2[Subscription]
  S1 -. derived .-> OM4[OrgMembership member @g1]
  G1[Gym g1] --- OM1 & OM3 & OM4
  G2[Gym g2] --- OM2
  BA[PartnerBillingAccount<br/>subjectType gym_owner] --> PS[PartnerSubscription → PlanVersion<br/>features/limits]
  U2 --> BA
  B2B[B2BOrganization<br/>corporate sponsor] --> BEN[B2BBeneficiary] --> U1
```

No node in this graph represents a gym *business* (organisation/brand) independent of the owner's login. That is the central structural gap.
