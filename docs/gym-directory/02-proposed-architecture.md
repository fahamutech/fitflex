# Gym Directory & Ownership Claiming — 02 Proposed architecture

Phase 0. 2026-12-13. Everything in this file is **RECOMMENDATION** unless tagged CONFIRMED.

## 1. Options considered

| Option | Idea | Verdict |
|---|---|---|
| **A. Extend the existing `Gym` table** with separate state fields, add claim/demand/edit tables, add one central "may this gym transact?" gate | One gym entity from first listing to active partner; ids, history and relationships preserved; reuses discovery, moderation, KYC storage, audit | **Recommended** |
| B. Separate `DirectoryListing` table; copy into `Gym` when a gym converts | Keeps `Gym` untouched and old apps safe by construction | Rejected: two entities for one business (breaks "avoid duplicate entities" and "preserve identifiers"); conversion copies and re-points every reference; search must merge two sources |
| C. Generic `Business`/`Provider` table now, gyms as one type | Ready for trainers' studios, physios, pools… | Rejected for now: rebuilds the core entity that 19 foreign keys and most services use. Instead, design the **new** tables (claims, demand, edits, sources) with `entityType` + `entityId`, so they serve future provider types without touching `Gym` |
| D. Store listings as `Gym` rows with `status='inactive'` and no other change | Smallest change | Rejected: `inactive` already means something; check-in ignores status (00 R-05); listings would still be in some lists; no claim lifecycle |

Why A is safe: the data model **already** allows a gym without an owner (CONFIRMED, 00 §2.2). The risk is behavioural, and it is closed by (1) keeping listings out of the endpoints old apps use, (2) one gate in front of every commercial action, and (3) a database trigger as the last line of defence.

## 2. One combined status or separate fields?

**Separate fields.** The requested states mix four independent questions. A gym can be *claimed* and *temporarily closed*; *active partner* and *hidden* by moderation; *unclaimed* and *permanently closed*. One status column would need a value for every combination and every service would have to know them all.

| Dimension | Field (new, on `Gym`) | Values | Who sets it |
|---|---|---|---|
| **Ownership** | `ownershipStatus` | `unclaimed`, `claim_pending`, `claimed`, `disputed` | Claim workflow (derived from `ListingClaim`, stored for fast filtering) |
| **Commercial** | `partnerStatus` | `none`, `onboarding`, `active`, `suspended` | Activation workflow / admin |
| **Listing visibility** | `listingStatus` | `draft`, `published`, `unlisted` | Admin (owner may request) |
| **Operating** | `operatingStatus` | `open`, `temporarily_closed`, `permanently_closed` | Admin or claimed owner |

Plus, unchanged and still applying on top:

- **Moderation** (`ModerationState`: `pending/approved/rejected/suspended/hidden`) — safety takedowns, CONFIRMED existing.
- **Legacy `Gym.status`** (`active/inactive/suspended`) — kept for every existing reader. Rule: `status = 'active'` **only** when `partnerStatus = 'active'`; every directory-only gym gets `status = 'listed'` (a new value). Because most existing commercial paths already require `status === 'active'` (`subscription-service.mjs:106`, `gym-pass-service.mjs:267,320`, `trainer-service.mjs:358`, `web-checkin-service.mjs:54`, `gym-service.mjs:172`), this alone blocks them for listings — a second, independent layer under the new gate.

The business lifecycle in the request maps like this:

| Request's state | ownershipStatus | partnerStatus | legacy status |
|---|---|---|---|
| A. Unclaimed | `unclaimed` | `none` | `listed` |
| B. Claim pending | `claim_pending` | `none` | `listed` |
| C. Claimed | `claimed` | `none` → `onboarding` | `listed` |
| D. Active partner | `claimed` | `active` | `active` |
| Rejected claim | back to `unclaimed` (claim row keeps `rejected`) | unchanged | unchanged |
| Disputed ownership | `disputed` | unchanged; **commerce paused** if it was active (decision 07 Q-11) | |
| Suspended business | any | `suspended` | `suspended` |
| Hidden listing | any | any | `listingStatus = unlisted` or moderation `hidden` |
| Temporarily / permanently closed | any | any (`permanently_closed` forces commerce off) | |

**Existing gyms** migrate to `ownershipStatus = claimed` if they have an owner, else `unclaimed`… **but `partnerStatus = 'active'` for all of them**, so nothing about today's behaviour changes (see 03). The legacy ownerless-but-active gyms (if any) are listed for an admin decision rather than switched off.

## 3. The commerce gate (the heart of the change)

A new module `src/services/gym-commerce-gate.mjs`:

```
canTransact(gym, purpose) → { ok: true } | { ok: false, reason }
purpose ∈ checkin | entrance_qr | direct_plan | gym_pass | trainer_pass | trainer_apply | b2b_access | promotion | review | hotel_guest_pass (future)
```

`ok` only when **all** hold: `partnerStatus = 'active'`; `operatingStatus != 'permanently_closed'` (temporarily closed blocks check-in only); `ownershipStatus != 'disputed'` (if 07 Q-11 says so); not moderation-suspended; and the **existing** KYC rule (`partnerGate.isGymOperational`) — except that "no owner account" now means **not** operational for any gym that is not `active` (fixes `partner-gate.mjs:90`; existing partner gyms with no owner keep today's behaviour until an admin decides, 07 Q-09).

Wire it into every path in 00 §5 (T1–T13). One place to read, one spec file to prove it. Behind `GYM_COMMERCE_GATE` with three modes: `off` (today), `shadow` (decide and log disagreements, never refuse — same pattern as `V2_ORG_AUTHZ=shadow`, `src/shared/feature-flags.mjs`), `enforce`.

Refusals use one new error code `gym_not_partner` (409), with English and Swahili text from `notification-texts` style tables (Swahili marked for native review). Old apps show their generic error.

## 4. Database-level enforcement

There is no row-level security and the backend is the only database client (CONFIRMED). The database layer that fits this codebase is **triggers**, as already used for the audit log and settlement voids:

- `BEFORE INSERT` on `Checkin`: refuse when the gym's `partnerStatus <> 'active'`.
- `BEFORE INSERT` on `Subscription` when `homeGymId` is set, on gym-pass purchases, and on trainer passes: same rule.
- `CHECK` constraints on the four new status columns; a `CHECK` that `status = 'active'` implies `partnerStatus = 'active'`.
- Partial unique index: at most one `ListingClaim` per gym in `approved` state unless co-ownership is allowed (07 Q-07); one open claim per (gym, claimant).

Triggers are added **after** the gate has run in shadow mode and the data migration has set every existing gym to `active`, so they cannot block a live partner.

## 5. New data (detail in 03)

| Table | Purpose | Generic? |
|---|---|---|
| Columns on `Gym` | the four states; `slug` (unique, for URLs); `publicPhone`, `publicEmail`, `website`, `socialLinks`; `districtId` (→ `GeoArea`) + `neighbourhood` text; `infoSource`, `infoSourceNote`, `infoVerifiedAt`, `infoVerifiedBy`; `createdVia` (`admin/owner/import`); `nameKey` (normalised name for duplicate checks); `mergedIntoId` | Gym only |
| `ListingClaim` + `ListingClaimEvent` | claims, history | `entityType/entityId` |
| `ClaimEvidence` | evidence files; same private storage and file helpers as KYC (`src/infra/document-file.mjs`) | generic |
| `ListingDemand` | "Request this gym on FitFlex", interests, notify opt-in | generic |
| `ListingFeedback` | suggest an edit / report incorrect info, review state | generic |
| `ListingImportBatch` + `ListingImportRow` | CSV/Excel import with dry run (pattern of the vendor import, `src/services/vendor-import-*`) | generic |
| `GeoArea` rows | districts / neighbourhoods (data, admin-added) | existing table |

Listing history: `AuditLog` (append-only, CONFIRMED) for every create/edit/publish/hide/merge/claim decision; no new history table.

## 6. APIs (all new routes; no existing signature changes)

Public (no sign-in; rate-limited; behind `GYM_DIRECTORY_PUBLIC`):

| Route | Returns |
|---|---|
| `GET /directory/gyms?q&regionId&districtId&lat&lng&maxDistanceKm&sort&cursor` | Published listings **and** active partners, each with `kind: 'listing' | 'partner'` and a thumbnail only (no base64 galleries) |
| `GET /directory/gyms/:slug` | Public profile; for a listing: contact, hours, amenities, description, authorised images, `claimable` |
| `GET /directory/areas` | Regions / districts with counts |
| `GET /directory/export` | Compact feed for the website build (published only) |

Member (signed in): `POST /me/directory/gyms/:id/request` (demand + interests + notify), `DELETE` to withdraw; `POST /me/directory/gyms/:id/feedback` (edit/report). Favourites and share reuse existing routes.

Claimant (signed-in `gym_operator`, `GYM_CLAIMS`): `GET /owner/claimable-gyms?q`, `POST /owner/gym-claims`, `GET /owner/gym-claims`, `POST /owner/gym-claims/:id/evidence`, `POST /owner/gym-claims/:id/respond`, `POST /owner/gym-claims/:id/withdraw`. `POST /gym-owner/register` gains an **optional** `claimGymId` (additive — the old body still works and still creates gyms).

Admin (`GYM_DIRECTORY`, new ACL scope `directory`): listing CRUD with `listingStatus`; `POST /admin/directory/gyms/:id/publish|unpublish`; `GET /admin/directory/duplicates`; `POST /admin/directory/gyms/:id/merge`; claims queue (`GET /admin/gym-claims`, `…/:id/approve|reject|request-info|dispute|resolve`); `GET /admin/directory/demand` (aggregated); feedback queue; imports (`POST /admin/directory/imports` dry run → `…/:id/commit`); `GET /admin/directory/conversion`; `POST /admin/directory/gyms/:id/activate` (claimed → active partner, checks KYC + onboarding).

Existing routes: `GET /gyms`, `GET /gyms/:id`, `GET /discover/gyms` filter to `partnerStatus = 'active'` (identical output today because every existing gym is active). New app builds may call `GET /discover/gyms?include=listings` (additive parameter).

## 7. Claiming and activation flow

```
Owner finds gym (app / web / registration search)
  → POST claim (role, relationship, verified phone/email, evidence)     ownership: claim_pending
  → admin queue: approve | reject (reason) | request info | mark disputed
       approve → User.gymIds += gym, OrgMembership(owner, active), audit   ownership: claimed
  → owner completes existing KYC case + gym profile + agreements (partner terms)
  → admin "activate" (needs KYC approved, site visit if required, tier vetted, payout account)
       → partnerStatus active, legacy status active, commission/rates set by admin
```

Verification evidence options (owner to choose, 07 Q-05): code sent to the **listing's public phone** (strongest, free via existing SMS), email at the gym's domain, business licence naming the premises, utility bill / lease, site visit (existing `recordSiteVisit`). Claims never grant access until approved; the claimant sees only claim status.

## 8. Clients

- **Mobile**: new listing card/detail (no plans, no subscribe, no scan; shows "Not on FitFlex yet", directions, call, share, favourite, request, suggest edit, report, claim). New builds call `include=listings`; old builds never see listings. Owner registration gains "Find your gym" step. Feature flag following the existing pattern (`lib/shared/gym_passes/gym_passes_flag.dart`).
- **Portal**: admin directory section (list, editor without prices, duplicates, imports, claims, disputes, demand, feedback, conversion); owner claim screens; member `/m/gyms` shows listings when the flag is on.
- **Website**: a "Find a gym" section generated **at build time** by `fitflex-website/build.mjs` from `GET /directory/export`: `/gyms/`, `/gyms/<region>/<district>/`, `/gyms/<slug>/` (+ `/sw/` twins), in the sitemap, with schema.org `ExerciseGym` data and a clear "Directory listing — not a FitFlex partner yet" label. A list/map view uses Leaflet with OSM tiles (already used). Rebuild on a schedule or by hand — **a scheduled rebuild is a CI/CD change that needs owner approval** (engineering rule 8).
  Alternatives: portal static export with `generateStaticParams` (also build-time, but couples the portal deploy to data); client-side pages (cheap, poor SEO); a server-rendered function (more infrastructure). Build-time website pages are the cheapest SEO-friendly option.

## 9. Feature flags and rollout

See 04 §3. Summary: `GYM_COMMERCE_GATE` (off → shadow → enforce) ships first and alone; then `GYM_DIRECTORY` (admin tools), `GYM_DIRECTORY_PUBLIC`, `GYM_CLAIMS`, `GYM_DEMAND`; portal `NEXT_PUBLIC_GYM_DIRECTORY`, `NEXT_PUBLIC_GYM_CLAIMS`; mobile equivalents; website section built only when its config switch is on. All dormant by default (CLAUDE.md rule 4).

## 10. Future provider types

Claims, evidence, demand, feedback and imports are keyed `entityType + entityId` and the gate takes a `purpose`. A future "studio", "pool" or "physio" type adds an `entityType` and its own commerce gate; nothing in this design needs to be rebuilt. Moving `Gym` itself into a generic provider table is **not** recommended now.

## 11. Dependencies and cost

No new packages, no paid services. Uses Postgres, existing SMS (Beem) for claim codes, existing private storage, Leaflet/`flutter_map` with OSM tiles. ASSUMPTION: OpenStreetMap's public tile and Nominatim servers have fair-use limits; a public directory with real traffic may exceed them and need a tile provider later (a cost decision, 07 Q-17).
