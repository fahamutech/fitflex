# Gym Directory & Ownership Claiming — 03 Database migration plan

Phase 0. 2026-12-13. **Nothing here has been run.** All migrations are RECOMMENDATIONS, written to the codebase's conventions (CONFIRMED): Knex `.cjs` files in `fitflex-functions/db/migrations/`, guarded with `hasColumn`/`hasTable`, additive, with a working `down()`, `CHECK` constraints added through `knex.raw` (as in `20261126090000-moderation-promotion.cjs`), and tested only against the isolated CI database (`FITFLEX_USE_CI_DB=1`, name matching `^fitflex_ci…`).

## Principles

1. **Additive only.** No column is dropped or renamed; no existing value changes meaning.
2. **Existing gyms keep today's behaviour**: every existing row becomes `partnerStatus = 'active'`.
3. **Ids are preserved.** Claiming never creates or re-keys a gym.
4. **Enforcement last.** Triggers that refuse inserts arrive in their own migration, after the gate has run in shadow mode.
5. Each migration is reversible except where noted; a down migration never deletes business rows that existed before.

## M1 — Gym state and directory columns (`2027xxxx-gym-directory-columns.cjs`)

```
ALTER "Gym" ADD
  ownershipStatus  text NOT NULL DEFAULT 'unclaimed'   CHECK IN ('unclaimed','claim_pending','claimed','disputed')
  partnerStatus    text NOT NULL DEFAULT 'active'      CHECK IN ('none','onboarding','active','suspended')
  listingStatus    text NOT NULL DEFAULT 'published'   CHECK IN ('draft','published','unlisted')
  operatingStatus  text NOT NULL DEFAULT 'open'        CHECK IN ('open','temporarily_closed','permanently_closed')
  slug             text UNIQUE NULL
  nameKey          text NULL          -- lower-case, accents/punctuation stripped, "gym/fitness/centre" removed
  publicPhone, publicEmail, website text NULL
  socialLinks      jsonb NULL
  districtId       text NULL → GeoArea(id) ON DELETE SET NULL
  neighbourhood    text NULL
  description      text NULL
  infoSource       text NULL  CHECK IN ('field_visit','owner','phone_call','public_web','partner_referral','import','other')
  infoSourceNote   text NULL
  infoVerifiedAt   timestamptz NULL
  infoVerifiedBy   text NULL → User(id) ON DELETE SET NULL
  createdVia       text NOT NULL DEFAULT 'legacy' CHECK IN ('legacy','admin','owner','import')
  mergedIntoId     text NULL → Gym(id) ON DELETE SET NULL
INDEX (partnerStatus, listingStatus), (ownershipStatus), (nameKey), (districtId)
```

Why the defaults are `partnerStatus='active'` and `listingStatus='published'`: so the column can be added to the live table with **no change** to any existing gym. New listings are created explicitly with `none` / `draft`.

**Backfill in the same migration** (deterministic, read-only on everything except the new columns):

- `ownershipStatus = 'claimed'` where at least one `User` (`userType='gym_operator'`) has the gym in `gymIds` or `gymId`; else stays `unclaimed`.
- `nameKey` from `name`; `slug` = `<nameKey-with-hyphens>-<short id>` (unique by construction).
- `partnerStatus`: `'active'` for all (today's behaviour). Rows with legacy `status='suspended'` → `partnerStatus='suspended'`; `status='inactive'` stays `active` + `listingStatus='unlisted'` (inactive gyms are already hidden from lists).
- `createdVia = 'legacy'`.

Report written to the migration log (counts only, no personal data): gyms by ownership, ownerless-but-active gyms (for admin review, 07 Q-09).

Down: drop the new columns and indexes. Loses directory data entered since; documented.

## M2 — Legacy status value `listed`

No schema change (no constraint on `Gym.status`, CONFIRMED by searching migrations). Code change only: services that write `status` must set `'listed'` when `partnerStatus <> 'active'`. Readers that compare with `'active'` already exclude it. Admin portal labels need the new value.

## M3 — Ids for new gyms

Code change, no migration: new gyms (admin, owner, import) use `gym_` + 12 hex characters, created with **insert** (fail on conflict), never `upsert`. Existing ids unchanged. Fixes 00 R-01.

## M4 — Claims (`2027xxxx-listing-claims.cjs`)

```
ListingClaim
  id text PK, entityType text NOT NULL CHECK IN ('gym'), entityId text NOT NULL
  gymId text NULL → Gym(id) ON DELETE RESTRICT          -- typed FK while only gyms exist
  claimantUserId text NOT NULL → User(id) ON DELETE RESTRICT
  claimantPersonId text NULL → Person(id) ON DELETE SET NULL
  role text NOT NULL CHECK IN ('owner','co_owner','manager')
  relationship text NULL           -- free text, e.g. "director of X Ltd"
  contactPhone, contactEmail text NULL; contactVerifiedAt timestamptz NULL
  status text NOT NULL CHECK IN ('submitted','info_requested','under_review','approved','rejected','withdrawn','disputed','revoked')
  reasonCode text NULL, reasonNote text NULL, partnerNote text NULL
  reviewerId, decidedBy text NULL → User(id) ON DELETE SET NULL; decidedAt timestamptz NULL
  createdAt, updatedAt timestamptz
UNIQUE partial (entityType, entityId, claimantUserId) WHERE status IN ('submitted','info_requested','under_review','disputed')
UNIQUE partial (entityType, entityId) WHERE status = 'approved' AND role = 'owner'   -- one approved principal owner (07 Q-07)
INDEX (status, createdAt)

ListingClaimEvent      append-only (trigger like AuditLog): id, claimId, eventType, actorId, fromStatus, toStatus, note, at
ClaimEvidence          id, claimId, kind ('business_licence','lease_or_bill','photo_at_premises','letter_of_authority','other'),
                       storageProvider, storageKey, fileName, mimeType, sizeBytes, sha256, status ('pending','accepted','rejected'),
                       reviewNote, uploadedBy, reviewedBy, createdAt
```

`ON DELETE RESTRICT` on gym and claimant: a gym or user with claim history cannot be silently deleted.

## M5 — Demand and feedback (`2027xxxx-listing-demand-feedback.cjs`)

```
ListingDemand
  id, entityType, entityId, gymId → Gym ON DELETE CASCADE
  memberId text NULL → User ON DELETE CASCADE        -- NULL only for website requests (07 Q-14)
  contactHash text NULL                              -- hashed contact for anonymous web requests; raw contact not stored
  interests text[] NOT NULL DEFAULT '{}'             -- from a fixed list (passes, classes, trainer, corporate…)
  notifyOptIn boolean NOT NULL DEFAULT false, notifyConsentAt timestamptz NULL
  source text CHECK IN ('app','web','portal'), createdAt, withdrawnAt
UNIQUE partial (entityId, memberId) WHERE withdrawnAt IS NULL AND memberId IS NOT NULL

ListingFeedback
  id, entityType, entityId, gymId → Gym ON DELETE CASCADE, submittedBy → User ON DELETE SET NULL
  kind CHECK IN ('suggest_edit','report_incorrect','report_closed','report_duplicate','report_other')
  proposed jsonb NULL (field → value), note text, status CHECK IN ('open','accepted','rejected','duplicate'),
  reviewedBy, reviewedAt, createdAt
```

Account deletion: `memberId` rows cascade or are anonymised with the existing account-erasure service (`src/infra/account-erasure-store-pg.mjs`) — to be wired in the same slice.

## M6 — Imports (`2027xxxx-listing-imports.cjs`)

`ListingImportBatch` (id, fileName, sha256, uploadedBy, status `validated|committed|failed|cancelled`, counts) and `ListingImportRow` (batchId, rowNumber, raw jsonb, normalised jsonb, outcome `create|duplicate_of:<id>|error:<code>`, gymId). Mirrors the vendor import design (`src/services/vendor-import-service.mjs`). Imports never carry photos as base64 (00 R-02).

## M7 — Areas (data only)

Admin adds `district` (and optionally a `neighbourhood` level — needs widening `geoarea_level_chk` to include `'neighbourhood'`) rows for Dar es Salaam and Zanzibar. A best-effort backfill of `districtId` from `location` text, never overwriting, as `20261126090000-moderation-promotion.cjs` did for regions.

## M8 — Enforcement triggers (`2027xxxx-gym-commerce-triggers.cjs`) — **last**

Only after: M1 is live, every existing gym shows `partnerStatus='active'`, and the gate has run in `shadow` with zero unexplained disagreements.

```
FUNCTION gym_must_be_partner(gymId) → raises 'gym_not_partner' unless Gym.partnerStatus = 'active'
BEFORE INSERT ON "Checkin"          → gym_must_be_partner(NEW."gymId")
BEFORE INSERT ON "Subscription"     WHEN NEW."homeGymId" IS NOT NULL
BEFORE INSERT ON "GymPassPurchase"  (via its plan's gymId)
CHECK on "Gym": status <> 'active' OR "partnerStatus" = 'active'
```

The Checkin trigger must allow the **admin correction** paths (`POST /admin/checkins/:id/status` updates, not inserts — CONFIRMED by route name only; to be traced in the slice).

Down: drop triggers and function.

## Migration order and environments

| Step | Where | Gate to proceed |
|---|---|---|
| Write M1, M3-code, M4–M6 | feature branch from `origin/release-candidate` | specs green on CI DB |
| Run on local CI DB, then a copy-shaped local DB | developer machine | backfill counts reviewed |
| Merge to RC | RC | CI green |
| Production (live DB holds test data, CONFIRMED memory note) | only after owner go-ahead (CLAUDE.md rule 2) | owner says so in chat |
| M8 | separate release | shadow-mode log reviewed by owner |

## Rollback

| Problem | Rollback |
|---|---|
| Listings appear where they should not | Turn `GYM_DIRECTORY_PUBLIC` off (data stays, nothing shown) |
| Gate refuses a real partner | `GYM_COMMERCE_GATE=shadow` (instant, env only); fix data; re-enable |
| Trigger refuses a real partner | Set the gym's `partnerStatus='active'` (admin) or roll back M8 |
| Bad import | Batches are reversible while no claim/demand references the rows: `ListingImportBatch` delete removes its `createdVia='import'` drafts; published rows are unpublished instead |
| Full rollback | Down migrations in reverse order; legacy `status` values `listed` reset to `inactive` first |
