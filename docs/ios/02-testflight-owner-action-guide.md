# IOS · 02 — TestFlight configuration and owner action guide (IOS-1)

Everything here happens in App Store Connect (https://appstoreconnect.apple.com) with the owner's own sign-in. Claude has no access to it and **nothing in this guide has been done yet**. Apple facts were read from developer.apple.com on 2026-12-28; sources are in [06](06-app-store-compliance-matrix.md) §5.

Do not share the Apple ID, password, any Apple code, or the `.p8` key with anyone, including in chat.

## 1. First, tell us what is there now (10 minutes)

Open **Apps → FitFlex → TestFlight** and send screenshots of (or type out) the following. Nothing secret is on these screens.

| # | Screen | What we need to read |
|---|---|---|
| 1 | TestFlight → iOS builds | Version and build numbers, upload date, **"Expires in N days"**, status of each build |
| 2 | Left side: Internal Testing and External Testing | Names of groups that exist, number of testers in each |
| 3 | TestFlight → Test Information | Whether Beta App Description, Feedback Email, Marketing URL, Privacy Policy URL are filled in |
| 4 | Same page, Beta App Review Information | Whether contact and sign-in details are filled in (do **not** send the password) |
| 5 | Any external group → Builds | Whether a build shows "Approved", "Waiting for Review" or "Rejected" |
| 6 | Any external group → Testers → Public Link | Whether a link is enabled, and its tester limit |
| 7 | App Information | App name, bundle ID, primary language, category |
| 8 | Agreements, Tax and Banking | Whether the Free Apps agreement is active (needed for App Store release) |
| 9 | The most recent email from Apple after an upload | Any "ITMS-9xxxx" warnings |

## 2. Before the build goes to external testers

Beta App Review applies the App Review Guidelines and a person at Apple signs in. These must be true first (details in [06](06-app-store-compliance-matrix.md)):

1. A reviewer member account that signs in without an SMS to a Tanzanian number, and does not expire ([12](12-apple-reviewer-package.md)).
2. The gym list the reviewer sees has no "Test Gym" entries, or the notes explain them.
3. The privacy policy URL opens a real policy.
4. No literal `[SW-PENDING]` text on screens that are switched on.
5. The owner has decided how payments behave for external testers (D-IOS-07).

## 3. Create the group and submit the build

1. **TestFlight → External Testing → "+"**. Name: `FitFlex Africa – Early Access 2027`. If an external group already exists, reuse it and rename it.
2. **Test Information** (TestFlight → Test Information). Fill in for English; add Swahili if the app's localisation list offers it.
   - Beta App Description: draft in §7.
   - Feedback Email: the support address the owner settles on (D-IOS-05).
   - Marketing URL: `https://www.fitflex.africa/join/` once published, else `https://www.fitflex.africa/`.
   - Privacy Policy URL: `https://www.fitflex.africa/legal/privacy/`.
3. **Beta App Review Information**: contact name, phone, email; tick "Sign-in required" and enter the reviewer account; paste the review notes from [12](12-apple-reviewer-package.md) §4.
4. In the group, **Builds → "+"**, choose the stable build ([07](07-release-scope.md) §4), write "What to Test" (§7), and submit. **This is "submitting a build to Apple for beta review" and needs the owner's explicit go-ahead in chat (gate G2).**
5. Wait for "Approved". The first build of a version gets a full review; later builds of the same version usually do not.

## 4. Turn on the public link

1. Group → **Testers → Public Link → Enable**. **Gate G3: owner go-ahead.**
2. Tester limit: start at **1,000**. Apple allows 1 to 10,000 per app. Raise it in steps as campaigns need.
3. Criteria: iPhone, iOS 15.5 or later (the app's minimum). Leave iPad out until iPad has been tested (D-IOS-04).
4. Leave **automatic distribution off**: each new build is added to the group by hand, after it has been checked. CI uploads a build on every merge to mobile `main`, so this setting is what keeps untested builds away from customers.
5. Copy the link (`https://testflight.apple.com/join/…`). Do not retype it.

## 5. Put the link behind `/join`

Use whichever is available; both only accept a link on `testflight.apple.com`.

- **Portal** (after the backend and portal are deployed and the switches are on): Admin → Growth & Acquisition → Distribution. Paste the link, set iPhone channel to TestFlight, tick available, enter the build label and expiry date from screen 1, write a reason, save.
- **Website file** (works today, no backend needed): in `fitflex-website/site.config.json` set `distribution.ios.testflight` to the link, `distribution.ios.channel` to `testflight` and `distribution.verifiedAt` to today's date; merge to `main`.

Either way this is "changing live distribution links" (gate G4).

## 6. Prove it on a real iPhone before any promotion

Run rows TF-01 to TF-09 in [11](11-physical-device-uat-workbook.md) on an iPhone that has never had FitFlex and whose Apple ID is not in the developer team. Promotion waits until they pass (gate G5).

## 7. Draft texts for App Store Connect

**Beta App Description (EN)**
> FitFlex Africa is a fitness app for Tanzania. With one account you can find partner gyms, buy a pass, check in at the gym desk with a QR code, book personal trainers and order fitness gear to collect at your gym. This is an early access version: some features are still being finished and you may find problems. Please tell us what you find.

**Beta App Description (SW, draft for native review)**
> FitFlex Africa ni programu ya mazoezi kwa Tanzania. Kwa akaunti moja unaweza kutafuta gym washirika, kununua pasi, kuingia gym kwa msimbo wa QR mapokezini, kuweka miadi na wakufunzi binafsi na kuagiza vifaa vya mazoezi uchukue kwenye gym yako. Hili ni toleo la majaribio ya awali: baadhi ya huduma bado zinakamilishwa na unaweza kukuta hitilafu. Tafadhali tuambie utakachokiona.

**What to Test (EN)**
> Create an account, find a gym near you, and look at the passes. If you visit a partner gym, try checking in with the QR code. Send feedback from TestFlight (take a screenshot, then choose Share → Send Beta Feedback).

## 8. Build continuity (no gap when a build expires)

A TestFlight build stops working 90 days after upload. Testers who have it installed cannot open it after that, and the public link stops offering it.

| When | Who | Action |
|---|---|---|
| On every new external build | Owner or admin | Enter build label and expiry date in Growth → Distribution |
| 30 days left | Automatic | Backend job `testflight-expiry-check` raises an ops alert; the existing ops email goes to `OPS_ALERT_EMAILS`. Start preparing the replacement build. |
| 14 days left | Automatic alert | Replacement build must be uploaded and added to the group. Same version number → usually no new review. New version number → full Beta App Review, allow several days. |
| 7 days left | Automatic alert | If no replacement is live: set a maintenance message on `/join`; decide whether to pause campaigns |
| Expired | Automatic alert | Set iPhone to unavailable in Growth → Distribution: `/join` then shows the web version and WhatsApp instead of a dead link |

- The alert uses the date an admin typed in. It does not read Apple. A calendar reminder on the owner's phone for the same dates is the backup, and is the only monitor until the backend switch is on.
- Replacement build without code changes: `git push origin origin/main:refs/heads/testflight` re-runs the upload from the current `main` (documented in `fitflex-mobile/docs/ios-testflight-ci.md`; the doc's own example force-pushes release-candidate, which should not be used for a customer build).
- Existing testers get the new build as an update inside TestFlight. Their FitFlex account and data are on the server and are not affected.
- If Apple pauses or rejects a build: testers keep the installed one until it expires; `/join` falls back as in the last row.
- Not chosen: reading expiry from the App Store Connect API. It would need a new API key with wider use (owner approval) for something a typed date covers.

## 9. What stays manual

Creating the group, submitting for review, enabling the link, copying the link, and adding each new build to the group. These are the owner's actions by design.
