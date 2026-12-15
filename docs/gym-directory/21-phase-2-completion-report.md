# Gym Directory & Ownership Claiming — 21 Phase 2 completion report

2026-12-14. Admin Directory Management: functions#418 and portal#322, **merged** into release-candidate on 2026-12-14. **Dormant: off in every environment.**

> Corrected by 22: who may use the older routes, what is needed to publish, and HEIC photos, which do **not** work as this report says.

## Recommendation

Merged after all GitHub checks passed and the owner approved. Nothing is on `main`. Phase 3 needs the owner's approval.

## Acceptance

| # | Criterion (20) | Result | Test |
|---|---|---|---|
| 1 | Off: routes 404, page absent | pass | D-01, portal flag-off run |
| 2 | No permission: 403 everywhere | pass | D-01, portal permission test |
| 3 | Create, edit, publish, unpublish, close, reopen, with history | pass | D-02 to D-07, portal |
| 4 | No publishing without a basis | pass | D-04 |
| 5 | No price, tier, commission or payout field | pass | D-02, portal |
| 6 | Duplicates warn; a merge loses nothing | pass | D-10 to D-13, portal |
| 7 | A partner gym cannot be changed here | pass | D-09 |
| 8 | A published listing shows nowhere public | pass | D-04; real 1.0.5 app. `/g` is covered by p1f F-5 |
| 9 | Photos need permission, stay private, and are gone once removed | pass | D-14 to D-16, portal |
| 10 | English, with marked Swahili placeholders | pass | portal |

## Results

| Check | Result |
|---|---|
| Full backend suite, new isolated database | 4510 of 4510 pass, 17 new |
| Portal directory tests, real backend | 11 of 11; switched off, 1 of 1 |
| Existing portal admin tests | 33 pass |
| Type check and production build | pass |
| Migration down and up | gyms unchanged |
| 5,000 listings | list about 0.1 s, duplicates about 0.04 s |

An earlier full run had two partner photo timeouts because the computer went to sleep. They passed on their own and in the full rerun.

## Different from the plan

- The migration has three tables, not one: photos, their files, and "not a duplicate" answers.
- Two more small routes: "not a duplicate", and the one that opens a photo.
- With no map pin on one of two gyms, the same name in the same city counts as a likely duplicate.
- The backend counts gyms still onboarding apart from partners, but no page shows those counts yet.

## Not done

- The portal tests do not run in GitHub's checks yet. That is a CI change and needs the owner's approval.
- No automated accessibility scanner; it would be a new dependency.
- Real phone photos (HEIC) were not tried. The format is accepted, and the same code handles partner photos.
- Native Swahili review. Nothing was run on production.

## Known limits

- Someone with the `gyms` permission can still change a listing's state through the older Phase 1 route. It has no screen.
- Area data is thin: five cities and one district.

## Before any real listing

1. The M8a migration has run in that environment.
2. Tanzanian counsel has answered Q-01 (showing a gym without its consent) and the photo permission wording.
3. The owner grants the `directory` permission to named staff.
4. `GYM_DIRECTORY` and the portal switch are turned on by the owner. The portal switch must first be added to the deploy workflow.
