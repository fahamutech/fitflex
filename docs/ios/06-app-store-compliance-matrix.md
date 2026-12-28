# IOS · 06 — App Store compliance matrix (IOS-5)

Assessed 2026-12-28 against mobile `release-candidate` `a866808` by reading code. **No build was run and no device was used.** Apple text was read on developer.apple.com the same day (guidelines last updated 16 Oct 2026); sources in §5.

Severity: **P0** submission blocker · **P1** high rejection or customer risk · **P2** recommended · **P3** later. "Beta" = also matters for Beta App Review before the public TestFlight link.

## 1. Matrix

| ID | Requirement | Guideline | Applies | Current implementation | Evidence | Gap | Sev | Remediation | Depends on |
|---|---|---|---|---|---|---|---|---|---|
| C-01 | Reviewer can sign in and reach real functions | 2.1(a) | Yes · Beta | Phone/email + PIN; phone sign-up needs an SMS to a +255 number | `sign_up_screen.dart:145-180` | No reviewer accounts exist; SMS cannot reach Apple | P0 | Pre-made member, trainer, gym-owner, vendor accounts that sign in with email + PIN, with data ([12](12-apple-reviewer-package.md)) | Owner |
| C-02 | No placeholder or test content | 2.1(a) | Yes · Beta | Live gym list includes entries named "Test Gym" | `CLAIMS-REGISTER.md:11` (C05) | Reviewer sees test data | P0 | Hide or remove test gyms from production listing | Owner decision on data |
| C-03 | Purchases work as described | 2.1, 2.3 | Yes · Beta | Production uses `AZAMPAY_ENV=sandbox`; AzamPay flags dormant; otherwise staff approve payment requests by hand | C04; `PAYMENTS_AZAMPAY.md` | App would be reviewed, and used by the public, with payments that take no money | P0 | Owner decides the payment state for release (D-IOS-07) and the notes describe it truthfully | Owner, AzamPay |
| C-04 | Privacy policy URL, and policy reachable in the app | 5.1.1(i) | Yes · Beta | Website `/legal/privacy/` is marked "Draft for legal review"; backend serves `/privacy-policy`; no policy link found in the app | website README; `functions/health.mjs:127`; mobile `lib/` | No final policy; no in-app link | P0 | Publish an approved policy; add a link in Profile/Settings and on sign-up | Tanzanian counsel (E-01) |
| C-05 | Privacy manifest and required-reason APIs | Upcoming requirements (in force since 1 May 2024) | Yes | No `PrivacyInfo.xcprivacy` in `ios/` | file absent | App-level manifest missing; whether plugins ship theirs is not verified | P1 | Add app manifest (UserDefaults, file timestamp reasons as used; collected data types); confirm no ITMS-91053 mail on next upload | Mac build |
| C-06 | Account deletion in the app, complete | 5.1.1(v) | Yes | `DELETE /me` from Profile; refused (409) for gym owners with check-ins, trainers with bookings, organizer owners, open paid orders → user sent to WhatsApp; hidden for staff accounts | `delete_account.dart:20-50`; `account-service.mjs:26` | Apple does not accept "contact support" as the deletion path | P1 | For refused cases, accept a deletion **request** in the app, state the timeframe, complete it by hand and confirm; show deletion for staff or explain who deletes | Backend + mobile |
| C-07 | User-generated content: filter, report, block, contact | 1.2 | Yes | Report and block exist for users, groups, activities, comments | `api_client.dart:1985`; `member_person_page.dart:81` | No report control on gym/trainer/product reviews, enquiry threads, leaderboard names; no objectionable-content filter found | P1 | Add "Report" to reviews and threads; confirm server moderation queue and response time; publish contact | Mobile + backend |
| C-08 | No non-working controls | 2.1 | Yes | "Offer notifications" toggle shown; push is Android only; no push entitlement | `push_service.dart:32`; `member_message_settings_page.dart:127` | Toggle does nothing on iPhone | P1 | Hide on iOS, or set up APNs | Mobile |
| C-09 | Purpose strings match behaviour | 5.1.1, 2.3 | Yes | Motion string "counts your steps"; step counting is Android only | `Info.plist:87`; `phone_step_counter.dart:16` | Declares a use the iPhone app does not have | P1 | Remove the motion key (and plugin on iOS) or build iPhone step counting; update the pinned test | Mobile |
| C-10 | Other platforms not named; no "coming soon" | 2.3.10, 2.1 | Yes | "Connecting Health Connect is coming" shown on iPhone | `i18n.dart:2857-2875` | Android product name and a promise | P1 | **Fixed on branch** (iOS-neutral wording), awaiting CI | — |
| C-11 | No visible untranslated markers | 2.1 | Yes · Beta | Some Swahili strings would display `[SW-PENDING]` | `i18n.dart:13078`, `19955-20013` | Placeholder text on screen | P1 | Resolve those on switched-on features; native review | Swahili reviewer |
| C-12 | iPad works if declared | 2.4.1 | Yes | Device family 1,2 | pbxproj | Never tested on iPad; needs iPad screenshots | P1 | Make first release iPhone-only (D-IOS-04) or test iPad | Owner |
| C-13 | Background location justified | 2.5.4, 5.1.1 | Yes | `UIBackgroundModes: location` for run recording; "Always" string present but never requested | `Info.plist:84,96` | Review will ask why | P1 | Notes + short video of a run recording with the screen locked; confirm run recording is on in the iOS build | Device |
| C-14 | Digital goods use in-app purchase | 3.1.1 | Conditional | Partner plan and add-ons (software for partners) payable by mobile money in Partner Centre; off by default and not passed to iOS | `partner/centre/centre_billing.dart`; workflow defines | If switched on in an iOS build it breaks 3.1.1 | P1 | Keep `PARTNER_COMMERCIAL_CENTRE` off on iOS; sell partner software on the web portal | Owner |
| C-15 | Consistent, real support contact | 1.5, 5.1.1 | Yes | Three support addresses, two WhatsApp numbers | [01](01-current-state-assessment.md) §8 | Reviewer or customer may hit a dead address | P1 | Owner picks one (D-IOS-05); change in app, backend pages, website | Owner |
| C-16 | Firebase configured for the real bundle | 2.1 | Yes | Dart default points at `com.example.fitflexmobile`; CI injects plist | `firebase_options.dart:79` | Sign-in could fail if the secret is wrong | P1 | Confirm on device (TF-05); align the default | Device |
| C-17 | Sign in with Apple if third-party login | 4.8 | No | Google sign-in is hidden on iOS; own phone/email + PIN only | `firebase_auth_service.dart:8-11` | None while it stays hidden | — | Keep hidden, or add Sign in with Apple | — |
| C-18 | Physical goods and services use other payment | 3.1.3(e) | Yes | Passes, gym plans, shop orders, event tickets via AzamPay | `mobile_money_pay.dart` | None | — | Explain in notes | — |
| C-19 | One-to-one services | 3.1.3(d) | Yes | Trainer sessions booked one to one, in person | `trainer_actions_sheet.dart` | A paid group or online class would need IAP | P2 | State in scope: in-person, one to one only | Owner |
| C-20 | Login only where needed | 5.1.1(v) | Yes | No browsing before sign-in | `router.dart:715-893` | Arguable; the app is account-based | P2 | Explain in notes; consider a public gym list later | — |
| C-21 | Permissions asked in context | 5.1.1 | Yes | Location asked as soon as Home opens | `member_home_tab.dart:40-66` | Reviewers prefer a prior explanation; app must work if refused | P2 | Check refusal path on device (UAT-L2); add a pre-prompt | Device |
| C-22 | Health data rules | 5.1.3, 2.5.1 | Not yet | No HealthKit; Apple Health provider is a stub | `AppleHealthProvider` | None now | P3 | When built: entitlement, purpose strings, no marketing use | — |
| C-23 | AI data sharing consent | 5.1.2(i), 1.4.1 | Not yet | Flexi AI dormant (`AI_*` flags) | functions flags | None while off | P3 | Before switching on: explicit consent, name the provider, doctor disclaimer | — |
| C-24 | Current SDK | Upcoming requirements | Yes | CI builds on macOS 26 with latest stable Xcode | `ios-testflight.yml` | From April 2027: iOS 27 SDK and target iOS 15+ (met: 15.5) | P2 | Re-check the runner image in March 2027 | — |
| C-25 | Export compliance | — | Yes | `ITSAppUsesNonExemptEncryption=false`; HTTPS only | `Info.plist:30` | Confirm no plugin ships its own crypto | P2 | Answer "standard encryption only" in App Store Connect | — |
| C-26 | Crash reporting | — | Recommended | None in the app | pubspec | Only Apple's TestFlight/Organizer crash logs | P2 | Use those for launch; Crashlytics later (changes privacy label) | Owner |
| C-27 | Deep links | — | Recommended | No associated domains on iOS; Android has App Links | manifest | Friend-invite and event links open the web on iPhone | P2 | Later | — |
| C-28 | Metadata accurate; no beta wording; no prices in screenshots | 2.2, 2.3, 2.3.7 | Yes | Social posts already say "App Store" | [01](01-current-state-assessment.md) §8 | Marketing ahead of facts | P1 | Correct the posts; listing text in [13](13-app-store-submission-checklist.md) | Owner |
| C-29 | Dormant features disclosed | 2.3.1, 2.5.19 | Yes | Many compile-time switches off | flags list | Must not hide functions from review | P1 | List switched-off modules in notes ([12](12-apple-reviewer-package.md) §4); no reviewer-only behaviour | — |
| C-30 | Paid digital programmes | 3.1.1 | Future | `PROGRAMMES_PAID` dormant; programmes free today | `programme-service.mjs:275` | A paid programme consumed in the app needs IAP on iPhone | P1 for that feature | Decide before P3 of Programmes (D-IOS-06) | Owner |
| C-31 | Privacy "nutrition label" matches the app | 5.1.1, 2.3 | Yes | Not prepared | — | Needs answers | P0 (form) | Draft in [13](13-app-store-submission-checklist.md) §4 | — |
| C-32 | Age rating; under-13s | 1.3, TestFlight terms | Yes | Not set | — | Questionnaire | P0 (form) | Draft in [13](13-app-store-submission-checklist.md) §5 | — |

## 2. Revenue streams against Apple's payment rules

| Stream | In the iPhone app today | Rule | Position |
|---|---|---|---|
| Visits to partner gyms (FitFlex Pass) | Yes | 3.1.3(e) | Must **not** use in-app purchase. Mobile money is correct. |
| Gym's own membership / custom pass | Yes (custom pass switch not passed to iOS) | 3.1.3(e) | Same |
| In-person trainer session, one to one | Yes | 3.1.3(d)/(e) | Other payment allowed |
| Online or group trainer session | Not found | 3.1.3(d) | One-to-many live sessions need IAP. Keep out. |
| Physical fitness products | Yes | 3.1.3(e) | Other payment required |
| Event tickets (real events) | Behind events switch | 3.1.3(e) | Other payment. A paid **virtual** event would need IAP. |
| Corporate wellness | Invoiced to the company outside the app | 3.1.3(e); 3.1.3(c) does not fit a consumer app | No purchase in the app. Fine. |
| Digital-only subscription / premium features | None | 3.1.1 | Would need IAP |
| Paid AI service | None (AI dormant, no charge) | 3.1.1 | Would need IAP |
| Partner software plan and add-ons | Built, off, not in iOS builds | 3.1.1 | Keep out of the iPhone app, or use IAP |
| Mixed physical + digital bundle (pass that includes paid programmes) | Planned (Programmes D-02) | 3.1.1 / 3.1.3(b) | The digital part must also be offered as IAP, or stay free. Decision D-IOS-06. |

No payment code was changed by this assessment.

## 3. Privacy and data map (for the label and the policy)

| Data | Collected by | Linked to the user | Purpose | Third party |
|---|---|---|---|---|
| Name, phone, email | Sign-up | Yes | Account | Firebase Auth (Google) |
| Precise location | Gym search, run recording | Yes while recording a run | App function | OpenStreetMap tile servers see map requests |
| Photos | Profile, gym, product, verification uploads | Yes | App function | Storage provider |
| Contacts | System picker; only the chosen entry is used | Not stored as an address book | Find a friend | — |
| Fitness activity (runs, workouts, check-ins) | App | Yes | App function | — |
| Purchases | Payments | Yes | App function | AzamPay |
| User content (reviews, posts, comments) | Community | Yes | App function | — |
| Identifiers: random per-launch session id | Promotion events | Not linked | Analytics | — |
| Diagnostics | None in app | — | — | Apple's own crash logs |
| Tracking across apps | None | — | — | — |

Tanzania PDPA 2022: nutrition and health inputs (Programmes spec) are sensitive data and are not in the iPhone app yet. Account deletion covers the new `UserAcquisition` table by cascade. `WebsiteLead` rows are not covered by account deletion (existing gap, G-05).

## 4. Counts

P0: 6 (C-01, C-02, C-03, C-04, C-31, C-32) · P1: 15 · P2: 7 · P3: 2 · no gap: 3.

## 5. Sources (fetched 2026-12-28)

- Guidelines: https://developer.apple.com/app-store/review/guidelines/
- TestFlight: https://developer.apple.com/testflight/ ; https://developer.apple.com/help/app-store-connect/test-a-beta-version/invite-external-testers ; …/testflight-overview ; …/provide-test-information
- Submitting, SDK minimums: https://developer.apple.com/app-store/submitting/ ; https://developer.apple.com/news/upcoming-requirements/
- Account deletion: https://developer.apple.com/support/offering-account-deletion-in-your-app/
- Privacy manifests, SDK list: https://developer.apple.com/documentation/bundleresources/describing-use-of-required-reason-api ; https://developer.apple.com/support/third-party-SDK-requirements/
- Export compliance: https://developer.apple.com/documentation/security/complying-with-encryption-export-regulations
- Screenshots, age ratings, availability: https://developer.apple.com/help/app-store-connect/reference/screenshot-specifications ; …/age-ratings-values-and-definitions/ ; …/manage-availability-for-your-app-on-the-app-store

Not verified online: TestFlight availability and age limits for Tanzanian Apple accounts; minimum iOS for the TestFlight app; whether on-device data survives the move from a TestFlight build to the App Store build (Apple does not document it).
