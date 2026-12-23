# FitFlex Rewards M5 / M5B: physical-device UAT readiness (2026-12-20)

**Status: ready to run once one owner decision is made (§2). No device has been tested yet.** Nothing in this document changes CI, a secret, a production flag or production data.

## 1. What has actually been tested, and on what

| Platform | What ran | Result |
|---|---|---|
| Flutter web (Chromium, 390×844 phone viewport) | End-to-end journey against a local backend on an isolated database (`fitflex_ci_rewards_uat_1220`, synthetic seed). Steps: discover, join, scan the gym QR through a fake camera, dispute and reinstate, leave and rejoin, complete the card, profile tile, gym page, missing-stamp request | 12/12 on the merged M5 (the one first-run miss was a timing issue in my script, re-checked by screenshot) |
| Flutter widget tests (`test/rewards_test.dart`) | Every Rewards screen, including slow and failed responses (`RecordingApi.hold/fail`), 320 dp wide, 1.3× text, English and Swahili, light and dark | 58/58 on the M5B branch |
| Android APK | Built by CI only (Build Android APK passed on fitflex-mobile#354) | Not installed on any phone |
| iOS | Not built for this work | — |

**Not tested:**
- a physical Android or iPhone
- a real camera scanning a printed gym QR
- reception scanning a member's QR on a partner phone
- a real slow mobile network
- the system font-size and screen-reader settings on a phone
- push notifications

## 2. The blocker: Firebase configuration for a UAT phone build

- **How the config is supplied today.** CI writes `android/app/google-services.json` from the repository secret `GOOGLE_SERVICES_JSON` (`build-flutter.yml`, `distribute-android.yml`). iOS does the same in `ios-testflight.yml`. Both files are git-ignored, and no copy exists in my worktrees. That secret is the existing authorised mechanism, and I have not read or moved it.
- **Problem 1: the app would start in the wrong mode against the live server.** The distribution workflow takes `API_BASE` from the repository variable (the live server by default) and has no `LOYALTY_REWARDS` input. A tester build from it today would point at the live server with Rewards off.
- **Problem 2: the existing secret is the production Firebase project's client config.** A UAT build carrying it registers push tokens and analytics with the production Firebase project. Your instruction rules out production credentials, so this needs your call (§2.1).

### 2.1 Options (owner decision **D-UAT-1**)

| Option | What it needs | Production touch |
|---|---|---|
| **A (recommended):** a separate Firebase *UAT* Android/iOS app (new app IDs, e.g. `com.fitflexafrica.app.uat`) whose config goes into a **new** secret `GOOGLE_SERVICES_JSON_UAT` | You create the Firebase UAT app and the secret. Then a small, approved change to `distribute-android.yml`: inputs `uat_rewards` and `uat_api_base`; when set, use the UAT secret, `--dart-define=LOYALTY_REWARDS=true` and the given backend | None |
| B: the existing secret, with Firebase push off in the UAT build | Same workflow inputs, plus checking that the app runs with messaging unregistered | Client config of the production project is still embedded; analytics may still report there |
| C: local build on this Mac with a config file you place yourself | You copy a UAT (not production) config into the worktree; I build and install over USB with your OK | None, if the file is a UAT config |

The CI change for A/B is **prepared but not applied**. Rule: no CI changes without approval. The shape:

```yaml
# distribute-android.yml — workflow_dispatch inputs (proposal, not committed)
uat_rewards:   { description: 'UAT build: Rewards on, isolated backend', type: boolean, default: false }
uat_api_base:  { description: 'UAT backend URL (isolated database only)', type: string, default: '' }
# build step: when inputs.uat_rewards, write GOOGLE_SERVICES_JSON_UAT instead,
# add --dart-define=LOYALTY_REWARDS=true, and use inputs.uat_api_base for API_BASE.
# Refuse to build if uat_rewards is set and uat_api_base is empty or the live server.
```

### 2.2 Backend the phones talk to
- An isolated backend on this Mac, reachable on the local Wi-Fi at `http://<mac-lan-ip>:4460`.
- Database: a fresh `fitflex_ci_rewards_uat_*` seeded by `scripts/uat/rewards-demo.mjs`. It refuses any database not named `fitflex_ci_`/`fitflex_uat_`.
- Settings:
  - `VERIFICATION_EMAIL_PROVIDER=fake`, `IDENTITY_V2`, `V2_PIN_LOGIN` (PIN sign-in, no production Firebase sign-in)
  - Rewards flags on only in that process: `LOYALTY`, `LOYALTY_CAMPAIGNS`, `LOYALTY_ENROLMENT`, `LOYALTY_STAMPS`, `LOYALTY_RECONCILIATION`, plus `LOYALTY_PLATFORM_MEMBERS` for M5B
  - `LOYALTY_WELCOME_CREDITS` off unless that scenario is being tested
- Release builds refuse plain `http`. A UAT build therefore needs either a debug or profile build, or the backend behind a local HTTPS tunnel that you approve. **Decision D-UAT-2.**

## 3. Scenarios to run on the devices

Each row runs on: a small Android (≤ 5.5"), a large Android, an iPhone. Run it in English and Swahili, with the system font at largest, and once with TalkBack/VoiceOver.

| # | Scenario | Pass when |
|---|---|---|
| D1 | Scan the printed gym QR with the phone camera (direct member) | Check-in confirmed, then "Stamp added" within the polling window; card shows +1 |
| D2 | Reception scans the member's QR on the partner phone | Same as D1 on the member phone; no second stamp on a second scan the same day |
| D3 | FitFlex Pass member with no card scans at a gym with a pass-audience campaign (M5B) | Invitation shows after check-in; nothing joins until they tap through and accept |
| D4 | Kill and reopen the app; pull to refresh on My Rewards | Same stamps; no duplicate requests visible |
| D5 | Slow network (Android developer options or iOS Network Link Conditioner "3G"/"Very bad") | Spinners, then the result; "still checking" copy rather than an error; no double join |
| D6 | Airplane mode during join | Clear error, retry works, exactly one card |
| D7 | Switch language EN↔SW on every Rewards screen | No English left in Swahili; no clipped text at largest font |
| D8 | Screen reader on the card | Reads "1 of 3 qualifying visits completed", stamp states and buttons |
| D9 | Missing stamp: report a visit before and after the one-hour wait | Before: explains the wait; after: reference shown, later answer shown |
| D10 | Leave the programme, rejoin | Old card in history; new card starts at 0 |
| D11 | Membership expired (direct-only campaign) | Home and card explain it; no stamp for visits after expiry |

Record each run as device, OS version, language, font size, result and screenshot. Use only the seeded accounts.

## 4. What I need from you
1. **D-UAT-1:** A, B or C.
2. **D-UAT-2:** debug/profile build or an HTTPS tunnel.
3. Approval to apply the workflow change (A/B only).
4. Your OK before anything is installed on your iPhone.
