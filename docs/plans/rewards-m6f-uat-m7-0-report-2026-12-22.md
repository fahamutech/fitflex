# FitFlex Rewards — M6e acceptance, M6f UAT readiness and M7-0: completion report (22 Dec 2026)

For founder review. **Stop point: nothing of M7 is implemented; M7-1 waits for your review.** Nothing was merged to `main`,
deployed, or changed in production; no Firebase resource, GitHub secret/variable, store upload, payment or AzamPay change.
#357 and #216 remain unmerged. Separation used below: **VERIFIED** (existing code), **DONE** (completed this round),
**PROPOSED** (not built).

## 1. M6e final closure confirmation (VERIFIED)
| PR | Reported | Actual merge commit on release-candidate |
|---|---|---|
| functions#476 | e8eabb2 | e8eabb2 ✓ |
| functions#477 | 8668837 | 8668837 ✓ (now amended by functions#480, see §3) |
| mobile#362 | fa4ddc5 | fa4ddc5 ✓ |
| portal#365 | 57ee399 | 57ee399 ✓ |
| portal#366 | b27c965 | b27c965 ✓ |

Other sessions' work since (preserved, untouched): functions#478 (dev-login gym/vendor staff identities, local/dev
only) → RC c821071; mobile#363–#367 (feature tour, Swahili fix, RC web preview workflow, MOCK_AUTH preview sign-in,
dev staff buttons) → RC 4a7acd6. Portal RC is b27c965 (no later change). #357 open (merged RC into it, no conflicts);
#216 open (this document added to it).

## 2. UAT workflow and installation identity (DONE, in mobile#357; not merged)
- **F-UAT-5 implemented:** `-P fitflexUat=true` (debug only) → package `com.fitflexafrica.mobile.uat`, name **FitFlex
  UAT**, UAT launcher icon (FitFlex icon, amber `warning700` frame, "UAT" band), UAT ribbon in the app; Gradle refuses
  the property for release, profile and bundle builds. Without it, nothing changes (verified on the built APK).
- **HTTPS only, private address only:** the workflow now accepts only `https://` to a private LAN address or `.local`
  name in `UAT_API_ALLOWED_HOSTS` (the Mac's UAT gateway, owner-approved option B2); the UAT APK carries a network
  policy (UAT build only) that refuses plain HTTP and trusts the private test certificate installed on test phones.
- **App start-up refuses** unless: API not live; Firebase project not production; on Android the package is the UAT
  one; and the backend **proves** isolation (§3), not just a label.
- Workflow verifies the built APK's package, label and debug flag (`aapt2`) before upload; manifest records the package.
- Rewards switches in the UAT build: `LOYALTY_REWARDS`, `LOYALTY_REDEMPTION`, `LOYALTY_PARTNER_REDEMPTION` + `UAT_BUILD`.

## 3. UAT isolation verification results
| Check | Evidence | Result |
|---|---|---|
| Label alone declares nothing | functions#480 spec | ✓ |
| Approved destination (local DB host; app: private HTTPS host in allow-list) | spec `database_not_local`; workflow step 1 | ✓ (workflow not run on GitHub) |
| Isolated database identity (expected `fitflex_uat_*` DB, UAT account, no extra rights, verified at start-up and live) | spec cases + **real throwaway DB** | ✓ |
| Dedicated Firebase UAT configuration | workflow step 2 (id + number ≠ production; UAT package app present); app refuses production project | ✓ by design; not run on GitHub |
| Synthetic data (reserved test e-mail domains only) | real DB: adding `someone@gmail.com` flips `/health` to `uatProblem: non_synthetic_accounts` | ✓ |
| No production config fallback; no live payment/settlement/notification processing | spec: `NODE_ENV=production`, dev JWT secret, AzamPay, Firebase, Beem, WhatsApp each refused | ✓ |
| App accepts only the full proof | mobile `test/uat_build_test.dart` (label-only, problem, wrong DB, unverified, integrations, non-synthetic, 503, offline all refused) | ✓ 26/26 |
| Production APK unchanged | local build: `com.fitflexafrica.mobile`, "FitFlex Af", no network policy, no UAT icons | ✓ |
| UAT APK identity | local build: `com.fitflexafrica.mobile.uat`, "FitFlex UAT", UAT icon, debuggable, network policy | ✓ |
| UAT release build refused | local build | ✓ |
| Production `/health` unchanged | spec (byte-for-byte) | ✓ |
| Side-by-side install on a phone | — | **not verified** (no device/emulator) |
| End-to-end through the Mac gateway | — | **not run**: another session's UAT stack occupies ports 4310–4320 |

## 4. Founder Firebase and GitHub setup instructions
Exact steps 1–10 (Firebase project, `com.fitflexafrica.mobile.uat` app, `GOOGLE_SERVICES_JSON_UAT`,
`UAT_FIREBASE_PROJECT_ID`, `UAT_API_ALLOWED_HOSTS`, `UAT_API_BASE`, starting the backend, building/installing, confirming
the environment, shutdown/cleanup): fitflex-mobile#357 `docs/uat/rewards-device-uat.md` §2.

## 5. Android and iPhone testing strategy
Android native first (UAT app on dedicated phones, HTTPS gateway + test certificate). iPhone: Safari now (UAT portal);
member app on Safari needs a small gateway addition (proposed). Native iOS: proposal with steps i1–i5 (separate bundle
`com.fitflexafrica.app.uat`, iOS app in the Firebase UAT project, overridable iOS Firebase options, UAT Xcode
configuration; route (a) Xcode install to registered devices or (b) separate TestFlight app) — #357 doc §3. Production
Firebase is never used for iOS UAT. Physical-device testing remains **pending**.

## 6. Decision register
`docs/decisions/rewards-decision-register.md`: D-R72..D-R76 statuses updated (merged, accepted), F-UAT-5 and the D-R76
amendment, D-R81..D-R91 recorded as given with the M7-0 finding for each.

## 7–17. M7-0
`docs/plans/rewards-m7-0-discovery-and-design-2026-12-22.md`:
discovery (§1), confirmed gap matrix G1–G13 (§2), permission matrix (§3), Pass eligibility and 9 examples (§4), wizard
journey (§5), notification matrix (§6), 29 screen specifications (§7), copy keys with `[SW-PENDING]` (§8), user stories
and acceptance (§9), API and database impact (§10), roadmap M7-1..M7-6 (§11), testing strategy (§12), risks and
decisions (§13).

Headline findings (VERIFIED in code):
1. **D-R81 differs from M2:** `loyalty_manage` can today submit campaigns, submit revisions and increase inventory → G7.
2. **D-R82 differs:** partner payloads expose the reviewer's user id (`decidedBy`) and admin actor ids in history; no
   required-changes field or internal note → G2.
3. No partner-readable allowance/limits (G6), no list summary (G1), no "if cancelled now" view (G5), no campaign
   notices (G3), no member-preview route (G12). G4 codes already stable.
4. Cancelling a campaign with commitments: issued and under-review rewards stay valid; **members part-way through a card
   cannot finish** (reservations released at finalisation). The cancellation screen must say so (S22).
5. `loyalty_manage` is not grantable in either app's UI today (G10).
6. Only two additive migrations are proposed; nothing touches payouts, settlement, pricing, check-in or AzamPay.

## 18. PRs, commits and CI
| Repo | PR | Head | State | Local evidence |
|---|---|---|---|---|
| fitflex-functions | #480 isolation proof | 562fb5f | open, not merged; CI **Backend Unit Tests pass** (18m05s) | full suite 5063/5063 local; new specs 14/14 on real DB; operator spec 11/11 |
| fitflex-mobile | #357 (revised) | 7147492 | open, not merged; CI **Build Android APK pass** (18m42s) | `flutter analyze` clean; `flutter test` 5144 pass, 1 skipped; local APKs: production unchanged, UAT identity correct, UAT release refused |
| fitflex (parent) | #216 | this commit | open, not merged; no CI checks on this repo | docs only |

`uat/rewards-apk` does not exist on the remote; the dedicated UAT workflow has **not** been run.

## Remaining founder decisions
F-M7-7 (staff withdraw), F-M7-8 (staff discard draft), F-M7-9 (emergency pause reason), F-M7-10 (warning threshold),
F-M7-11 (staff names in history), F-M7-12 (Swahili placeholders vs native drafts), iOS route i1 (Xcode-install vs
separate TestFlight app), and approval to push to `uat/rewards-apk` after your owner configuration.

## Known gaps (reminder)
Vendor and trainer settlement remain manual; legal text remains draft pending Tanzanian counsel; Swahili needs native
review (new M7 strings are placeholders); all Rewards flags are off in production; no physical device has been tested.
