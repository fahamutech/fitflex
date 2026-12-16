# Gym directory: owner consent and merge safety (Scope B)

15 December 2026. Owner approval of 15 December 2026, Scope B. Built in fitflex-functions#427 and fitflex-portal#334, both **merged into `release-candidate`** on 15 December 2026 (39d5661 and d3a3f9c); not on `main`. Behind `GYM_DIRECTORY`, which stays **off**. Migration `20270304090000-gym-directory-consent-safety.cjs`.

## 1. The rule

The owner's answer for a gym is worked out over **the gym and every record merged into it**, from each record's newest answer. Supervisors no longer copy answers across:

- every answer **yes** → granted;
- every answer **no** (declined or withdrawn) → the newest of them;
- a **mix** → **conflict**, unless the kept gym's own newest answer is the newest of all **and** was given after the last merge into it. That is how a conflict is settled: a new answer on the kept gym, recorded after the merge;
- no answer anywhere → none.

Only **granted** allows publishing. **Conflict** blocks it with the reason "The answers on this gym and a record merged into it do not agree".

The same rule exists twice, in JavaScript (`effectiveConsent`, `src/shared/gym-directory-rules.mjs`) and in the database (`gym_effective_permission(gym_id)`). Spec C-02 checks that the two agree.

## 2. Decision matrix

K is the kept listing and D the duplicate merged into it. D's answer was given after K's; no new answer has been given since the merge.

| K \ D | none | granted | declined | withdrawn |
|---|---|---|---|---|
| **none** | none: not publishable | granted: publishable | declined: taken down / not publishable | withdrawn: taken down / not publishable |
| **granted** | granted: publishable | granted: publishable | **conflict**: taken down / not publishable | **conflict**: taken down / not publishable |
| **declined** | declined | **conflict** | declined (newest no) | withdrawn (newest no) |
| **withdrawn** | withdrawn | **conflict** | declined (newest no) | withdrawn (newest no) |

Spec C-01 runs all 16 cells through the real routes. For each cell it checks the status shown, whether publishing is refused, and that a listing published before the merge comes down when the result is not granted.

After a conflict, a new answer recorded on K **after** the merge decides it: a yes makes it publishable, a no keeps it down. A merged record refuses a new **yes** (409 `listing_merged`) but still accepts a **no** or a withdrawal, which counts for K at once and takes it down again (C-03; service line 564). A **no** given on D before the merge also counts for K. *(Corrected 16 December 2026: this paragraph said a merged record accepts no new answer.)*

## 3. What cannot get round it

The database enforces the rule. Code paths that skip the service still cannot break it (C-04, C-05, C-07).

| Path | What happens |
|---|---|
| Publish (any route, any code) | Trigger refuses `listingVisibility = published` unless `gym_effective_permission` is granted (or an accepted non-consent basis with no answer at all) |
| A no or withdrawal recorded | Trigger unpublishes at once, in the same transaction |
| Merge | Trigger re-checks the kept gym. A conflict or a no unpublishes it, and `Gym.mergedAt` is set |
| Undo merge | Trigger re-checks both gyms. A gym published on the strength of the separated record's yes comes down (C-04b). Neither gym is published by the undo |
| Restore (from archive) | Returns as a draft; never published by restoring |
| The older admin state route (`adminChangeGymState`) | Same trigger; refused under a conflict |
| Edit | Cannot change any answer field |
| Merges and answers at the same moment | The kept gym's row is locked; never left published without a yes (C-07) |

## 4. Answers are never changed or deleted

`GymPublicationPermission` is append-only. A trigger refuses UPDATE and DELETE (C-05). A mistake is fixed by a **correction**: a new answer with `correctsId` set to the earlier one, plus a required note on what was wrong. The earlier answer stays visible in the history, marked as corrected (C-06).

**Retention.** Nothing assumes answers are kept forever. The trigger has one deliberate escape: a transaction that sets `fitflex.consent_erasure = 'approved'` (with `SET LOCAL`) may delete. This is for a lawful erasure request or for counsel's retention period once those are decided (legal drafts pending Tanzanian counsel). Nothing uses it today.

## 5. History stays traceable

The kept gym's page shows:

- each merged record, with when it was merged, its owner answer and its last check;
- the answer history across all of them, each labelled "On merged record …" or "Correction";
- in a conflict, each record's newest answer side by side.

The list has an **Answers conflict** view. The audit log keeps every merge, undo and answer.

## 6. Photo permission withdrawn on its own

A photo's permission can be withdrawn without touching the gym's own consent (`POST /records/:id/photos/:photoId/withdraw`, with reason, who asked and how).

- **What the database keeps.** The photo stays on record with the withdrawal, so the history is complete.
- **Where it disappears.** From then on it is never served: the file route answers **410 `photo_withdrawn`** to everyone, and the file is sent with `Cache-Control: private, no-store` while it is still allowed. *(Corrected 16 December 2026: this said 404.)* It is also left out of the preview, the photo count and completeness. The portal never fetches it and shows a placeholder.
- **Putting it back.** Only a supervisor can, with a new permission record (`/reinstate`). Nothing restores it automatically, including undoing a merge or restoring an archived listing (C-09, C-10).

## 7. Tests

- **Backend:** `specs/gym-directory-consent-safety.specs.mjs`, C-01 to C-10 (11 tests). All passed, and the full regression on an isolated CI database was 609/609.
- **Portal:** `tests/e2e/gym-directory-consent.spec.ts`, 5 browser tests on a real local backend. The whole gym-directory e2e suite: 52 passed, 1 skipped.

## 8. Open

- How long answers and withdrawn photos are kept, and the erasure procedure: legal drafts are pending Tanzanian counsel.
- The Swahili wording of consent strings: drafts are in file 24 and need native and counsel review.
