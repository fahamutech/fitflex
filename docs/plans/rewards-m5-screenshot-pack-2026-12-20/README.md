# FitFlex Rewards: M5 + refinements, visual review pack (2026-12-20)

- **App:** fitflex-mobile `feat/loyalty-m5b-eligibility-1220` (bd5c21c). This is the merged M5 (7ae7b6b), plus the refinements (mobile#355), plus M5B (mobile#356).
- **Backend:** fitflex-functions `feat/loyalty-m5b-eligibility-1220` (dfa1c1f) on an isolated database (`fitflex_ci_rewards_uat_1220`).
- **Data:** synthetic seed only (`scripts/uat/rewards-demo.mjs`): Demo Amina, Demo Baraka, Demo Chiku; Zanzibar Fitness Centre, Stone Town Gym.
- **Environment:** Flutter web (Chromium) at a 390×844 phone viewport. The gym QR was read through a fake camera. Every request to a host other than the local backend was blocked (none were attempted).
- **Result:** each language/theme run is also a test, 12 checks per run. 48/48 passed. One Swahili-light run was repeated because the fake camera didn't decode within 9 s.

**Files:** `screens/<lang>-<theme>-<nn>-<name>.png` for en/sw × dark/light; `overview/` has side-by-side sheets.

| Asked for | Files (`nn`) |
|---|---|
| Home component | 12-home, 12-home-end |
| Unenrolled eligible member (Home invite) | 00-home-invite; after leaving: 21-home-after-leaving |
| Rewards overview | 01-my-rewards |
| Discovery | 01-my-rewards ("Available rewards"), 14-gym (gym page section) |
| Details | 02-campaign, 03-terms |
| Consent / enrolment | 04-accepted, 05-joined |
| Empty card | 05-joined (0 of 3) |
| Partial card | 06b-scanned, 07-card-history (1 of 3) |
| Completed card | 10b-scanned, 11-completed |
| Check-in feedback | 06a-qr → 06b-scanned; 10a-qr → 10b-scanned |
| Missing stamp | 16-missing, 17-missing-sent (reference shown) |
| Stamp history / reward history | 07-card-history / 09-history |
| Withdrawal | 08-leave |
| Membership expiry | 15-membership-expired, 19-home-expired, 20-card-expired |
| Activity shortcut | 22-activity-visit (visit opened, "See your stamp card at this gym") |
| Profile entry, small screen (320×640) | 13-profile, 18-small |

## M5B addendum (added 2026-12-21): `m5b/` and `overview/m5b-*`
20 screens: English and Swahili, dark theme, 390×844. Captured from a web build of mobile `release-candidate` c7c373f, which has the same app code as fitflex-mobile#356. The backend was the M5B code (functions RC 2132095) on the isolated `fitflex_ci_rewards_uat_1220` database. Synthetic personas came from `scripts/uat/rewards-demo.mjs`, plus a pass-audience campaign ("Free protein bar", 3 visits, up to 2 welcome credits) at a third synthetic gym. `LOYALTY_PLATFORM_MEMBERS` and `LOYALTY_WELCOME_CREDITS` were on in that local process only.

**This is a browser simulation, not device testing.** The check-in in `04` is a real check-in on the local backend. The "camera" is Chromium's fake video device playing the gym's QR code.

| Asked for | Files (`<lang>-m5b-nn`) |
|---|---|
| Pass visitor discovery | 01-pass-discovery (My Rewards, "You can join"), 02-pass-gym-page (gym page section; the gym photo fallback is kept) |
| Expired Pass eligibility | 03-expired-pass-eligible (Pass ended 2 days ago; a visit 5 days ago is inside the window, so the member is still offered the card) |
| Post-check-in invitation | 04 / 04b-post-checkin-invitation (real check-in, then "You can join this gym's rewards"; nothing joins until the member opens the programme and accepts) |
| Historical welcome credits | 05-welcome-credits (joined today; two earlier Pass visits inside every D-R45 window count, so the card is 2 of 3; credits never complete a card) |
| Direct membership transition | 06-membership-transition (joined on a Pass visit, then took a direct membership; progress kept at 2 of 3) |
| Membership expiry | 07-membership-expired, 07b-membership-expired-card (joined on a Pass that ended yesterday) |
| One-hour missing-stamp wait | 08-missing-stamp-one-hour-wait (visit 20 minutes ago: "Not processed yet … you can ask us to check from HH:MM") |

Script checks: 6/6 passed in each language. No outside host was contacted. The Firebase JS library file was loaded from www.gstatic.com, and the page's CSP blocks every connection to Firebase.

**Observation O-1 (for review, not fixed).** In 07/07b the Pass has ended, but the card shows no "membership ended" notice. The card API has no membership field. The M5 notice covers direct-only campaigns, the server will not stamp visits made without an active membership, and the member is not told. This is proposed as an M6b/UX follow-up, not changed here.

## Not in this pack
- **Gym photo fallback with a real photo.** Seeded gyms have no photo, so the gift icon shows.
- **Large system font, screen readers and real devices.** See `rewards-m5-device-uat-readiness-2026-12-20.md`.
- **Swahili.** These are drafts for native review (`docs/design/rewards-m5-swahili-review.md` in fitflex-mobile).
