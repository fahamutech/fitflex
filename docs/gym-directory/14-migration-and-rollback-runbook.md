# Gym Directory & Ownership Claiming — 14 Migration and rollback runbook

Phase 1. 2026-12-13. **Nothing here has been run outside isolated local databases.** Every step on a shared or production database needs the owner's explicit go-ahead in chat, per release.

## Migrations

| File | Adds | Reversible |
|---|---|---|
| `20270227090000-gym-directory-m1-state.cjs` (M1) | 4 dimensions, origin, review flag, reason, timestamp; backfill; status trigger and CHECKs; drops `status` default | yes |
| `20270227090100-gym-directory-m2-metadata.cjs` (M2) | directory details; terms nullable for listings only; terms-defaults trigger | yes |
| `20270227090200-gym-directory-m3-publication-basis.cjs` (M3) | publication basis + note/time/person | yes |

M8a adds a fourth migration, `20270228090000-gym-directory-m8a-listing-guard.cjs`: functions and triggers only, no data change. Roll it back first. If listings exist, turn `GYM_DIRECTORY` off before that.

Phase 2 adds a fifth migration, `20270301090000-gym-directory-p2-photos.cjs`: three new tables, nothing existing touched. Rolling it back **deletes listing photos** and forgets "not a duplicate" answers.

## Before

1. Owner approves the release in chat (functions first, then portal/mobile if any; Phase 1 has no portal or app change).
2. With approval, run the read-only assessment against production (`--i-have-approval`) and review the [REVIEW] categories with the owner (11). Decide anything that must change before migrating.
3. Take a database backup / snapshot.
4. Confirm flags: `GYM_COMMERCE_GATE` unset (= off), `GYM_DIRECTORY` unset (= off).

## Apply

`npm run knex:migrate` on the target (normal deploy path). Expected: "Batch N run: 3 migrations".

## Verify

```sql
SELECT status, "commercialStatus", "ownershipStatus", "ownerReviewRequired", COUNT(*) FROM "Gym" GROUP BY 1,2,3,4;
```
- Every `active` gym is `commercialStatus = active`; none changed status.
- `ownerReviewRequired = true` count equals the assessment's active_without_owner count.
- `GET /gyms` returns the same gyms as before.
- Re-run the assessment: no `ownership_status_drift`.

## Roll back

`knex migrate:down` three times (M3, M2, M1), or `migrate:rollback` if the three ran alone in their batch.
- Rehearsed on an isolated database: after rollback no new column, trigger or constraint remains; `status` defaults to `active` again; commission/price defaults return.
- A directory record (none exist until `GYM_DIRECTORY` is used) keeps status `listed`, which every older check refuses: **a rollback never makes a listing eligible**. Its empty terms are filled with the old defaults during M2 down (needed for NOT NULL) and removed again if M2 is re-applied.
- Plans held as `fulfilment_held` stay held (older code treats them as not active).
- Code rollback: redeploy the previous `release-candidate`/`main` build. The Phase 1 code requires M1–M3; old code runs on either schema.

## Closure rehearsal (2026-12-13)

Run on an isolated database with rows shaped like live ones: up, down three times, up again.

| Checked | Result |
|---|---|
| Active gyms with and without an owner | stayed active; ownerless ones flagged |
| Pending, inactive, suspended | onboarding, suspended, suspended; old status kept |
| Unknown status value | became `inactive` and flagged |
| Gym ids, older columns, plans, visits and invoices | unchanged |
| After rollback | no new column or trigger left; the listing has status `listed`, so older code never sells there |
| After applying again | the listing is a directory record with no price, tier or commission |

Known limits:
- An unknown old status is rewritten to `inactive`. Rolling back does not restore the old word; it is kept in `commercialStatusReason` until then.
- Pending gyms get publication basis `partner_agreement`.
- After a rollback, an admin using older code could set a listing active by hand. Turn `GYM_DIRECTORY` off and remove listings before rolling back.
- The rehearsal used synthetic rows. Production counts are unknown.

## Flags

| Flag | Default | Effect |
|---|---|---|
| `GYM_COMMERCE_GATE` | off | off: mandatory rules only (listings, onboarding, suspended, closed, merged, KYC for directory-origin gyms). shadow: also logs "would refuse" for ownerless active gyms. enforce: refuses those too |
| `GYM_DIRECTORY` | off | admin directory record + state tools; 404 when off |

Turning a flag off never makes a listing eligible: its rules are mandatory in every mode.
