# IOS — implementation tracker

Last updated 2026-12-28. Status words are those defined in [00](00-initiative-index.md): implemented → tested → approved → merged → deployed → activated → available to customers.

## 1. Pull requests

All are drafts. None is approved, merged, deployed or activated. Nothing here is available to customers.

| Repo | PR | Into | Commit | What | Implemented | Tested | Approved | Merged | Deployed | Activated |
|---|---|---|---|---|---|---|---|---|---|---|
| fitflex-functions | [#516](https://github.com/fahamutech/fitflex-functions/pull/516) | `release-candidate` | `b6f444e` and later (see PR) | Distribution config, `/join` events, self-reported source, growth report, expiry alert job | Yes | Yes (see §2) | No | No | No | No (`ACQUISITION_GATEWAY` off) |
| fitflex-portal | [#393](https://github.com/fahamutech/fitflex-portal/pull/393) | `release-candidate` | `0311ea8` and later (see PR) | `/admin/growth`: overview, campaigns, partners, distribution management | Yes | Yes | No | No | No | No (`NEXT_PUBLIC_ACQUISITION_GATEWAY` off) |
| fitflex-mobile | [#388](https://github.com/fahamutech/fitflex-mobile/pull/388) | `release-candidate` | `461f7e0` and later (see PR) | Optional "How did you hear of us" sheet; iPhone wording fix (C-10) | Yes | Yes (CI only) | No | No | No | No (`ACQUISITION_SOURCE_PROMPT` off; the wording fix has no switch) |
| fitflex-website | [#19](https://github.com/nassabuba/fitflex-website/pull/19) | `main` (its production branch; the repo has no release-candidate) | `a1284c3`, `52fafb3` | `/join` page, link checks, QR, tracking client | Yes | Yes | No | No | No | No (iOS channel `none`; no TestFlight link set) |
| fitflex (parent) | [#230](https://github.com/fahamutech/fitflex/pull/230) | `release-candidate` | n/a | This directory | Yes | n/a | No | No | n/a | n/a |

Merging the website PR publishes `/join`, because Cloudflare Pages builds from `main`. That merge is part of gate G1 in [09](09-owner-decision-register.md).

## 2. Tests and results

| Where | What ran | Result |
|---|---|---|
| Backend | `npm test` on a clean isolated CI database (`fitflex_ci`, local Postgres 16) | 5530 tests: 5529 passed, 0 failed, 1 skipped |
| Backend | New specs: rules (17), database (15) | All passed |
| Portal | `npx tsc --noEmit`; build with the switch on and off | Passed |
| Portal | Growth Playwright suite | Switch on: 19 passed, 2 skipped. Switch off: 2 passed, 19 skipped |
| Portal | CI on the PR: type-check and build, e2e 1/3, 2/3, 3/3, build flags, real-backend e2e | All passed |
| Mobile | CI on the PR: analyze, Flutter tests, debug APK build | All passed |
| Website | `node --test` | 2 passed |
| Website | `node tests/join.e2e.mjs` (Chromium as iPhone 13, Pixel 7, desktop; backend mocked) | 7 checks passed |
| Website | Cloudflare Pages preview build on the PR | Passed |

### Not verified

- Anything on a physical iPhone or iPad. No row of [11](11-physical-device-uat-workbook.md) has been executed.
- Anything in App Store Connect: build status, expiry date, tester groups, agreements.
- The four parts working together against a real backend. Website and portal were tested against mocks or fixtures.
- The new backend routes over real HTTP (they were run through their guards and handlers with mock requests), and cross-origin calls from `www.fitflex.africa`.
- The ops alert email for the expiry job.
- Mobile was not built or run locally; there is no Flutter toolchain in the build environment. No iOS build was made.
- Portal lint (the repo has no ESLint config).
- Native review of the new Swahili.

## 3. Contract between the parts

From the backend's finished code and report, compared with the portal and website clients:

| Point | Backend | Caller |
|---|---|---|
| Events body | Accepts `text/plain` JSON from the request stream, a string body, or `application/json` | Website sends `sendBeacon` text/plain |
| Clearing a field on save | `null` or `''` clears text, address and date fields | Portal sends `null` |
| Dates | ISO; a bad one returns 400 `invalid_date` with `field` | Portal sends ISO UTC |
| Missing reason | 400 `reason_required` | Portal shows any `reason…` error on the reason field |
| Save response | Same shape as the read | Portal re-reads after saving |
| Concurrent edits | 409 `version_conflict` with `currentVersion` | Portal recognises the conflict (`isVersionConflict`) |

Choices the backend made that the documents should be read with:

- A saved address that no longer passes the check makes that platform unavailable; it is not served.
- `selfReported` counts members who answered the in-app question and have no campaign or partner on record.
- "Paid" in the funnel means an approved member payment; partner invoice payments are excluded.
- An expiry alert a person has resolved or ignored is not raised again for the same threshold.
- The public config is cached for 30 seconds on the server and 5 minutes by browsers, so a change to a link can take about 5 minutes to reach visitors.

## 4. Remediations from [07](07-release-scope.md)

| ID | Item | State |
|---|---|---|
| R1 | iPhone wording that promised Android-only features (C-10) | Implemented and tested, mobile #388 |
| R6 | App privacy manifest (C-05) | Implemented and tested in CI (Android build only), mobile #388. Xcode wiring unconfirmed |
| R8 | Report on reviews and enquiry threads (C-07) | Implemented and tested, dormant: functions #516 (`UGC_REPORTS_EXTENDED`), portal #393, mobile #388 (`UGC_REPORTS`) |
| R9 | Hide the offers switch on iPhone (C-08) | Implemented and tested, mobile #388 |
| R10 | Remove the motion permission text (C-09) | Implemented and tested, mobile #388 |
| R11 | Swahili placeholders (C-11) | 692 drafts implemented and tested, mobile #388. No native review |
| R7 | In-app deletion request (C-06) | Planned only. Waits on D-IOS-17 to D-IOS-20 |
| R2–R5, R12–R14 | Reviewer accounts, test gyms, payment decision, privacy policy, support contact, iPhone-only target, App Store Connect forms | Not started; owner decisions or actions |

### Security and privacy review (28 Dec)

A read-only review of the two backend commits found no blocker with the flags off and eleven items to fix before either is switched on. All eleven are fixed in functions #516; portal #393, mobile #388 and website #19 were brought in line (App Store link pinned to FitFlex's app id, thread messages visible to admins only while a report is open, product review restore, small counts withheld, events retention of 400 days). Open after the review: D-IOS-21 to D-IOS-23 in [09](09-owner-decision-register.md), and three deployment facts that cannot be read from the repos (proxy hop count, production `NODE_ENV`, whether migrations run before new code serves).

### Contract check and Swahili audit (28 Dec, later)

A read-only contract check across the five PRs found no hard break and thirteen mismatches. A read-only Swahili audit found the structure clean and a set of wording problems.

Fixed and pushed (CI results in the PRs):

| Item | Where |
|---|---|
| Switching the backend on would have hidden the Android link until an admin saved. The config now starts with Android available at the verified Play link; iPhone still starts empty | functions `ea9b25f` |
| App Store link rule differed between backend, portal and website. One rule everywhere; a spec compares backend and website over 1,792 combinations | functions `ea9b25f`, portal `5eece4a` |
| Admin "iPhone instructions" were never shown. Now shown on `/join` under the TestFlight steps as plain text | website `66ad0ac` |
| Portal form limits, per-field server errors, availability pre-checks | portal `5eece4a` |
| "How did you hear" answer lost for good after a failed save | mobile `8136a4b` |
| Swahili: "reversed" read as refunded, "renewal waiting" read as a payment, mistranslated do-not-pay-partners note, review/comment and rating/flagged confusion, English left in Swahili mode, iOS location prompts (one English, one incomplete), alt text on `/join` | mobile `69c19de`, portal `f9af1aa`, website `66ad0ac` |

Open:

| Item | Effect | Next |
|---|---|---|
| Campaign data into the app | Built for Android behind `ACQUISITION_INSTALL_REFERRER` (off): mobile `6ffaf6c`. iPhone cannot carry it (TestFlight and the App Store pass nothing). One record per account, first write wins, so a member with saved link codes is not asked "How did you hear" | Play data-safety form and privacy wording before switching on; prove on a real phone through a Play track |
| Partner rows | Fixed: rows are keyed on the code when there is one, else the partner name (functions `5dd6096`). The same code under two names shows no name | Give every partner link a code, and tell people to type that code |
| `lead_submitted` | Fixed: an accepted SMS-link form on `/join` is counted once per visit (website `e2d066c`) | — |
| `ANDROID_APP_ID` / `IOS_APP_STORE_ID` can be changed on the backend only; website and portal pin the values | Changing the env alone would make `/join` refuse the links | Documented in `ACQUISITION_GATEWAY.md`; leave defaults |
| No report control for the buyer side of shop conversations, and none for gym owners | Narrower than the backend allows | Decide with D-IOS-25 |
| Maintenance and iPhone notes fall back to English for Swahili visitors when the Swahili field is empty | English text on the Swahili page | Decide: require both, or keep the fallback |
| "Credited" on partner invoices in Swahili | Meaning unconfirmed; marked do not ship in the workbook | Finance to confirm |
| Cross-product Swahili terms (mobile money, trainer, renew, app, check-in) | Inconsistent between app, portal and website | Settle before native review |
| Backend ops strings (job titles, TestFlight expiry exception titles) are English only | Staff-facing only | Follow existing ops convention unless told otherwise |

`release-candidate` moved again on the evening of 28 Dec (AI Assistant 3A and 3B.1, gym directory, design changes) and was merged into the functions, portal and mobile branches; the website branch took `main`. CI is green on all four heads after the merges.

Switch order that avoids a broken state: backend deployed and migrated first; then `ACQUISITION_GATEWAY` on and check `GET /public/app-distribution` serves the Play link; then the portal flag; then the website merge; mobile `ACQUISITION_SOURCE_PROMPT` and `UGC_REPORTS` and `ACQUISITION_INSTALL_REFERRER` only in a build released after the matching backend flag (`ACQUISITION_GATEWAY`, `UGC_REPORTS_EXTENDED`) is on. Each step needs the owner's go-ahead.

### Branches and `release-candidate`

`release-candidate` moved during the day. It was merged into the functions, portal and mobile branches on 28 Dec. All work for this initiative sits on one branch per repo, so each PR now carries more than one piece; the PR descriptions list them.

Also not built: reading the Play install referrer in the Android app (the website already sends it), and the extra cohort metrics listed for later in [05](05-growth-dashboard-requirements.md).

## 5. Order when the owner approves

1. Backend #516 into `release-candidate`, then the others. Build and test on RC.
2. Promotion to `main` in the usual order: functions, portal, mobile, then the parent pointer. Each needs the owner's go-ahead.
3. Set `ACQUISITION_ORIGINS` and switch `ACQUISITION_GATEWAY` on in production (owner go-ahead).
4. Merge the website PR (publishes `/join` with Android only).
5. After Apple approves the build for external testing and the owner creates the public link: enter the link in the portal, set the channel to TestFlight, and set the same link in the website's `site.config.json`.
