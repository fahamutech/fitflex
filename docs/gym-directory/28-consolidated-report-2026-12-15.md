# Gym directory: consolidated report, 15 December 2026

Your seven items from 15 December. Nothing is on `main`, nothing was deployed, no switch was turned on, no live data or staff permission was touched, and no real gym was entered. Phase 3 and M8b have not started.

## 1. Phase 2 corrections merged into release-candidate

Before merging, each PR's checks were green, it had no review comments, it targeted `release-candidate` and GitHub reported it clean. Merged in the order you gave:

| PR | Merge commit on RC |
|---|---|
| fahamutech/fitflex-functions#421 | `45f9636` |
| fahamutech/fitflex-portal#329 | `2cb5bd4` |
| fahamutech/fitflex#180 | `e6eb66c` |

## 2. Regression after the merges

| Repo | What ran | Result |
|---|---|---|
| functions | Backend Tests on RC `45f9636` (full suite, CI database) | **Passed** |
| portal | RC CI on `1a39148`, which also includes portal#328 merged by another session straight after: type-check and build, 3 e2e shards, build-flag e2e, directory e2e against a real backend | **All passed** |

The run for `2cb5bd4` alone was cancelled by GitHub when the next commit arrived. The later run covers it.

## 3. New pull requests (open, not merged)

| PR | What | Local result | CI |
|---|---|---|---|
| fahamutech/fitflex-functions#423 | National coverage: `AdminArea` with 31 regions and 193 districts, lookup to targeting areas, three new gym columns, `GET /admin/gym-directory/areas`, ward and shehia import script | 126 of 126 directory specs; 590 of 590 discovery, promotion, shop and gym specs; migration up, down, up | Running when this was written |
| fahamutech/fitflex-portal#331 | Region > district > ward or shehia picker in the editor, Quick Add, list filter, map and overview | Type check passes; directory e2e 46 of 47 on the first run (one timing failure on the iPhone size, fixed, then 9 of 9) | Running when this was written |
| fahamutech/fitflex#182 (this report and docs 23–28) | Review pack | — | — |

**Changes to call out:** a new route (`GET /admin/gym-directory/areas`), new fields on the directory create and edit requests (`adminRegionId`, `adminDistrictId`, `adminWardId`), and the duplicate reason renamed `same_name_same_district`. Deploy order: functions, then portal. Details are in doc 23.

**Swahili (item 3):** 213 first drafts (the 204 outstanding plus 9 new national-coverage strings) are in `24-swahili-draft-review.csv` and `.md`, with key, English, proposed Swahili, screen, reviewer comments and approval status. 44 are flagged for legal and consent review and 16 for privacy. Placeholders match in every row. All are marked "Draft – not approved". **They are not in the app.** The screens keep the `[SW pending review]` marker until a native reviewer approves them, as the project rule requires.

## 4. Functional gap assessment (doc 25)

| Area | Supported | Partial | Missing |
|---|---|---|---|
| A. Consent and privacy | 3 | 2 | 0 |
| B. Directory to partner | 2 | 2 | 0 |
| C. Field data collection | 2 | 2 | 1 |
| D. Reporting and accountability | 0 | 3 | 4 |
| E. Duplicate merging | 2 | 2 | 1 |

The gaps that matter most:

- **Reporting (D):** there is no per-representative report, no "incomplete" view, no completeness score and no export. Fix these before field staff start.
- **Merge with conflicting consent (E3):** a "no" recorded on the merged duplicate is not carried to the kept gym. Fix before anything is public.
- **Refresh loses Quick Add (C2)** and there is **no offline queue (C3)**. C3 needs your decision.
- **Photo withdrawal (A4)** works only by deleting the photo, and the **consent records (A5)** are not locked at database level.

Found and fixed while checking: owner responses now also leave out the new area columns (in functions#423).

## 5. Real-device UAT pack (doc 26)

36 cases (`26-real-device-uat-pack.csv` to fill in, `.md` to read) covering Android Chrome and iPhone Safari: camera, location allowed, refused, slow and inexact, HEIC, large photos, lost connection, double taps, refresh, duplicates, consent granted, refused and withdrawn, permissions, publishing, checking, archive and restore, merge and undo, map, overview, Swahili markers and small screens. Made-up gyms and test accounts only.

**No real-device test has been run.** The pack needs a test environment that does not exist yet: a test backend on an isolated database with `GYM_DIRECTORY=true`, a portal build with `NEXT_PUBLIC_GYM_DIRECTORY=true` **and `NEXT_PUBLIC_API_BASE` pointing at the test backend** (without it the portal talks to the live backend), an HTTPS address (phones allow camera and location only over HTTPS), and three test staff accounts. Each of these is an environment change that needs your go-ahead (doc 26, section 1).

## 6. Partner acquisition pipeline (doc 27, design only)

The approved Phase 3 does not cover it, and nothing like it exists in the code. The proposal: a pipeline record linked to the existing gym (no copy), 12 stages with the allowed moves between them, an activity log that is never edited, follow-up and hold dates, decline reasons, `pipeline` and `pipeline_manage` permissions, a "My follow-ups" list, a sales lead board, conversion and stall metrics, and 10 acceptance criteria. It stays independent of publication, checking, ownership, trading and consent, and it cannot start trading. **Not built.** Five questions for you are in doc 27, section 9.

## 7. Legal and operational decisions still open

| # | Decision | Who |
|---|---|---|
| 1 | Q-01: may a listing be public with the owner's permission only? "Published" stays on test systems until answered | Tanzanian counsel |
| 2 | Consent, privacy and photo wording (60 strings flagged in doc 24) | Counsel, then native reviewer |
| 3 | Swahili review of the 213 drafts | Native reviewer |
| 4 | Correct the district list against NBS 2022, and supply the official ward and shehia list | You or operations |
| 5 | Offline queue (C3): build one, or "send when you reach signal" | You |
| 6 | Test environment for phone UAT: HTTPS host, test backend, deploy wiring for `NEXT_PUBLIC_GYM_DIRECTORY` | You (environment change) |
| 7 | Who gets `directory` and `directory_manage` (super-admins only today) | You |
| 8 | Pipeline questions (doc 27, section 9) | You |
| 9 | The seven live gyms with no owner (doc 18): decide each | You |
| 10 | Retention of consent evidence when an account is deleted (A5) | Counsel |

## 8. Phase 3 readiness

**Not ready. Recommend no Phase 3 yet.** Phase 3 makes listings public, which needs:

1. Counsel's answer on Q-01. This is the blocker.
2. E3 (conflicting consent on merge) and A1, A3 and E5 designed into the Phase 3 routes (photo rules, field allow-list, redirects for merged records).
3. The commerce gate enforced, or at least two clean weeks in shadow (roadmap Phase 9 says "ideally before Phase 3 goes live").
4. Real-device UAT of the admin tools done, so that the data being published was collected reliably.
5. Approved Swahili for anything the public sees.

Phase 2 itself (staff tools) is ready for a supervised test run once the environment in section 5 exists. The national coverage PRs are ready for your review.

## 9. Recommended order

1. Review and merge functions#423, then portal#331, then the docs PR, all into RC.
2. Decide items 5 and 6 in section 7. Set up the test environment. Run the UAT pack on real phones.
3. Build the "2-fix" items from doc 25: reporting and export (D), consent and merge safety (A4, A5, E1–E3), keeping Quick Add across a refresh (C2 with C5). One backend and one portal PR each.
4. Load the official ward and shehia list on the test database, then (with your go-ahead) on live.
5. Native Swahili review, and send the flagged wording to counsel.
6. Answer the pipeline questions. Build the pipeline as its own phase if wanted.
7. Phase 3 only after counsel answers Q-01 and steps 2–5 are done. M8b on your separate go-ahead.

## 10. Reminders

- All directory switches are off, everything above is on `release-candidate` or in open PRs, and nothing is on `main`.
- Legal texts are still drafts pending Tanzanian counsel.
- Trainer and vendor payouts are still made by hand; AzamPay is still in sandbox.
- No real phone or Safari test has been done for the directory.
- The seven ownerless live gyms are untouched, awaiting your decision.
