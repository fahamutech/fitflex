# FitFlex Rewards M7-5: cross-application acceptance results (Part E)

**Date:** 2026-12-24. **Status:** run complete; for founder review. **Not** an M7-6 acceptance.

## 1. What was tested, and on what

- **Backend:** functions release-candidate (30d4270) with functions#494 (D-R119) merged locally, never pushed. Real routes, real guards.
- **Mobile app:** branch `feat/loyalty-m7-5f-member-lifecycle-1224` (mobile#380, which contains #375–#379), web build with `LOYALTY_REWARDS`, `LOYALTY_REDEMPTION`, `LOYALTY_PARTNER_REDEMPTION`, `LOYALTY_PARTNER_CAMPAIGNS` on.
- **Portal:** `test/loyalty-reviewer-attribution-1224` (portal#377) on the release-candidate backend.
- **Data:** synthetic people and gyms on isolated local databases (`fitflex_e2e_m75acc_1224`, `fitflex_e2e_m75web_1224`, `fitflex_e2e_r120b_1224`). No live data. Production Firebase, analytics and the live API were unreachable from the simulated app (network filter + content policy).
- All runs below were repeated on 2026-12-24 after a restart of the machine cleared the first set of temporary files; the numbers are from the repeat runs.

## 2. Result categories (never substituted for one another)

| Category | What it means here | Result |
|---|---|---|
| **Service test** | Backend services called directly, fake clock where needed | 14 of 14 journeys pass |
| **API test** | Real HTTP routes mounted in-process, real clock, signed test sessions | 30 of 30 pass |
| **Browser UI** | Portal in a desktop browser (Playwright), integrated backend | 45 passed, 2 skipped (the 2 run only with the switch off) |
| **Flutter web simulation** | The mobile app's web build in a desktop browser at phone size | 21 of 21 checks pass |
| **iOS Simulator** | | **Not run** for M7-5 screens |
| **Native physical device** | | **Not run**. Outstanding (D-R128) |

Widget tests (355 Rewards and currency tests on mobile#380; full suite 5,288 passed, 1 skipped) are supporting evidence only and are not one of the six categories.

Flutter web note: phases A to I ran once from a fresh database with every check passing. The screenshot set (FW-X) had one blank image of 36 on the first pass because a script failed to load from the network; the set was re-taken and all 36 rendered. Both passes are recorded in `results/flutter-web-results.json`.

## 3. The 33 tests

"FitFlex decides" steps on the mobile rows were made through the real admin API, because reviewer screens are portal-only by design (D-R126).

| # | Test | API test | Service test | Browser UI (portal) | Flutter web simulation (app) |
|---|---|---|---|---|---|
| 1 | Manager creates campaign on mobile | pass | | | pass (FW-1, 6-step wizard) |
| 2 | Owner receives it on the portal | pass | | pass (builder spec: owner review) | pass in the app (FW-2) |
| 3 | Owner returns it | pass | | pass | pass (FW-3) |
| 4 | Manager corrects on mobile | pass | | | pass (FW-4) |
| 5 | Owner submits on mobile | pass | | | pass (FW-5) |
| 6 | FitFlex rejects | pass | | pass (r120-2) | pass: owner reads the required change; internal note hidden (FW-6) |
| 7 | Owner corrects and resubmits | pass | | pass (r120-3) | pass (FW-7) |
| 8 | Same eligible reviewer approves | pass | | pass (r120-4) | pass: owner sees it approved (FW-8) |
| 9 | Campaign activates | pass | pass (J8) | pass (r120-5) | pass (FW-9) |
| 10 | Direct member joins through the app | pass | pass (J9) | | pass (FW-10) |
| 11 | Historical Pass visitor joins | pass | pass (J10) | | not run on screen |
| 12 | Expired Pass visitor qualifies from historical visits | pass | | | not run on screen |
| 13 | Insufficient visits produce a clear explanation | pass (409 `visits_required`) | pass (J10) | | not run on screen |
| 14 | Welcome credits appear correctly | pass | pass (J11) | | not run on screen |
| 15 | Rejoining awards no duplicate credits | pass | | | not run on screen |
| 16 | Existing members retain original terms after revision | pass | pass (J12) | | not run on screen |
| 17 | Inventory warnings appear consistently | pass (owner and manager both "low") | | pass (operations spec) | stock screen shown (F02), warning state not run |
| 18 | Inventory increase requires commercial review | pass | | pass (o-en-pass-review-needed) | not run on screen |
| 19 | Manager pauses campaign | pass | | pass | pass (FW-19) |
| 20 | Owner receives the action item | pass | | | pass (FW-20) |
| 21 | Owner resumes | pass | | pass | pass (FW-21) |
| 22 | Enrolment closes | pass | | pass | pass (FW-22) |
| 23 | Existing member completes a card after closure | | pass (J18) | | on-screen state only: member keeps the card and is told they can continue (FW-23s) |
| 24 | New enrolment is refused | pass (409 `enrolment_closed`) | pass (J19) | | pass: no join control, clear message (FW-24) |
| 25 | Reward is redeemed after closure | | pass (J24) | | not run on screen |
| 26 | Independent emergency termination | pass | pass (J21) | pass (r120-6..8) | member sees "under review" then "ended" (FW-26s) |
| 27 | Existing earned rewards remain protected | | pass (J23) | | not run on screen |
| 28 | Separate staff permissions are enforced | pass | | pass | pass (FW-28a, FW-28b) |
| 29 | Permission revocation takes effect immediately | pass (same session refused) | | pass (f-en-1280-j25) | not run on screen |
| 30 | Notice read status remains recipient-specific | pass | pass (J26) | | not run on screen |
| 31 | Concurrent operations are handled correctly | pass (one 200, one 409 `version_conflict`) | | pass (stale page) | not run on screen |
| 32 | All relevant feature switches can be disabled safely | pass (404 `feature_disabled`; lifecycle job 409) | pass (J28) | 2 switch-off specs skipped in this run | not run on screen |
| 33 | Financial records remain unchanged | pass (43 tables, 0 changed) | pass (J30) | | n/a |

**Read this table carefully:** tests 11–18, 25, 27 and 29–32 have **no on-screen mobile evidence**; they are proven at API or service level only. Tests 23, 25 and 27 have no API-level run; they are service tests on a fake clock.

## 4. Financial isolation (test 33)

Before and after the whole API run, and again around the service run, a fingerprint of 43 money tables (payments, payouts, settlements, invoices, statements, refunds, ledgers) was compared: **0 tables changed** in both. No payment, pricing, payout, settlement or AzamPay code was touched by any M7-5 PR.

## 5. Observations from the on-screen run (added to the defect register)

| ID | Where | What | Severity |
|---|---|---|---|
| M75-D5 | portal + app + API | FitFlex can reject with only a free-text reason; neither portal nor app shows that reason to the partner (only structured "required changes" are shown). | Medium: decide whether the reason must be shown or required changes made mandatory |
| M75-D6 | app, redeem screen | Manage-only staff see no "Give rewards" entry, but opening the redeem address directly shows the form. The server refuses every redeem action (403). | Low |
| M75-D7 | app, owner campaign screen and dashboard | After FitFlex ends a campaign the header shows "Ending" and "Ended" together, the dashboard lists it under "Current campaigns", and the count reads "1 members". | Low: wording |
| M75-D8 | app, owner campaign screen | While FitFlex has a termination under review the member's card says so; the owner's campaign screen says nothing. | Decision: should the gym be told at that point? |
| M75-D4 | member card | (earlier) Gym pause and FitFlex hold can both show a note. | Low |

One business rule was confirmed in passing: a gym can have only one campaign submitted or live at a time (`active_campaign_exists`).

## 6. Evidence

- Results: `rewards-m7-5-acceptance-2026-12-24/results/` (`api-results.json`, `service-results.json`, `flutter-web-results.json`, `portal-browser-run.txt`).
- Drivers (rerunnable): `rewards-m7-5-acceptance-2026-12-24/drivers/`. They refuse any database that is not a local `fitflex_e2e_*` one. The environment file with local test keys is deliberately not stored.
- Screenshots and index: [`rewards-m7-5-acceptance-2026-12-24/INDEX.md`](rewards-m7-5-acceptance-2026-12-24/INDEX.md) (88 mobile, 119 portal).

## 7. Not verified

- Real phones (Android and iPhone): camera scan, push notices, small-screen keyboards, interruption and resume.
- iOS Simulator for the M7-5 screens.
- 200 % text size in the app on screen (covered by widget tests only; the portal has screenshots).
- Remote CI results are listed in the final report, not here.
