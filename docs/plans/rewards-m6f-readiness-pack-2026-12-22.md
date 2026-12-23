# FitFlex Rewards — M6f readiness pack (physical-device UAT)

Prepared 22 Dec 2026 under D-R76..D-R80. **Status: preparation only. Nothing in this pack has been run on a device,
and there are no device passes.** M6f starts after the founder approves it and completes the actions marked **[F]**.

Legend:
- **[F]** needs the founder in person: physical access to devices, or admin credentials (Firebase, GitHub settings).
- **[F-admin]** an admin console action that only the founder can take.
- **[C]** I can do it once the [F] items exist and the founder says go.

Companion files:
- Workbook: `docs/plans/rewards-m6f-uat-workbook-2026-12-22.xlsx`. Sheets: Tests, Personas, Timing, Invariants, Defects, Evidence classes, Sign-off.
- Earlier plan: `rewards-m6f-device-uat-plan-2026-12-22.md`. All its scenarios are kept. D-R78 replaces its §4.4 timing rule.

---

## 1. Updated plan (summary)

| Stage | What | Who | Gate |
|---|---|---|---|
| 0 | Merge prerequisites into release-candidate after founder review: functions#476, functions#477, portal#365, mobile#362. #357 stays a proposal. | [F] review, then [C] merge | CI green on final heads |
| 1 | Firebase UAT project, Android app, GitHub secret and variables (§4, §5) | **[F-admin]** | Workflow step 2 accepts the config |
| 2 | Isolated UAT database and backend on the Mac, with `FITFLEX_ENVIRONMENT_LABEL=uat` and seeded personas (§8, §9) | [C], with [F] approval to start | `/health` answers `environment: uat`; seed verified |
| 3 | Build the UAT APK: push the RC commit to `uat/rewards-apk` (§6) | [F] approves; [C] or [F] pushes | Manifest checked; app shows the UAT ribbon |
| 4 | Install on dedicated test phones; iPhone route chosen (§6, §7) | **[F]** physical access | UAT ribbon visible; stop screen absent |
| 5 | Run the workbook: functional, then timing (≥ 20 per method), then invariants | [F] devices + [C] database checks | — |
| 6 | Defects triaged and fixed on RC; affected tests re-run | [C] | No open Critical or High |
| 7 | Sign-off (§13) | **[F]** | Signed workbook |
| 8 | Shutdown and cleanup (§14) | [C] + [F] | Checklist complete |

Production activation or any pilot is not part of M6f. Both stay blocked until stage 7 is signed (D-R80).

## 2. Environment setup guide (overview)

```
 Member phone (UAT APK) ─┐                ┌─ Partner phone (UAT APK)
                         ├─ Wi-Fi (LAN) ──┤
 Laptop/tablet portal ───┘        │       └─ USB scanner → laptop
                                  ▼
          Mac: fitflex-functions (release-candidate)  — FITFLEX_ENVIRONMENT_LABEL=uat
               DB: fitflex_uat_rewards_m6f (local Postgres, synthetic only)
               Portal: next start (NEXT_PUBLIC_LOYALTY_PARTNER_REDEMPTION=true, API = the Mac)
```

- **Backend [C].** A release-candidate worktree with `npm ci --ignore-scripts`. Point `DATABASE_URL` at `fitflex_uat_rewards_m6f` on localhost. The seed scripts refuse any database not named `fitflex_(ci|uat)_*` and refuse live hosts.
- **Backend flags (isolated process only):** `LOYALTY`, `LOYALTY_ENROLMENT`, `LOYALTY_REDEEM`, `LOYALTY_REDEMPTION_CORRECTIONS`, `IDENTITY_V2`, `V2_PIN_LOGIN`, `VERIFICATION_EMAIL_PROVIDER=fake`, `FITFLEX_ENVIRONMENT_LABEL=uat`. Firebase hosts are blocked for the backend process (memory rule "UAT: avoid Firebase prod sign-in").
- **Portal [C].** `NEXT_PUBLIC_API_BASE=http://<mac-lan-ip>:4460` and `NEXT_PUBLIC_LOYALTY_PARTNER_REDEMPTION=true`, built locally. It is never deployed.
- **Network.** D-UAT-2 option A (Android, same Wi-Fi). For iPhone, see §7.

## 3. Founder checklist

| # | Action | Needs | Done |
|---|---|---|---|
| F1 | Review and approve merging functions#476, functions#477, portal#365 and mobile#362 into release-candidate | GitHub | ☐ |
| F2 | Decide F-UAT-5: a separate install identity `com.fitflexafrica.mobile.uat`. If yes, a follow-up build-config PR is needed. | Decision | ☐ |
| F3 | Create the Firebase UAT project and its Android app (§4) | **Firebase admin** | ☐ |
| F4 | Add the GitHub secret and three variables (§5) | **GitHub admin** | ☐ |
| F5 | Approve starting the isolated UAT backend on the Mac, reachable on the LAN | Decision | ☐ |
| F6 | Provide the devices and kit (§15). Use dedicated test phones, not personal phones with the Play app. | **Physical** | ☐ |
| F7 | Choose the iPhone route (§7) | Decision | ☐ |
| F8 | Run, or be present for, the device sessions; take or approve the evidence | **Physical** | ☐ |
| F9 | Sign off (§13), or record the reasons for no-go | Decision | ☐ |

## 4. Firebase UAT setup instructions [F-admin]

1. In the Firebase console, choose Add project and name it, for example, **FitFlex UAT**. Do not reuse or modify the production project.
2. Add an Android app with package `com.fitflexafrica.mobile`, or `com.fitflexafrica.mobile.uat` if F2 is yes. Download its `google-services.json`. Do not send it in chat or commit it.
3. In Authentication, enable only the providers the scenarios need. The UAT backend uses PIN login with fake email verification, so Firebase sign-in is not exercised.
4. Leave Cloud Messaging unconfigured. Push is out of M6f scope (M9).
5. Note the project id. It goes in the variable `UAT_FIREBASE_PROJECT_ID`, typed by hand as an independent check.

## 5. GitHub secret and variable instructions [F-admin]

These go in fitflex-mobile → Settings → Secrets and variables → Actions.

| Kind | Name | Value | Why |
|---|---|---|---|
| Secret | `GOOGLE_SERVICES_JSON_UAT` | The full contents of the UAT `google-services.json` | Build config; never printed |
| Variable | `UAT_FIREBASE_PROJECT_ID` | The UAT project id | Independent check against the secret |
| Variable | `UAT_API_ALLOWED_HOSTS` | For example the Mac's LAN IP, or `<mac-name>.local` (comma-separated) | Approved destination policy |
| Variable | `UAT_API_BASE` | For example `http://192.168.x.y:4460` | Used by the `uat/rewards-apk` push |

Do not edit `GOOGLE_SERVICES_JSON`, `API_BASE` or any production secret. I do not create or change any of these.

## 6. Android install [F physical]

1. **[C]** On approval, push the reviewed release-candidate commit to `uat/rewards-apk`. This starts the workflow.
2. Download the artifact `fitflex-uat-rewards-apk-<run>`. In `uat-build-manifest.json`, check:
   - `apiHost` is the Mac;
   - `firebaseProject` is the UAT project;
   - all three switches are `true`;
   - the `apkSha256` value matches the file's own SHA-256.
3. On a dedicated test phone without the Play app, allow "Install unknown apps" for the file manager and install `app-debug.apk`.
4. Open the app. It must show the orange **UAT** ribbon. A stop screen ("UAT build stopped…") means isolation failed: stop and report it, and do not work around it.
5. Sign in with a seeded persona PIN from the private seed output (§9). Never use a real account.

## 7. iPhone options [F decision]

| Option | What it proves | Native iOS evidence? | Cost and effort |
|---|---|---|---|
| A. iPhone Safari → Flutter web build against the UAT backend over local HTTPS (D-UAT-2 option B) | Member screens, QR display, Safari camera permission for the portal | **No**: labelled "iPhone Safari web" (D-R79) | Local CA profile on the phone; no account |
| B. Xcode debug build to a cable-attached iPhone, using a UAT Firebase iOS app | Native iOS member app | Yes | Needs a UAT iOS Firebase app and an iOS options override (the iOS equivalent of #357; **not built**); founder's Apple developer account |
| C. TestFlight UAT build | Native iOS | Yes | Shares the production bundle and App Store Connect record. **Not recommended** (risk of mixing with real testers). |

Recommendation: A now, for coverage. Then B as a follow-up, before any iOS pilot. Native iOS stays "pending" until B is done.

## 8. Isolated database setup and cleanup [C]

Setup:
- `createdb fitflex_uat_rewards_m6f` on localhost. Check the name before every write; the scripts refuse other names.
- Run migrations (`db:setup:ci` pattern), then the seed: `scripts/uat/rewards-m6c-demo.mjs`, `rewards-m5b-demo.mjs` and the persona extensions in §9.
- Seed output (PINs, synthetic phone numbers) goes to a mode-600 file in the scratchpad, never into the repo or chat.

Cleanup (also §14):
- Stop the backend and portal processes started for UAT.
- `dropdb fitflex_uat_rewards_m6f` once evidence is exported and the founder has signed.
- Delete the seed output file and the local `.env` files.
- On phones, uninstall the UAT APK.

## 9. Synthetic persona matrix (D-R77 eligibility)

All personas are synthetic, with `+2557000000xx`-style numbers. Eligibility follows D-R44..D-R51 (M5B) exactly as decided.

| ID | Persona | Setup | Used for |
|---|---|---|---|
| P01 | Pass visitor, no direct subscription | Active FitFlex Pass, visits at Gym A | Pass-based campaign eligibility |
| P02 | Historical Pass visits, Pass expired | Pass ended; visits inside lookback | Pass-historical lookback |
| P03 | Active direct subscriber | Direct plan at Gym A | Direct campaign |
| P04 | Combined eligibility | Direct plan plus Pass visits | Combined campaign; no double counting |
| P05 | New joiner, welcome credits | First enrolment | Welcome credits (D-R44: first enrolment only) |
| P06 | Rejoiner | Left and rejoined | No duplicate welcome credits |
| P07 | Pass → direct transition | Pass, then direct plan mid-card | Card continuity |
| P08 | Earned before subscription expiry | Reward issued, plan then ended | Reward still redeemable within its validity |
| P09 | Shared device, member B | Same phone as P03 | Account change on a shared device |
| S01 | Gym A owner | Owns A and B | Gym change, permission changes |
| S02 | Gym A receptionist | `loyalty_redeem` only | Redemption; revocation mid-recovery |
| S03 | Gym B receptionist | `loyalty_redeem` at B | Cross-gym refusal |
| S04 | Staff without `loyalty_redeem` | `checkins` only | Unauthorised refusal |
| M01–M10 | Ten members with issued rewards | Gym A | 10 consecutive members in reception mode |

## 10. UAT workbook (spreadsheet)

The workbook is `rewards-m6f-uat-workbook-2026-12-22.xlsx`. Its **Tests** sheet has the founder's columns:

> test ID, requirement, persona, prerequisites, steps, expected, actual, device, OS, build, language, result, evidence ref, severity, retest

It holds every earlier M6f scenario (4.1.1–4.3.5), the 22 D-R77 scenarios and the D-R72..D-R75 checks.
- **Timing** has 20 rows per method, with median, p95 and worst computed against the D-R78 targets.
- **Invariants** has the D-R78 mandatory-zero checks and the database queries that prove them.

D-R78 targets:

| Measure | Target | Sample |
|---|---|---|
| QR (camera) median, open → handed over | ≤ 15 s | ≥ 20 |
| USB scanner median | ≤ 12 s | ≥ 20 |
| Manual code median | ≤ 25 s | ≥ 20 |
| Member status update after confirm | ≤ 5 s | ≥ 20 |
| QR recognised within 2 attempts | ≥ 95% | ≥ 20 |

Mandatory zeros:
- duplicate effective redemptions
- false successes
- cross-gym redemptions
- unauthorised redemptions
- unexplained lost rewards
- credential exposure
- unrelated financial or membership effects

A corrected redemption (status `corrected` after an approved correction) is legitimate. It is counted separately and is not a duplicate.

## 11. Evidence guidance (D-R79)

- **Separate evidence classes.** Report each class on its own; never merge them.
  - native Android
  - native iOS
  - iPhone Safari web
  - Android browser
  - desktop portal
  - tablet portal
  - real webcam
  - real USB scanner
  - simulated browser

  Flutter web or Safari is **never** native iOS evidence. Earlier M6c–M6e browser evidence is "simulated browser".
- **Masking.** Mask every QR and 6-digit code in screenshots and recordings, including spent ones: blur the whole code area before saving, and do it on the device or the Mac, not in a shared tool. Mask PINs and phone numbers too.
- **Naming.** Use `M6F-<testID>-<class>-<device>-<lang>-<n>.png|mp4`. Store files in the parent repo under `docs/plans/rewards-m6f-evidence-<date>/` only after masking. Never put evidence in the apps.
- **With each test.** Record the reference shown on both sides, the EAT time, the build manifest SHA, and the backend audit row ids.

## 12. Defect register

This is the **Defects** sheet in the workbook. Columns:
- defect ID, test ID, title, steps, expected, actual
- device, OS, build, language, evidence class, evidence ref
- severity, status, owner, fix PR, retest result, retest date

Severity scale:
- **Critical:** any mandatory-zero breach, a credential exposed, or the wrong gym. Blocks sign-off.
- **High:** the flow is blocked with no workaround, or data is wrong. Blocks sign-off.
- **Medium:** a workaround exists. Sign-off needs the founder's acceptance.
- **Low:** cosmetic, or copy.

## 13. Sign-off template

This is the **Sign-off** sheet in the workbook. It records:
- build manifest SHA, backend commit, portal commit;
- the evidence classes covered and those not covered;
- a timing table against the targets;
- the mandatory zeros (each must read 0);
- open defects by severity;
- known gaps carried forward (Swahili native review, legal text pending counsel, flags off, settlement manual);
- decision: go to a limited pilot proposal / no-go, with reasons;
- founder name, date and signature.

Sign-off does **not** turn on any production flag. That needs a separate founder instruction (rule 2).

## 14. Rollback and shutdown checklist

- ☐ Stop the UAT backend, portal and any tunnel or proxy started for M6f (by process id).
- ☐ Confirm no production flag, secret, variable or Firebase setting was changed. Compare against the founder checklist.
- ☐ Delete the `uat/rewards-apk` branch once the build is no longer needed (founder OK).
- ☐ Uninstall the UAT APK from the test phones, and remove the local CA profile from the iPhone if one was used.
- ☐ Export the evidence and workbook, then `dropdb fitflex_uat_rewards_m6f` and delete the seed output.
- ☐ Optionally the founder removes `GOOGLE_SERVICES_JSON_UAT` and the UAT variables [F-admin], or keeps them for M7 UAT.
- ☐ If a defect needs code changes: fix on a feature branch into release-candidate, never on `uat/rewards-apk`.

## 15. Hardware checklist [F physical]

| Item | Minimum | Have |
|---|---|---|
| Android phone, small screen (≈5″, 720p, Android 9–11) | Member, large text | ☐ |
| Android phone, mid-range (Android 12+) | Partner app camera | ☐ |
| iPhone (iOS 16+) | Member: Safari route A or native route B | ☐ |
| Laptop with built-in webcam + Chrome | Desktop portal | ☐ |
| Tablet (iPad or Android), landscape | Reception mode | ☐ |
| USB HID 2D scanner able to read QR codes from screens, suffix = Enter | Scanner timing | ☐ |
| Stopwatch or screen recorder with timestamps | Timing | ☐ |
| A Wi-Fi network you control; mobile data on one phone | Network transitions | ☐ |
| Dim and bright counter positions | Lighting | ☐ |

## 16. Known gaps carried into M6f

- Swahili strings are drafts pending native review.
- Legal text is draft pending Tanzanian counsel.
- Every Rewards flag is off in production.
- Vendor and trainer settlement is still manual; Rewards changes no payout.
- Native iOS has no UAT build yet (option B is not built).
- A real process kill has only been simulated in automation.
