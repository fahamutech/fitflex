# IOS · 01 — Current-state assessment (IOS-0)

Prepared 2026-12-28 from `release-candidate` heads: functions `5481da3`, portal `873c7a4`, mobile `a866808`, parent `650647c`, and website `main` `24287c6`. Read from code and docs only. **App Store Connect, GitHub secrets/variables and Actions run history were not accessible**, so anything about the Apple console is marked NOT VERIFIED and listed in [02](02-testflight-owner-action-guide.md) §1.

Tags: **CONFIRMED** (seen in code or config), **DOCUMENTED** (stated in a repo doc, not re-checked), **NOT VERIFIED** (needs the Apple console or a device).

## 1. Answer to the main question

**The manual whitelisting is imposed by Apple's TestFlight set-up, not by FitFlex.**

- CONFIRMED: no invite code, allow-list, tester list, waitlist or beta gate exists in the backend sign-up routes (`functions/auth.mjs`, `functions/pin-auth.mjs`, `src/services/registration-service.mjs`) or in the app's sign-up screens. A new member, trainer or gym owner is active at once.
- DOCUMENTED: `fitflex-mobile/docs/ios-testflight-ci.md` §4 says "Add internal testers there". Internal testers must be App Store Connect users added one by one, which is the manual step. CI only uploads the build; it assigns no group and submits nothing for beta review.
- Consequence: a public external TestFlight link removes the manual step. No backend change is needed for self-service onboarding.

Things that are not whitelists but can still stop a new person (check on the device run, [11](11-physical-device-uat-workbook.md)):

| Item | Evidence | Effect |
|---|---|---|
| Vendors start as `pending_approval` | `src/services/auth-service.mjs:71-75` | Intended. Vendor can use the workspace while pending. |
| Phone sign-up refused when SMS codes are unavailable | `lib/.../sign_up_screen.dart:163-168` | A new member may have to use email. Which production switches are on is NOT VERIFIED. |
| Sign-up caps: 30 starts/hour/IP, 1000 codes/day | `registration-service.mjs:36-39` | Could bite at an event with shared Wi-Fi. |
| Production payments run on AzamPay sandbox | `social/v2/docs/CLAIMS-REGISTER.md:10` (C04) | Payments settle without real money. Owner decision D-IOS-07. |

## 2. iOS application identity and build

| Fact | Value | Source |
|---|---|---|
| Bundle ID | `com.fitflexafrica.app` (Android is `com.fitflexafrica.mobile`) | CONFIRMED `ios/Runner.xcodeproj/project.pbxproj:528` |
| Display name | "FitFlex" (Android label "FitFlex Af", Play listing "Fitflex Af") | CONFIRMED `Info.plist:12-21` |
| Version | 1.0.5+2 in pubspec; CI build number = offset 100 + run number | CONFIRMED |
| Apple team | `UT3M2LB58H`, automatic signing passed by CI | CONFIRMED pbxproj:521 |
| App Store Connect app ID | `6828055385` | DOCUMENTED `docs/ios-testflight-ci.md` |
| Minimum iOS | 15.5 | CONFIRMED Podfile:3 |
| Devices | iPhone **and iPad** (device family 1,2) | CONFIRMED |
| Entitlements file | none: no push, no associated domains, no Sign in with Apple, no HealthKit | CONFIRMED |
| Privacy manifest (`PrivacyInfo.xcprivacy`) | not present in `ios/` | CONFIRMED |
| Export compliance | `ITSAppUsesNonExemptEncryption = false` | CONFIRMED Info.plist:30 |
| Firebase iOS options | default bundle in `lib/firebase_options.dart:79` is `com.example.fitflexmobile`; CI injects the real plist from a secret | CONFIRMED / contents NOT VERIFIED |
| Separate UAT app | `com.fitflexafrica.app.uat`, never public or TestFlight | DOCUMENTED D-R118 |

## 3. Build upload and CI

- `ios-testflight.yml`: runs on push to `main` or to a `testflight` branch, or manually. Builds on macOS with current Xcode and uploads the IPA to App Store Connect. Secrets (names only): `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8`, `IOS_GOOGLE_SERVICE_INFO_PLIST`. It skips quietly when `ASC_KEY_ID` is empty.
- It has **no approval environment**: every merge to mobile `main` uploads a new build. With external testing this is safe only while automatic distribution to the external group stays off ([02](02-testflight-owner-action-guide.md) §4).
- iOS builds receive fewer switches than Play: `PARTNER_MEDIA_UI` and `GYM_CUSTOM_PASSES` are passed to Play but not iOS. iPhone can therefore differ from Android.
- No scheduled rebuild and no expiry monitoring exist.
- Whether any upload has succeeded is NOT VERIFIED from here. `social/v2/docs/CLAIMS-REGISTER.md:39` (C33) records "iOS 1.0.5 on TestFlight only (2026-12-12); not submitted".

## 4. TestFlight state

| Question | Answer |
|---|---|
| External testing group exists? | NOT VERIFIED. Nothing in any repo mentions one. |
| A build has passed Beta App Review? | NOT VERIFIED. Internal testing does not need it, so probably not. |
| Public link exists? | Not found anywhere. `site.config.json` `stores.appStore` is empty and the website shows "Coming soon". |
| Current build expiry | NOT VERIFIED. Apple expires a build 90 days after upload. If the 1.0.5 build was uploaded on 2026-12-12 it expires about **2027-03-12** (ASSUMPTION from C33). |
| Build suitable for external customers? | Not yet: see blockers in [06](06-app-store-compliance-matrix.md). Beta App Review applies the same guidelines and needs a working sign-in for the reviewer. |

## 5. Website, links and tracking

- The marketing site is `www.fitflex.africa`, repo `nassabuba/fitflex-website`, static, on Cloudflare Pages (production branch `main`). It already has `/app/` with a Google Play badge and an SMS "send me the link" form. **No `/join` existed.**
- Verified Android link (in `site.config.json`): `https://play.google.com/store/apps/details?id=com.fitflexafrica.mobile`.
- Website counting today: a Supabase function `website-event` counts button taps without cookies or IP. The backend has a dormant copy (`WEBSITE_INTAKE`, off). Neither keeps campaign codes: query strings are stripped.
- The portal (`fitflex-af-pilot.web.app`) has no download page and no analytics SDK. The mobile app has no Firebase Analytics, no Crashlytics, no install-referrer reader.
- Referral: friend invites (member to member) exist. **No referral or campaign codes, no "how did you hear" field, no source on the user.**
- Admin: `/admin/analytics`, `/admin/promotion-analytics` (best model), `/admin/kpi-targets`. No leads inbox, no acquisition view.

## 6. Flags and release controls

- Backend: env flags in `src/shared/feature-flags.mjs`, all default off; a dormant route answers 404 `feature_disabled`.
- Portal: `NEXT_PUBLIC_*` build flags in `src/lib/flags.ts`, wired in `deploy-hosting.yml`.
- Mobile: compile-time `--dart-define` switches per channel.
- Website: `site.config.json`; merging to `main` publishes.

## 7. App Store submission readiness (summary)

Not ready. Twenty-one findings are classed P0 or P1 in [06](06-app-store-compliance-matrix.md). The ones that also block the **public TestFlight link** (because Beta App Review checks them) are: test gyms in the live list, the production payment mode, a published privacy policy, working reviewer accounts, and visible placeholder text.

## 8. Contradictions found (owner should know)

| # | Finding | Where |
|---|---|---|
| 1 | Three briefs and "several reels" already say the app is on the App Store. It is not. | `social/content/2026-11-M9-manual/brief.md:17`, `2026-11-M4-manual/brief.md:9`, `2026-12-M1-manual/brief.md:14`, C33 |
| 2 | Three different support addresses: `support@fitflex.africa` (website), `support@fitflexaf.co.tz` (app, member terms), `support@fitflex.af` / `privacy@fitflex.af` (backend pages) | website `site.config.json`; mobile `i18n.dart:588`; functions `account-service.mjs:49`, `health.mjs:111` |
| 3 | Two WhatsApp numbers: `+255 722 710 695` (website) and `255786670499` (app and portal) | same files |
| 4 | Social rules say "never promise iOS"; the Flexi knowledge draft says "only invited testers can install" | `.claude/skills/social-studio/SKILL.md:40`; functions `docs/ai/flexi-ai2d3-knowledge-review-pack-2026-12-27.csv:13` |
| 5 | `COMMUNICATION_ARCHITECTURE.md:411-421` still cites the placeholder bundle `com.example.fitflexmobile` | parent repo |
