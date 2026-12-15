# Gym directory: real-device UAT pack (Android and iPhone)

15 December 2026. For business users testing the directory admin on **physical phones**. **No physical-device test has been done yet**: every Actual, Pass/fail and Evidence cell is empty until someone runs it on a real phone. The same table, for filling in, is `26-real-device-uat-pack.csv`.

Use made-up gyms only (names starting "Mfano", made-up phone numbers such as 0712 000 1xx) and test accounts only. Never type a real gym, owner or customer.

## 1. The test environment

Testing on a real phone needs the portal and backend reachable from the phone **over HTTPS**: phone browsers allow location and the camera only on secure (HTTPS) pages or `localhost`. A laptop's address on the office Wi-Fi (`http://192.168…`) is not enough.

| Part | What it must be | Status |
|---|---|---|
| Backend | `release-candidate` of fitflex-functions on an **isolated test database**, never the live one. `GYM_DIRECTORY=true` on that test backend only. Migrations through `20270305090000` (Zanzibar official areas; consent safety is `20270304090000`). Shehia loaded on the test database only: `node scripts/import-admin-areas.mjs --file=db/data/zanzibar-shehia-nbs-2022.csv --expect-db=<test database> --apply`. | Not set up |
| Portal | A build of `release-candidate` with `NEXT_PUBLIC_GYM_DIRECTORY=true`, **`NEXT_PUBLIC_API_BASE` set to the test backend** and `NEXT_PUBLIC_FITFLEX_ENV=uat`. Once Scope C2 (portal `feat/portal-environment-safety-1215`) is in `release-candidate`, a build without the address, or a UAT build pointed at the live backend, refuses to build, and the test portal shows a UAT strip at the bottom of every page (doc 32). Before that, a build without the variable falls back to the live backend: never do that. | Not set up |
| HTTPS address | One of: (a) a Firebase Hosting preview channel for the portal plus an HTTPS address for the test backend; (b) a tunnel from the owner's Mac (needs a tunnel tool, i.e. a new dependency); (c) an existing staging host if one is set up. Each is a deployment or environment change, so it needs your go-ahead. | **Your decision** |
| CORS | The test backend must accept requests from the test portal's address. | With the above |
| Accounts | Three test staff accounts: one with `directory`, one with `directory_manage`, one with `gyms` only; plus a super-admin for setup. Made-up names and emails on a test domain. | Not created |
| Data | A few made-up listings for the duplicate, map, merge and overdue cases. Created by the tester through the portal, or loaded from a script on the test database. | — |
| Sign-in | Staff sign-in must not reach live Firebase accounts for anyone other than these test accounts (memory note "UAT: avoid Firebase prod sign-in": the local UAT backend needs the fake verification email provider). | To check |

Nothing on the live system changes for this: no live flag, no live data, no live accounts.

## 2. Devices to cover

- At least one Android phone with Chrome (a small or older one if possible).
- At least one iPhone with Safari, camera on the default "High Efficiency" setting, to test HEIC.
- Write the phone model, OS version and browser version in Evidence for every case.

## 3. Evidence

For each case: a screenshot (or short screen recording for location, camera and connection cases), the time, the listing ID shown on the page, and Pass or Fail. A failure gets a defect reference (for example `GD-DEF-001`) with steps, phone details and the screenshot.

## 4. Known gaps you will meet

- Refreshing or closing the tab loses unsaved Quick Add facts (doc 25, C2). UAT-GD-18 records what happens.
- No offline queue: send when the signal returns (doc 25, C3).
- Swahili shows "[SW pending review]" with English until the drafts in doc 24 are approved.
- Wards and shehias appear only after an official list is loaded (doc 23).
- Nothing is visible to members or the public: public discovery is Phase 3.

## 5. Test cases

| ID | Area | Device | Role | Preconditions | Steps | Expected | Actual | Pass/fail | Evidence | Defect |
|---|---|---|---|---|---|---|---|---|---|---|
| UAT-GD-01 | Sign-in and access | Both phones | Field representative (directory) | Test account with only the directory permission. | Open the test portal address. Sign in. Open Gym directory. | The directory opens. Overview, All listings, Map and Needs checking are shown. No Duplicates button. No other admin pages beyond what the account has. | | | | |
| UAT-GD-02 | Sign-in and access | Both phones | Partner manager (gyms only) | Test account with only the gyms permission. | Sign in. Look for Gym directory in the menu. Type /admin/gym-directory in the address bar. | No Gym directory menu item. The address shows a "no permission" message. The Gyms page still works as before. | | | | |
| UAT-GD-03 | Quick Add, location allowed | Android phone, Chrome | Field representative (directory) | Standing at (or pretending to be at) a made-up gym. Location services on. | Gym directory > Quick add. Name "Mfano Fitness Kariakoo", region Dar es Salaam, area "Kariakoo", source "I visited the gym". Tap Use my location and allow it. Tap Save draft. Time the whole thing. | The browser asks for location once. "Location added, accurate to about N m" appears. Saved as a draft within about 2 minutes. The saved screen offers Add another gym and Complete the details. | | | | |
| UAT-GD-04 | Quick Add, location allowed | iPhone, Safari | Field representative (directory) | As UAT-GD-03, on an iPhone. | Same as UAT-GD-03 with name "Mfano Gym Mjini" and region Mjini Magharibi. | Same as UAT-GD-03. Safari asks for location for the site. | | | | |
| UAT-GD-05 | Quick Add, location refused | Both phones | Field representative (directory) | Location permission refused for the site (or turned off). | Quick add. Fill the four facts. Tap Use my location and refuse. | A message says the browser may not use location, and offers the map pin or the address. Placing a pin on the map works. Saving works with no location. | | | | |
| UAT-GD-06 | Quick Add, location slow or unavailable | Both phones | Field representative (directory) | Indoors with weak GPS, or airplane mode then Wi-Fi only. | Tap Use my location. | After a short wait a message says the location took too long or could not be found; the pin and address options remain. Nothing typed is lost. | | | | |
| UAT-GD-07 | Quick Add, inaccurate location | Both phones | Field representative (directory) | Indoors so accuracy is poor (over 100 m). | Tap Use my location. | "That is not very exact. Check the pin on the map." The pin can be moved. | | | | |
| UAT-GD-08 | Quick Add, required facts | Both phones | Field representative (directory) | Quick add open. | Tap Save draft with nothing filled in. | Each of name, region, area and source says it is needed; focus goes to the first one. Nothing is saved. | | | | |
| UAT-GD-09 | Quick Add, region and district | Both phones | Field representative (directory) | Quick add open. | Open the region list. Choose Kagera, then open the district list. Change region to Pemba South. | Regions are in two groups: Tanzania Bara (26) and Zanzibar (5). Kagera districts include Bukoba City. Changing region clears the district. | | | | |
| UAT-GD-10 | Camera capture | Android phone, Chrome | Field representative (directory) | Quick add open, four facts filled. | Add a photo > Take a photo. Allow the camera. Take a photo of a wall or sign (no people). Say who allowed it. Save. | The camera opens from the browser. The photo shows as a preview. After saving, "The photo is saved too." | | | | |
| UAT-GD-11 | Camera capture | iPhone, Safari | Field representative (directory) | As UAT-GD-10 on iPhone, camera set to "High Efficiency" (default). | Same as UAT-GD-10. | The photo is accepted: Safari turns the camera photo into JPEG. If instead a message about HEIC appears, record it as a defect with the iOS version. | | | | |
| UAT-GD-12 | HEIC from the photo library | iPhone, Safari | Field representative (directory) | An HEIC photo in the iPhone library (Settings > Camera > Formats > High Efficiency). | Add a photo > choose from library > pick the HEIC photo. | Either it is accepted (converted), or the message explains how to switch to Most Compatible. Never a blank failure. The gym can still be saved without it. | | | | |
| UAT-GD-13 | Large photo | Both phones | Field representative (directory) | A photo of 12 megapixels or more. | Add it to a listing. | It is accepted; "Preparing the picture…" may show briefly. The stored photo is smaller (about 2400 px on the long side). | | | | |
| UAT-GD-14 | Photo without permission | Both phones | Field representative (directory) | Listing open. | Add a photo without saying who allowed it. | The photo cannot be saved until who allowed it is chosen. | | | | |
| UAT-GD-15 | Unstable connection while saving | Both phones | Field representative (directory) | Four facts filled. | Turn on airplane mode. Tap Save draft. Turn airplane mode off. Tap Save draft again. | First try: "No connection. Nothing you typed is lost." Second try saves. Only ONE gym is created (check All listings). | | | | |
| UAT-GD-16 | Connection lost during photo upload | Both phones | Field representative (directory) | Four facts and a large photo. | Tap Save draft and switch on airplane mode while "Sending the photo…" shows. Switch it off. Tap Send the photo again. | The gym is saved; "The gym is saved, but the photo is not." Sending again adds the photo once, not twice. | | | | |
| UAT-GD-17 | Double tap | Both phones | Field representative (directory) | Four facts filled. | Tap Save draft twice quickly. | One gym is created. | | | | |
| UAT-GD-18 | Refresh or closing the tab | Both phones | Field representative (directory) | Four facts typed, not saved. | Try to close the tab or pull to refresh. | The browser may warn about leaving. KNOWN GAP (doc 25, C2): after a refresh the typed facts are gone. Record what the phone actually did. | | | | |
| UAT-GD-19 | Duplicate detection | Both phones | Field representative (directory) | A listing "Mfano Fitness Kariakoo" already exists with phone 0712 000 101 (made up). | Quick add a gym with the same name in Dar es Salaam, or the same phone. | Before saving, a list of possible matches is shown. Saving anyway needs a deliberate "not the same gym". Opening the match goes to that listing. | | | | |
| UAT-GD-20 | Complete a draft later | Both phones | Field representative (directory) | A Quick Add draft exists. | All listings > My drafts. Open it. Add district, hours, description. Save. | The draft opens on the phone; nothing scrolls sideways; the missing list gets shorter after saving. | | | | |
| UAT-GD-21 | Representative limits | Both phones | Field representative (directory) | A published listing exists. | Open it. | Fields are locked with the message that only a supervisor can change it. "Mark as checked" and "Record an answer" still work. No Publish, Merge or Archive buttons. | | | | |
| UAT-GD-22 | Owner permission: granted | Both phones | Field representative (directory) | A draft listing. | Owner permission > Record an answer: The owner agreed, who said so (made-up name), how, today. | Recorded with who, how and when, and who recorded it. The listing is NOT published by this. | | | | |
| UAT-GD-23 | Publishing needs a supervisor | Both phones | Supervisor (directory_manage) | Listing from UAT-GD-22. | Open it. Publish with a reason. | Published. The page says it is still shown to nobody outside the directory (public discovery is not built). | | | | |
| UAT-GD-24 | Publishing without permission | Both phones | Supervisor (directory_manage) | A draft where the owner has not been asked. | Try to publish. | Publishing is refused with "The owner has not been asked, or their answer is not recorded." No "public source" or "admin decision" option is offered. | | | | |
| UAT-GD-25 | Owner changes their mind | Both phones | Field representative (directory) | A published listing. | Record an answer: The owner changed their mind. | A warning says it will be unpublished at once. After saving, it is unpublished and Publish is refused. | | | | |
| UAT-GD-26 | Owner said no | Both phones | Supervisor (directory_manage) | A draft listing. | Record "The owner said no". Try to publish. | Publishing is refused. | | | | |
| UAT-GD-27 | Consent history | Both phones | Supervisor (directory_manage) | Listing with several answers. | Open Owner permission history and the History tab. | Every answer is listed newest first with who said it, how, when and who recorded it. | | | | |
| UAT-GD-28 | Checking (verification) | Both phones | Field representative (directory) | A listing never checked. | Needs checking > open it > Mark as checked, with how you checked. | It leaves the "Never checked" list. Next check date is about 6 months ahead. History shows the check and who did it. | | | | |
| UAT-GD-29 | Overdue is only flagged | Both phones | Supervisor (directory_manage) | A listing checked more than 6 months ago (test data). | Open Needs checking > Overdue. | It is listed as overdue. It is not unpublished or deleted. | | | | |
| UAT-GD-30 | Archive and restore | Both phones | Supervisor (directory_manage) | A published listing. | Archive it with a reason. Look at All listings, Map and Overview. Open Archived and Restore it. | Archived: gone from lists, map and counts, unpublished. Restored: back, still unpublished; publishing needs the usual checks. | | | | |
| UAT-GD-31 | Merge and undo | Both phones | Supervisor (directory_manage) | Two drafts of the same made-up gym. | Duplicates > compare > merge one into the other with a reason. Then open the merged one and undo the merge. | After merging: one record in lists; the other says it was merged. After undo: both back, remembered as different gyms. | | | | |
| UAT-GD-32 | Map | Both phones | Supervisor (directory_manage) | Several listings with pins in Dar es Salaam and Zanzibar. | Map. Filter by region Mjini Magharibi, then by Type Draft. Tap a marker. | Only matching gyms. Different letters per kind. A marker opens the listing. Gyms without a pin are listed below. | | | | |
| UAT-GD-33 | Overview counts | Both phones | Supervisor (directory_manage) | Test data from earlier cases. | Overview. Tap the Unclaimed tile. | Listings and partner gyms are counted separately. All 31 regions listed; districts only where there are gyms. Tapping a tile opens those listings. | | | | |
| UAT-GD-34 | Preview | Both phones | Supervisor (directory_manage) | A listing with internal notes. | Preview. | Shows what the public would see; no internal notes, no owner's answer details. | | | | |
| UAT-GD-35 | Swahili | Both phones | Field representative (directory) | Portal language set to Swahili. | Open Quick add and the editor. | Every directory text shows "[SW pending review]" and the English (expected until the Swahili drafts are approved). Nothing is blank or cut off. | | | | |
| UAT-GD-36 | Small screen | Both phones | Field representative (directory) | Smallest phone available, portrait. | Go through Quick add, the list and a listing. | No sideways scrolling; buttons can be tapped; text readable. | | | | |

## Added 15 December 2026

UAT-GD-37 to UAT-GD-57 cover consent conflicts and corrections, merged records, photo permission withdrawal (Scope B); Zanzibar districts and shehia (C1); the environment strip (C2); completeness, the team report, exports and resolved duplicates (A); and Quick add draft recovery. They are in `26-real-device-uat-pack.csv`. **None has been run on a physical phone.** Exports need a way to open a CSV on the phone (a spreadsheet app) or to send it to a computer.
