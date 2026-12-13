# Gym Directory & Ownership Claiming — 09 Phase 1A safety fixes

Phase 1A. 2026-12-13. Backend only (`fitflex-functions`, branch `feat/gym-directory-p1-1213-0126`, rebased onto `release-candidate` 1f134cc). In functions#412 (open, not merged), closure fixes below included.

## R-01 — Gym ids could collide and a create could overwrite another gym

**Defect (verified).** New gym ids were short and time-based, and creating a gym went through `upsertAsync`, so a create with a taken id overwrote that gym. The in-memory gym list also kept a row the database had refused.

**Fix.**
- New ids are `gym_` + a random 128-bit UUID (`newGymId`, `src/services/gym-service.mjs`). Existing ids are untouched.
- `insertNewGym` is insert-only: a drawn id that is taken is drawn again (up to 5 times, then `503 gym_id_unavailable`); an id chosen by the caller that is taken is refused (`409 gym_id_taken`), never merged.
- Admin create, owner sign-up and owner "add gym" all use it; an owner can no longer send an id.
- `src/infra/knex-store.mjs`: a refused insert/update/upsert is taken back out of the in-memory copy.

**Tests.** `specs/gym-directory-p1a-safety.specs.mjs` R-01 ×6 (forced collision with an injected id generator, DB-level refusal with no phantom row, 25 concurrent creates, edit-in-place, owner flows).

## R-03 — Removing a gym could delete it and everything attached

**Defect (verified).** The owner "delete gym" removed the gym row; many tables reference `Gym` with `ON DELETE CASCADE` (visits, invoices, payouts, plans, messages…), so history went with it.

**Fix.**
- Owner removal never deletes. A co-owner leaving is an **unlink** (`outcome: owner_unlinked`). The last owner leaving is a **removal request** (`outcome: removal_requested`): the owner is unlinked, the gym's media are purged as before, the gym stops new sales/visits (suspended, unlisted) and is flagged for admin review. Every record is kept. Audited (`gym_owner_left` / `gym_owner_removal_requested`). Staff cannot remove.
- Admin hard delete refuses any gym that any table refers to (`409 gym_has_activity_or_operator`, `referencedBy: [tables]`), found by scanning every `gymId`-style column including arrays (`src/infra/gym-references-pg.mjs`). A gym created by mistake that nothing refers to can still be deleted.
- Unpublish / close / archive are state changes (Phase 1B admin tool), not deletions.

**Endpoint change (called out).** `DELETE /owner/gyms/:gymId` now answers `{ ok: true, outcome }` instead of `{ ok: true }`. Older apps read only `ok`.

**Tests.** R-03 ×5.

## R-04 — `GET /gyms/:id` showed gyms that are not on the public list

**Fix.** `GET /gyms/:id` reads the gym fresh from the database. A gym not on the public list (anything but legacy-active) is shown only to admins, the gym's own owner/staff, and members with history there (a visit, a plan, a custom pass, a trainer booking) — `src/services/gym-visibility.mjs`. Everyone else gets the same `404` as for a missing gym. Public fields only, as before.

**Tests.** R-04 ×1 (anonymous, stranger, admin, owner, member with history).

## R-05 — A suspended or closed gym could still take visits

**Fix.** One check inside `checkInService.assess`, which member QR scans, staff scans and browser (`/g`) check-ins all pass through; plus the staff scan preview, the owner's manual visit, desk sales/renewals, member invitations carrying a plan, and the printable entrance QR (owner and admin). The gym is read fresh from the database at scan time, so a QR printed before the suspension refuses too. Refusal: `failure`/`error: gym_not_available` (a code every app build already translates) with `gymEligibility.code` and bilingual `copy`.

**Check-in logic change (called out).** Refusal is checked before the same-day repeat, so a visit made earlier the same day is not handed back after a suspension.

**Tests.** R-05 ×1 covering every route with a QR issued before the suspension.

## Closure fixes (2026-12-13)

- **R-03 widened.** Before, only an owner removing their own gym suspended it. Now an admin deleting or unlinking the last owner, and an owner deleting their account, do the same: the gym is suspended, unlisted, flagged, audited once (`gym_suspended_last_owner_left`) and keeps its history. Handing the gym to a new owner first never interrupts it.
- **Admin unlink of the only gym.** Sending an empty gym list left the old `gymId` on the account. An empty list now removes it. The current portal form requires at least one gym, so this only affected direct calls.

## Result

15/15 tests pass (13 original, 2 added in closure). Older specs updated for intended changes: `partner-media` (owner removal outcome), `member-scan-url-form` (entrance QR now awaited), `owner-trainer-link-consent` (its stand-in gym service gained `insertNewGym`). Full suite: see 13.
