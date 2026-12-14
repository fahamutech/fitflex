# Gym Directory & Ownership Claiming — 19 Gym lifecycle after M8a

2026-12-13. M8a never lets a gym that was `onboarding`, `active` or `suspended` go back to `commercialStatus = 'none'`. This page says what happens instead. Each row is tested in `specs/gym-directory-m8a-lifecycle.specs.mjs`.

## The rule

`none` means "never a partner". A partnership that stops is **`suspended`**; one that never finished stays **`onboarding`** or is parked as `suspended`. Both are refused for every new sale and visit, with every flag off.

Whether people may *see* the gym is a separate field, `listingVisibility`. So a gym can be published as information and still sell nothing.

## Scenarios

| Scenario | Ownership | Commercial | Can be shown | Sales and visits | How it continues |
|---|---|---|---|---|---|
| Abandoned onboarding | `unclaimed` once the owner is unlinked | stays `onboarding` | yes | refused: `onboarding` | A new owner takes the same record |
| Rejected onboarding | `claimed` until unlinked | `onboarding`, or parked as `suspended` | yes | refused | Activation is refused without approved KYC |
| Revoked ownership | `unclaimed` | `suspended` | unlisted at first; an admin may publish it | refused: `suspended` | New owner, then activation |
| Ownership dispute | `disputed` | unchanged: a partner keeps trading | unchanged | unchanged | Claims process (Phase 4) |
| Dispute, and the last owner goes | stays `disputed` | `suspended` | unlisted at first | refused | **Was a defect**, below |
| Owner account deleted | `unclaimed` | `suspended` | as for revoked | refused | As for revoked |
| Permanently closed | unchanged | unchanged | **never published** | refused: `permanently_closed` | An admin can reopen the same record |
| Reclaimed later | `claimed` | stays `suspended` until activated | as set | refused until activated | Plans and visits are still on the gym |
| Failed activation | unchanged | unchanged | unchanged | refused | Try again after KYC approval |

In every row the gym keeps its id, plans, visits, payments and statements, and settlement and refunds are still allowed.

**Limits today:**
- Nothing public shows a published listing yet. The public lists still show active partners only, until Phase 3.
- For `onboarding`, `suspended` and closed gyms the refusal is made by the application. The database rule for them is M8b, which is not built.

## Defect found and fixed

When a gym was `disputed` or had a claim pending and its **last owner** was then unlinked or deleted, it kept trading with no owner and no flag. This broke the owner's decision 1 of 2026-12-13. It is now suspended and flagged, and the dispute stays open. It could not happen on production: nothing sets those two states while `GYM_DIRECTORY` is off.

## No duplicate records

1. **A claim is its own record** pointing at the gym. The gym stays `none` while a claim is open, so a claim that is abandoned or rejected leaves nothing to undo.
2. **Approval links the claimant's account to the existing gym id.** `ownershipStatus` becomes `claimed` by itself. No gym is created.
3. **`onboarding` starts only when the partnership really starts**, with terms agreed. The database requires tier, commission and prices from that point.
4. **Former partners are claimed the same way**, from `suspended` or `onboarding`. The claim flow must accept gyms that are not `none`.
5. **Owner sign-up and "add gym" must look for an existing gym first.** Today both always create a new record, with no check. Once listings exist this is the main way duplicates would appear. Phase 4 already plans `claimGymId` on sign-up; "add gym" needs the same.

## Rules the next phases must add

| Gap today | Why it matters | Phase |
|---|---|---|
| A suspended former partner can be published while its recorded basis is still "partner agreement" | The basis for showing it may no longer be true | 2: ask for a new basis |
| A reclaimed former partner can be reactivated by an admin without approved KYC. The check applies only to gyms that began as listings | A new owner would trade unverified | 5: require KYC for every reactivation after a change of owner |
| Partner counts include gyms that started onboarding and never traded | Partner numbers look too high | 2: count "ever active" separately |
| A new owner sign-up is active at once, even if KYC is later rejected. FitFlex Pass visits are blocked; the gym's own plans are not | This is the owner's rule of 3 October 2026, not a fault. It means "rejected" restricts only gyms that began as listings | Owner to confirm before 4 |
