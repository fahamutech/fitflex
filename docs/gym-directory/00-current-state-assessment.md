# Gym Directory & Ownership Claiming — 00 Current-state assessment

Phase 0, read-only. Written 2026-12-13.

## How to read this pack

| Tag | Meaning |
|---|---|
| **CONFIRMED** | Read in the code at the commits below. File and line given. |
| **ASSUMPTION** | Not proven in code; stated so a decision can be made. |
| **RECOMMENDATION** | Proposal. Nothing here is built. |

Code inspected (all on `release-candidate`, read through `git archive`, no checkout switched, nothing run):

| Repo | Commit | Notes |
|---|---|---|
| `fitflex-functions` | `60ec4e4` (RC) | 108 route files in `functions/`, 999 routes, 173 migrations |
| `fitflex-portal` | `b92c93c` (RC) | Next.js 15, `output: 'export'` (static) |
| `fitflexmobile` | `ddb484e` (RC) | Flutter, app version 1.0.5+2 |
| `fitflex-website/` (folder in this repo) | working tree | Static site built by `build.mjs` |

Nothing was executed against any database. No migration, test, build or deploy was run.

---

## 1. Technology stack (CONFIRMED)

| Layer | What | Where |
|---|---|---|
| Backend | Node.js ESM services on BFast functions; one exported object per route (`{ method, path, onGuard, onRequest }`) | `fitflex-functions/functions/*.mjs`, services in `src/services/`, wiring in `src/bootstrap/services.mjs` |
| Database | PostgreSQL through Knex; migrations are `.cjs` in `db/migrations/` | `src/infra/knex-store.mjs` |
| Data access | A `collection(name)` API over Knex. Some tables are **primed in memory** (synchronous `find`/`filter`); `Gym` is one of them ("small catalogue, frequently accessed") | `src/infra/knex-store.mjs:45`, `:202` |
| Identity | Firebase proves identity only; roles and state live in Postgres (`User.userType`, Identity V2 `Person`/`OrgMembership`) | `src/auth/*` |
| Access control | **In the backend only** (`requireAuth`, `requireAcl`, `requireGymAcl` guards). There is **no Postgres row-level security** and no `CREATE POLICY` in any migration. The database's own triggers protect AuditLog (append-only), settlement voids and event ledgers | `src/auth/jwt.mjs:130`; `db/migrations/20270202090000-audit-log-append-only*`, `20261216090000-settlement-void-request.cjs:23` |
| Payments | AzamPay only | `functions/mobile-money.mjs` |
| Admin / partner / member web | Next.js 15 static export on Firebase Hosting; maps via Leaflet + OpenStreetMap tiles; address search via OSM Nominatim | `fitflex-portal/next.config.*:4`, `src/components/location-picker.tsx:54`, `:91` |
| Mobile | Flutter; maps `flutter_map` (OSM tiles), `geolocator`, `url_launcher`, `share_plus` | `fitflexmobile/pubspec.yaml` |
| Public website | Plain HTML + a Node build script, bilingual (`/sw/` twins), sitemap; lead forms POST to a Supabase Edge Function `website-lead` | `fitflex-website/README.md`, `site.config.json` (`forms.endpoint`), `fitflex-website/supabase/functions/website-lead` |

> Note for the owner: CLAUDE.md says nothing but SMS used Supabase. The website's lead form endpoint (`fitflex-website/site.config.json` → `forms.endpoint`) and its `supabase/` folder still point at Supabase. Not part of this feature, but the directory's "request this gym" form must not copy that pattern without a decision (see 07, Q-19).

---

## 2. The gym data model today (CONFIRMED)

### 2.1 `Gym` table

Created in `db/migrations/20260805120000_init_schema.cjs:41-71`, extended later:

| Column | Added by | Notes |
|---|---|---|
| `id` text PK | init | Generated as `gym_` + 8 hex (owner) or **6 hex (admin)** — see §8 risk R-01 |
| `name`, `location` (free text), `tier` (**NOT NULL**) | init | `tier` ∈ `online, standard, midtier, premium, luxury_executive` (`src/shared/constants.mjs:19`) |
| `venueType`, `accessMode`, `operatingHours` jsonb | init | |
| `perVisitRate`, `ratePerDay`, `ratePerWeek`, `ratePerMonth`, `commissionRate` (default 12) | init | Gym's own prices — these drive direct subscriptions |
| `status` text, default `'active'` | init | Values used in code: `active`, `inactive`, `suspended`, legacy `pending_verification` (portal options at `fitflex-portal/app/admin/gyms/page.tsx:25-29`; migration `20261116090000-active-unverified-partners.cjs:22`) |
| `images`, `thumbnails` text[] | init | Stored as **base64 data URIs** in the row (`src/services/gym-service.mjs:115-120` comment) |
| `coordinates` jsonb `{lat,lng}` | init | No PostGIS; distance worked out in JavaScript |
| `amenities`, `equipment` text[] | init | |
| `paymentBank`, `paymentNumber`, `paymentNotes`, `tinNumber` | init | Payout/tax; admin-only |
| `verified`, `classes`, `trainerPass` | `20260807100000_app_issues_fixes.cjs` | |
| `homepageVisible`, `homepagePriority` | `20260905100000-homepage-listing-controls.cjs` | Listing controls |
| `rating`, `reviewCount` | `20260922120000-gym-trainer-reviews.cjs` | |
| `regionId`, `cityId` → `GeoArea` | `20261126090000-moderation-promotion.cjs` | Filled best-effort from free-text `location` |
| `payoutOwnerId` → `User` (nullable) | `20270123090000-gym-payout-owner.cjs` | Who is paid when several owners share a gym |

**There is no public contact phone, email, website, district/neighbourhood field, information source, verification date, or "created by" on `Gym`.**

### 2.2 How a gym is linked to its owner

**Finding: a gym already exists independently of any owner account.** The link runs the other way, from the user to the gym:

- `User.gymId` (text) and `User.gymIds` (text[]) on the owner's `User` row, `userType = 'gym_operator'` (`20260805120000_init_schema.cjs:29-30`). No foreign key.
- `Gym.payoutOwnerId` (optional) names one of those owners for payouts.
- Identity V2 `OrgMembership` (`db/migrations/20261105090000-org-membership.cjs`) has `orgType='gym'`, roles `owner | staff | trainer | member`, statuses including `requested`, `invited`, `active`. It is **derived from `User.gymIds`**, which remains the source of truth (header comment, lines 12-15).
- KYC (`PartnerKycCase`, `20261010090000-partner-kyc.cjs`) belongs to the **owner user**, not the gym. Per-gym items (location, profile, tier, site visit) hang off the case with `gymId` (`PartnerDocument.gymId`, `PartnerCheck.targetId`).

Consequence: an admin can already create a gym with no owner (`POST /admin/gyms`, `functions/gyms.mjs:63` → `gymService.upsert`, `src/services/gym-service.mjs:194`) and later attach an owner by editing the owner's `gymIds` (`POST /admin/gym-owners`, `src/services/admin-owner-service.mjs:58-99`). **No dummy users are needed — the data model already supports an ownerless gym.** What is missing is everything that should stop an ownerless gym from transacting.

### 2.3 Related tables that reference `Gym`

19 foreign keys point at `Gym` (count from `db/migrations`). The ones in the init schema **cascade on delete**: `Checkin.gymId`, `Invoice.gymId`, `GymPayout.gymId`, `TrainerProfileGym.gymId`, `TrainerBooking.gymId` (`20260805120000_init_schema.cjs:116,135,158,201,211`). Others: communications (6), `OrgMembership`, gym custom passes, settlement configuration, KYC documents (`SET NULL`), gym member sharing, workouts, activity goals, identity invitations.

---

## 3. Registration, onboarding, approval and verification today (CONFIRMED)

| Flow | Where | What it does |
|---|---|---|
| Owner self-registration | `POST /gym-owner/register` (`functions/owner-gyms.mjs:19`) → `registerOwner` (`src/services/owner-gym-service.mjs:84-137`); app screen `fitflexmobile/lib/screens/owner/owner_registration_page.dart:192` | Requires **at least one gym** (`at_least_one_gym_required`, line 86). **Always creates new gym rows** ("Always a new gym: an id sent by the caller could name someone else's", line 108). No search of existing gyms, no duplicate check. |
| Owner adds a gym | `POST /owner/gyms` → `createGym` (`owner-gym-service.mjs:198-212`) | New row, status `active` at once (`newGymStatus`, line 47) |
| Admin creates/edits a gym | `POST /admin/gyms` (`functions/gyms.mjs:63`) → `gymService.upsert` | Defaults from the portal form: `ratePerDay 5000`, `ratePerWeek 25000`, `ratePerMonth 80000`, `commissionRate 12`, `status active` (`fitflex-portal/app/admin/gyms/page.tsx:31-38`) |
| Admin links owner ↔ gym | `POST /admin/gym-owners` (`functions/admin-owners.mjs:17`) | Overwrites the owner's `gymIds`. No evidence captured, no claim record — just an audit row `gym_owner_updated` |
| KYC / KYB | `src/services/partner-kyc-service.mjs`; requirements in `src/shared/partner-kyc-requirements.mjs` (gym owner = tier 3: owner ID, business registration, TIN, business licence; per-gym location, profile, tier vetting, site visit) | Admin reviews documents, records site visits (`recordSiteVisit`, line 592), decides the case |
| Enforcement ("partner gate") | `src/services/partner-gate.mjs` | Partners created after `2026-09-28T06:00Z` are operational only after KYC approval; earlier partners are **exempt** (line 30, `exempt()` lines 57-62). A gym is operational **when any of its owners is**, and **"a gym with no owner account is left alone"** — i.e. treated as operational (lines 86-93) |
| Listing moderation | `ModerationState` (`20261126090000-moderation-promotion.cjs`), `src/services/moderation-gate.mjs` | Statuses `pending, approved, rejected, suspended, hidden`; "no row = approved"; blocking statuses keep a gym out of every public list |
| Role approvals | `functions/admin-approvals.mjs` | Generic role-approval queue |

---

## 4. Discovery, search, filters, location and maps today (CONFIRMED)

| Surface | Where | Behaviour |
|---|---|---|
| Full gym list | `GET /gyms` (`functions/gyms.mjs:21-37`) | **Open to the world.** Every gym with `status='active'` and `homepageVisible !== false`, minus moderation-blocked, with KYC badge; verified first. Returns **all photos** (comment lines 24-29: the app fetches this once and reuses it) |
| One gym | `GET /gyms/:id` (`functions/gyms.mjs:40-48`) | Public fields only (`PUBLIC_GYM_FIELDS`, `src/services/gym-service.mjs:17-22`). **Does not check `status`** — an inactive gym is still served by id |
| Ranked discovery | `GET /discover/gyms` (`functions/discover.mjs:41`) → `src/services/discovery-service.mjs` | Search text, tier, verified, distance (`maxDistanceKm`), sorts (`relevance, distance, rating, popularity, name`), promotions. Loads from `gymService.listActiveAsync()` (line 53) |
| Areas | `GeoArea` country > region > city > district; seeded with Dar, Zanzibar (+ Stone Town district), Arusha, Dodoma, Mwanza (`20261126090000-moderation-promotion.cjs:26-39`) | Used for promotion targeting. No neighbourhood level; districts barely seeded |
| Public gym web page | `/g` in the portal (`fitflex-portal/app/g/page.tsx`) → `POST /public/gyms/resolve` (`functions/web-gym-profile.mjs:40`) | Reached **only through a signed gym QR** (`extractQrPayload`, `src/services/web-gym-profile-service.mjs:39-51`). Not a crawlable, shareable URL |
| Member web | `/m/gyms` (`fitflex-portal/app/m/gyms/page.tsx`) | Signed-in members; filters by pass coverage client-side |
| Mobile list | `member_shell.dart:407` calls `GET /gyms`; `member_gyms_tab.dart:61` calls `/discover/gyms` with location (`Geolocator`, line 110-120) | Tier coverage worked out **on the phone** from `gym.tier` (`lib/shared/pass_gyms.dart`: "Only active gyms are ever listed, so a member never sees a gym they cannot actually check in at") |
| Gym detail (mobile) | `lib/screens/member/member_gym_detail_page.dart` | Plans section and **Subscribe** button built from the gym's own rates (lines 57-75, 205-210, 330-335); directions (`openMapDirections`, line 356); reviews |
| Favourites | `PUT /me/favorites/gyms/:gymId` (`functions/favorites.mjs:16`) → `src/services/favorite-service.mjs:13-21` | Any existing gym id; hidden only if `status='inactive'` |
| Website | `fitflex-website/` | **No gym directory.** README: "Phase 2 (Find a gym area pages and trainer profiles) is intentionally not built: those pages need a public gym API **and each gym's written consent**." The "For gyms" page promises: "You appear in the app for members nearby, **only after you've approved your listing**" (`src/pages/partners-gyms.html:70`) |

---

## 5. Everything that would let an ownerless gym transact today (CONFIRMED)

The decisive question for this project is not "what breaks when a gym has no owner" — almost nothing crashes — but **"what still works when it should not"**. Each line below is a path that would accept an unclaimed listing if it were stored as a normal `active` gym.

| # | Path | Route | Code | Why it would let a directory listing through |
|---|---|---|---|---|
| T1 | FitFlex Pass check-in (QR scan) | `POST /me/checkins/scan` (`functions/checkins.mjs:21`) | `src/services/check-in-service.mjs:165-208` | Finds the gym (line 168) but **never checks `gym.status`**; the KYC gate `gymOpenToPass` → `partnerGate.isGymOperational` returns **true when the gym has no owner** (`partner-gate.mjs:90`) |
| T2 | Gym entrance QR | `GET /admin/gyms/:gymId/entrance-qr` (`functions/checkins.mjs:43`) | | An admin can print a working entrance QR for any gym |
| T3 | Operator check-in / verify | `POST /operator/checkins`, `/operator/verify-qr` | `src/services/operator-service.mjs:100` | Needs an operator, so blocked in practice for ownerless gyms; same `gymOpenToPass` hole if an admin-created staff account exists |
| T4 | Browser check-in from `/g` | `POST /me/web-checkins` (`functions/web-checkin.mjs:128`) | `src/services/web-checkin-service.mjs:54`; `web-gym-profile-service.mjs:172-178` | Same `isGymOperational` → true |
| T5 | Direct gym subscription (daily/weekly/monthly) | `POST /me/subscribe` (`functions/subscriptions.mjs:17`) | `src/services/subscription-service.mjs:101-112` | Only checks `status === 'active'` and that the gym has a price. **The admin form pre-fills prices** (5,000 / 25,000 / 80,000 TZS) |
| T6 | Gym custom pass plans | `GET /gyms/:id/pass-plans`, `POST /me/gym-pass-purchases` | `src/services/gym-pass-service.mjs:265-268`, `:318-320` | Plans are created by owners only, so empty in practice; status check only |
| T7 | Trainer applies to the gym | `POST /trainer/gyms/:gymId/apply` (`functions/trainers.mjs:102`) | `src/services/trainer-service.mjs:353-358` | Checks `status='active'` only; the request then waits forever (no owner to approve) |
| T8 | Trainer pass / member plan at a gym | `POST /trainer/gyms/:gymId/trainer-pass` (`functions/trainer-engagements.mjs:125`), `POST /trainer/gyms/:gymId/member-plan` (`functions/trainer-passes.mjs:42`) | `subscription-service.mjs:234` (reuses `subscribeDirect`) | Same as T5 |
| T9 | Corporate / insurer programmes | B2B benefit `gym_access` by `gymIds` **or `gymTiers`** (`src/shared/b2b-programs.mjs:58`) | | A tier-based benefit covers every gym of that tier, including listings |
| T10 | Pass "which gyms" lists | `fitflexmobile/lib/shared/pass_gyms.dart`; portal `app/m/gyms/page.tsx` `COVERS` table | | Worked out **on the client** from `GET /gyms` + `tier`. A listing with a tier would be shown as "your pass opens this gym" |
| T11 | Reviews | `GET /me/gyms/:id/can-review` (`functions/gym-reviews.mjs:69`) | `src/services/gym-review-service.mjs:49-55` | Needs a check-in or direct subscription — safe **only if** T1/T5 are closed |
| T12 | Promotions | `src/shared/promotion-rules.mjs:45`; `src/services/promotion-entities.mjs:14` (`ownerUserId: () => null` for gyms) | | Gyms are promotable without an owner check |
| T13 | Settlement / payouts | `src/shared/settlement-engine.mjs`; `src/services/gym-payout-owner.mjs:43` | | Driven by check-ins, so safe if T1/T4 are closed. Payout already refuses `no_owner_account` |

Hotel partnerships: **no hotel code exists** (`grep -i hotel` finds nothing in `src/`, `functions/`, `db/`). Insurance exists only as a B2B organisation type (`src/shared/b2b.mjs:9`, `corporate-constants.mjs:12`, programme type `insurance_wellness`), so it goes through T9.

---

## 6. Services, jobs and triggers that assume a gym has an owner (CONFIRMED)

Most code **reads** owners defensively and simply finds none:

| Area | Code | Behaviour with no owner |
|---|---|---|
| KYC badge | `partner-gate.mjs:111-118` (`badgeGyms`) | Badge = stored `Gym.verified` flag. An admin-created listing would show **Verified** if the admin ticks it |
| Partner notifications | `src/services/partner-notifier.mjs:36` | Looks up `gym_operator`/`gym_staff` for the gym; none → nothing sent |
| Payout owner | `src/services/gym-payout-owner.mjs:43` | `no_owner_account` — already handled |
| KYC site visit | `partner-kyc-service.mjs:592-595` | Looks for the owner; needs one to record against |
| Communications | `src/services/communication-access.mjs`, `functions/communications.mjs` | Owner-sent messages need an owner; FitFlex (`platform`) messages do not |
| Finance gym usage | `src/services/finance-service.mjs:16`, `:172` | Lists **every** gym, so listings appear as zero-usage rows |
| Admin analytics | `src/services/analytics-service.mjs:62` | Reads all gyms for names only — safe |
| Segments | `src/services/segment-service.mjs:316` | Reads every gym's location — listings would join location segments |
| Scheduled jobs | `functions/jobs.mjs` | Renewal reminders, scheduled plans, communications, promotions, webhooks. None iterate gyms by owner |
| DB triggers | settlement void guard, audit-log append-only, events ledgers | None touch `Gym` |
| Admin delete | `gym-service.mjs:208-213` | Refuses when an operator or check-ins exist |
| **Owner delete** | `owner-gym-service.mjs:214-226`; route says "(soft-remove)" (`functions/owner-gyms.mjs:157`) | **Hard-deletes the `Gym` row with no activity check.** Check-ins, invoices, payouts, trainer links **cascade-delete** (§2.3). Pre-existing data-loss risk; becomes worse once FitFlex owns listings that owners later claim. See 01, R-03 |

---

## 7. What already exists that we can reuse (CONFIRMED)

| Need | Reuse |
|---|---|
| Ownerless gym record | `Gym` as it is — no owner column needed |
| Ownership link after approval | `User.gymIds` (source of truth) + `OrgMembership` (role `owner`) + `Gym.payoutOwnerId` |
| Evidence upload and private storage | KYC document pipeline (`PartnerDocument`, private storage, streaming after access checks — `partner-kyc-service.mjs` header lines 17-19) |
| Hide / suspend / restore listing | `ModerationState` + `moderation-gate` + admin moderation routes (`functions/moderation.mjs:56-86`) |
| Audit trail | `AuditLog` (append-only trigger) |
| Ranked search, distance, areas, map | `discovery-service`, `GeoArea`, Leaflet/`flutter_map`, directions (`member_gym_detail_page.dart:356-400`) |
| Photo approval | Partner media (`functions/partner-media.mjs`, `/admin/partner-media/:id/reviewed`) |
| Favourites, share | `favorite-service`; `share_plus` in the app |
| Admin reason capture | `src/shared/admin-reason.mjs` (`checkReason`) |
| Bilingual server strings | `src/shared/notification-texts.mjs`, `web-gym-profile-service.mjs:18-30` (Swahili marked draft) |

---

## 8. Additional risks found while reading (CONFIRMED unless marked)

| Id | Finding | Where |
|---|---|---|
| R-01 | Admin gym ids use **6 hex characters** and `upsert` treats an existing id as an update. With thousands of imported listings, a newly generated id can collide with an existing gym and **silently overwrite it**. (For 5,000 gyms the chance of at least one collision during an import of that size is roughly one in two — ASSUMPTION based on the birthday bound, not measured.) | `src/services/gym-service.mjs:196-199` |
| R-02 | `Gym` rows (including base64 photos) are primed into memory in every function instance; `GET /gyms` sends all of them with all photos. A large directory would grow memory and the app's start-up payload | `knex-store.mjs:202`; `functions/gyms.mjs:24-29` |
| R-03 | Owner "delete gym" is a hard delete with cascades (see §6) | `owner-gym-service.mjs:214-226` |
| R-04 | `GET /gyms/:id` serves inactive gyms by id | `functions/gyms.mjs:40-48` |
| R-05 | Check-in does not look at `Gym.status` at all, so even today a `suspended` or `inactive` gym can take a Pass check-in if a QR exists | `check-in-service.mjs:165-208` |
| R-06 | KYC exemption: an owner account created before 2026-09-28 is exempt. If such an account is linked to a claimed gym, that gym becomes operational without any KYC | `partner-gate.mjs:57-62` |
| R-07 | Owner registration cannot finish without creating a new gym, so a claimant has no path today | `owner-gym-service.mjs:86` |

## 9. Repositories and sources not available

See 07 §C. In short: no separate public-website repo (it is a folder here); no hotel or insurer integration code; no production row counts (deliberately not queried); no BFast platform configuration was read.
