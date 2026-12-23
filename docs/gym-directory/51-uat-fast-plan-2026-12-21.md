# 51 · Faster UAT plan (21 December 2026)

Approved by the owner on 21 December 2026: run the business-rule cases **once on one device** instead of on both phones, dry-run them first, and prepare made-up starting data. Case IDs, steps and expected results are unchanged (workbook 48). Only the device column changes for the "one device" cases.

## Environment today

| Item | State |
|---|---|
| Backend | fitflex-functions **main 3bd7247** (moved from 9cb66e6; the only directory change is the double-send fix used by GD-17) |
| Portal | 7903ea2 (identical to portal main for every directory file) |
| Database | `fitflex_uat_gymdir`, 3 new migrations applied; backup taken before (`uat-gymdir-before-main-1221.dump`) |
| Address | **https://10.240.149.184:4311/** (the Mac's address changed; phones need nothing new) |
| Health | 16 of 16 checks passed |

## Starting data added (all made up)

47 listings, created through the same API the testers use, so history and "who did it" are real. 5 were then adjusted directly in the test database (same phone for 3 pairs, an old check date, a retired district). Each case below names the gym to use.

## Dry run by the operator (not a business result)

On a **copy** of the database, through the API, before anyone tests: **32 of 32 rule checks passed**. The copy was deleted afterwards; the data you will use is untouched. The screens were not dry-run (the Mac's browser does not trust the test certificate); the portal screens are covered by the 43 automated gym-directory tests in CI.

Two things to look at on screen, found in the dry run:

1. **GD-33**: the overview data lists all 197 districts, most with 0. The case expects "districts only where there are gyms". Check what the screen shows.
2. **GD-13**: the stored photo is **1600 px** on the long side. The case said "about 2400"; the text was wrong, not the code, and is corrected in docs 26, 41 and 48 (24 Dec). A workbook copy made before then still says 2400.

## Session A: phone cases (on each phone)

These depend on the phone itself: location, camera, files, network, screen size.

| Case | What | Notes |
|---|---|---|
| GD-57 | UAT strip at the bottom | 10 seconds |
| GD-56 | Second account sees no draft after sign-out | Needs a second rep account (operator issues it) |
| GD-11 / 12 | Camera photo, then a library HEIC photo | **Save each separately** (only one photo reached the server on 17 Dec) |
| GD-13 | Large photo | Expect 1600 px stored |
| GD-15 | Airplane mode while saving | Only one gym created |
| GD-16 | Airplane mode while the photo sends | Photo added once |
| GD-17 | Double tap Save | One gym |
| GD-18, 54, 55 | Refresh, recovery, flight mode then save | |
| GD-35 | Swahili: nothing blank or cut off | |
| GD-36 | Small screen: no sideways scrolling | |
| GD-06 / 07 | Weak or inexact location | Optional: only if you can get a weak signal |
| S-04 | 8-hour expiry | Sign in, check again 8+ hours later |

Already done on iPhone: GD-01, 02, 21, 04, 05, 08, 09, S-01, 02, 03, 05. Android-only: GD-03, GD-10.

## Session B: business rules, once, on one device

Use the iPhone (it already trusts the certificate), or a laptop if you prefer. Record the result in the iPhone columns and write "single device run, approved 21 Dec" in the notes. Do them in this order (some build on earlier ones).

### As the field representative

| Case | Gym to use | Expected in one line |
|---|---|---|
| GD-50 | — | No Team report tab, no export buttons |
| GD-44 | Quick add | Mjini Magharibi districts: Magharibi A, B, Zanzibar City; shehia list |
| GD-14 | Mfano Gym Sinza | Photo cannot be saved until "who allowed it" is filled |
| GD-19 | Quick add "Mfano Fitness Kariakoo", Dar es Salaam (or phone 0712 000 101) | Possible matches shown; saving needs "not the same gym" |
| GD-20 | Your draft Micharazo Gym | Opens, saves, missing list shorter |
| GD-22 | Mfano Gym Sinza | Owner agreed recorded; still a draft |
| GD-25 | Mfano Gym Mbagala (published) | "Changed their mind" unpublishes at once |
| GD-40 | Mfano Gym Stone Town | Correction refused without a note; saved with one |
| GD-42 | Mfano Gym Mikocheni (has a photo) | Withdrawn placeholder; no Put back for you |
| GD-28 | Mfano Fitness Kariakoo | Leaves "Never checked"; next check about 6 months |
| GD-46 | Mfano Gym Masaki (name and area only) | Add a pin: score goes up by 20 |
| GD-47 | All listings | Filters narrow, Clear filters restores |

### As the supervisor

| Case | Gym to use | Expected in one line |
|---|---|---|
| GD-23 | Mfano Gym Sinza | Published; still shown to nobody outside |
| GD-24 | Mfano Gym Upanga | Refused: owner not asked; no other option |
| GD-26 | Mfano Gym Mbezi | Record "said no"; publish refused |
| GD-27 | Mfano Gym Stone Town | Answers newest first with who/how/when |
| GD-43 | Mfano Gym Mikocheni | Put back; history keeps both |
| GD-48 | Mfano Gym Oysterbay (100 %) | Publish refused: no owner answer |
| GD-37 | Duplicates: merge **Mfano Kimara Stop Gym** into **Mfano Gym Kimara** | "Answers conflict"; publish refused |
| GD-38 | Mfano Gym Kimara | Record agreed: status Agreed; can publish |
| GD-39 | Duplicates: merge **Mfano Mwenge Sokoni Gym** into **Mfano Gym Mwenge** (published) | Taken down at once; "Answers conflict" |
| GD-41 | Mfano Gym Mwenge | Merged record listed; undo publishes neither |
| GD-31 | Duplicates: **Mfano Gym Tegeta** and **Mfano Tegeta Fitness** | Merge, then undo |
| GD-53 | Duplicates > Resolved | Merges, undos and "not the same gym" listed |
| GD-29 | Needs checking > Overdue: Mfano Gym Ubungo | Listed overdue, not unpublished |
| GD-30 | Mfano Gym Kurasini (published) | Archive hides it everywhere; restore comes back unpublished |
| GD-45 | Mfano Gym Magharibi | Keeps "Zanzibar West (no longer used)"; not choosable elsewhere |
| GD-32 | Map | Filters, letters per kind, gyms without a pin listed below |
| GD-33 | Overview | Counts; **check the districts list** (see above) |
| GD-34 | Mfano Gym Stone Town > Preview | No internal note ("INTERNAL: …"), no owner answer |
| GD-49 | Team report | Two people; the 366-day limit |
| GD-51 | Search "Mfano Bulk", export | 28 rows, about block on top, no notes |
| GD-52 | Export with "=1+1" | Shows as text, never 2 |

## Estimated time

| Session | Time |
|---|---|
| A on iPhone | about 2 hours |
| A on Android (second tester, same time if possible) | about 2.5 hours (includes GD-01, 02, 21, 05, 03, 10 and S-01 to S-05) |
| B, once | about 3 hours |

## What this does not change

- Android is still required for sign-off (Session A).
- Nothing here is on the live system; flags stay off; no live data.
- Legal texts still draft pending Tanzanian counsel; Swahili not reviewed (0 of 585 strings approved).

## Fixes from the 17 December run (24 December, on review, not in the UAT build)

| Logged on 17 Dec | Fix | Where |
|---|---|---|
| Social media: "Some fields need attention" without saying which | The refused site's box alone is marked; the messages name it | fitflex-functions + fitflex-portal `fix/gd-uat-social-links-1224` |
| WhatsApp refused a plain number | A number (0712 345 678, +255…) is kept as its wa.me link | same |
| Preview showed only the site names | Preview shows each address as a link (PC-11, GD-34) | fitflex-portal, same branch |
| `uat.mjs health` crashed when a page could not be reached | The check fails with a reason instead | fitflex-functions, same branch |
| GD-13 said about 2400 px | 1600 px | this document set |

The UAT environment keeps running the code tested so far. These fixes reach it only when the owner approves the merge and the UAT is rebuilt between sessions; GD-34 and the social-link checks are then run on the fixed build.
