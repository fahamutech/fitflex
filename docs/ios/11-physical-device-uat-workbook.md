# IOS · 11 — Physical-device UAT workbook (IOS-7)

**No row in this workbook has been executed.** Result column values: blank (not run), PASS, FAIL, BLOCKED. A PASS needs evidence (screenshot or screen recording file name, date, tester, device, iOS version, build number). Rows marked AUTO have automated evidence listed in §8; every other row needs a physical iPhone.

Set-up for a run: iPhone on a current iOS, Apple ID **not** in the FitFlex developer team, FitFlex never installed, Tanzanian SIM if testing phone sign-up, backend = the environment the build points at (record it). Test accounts and fixtures only; no real customer data.

## 1. TestFlight enrolment and install

| ID | Scenario | Expected | Result | Evidence |
|---|---|---|---|---|
| TF-01 | Open `https://www.fitflex.africa/join/` on the iPhone | iPhone panel shown, early-access notice, one button | | |
| TF-02 | Tap the button without TestFlight installed | Apple page offers TestFlight; after installing and tapping again, the FitFlex invitation shows | | |
| TF-03 | Accept and install | FitFlex installs; no email to FitFlex, no manual approval | | |
| TF-04 | Open FitFlex | Language screen, no crash | | |
| TF-05 | Create a new member account (email + PIN, then phone if SMS is on) | Account created and signed in; no "contact us to be added" | | |
| TF-06 | Second device, already has TestFlight | Straight to the invitation | | |
| TF-07 | Existing internal tester opens the app after the external group is live | Still works, same account | | |
| TF-08 | New build added to the group | Update offered in TestFlight; after update still signed in or can sign in; data intact | | |
| TF-09 | Open the public link when the tester limit is reached or the link is disabled (test group) | Apple's "not accepting testers" page; `/join` help text matches | | |

## 2. Sign-in and account

| ID | Scenario | Expected | Result | Evidence |
|---|---|---|---|---|
| AC-01 | Sign out, sign in | Works with phone or email + PIN | | |
| AC-02 | Forgot PIN | Reset completes | | |
| AC-03 | Wrong PIN several times | Clear message, lock rules as designed | | |
| AC-04 | Delete account (member with no open orders) | Typed confirmation, account gone, cannot sign in | | |
| AC-05 | Delete account in a refused case (trainer with bookings) | Record exactly what the app says (finding C-06) | | |
| AC-06 | Switch language EN ↔ SW | All visible screens change; no `[SW-PENDING]` | | |
| AC-07 | Privacy policy and terms reachable in the app | Record where (finding C-04) | | |

## 3. Permissions and location

| ID | Scenario | Expected | Result | Evidence |
|---|---|---|---|---|
| L-01 | First open of Home | Location prompt text matches Info.plist; shown once | | |
| L-02 | Refuse location | Gyms still listed; no dead end | | |
| L-03 | Allow location | Nearby gyms, directions open Maps | | |
| L-04 | Tester outside Tanzania (or location off) | Gym list and a gym profile are still reachable | | |
| L-05 | Camera prompt on first QR scan; refuse, then allow in Settings | Clear guidance | | |
| L-06 | Photos and contacts prompts appear only when used | Yes | | |
| L-07 | Notifications | Record what the app asks for and whether the offers toggle is visible (C-08) | | |

## 4. Core journeys

| ID | Scenario | Expected | Result | Evidence |
|---|---|---|---|---|
| J-01 | Find a gym, open its profile | Photos, hours, tier | | |
| J-02 | Buy a pass: success | Pass active; record how payment was taken (D-IOS-07) | | |
| J-03 | Buy a pass: payment declined or cancelled | Clear message, no pass, can retry | | |
| J-04 | Check in at a partner gym with the QR | Visit recorded on both sides | | |
| J-05 | Check in with no pass or expired pass | Refused with reason | | |
| J-06 | Find a trainer, book a session, pay | Booking visible to member and trainer | | |
| J-07 | Shop: order an item for gym pick-up | Order visible to member and vendor | | |
| J-08 | Record a run with the screen locked for 5 minutes | Distance continues; stops on finish (C-13) | | |
| J-09 | Community: post, comment, report a post, block a person | Report accepted; blocked person hidden | | |
| J-10 | Report a gym or trainer review | Record whether possible (C-07) | | |

## 5. Partner journeys (pre-approved test accounts)

| ID | Scenario | Expected | Result | Evidence |
|---|---|---|---|---|
| P-01 | Gym owner signs in, sees members and check-ins | Yes | | |
| P-02 | Gym staff scans a member QR | Visit recorded | | |
| P-03 | Trainer sets availability, sees the booking from J-06 | Yes | | |
| P-04 | Vendor sees the order from J-07, marks collected | Yes | | |
| P-05 | No partner plan or billing purchase is offered anywhere in the iPhone app | None (C-14) | | |

## 6. Resilience

| ID | Scenario | Expected | Result | Evidence |
|---|---|---|---|---|
| N-01 | Airplane mode on Home, then back | Error state, recovers | | |
| N-02 | Lose network during payment | No double charge; status recoverable | | |
| N-03 | Kill the app mid-flow, reopen | Returns to a sensible screen, still signed in | | |
| N-04 | Slow 3G | Usable; loaders shown | | |
| N-05 | 30 minutes of mixed use | No crash; note any in TestFlight feedback | | |
| N-06 | Small iPhone and largest iPhone | No clipped text in EN or SW | | |

## 7. Accessibility and attribution

| ID | Scenario | Expected | Result | Evidence |
|---|---|---|---|---|
| A-01 | VoiceOver through sign-up and check-in | Controls named, order sensible | | |
| A-02 | Largest text size | No overlap on core screens | | |
| A-03 | Dark and light appearance | Readable | | |
| AT-01 | Open `/join/?source=instagram&campaign=uat1` on the iPhone, tap the button | Portal Growth shows one visit and one TestFlight tap for `uat1` (needs backend switch on in the test environment) | | |
| AT-02 | New member answers "How did you hear" with invite code `uat1` (needs prompt switch) | Portal shows one self-reported registration for `uat1` | | |
| AT-03 | Skip the prompt | Never asked again; member counted as unattributed | | |
| AT-04 | Android: install from `/join/?campaign=uat1` | Play opens with the app page (referrer is sent; app does not read it yet) | | |

## 8. Automated evidence (not a substitute for the rows above)

| Area | Evidence | Result |
|---|---|---|
| `/join` in Chromium emulating iPhone 13, Pixel 7, desktop: channel states, link safety, counting, Kiswahili, 320 px | `fitflex-website/tests/join.e2e.mjs` | 7 checks passed, 2026-12-28 |
| Store-link rules | `fitflex-website` `node --test` | 2 passed |
| Backend, portal, mobile | See [08](08-implementation-tracker.md) | recorded there |

Emulation is not an iPhone: Safari behaviour, TestFlight, the App Store hand-off, permissions, camera, background location and payments are all untested.
