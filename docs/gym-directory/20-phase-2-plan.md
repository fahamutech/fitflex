# Gym Directory & Ownership Claiming — 20 Phase 2 plan: Admin Directory Management

2026-12-14, revision 2: **admins can add photos to listings** (owner's request, 2026-12-14). **Approved by the owner on 2026-12-14 and built; results in 21.** Screens: [docs/design/gym-directory-admin.md](../design/gym-directory-admin.md).

## Goal

FitFlex staff can create, correct, publish and tidy up directory listings. Members see nothing new: public screens are Phase 3.

## In scope

| # | What | Notes |
|---|---|---|
| 1 | Directory list with search, filters and counts | Listings only. Partner gyms stay on the Gyms page |
| 2 | Create and edit a listing | Name, area, address, map pin, public phone, email and website, opening hours, amenities, description, source. **No price, tier, commission, payout or owner fields** |
| 2b | Photos | Up to 5 per listing. Add, describe, reorder, choose the main one, remove. Each records who allowed it |
| 3 | Publish and unpublish | Needs a reason and a recorded basis for showing the gym |
| 4 | Open, temporarily closed, permanently closed | Closing for good also unpublishes |
| 5 | "Checked today" | Records when the details were last confirmed; old ones are flagged |
| 6 | Duplicate warnings | When saving, and as a list |
| 7 | Merge a duplicate | Into another listing or a partner gym |
| 8 | History of every change | Who, when, what, why |
| 9 | Three follow-ups from 19 | A new basis when a former partner is published; internal status fields removed from the owner's gym screen; gyms still onboarding counted apart from partners |

**Not in scope:** public or app screens, claims, activation, imports, M8b, anything for the seven ownerless gyms.

## Backend (`fitflex-functions`)

One additive migration: photos, their files, and pairs marked "not a duplicate". Everything answers 404 `feature_disabled` while `GYM_DIRECTORY` is off.

| Route | Does |
|---|---|
| `GET /admin/gym-directory/records` | List, search, filters, counts, paging |
| `GET /admin/gym-directory/records/:id` | One listing with its warnings |
| `POST /admin/gym-directory/records` | Exists. Gains map pin, hours, amenities and the duplicate check |
| `PATCH /admin/gym-directory/records/:id` | Edit. Refuses an unknown or commercial field by name |
| `POST …/:id/visibility` | Publish or unpublish, with reason and basis |
| `POST …/:id/operating` | Open or closed, with reason |
| `POST …/:id/verified` | Details confirmed today |
| `GET /admin/gym-directory/duplicates` | Likely pairs |
| `POST …/:id/merge` | Merge into another gym, with reason |
| `POST …/:id/separate` | Undo a mistaken merge. The record comes back unpublished; favourites stay where they are |
| `GET …/:id/history` | Changes to this listing |
| `POST …/:id/photos`, `PATCH` and `DELETE …/photos/:photoId` | Add, describe, reorder or remove a photo |
| `GET …/photos/:photoId/file` | The picture, for directory staff only |

Rules:

- **These routes act on listings only.** A partner gym answers 409 `not_a_directory_listing`, so directory staff can never change a partner. `POST /admin/gyms/:id/state`, which can, stays with the `gyms` permission.
- **Two people editing:** a save carries the version it started from. If someone else saved first, it is refused with 409 and nothing is overwritten.
- **Duplicates warn, never block.** Likely means the same name within 300 m, the same public phone, or the same address. Saving again with "not a duplicate" goes through and is recorded.
- **Merge:** the kept record is unchanged. The other is unpublished and points to it. Saved favourites move across. Refused when the merged record was ever commercial, so two partners can never be merged and no visit, plan or payment moves.
- **History has its own route**, because the existing audit viewer needs the `audit` permission and shows everything.

### Photos

- **Stored in our own database**, in a new table `GymListingPhoto`, as partner photos already are. The portal's ordinary upload is **not** used: it gives each file a permanent public address that cannot be deleted, and a gym that never signed up must be able to have a photo removed.
- **Not public.** Only directory staff can open the files until Phase 3 decides how they are shown. `Gym.images` stays empty for a listing, so no app or page changes.
- **Every photo says who allowed it:** FitFlex took it with the gym's permission, the gym supplied it, or FitFlex holds a licence. A note is required: who, and when. "Found online" is not an option.
- **Not allowed:** stock pictures shown as the gym, and recognisable people who have not agreed. Staff confirm this when adding a photo.
- JPEG, PNG, WebP or phone photos, up to 15 MB. Location data is stripped and the picture is made smaller, with the checks partner photos use.
- Removing a photo deletes the file from the live database. Copies in older database backups go when those backups expire. The history keeps who removed it and why, never the picture.
- Merging leaves photos with the record they belong to. What happens to them when an owner claims the gym is decided in Phase 4; the suggestion is that the owner reviews them first.

## Portal (`fitflex-portal`)

One page, `/admin/gym-directory`, behind `NEXT_PUBLIC_GYM_DIRECTORY` (off) and the new permission. Wiring that switch into the deploy workflow is a CI change, so it is left out until the owner asks for it.

## Order of work

| Slice | Contents | Result |
|---|---|---|
| B1 | Permission, list, read, edit, publish, operating, checked, history | functions pull request |
| B2 | Duplicates, merge, the three follow-ups | functions pull request |
| B3 | Photos: table, checks, routes | functions pull request |
| P1 | Portal page: list, editor, publish, history | portal pull request |
| P2 | Portal: photos, duplicates and merge | second portal pull request |
| Q | Full tests, browser run with the 1.0.5 app and portal, accessibility, report | completion report |

Pull requests go into `release-candidate`. Merging each needs the owner's approval. Work stops after Q.

## Acceptance

1. With the flag off, every new route is 404 and the portal page is absent.
2. Staff without the permission get 403 on every route.
3. A listing can be created, edited, published, unpublished, closed and reopened. Each change is in its history with who and why.
4. Publishing without a basis is refused.
5. No route or screen accepts or shows a price, tier, commission or payout field.
6. A near-duplicate warns. A merge keeps one record, moves favourites and loses nothing.
7. A partner gym cannot be edited, unpublished or merged away through these routes.
8. A published listing still appears in no public list, in the 1.0.5 app or on `/g`.
9. A photo cannot be added without saying who allowed it. Someone without the permission, or not signed in, cannot open it. Once removed, its file is gone from the database.
10. Labels are in English, with marked Swahili placeholders.

## Risks

| Risk | Handling |
|---|---|
| A published listing leaks to members early | Public reads still require an active partner. Tested again with the real app and portal |
| Wrong merge | Nothing is deleted. The merged record keeps its details and history, and can be separated again by an admin |
| Personal numbers entered as business contacts | Form hint, recorded source, Phase 3 privacy review |
| A gym objects to a photo | It can be deleted, apart from older database backups. The wording of the permission rules goes to Tanzanian counsel with Q-01 |
| Database size | 5 photos a listing, two sizes each, about 0.3 MB a photo (estimate). 1,000 full listings is about 1.5 GB, so it is measured before a large import |
| Thin area data | Only five cities and one district exist today. Neighbourhood is free text until districts are added |

## Decisions

Approved as recommended on 2026-12-14, with photos added at the owner's request.


| # | Question | Recommendation |
|---|---|---|
| P2-1 | Who may manage listings? | A new `directory` permission for view, edit, publish and merge. Super-admins have it; nobody else until granted. The `gyms` permission alone does not include it |
| P2-2 | May staff mark a listing "published" before Tanzanian counsel answers Q-01? | Yes, on test systems only. It shows nowhere until Phase 3. The production flag stays off |
| P2-3 | When are details "due a check"? | After 6 months (Q-06). Flag only, never unpublish |
| P2-4 | Photos on listings? | **Decided 2026-12-14: admins may add them.** This replaces the Q-03 recommendation of none until claimed. Still to confirm: up to 5 per listing, and only photos someone allowed |
| P2-5 | Who may merge? | One person, with a reason. No second approver, because nothing is lost |
| P2-6 | Where does the first listing data come from? | Staff visits and calls, with the source recorded. No copying from other websites (Q-04) |

Unchanged: all flags off in shared environments; legal texts are drafts pending counsel; trainer and vendor payouts are by hand; Swahili needs native review.
