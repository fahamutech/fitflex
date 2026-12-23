# FitFlex Rewards — M6f founder action guide (physical-device UAT)

Date 2026-12-23. One guide for everything M6f needs. It replaces the setup parts of
`rewards-m6f-readiness-pack-2026-12-22.md` §2–§8 and §14; the persona matrix, workbook, evidence rules and sign-off there
still apply. **Who does what:**

- **[F]** founder action: an external account, a decision, a physical device, or a secret. Claude does none of these.
- **[C]** local action on the Mac, in isolated databases and processes. Claude can do these on request.

Nothing here touches `main`, production, the live database, AzamPay, payouts, real customers or a store. The
`uat/rewards-apk` workflow has **not** been triggered. **No physical-device result exists yet.** Every device line below
is pending until it has real device evidence (D-R79).

---

## 0. Order of work

| # | Step | Who | Needs |
|---|---|---|---|
| 1 | Decide the iPhone route (§7): Safari now; native Simulator now; native device later | **F** | Decision |
| 2 | Create the Firebase UAT project, its Android app and (for native iOS) its iOS app (§1) | **F** | Firebase admin |
| 3 | Add one GitHub secret and three variables (§2) | **F** | GitHub admin |
| 4 | Set up and start the second UAT instance on the Mac with Rewards on (§3) | C | Founder OK to run it on the LAN |
| 5 | Build the Android UAT APK: push the reviewed RC commit to `uat/rewards-apk` (§4) | **F** (or C on an explicit go) | Steps 2–3 |
| 6 | Install on the test phones and the iPhone (§4–§6) | **F** | Physical devices |
| 7 | Run the physical sequence (§8), collect evidence | **F**, C helps | Devices on the Mac's Wi-Fi |
| 8 | Shut down and clean up (§9) | C, **F** for phones and accounts | — |

---

## 1. Firebase UAT setup **[F]**

The UAT backend signs testers in with one-time links and PINs (fake e-mail verification); it never calls Firebase. The
apps still need a Firebase project to start, and it must **not** be production (`fitflex-af-pilot`).

1. Firebase console → **Add project** → name it e.g. *FitFlex UAT*. Leave Analytics off. Do not touch the production
   project.
2. **Android app:** package **`com.fitflexafrica.mobile.uat`** (F-UAT-5). Download `google-services.json`. Do not send it
   in chat or commit it.
3. **iOS app (native iOS only):** bundle ID **`com.fitflexafrica.app.uat`** (D-R118). Download
   `GoogleService-Info.plist` and keep it at `~/.fitflex-uat/ios/GoogleService-Info-UAT.plist` on the Mac, outside every
   repository.
4. **Web:** nothing to add. The Safari member web build and the UAT portal use the UAT backend's one-time links; they
   do not sign in through Firebase. Do not add the UAT host to the production project's authorised domains.
5. Authentication: no provider needed. Cloud Messaging: leave unconfigured (push is M9, out of scope).
6. Note the **project ID** and **project number** (Project settings → General).

## 2. GitHub secret and variables **[F]**

fitflex-mobile → Settings → Secrets and variables → Actions. Claude does not create or change any of these.

| Kind | Name | Value |
|---|---|---|
| Secret | `GOOGLE_SERVICES_JSON_UAT` | Full contents of the UAT `google-services.json` |
| Variable | `UAT_FIREBASE_PROJECT_ID` | The UAT project ID, typed by hand (independent check) |
| Variable | `UAT_API_ALLOWED_HOSTS` | The Mac's LAN IP and/or `<mac-name>.local`, comma-separated |
| Variable | `UAT_API_BASE` | `https://<mac-lan-ip>:4330` (the instance API port from §3) |

Do not edit `GOOGLE_SERVICES_JSON`, `API_BASE` or any production secret. The workflow refuses a UAT file whose project
ID or number matches production, an API that is the live server, a public host, or plain http.

## 3. Mac UAT instance: start, check, stop **[C]**

The M6f stack is a **second, independent instance** (functions#489) beside the existing gym-directory UAT stack
(ports 4310–4320, which is left alone). Run from a fitflex-functions **release-candidate** worktree and a
fitflex-portal release-candidate worktree. Private files live in `~/.fitflex-uat-m6f`, never in a repository.

```bash
export FITFLEX_UAT_INSTANCE=m6f
```

```bash
FITFLEX_UAT_PORT_BASE=4330 node scripts/uat/uat.mjs setup --portal-repo=<portal RC worktree>
```

The m6f instance already exists on this Mac (set up 2026-12-23, base 4330, `UAT_REWARDS=true`, currently stopped), so
setup is needed only on another Mac or after `teardown`.

Then in `~/.fitflex-uat-m6f/uat.env` set `UAT_REWARDS=true` and a UAT-only key
`UAT_LOYALTY_CODE_HMAC_KEYS="uat1:<64 hex>"` (generate with `openssl rand -hex 32`; never reuse a production key).

```bash
node scripts/uat/uat.mjs build-portal
```

```bash
node scripts/uat/uat.mjs start
```

`start` runs every health check: database `fitflex_uat_m6f` through account `fitflex_uat_app_m6f`, isolation, backend,
portal, certificate, address, and "Rewards UAT switches on in the backend". Ports: API **4330**, portal **4331**,
certificate download **4332**, member web **4333**, backend (internal) **4340**. `GET https://<mac>:4330/health` must
answer `environment: "uat"` with `databaseVerified: true`, `integrations: "none"`, `data: "synthetic"`; otherwise the
UAT apps show their stop screen.

| Task | Command (with `FITFLEX_UAT_INSTANCE=m6f`) |
|---|---|
| Checks only | `node scripts/uat/uat.mjs health` |
| Sign-in links, only when a session starts | `node scripts/uat/uat.mjs links --session-starting` |
| End sessions, revoke links | `node scripts/uat/uat.mjs revoke --all` |
| Rebuild the made-up data | `node scripts/uat/uat.mjs reset --yes` |
| Stop backend and gateway | `node scripts/uat/uat.mjs stop` |
| Remove the instance entirely | `node scripts/uat/uat.mjs teardown --yes` |

**Known limit:** the UAT portal build turns on partner redemption only. The M7-3/M7-4 campaign screens
(`NEXT_PUBLIC_LOYALTY_CAMPAIGNS`) are not in it and are not merged into RC yet (portal#371–#374 open). M6f covers the
member and redemption journeys.

## 4. Android install **[F]**

1. **[F]** (or C on an explicit go): push the reviewed release-candidate commit to `uat/rewards-apk`. This is the only
   trigger of `.github/workflows/uat-rewards-apk.yml`. **Not done.**
2. Download the artifact `fitflex-uat-rewards-apk-<run>`. In `uat-build-manifest.json` check: `apiHost` is the Mac,
   `firebaseProject` is the UAT project, all three switches `true`, `apkSha256` equals the file's SHA-256
   (`shasum -a 256 app-debug.apk`).
3. Phone: install the test certificate (`docs/gym-directory/47-uat-device-connection.md` §3, served on port 4332), then
   allow "Install unknown apps" for the file manager and install `app-debug.apk`. It installs as **FitFlex UAT** beside
   the Play app.
4. Open it: the amber **UAT** ribbon must show. A stop screen means isolation failed: stop and report; do not work
   around it.

## 5. iPhone Safari **[F]**

1. Install and trust the test certificate: doc 47 §2 (Settings → General → VPN & Device Management, then About →
   Certificate Trust Settings).
2. Open `https://<mac-lan-ip>:4333/` (member web) and `https://<mac-lan-ip>:4331/` (portal). Evidence is labelled
   "iPhone Safari web", never "native iOS".
3. Remove the profile when UAT ends (doc 47 §2 Remove).

## 6. Native iPhone via Xcode

**Simulator [C], on release-candidate (fitflex-mobile#370, D-R118):**

```bash
xcrun simctl keychain booted add-root-cert ~/.fitflex-uat-m6f/ca/ca.crt
```

```bash
scripts/uat/ios-uat.sh run https://localhost:4330 ~/.fitflex-uat/ios/GoogleService-Info-UAT.plist "iPhone 18 Pro"
```

It refuses the live API, plain http off the Mac, a production plist, a plist for another bundle, or a plist inside the
repository. Simulator results are labelled "iOS Simulator", not device evidence.

**Physical iPhone [F decision first]:** a signed build of `com.fitflexafrica.app.uat` would create an App ID, a
development profile and a device registration in team UT3M2LB58H. D-R118 does not allow that without separate
approval. Choices: A (approve App ID + one device), B (founder's personal team, 7-day install), C (Simulator + Safari
only). Details in fitflex-mobile `docs/uat/rewards-ios-uat.md` §4.

## 7. iPhone route decision **[F]**

| Route | Evidence label | Status |
|---|---|---|
| Safari member web over the Mac gateway | iPhone Safari web | Ready to run (§5) |
| Native iOS Simulator | iOS Simulator | On release-candidate (fitflex-mobile#370, D-R118); needs the UAT Firebase iOS app (§1) |
| Native physical iPhone (Xcode) | Native iOS device | Needs App ID/device approval (§6) |
| TestFlight UAT | — | Not recommended; not authorised |

## 8. Physical testing sequence **[F]**, C assisting

Order the sessions so that each starts from data that the reset can restore:

1. `health` green; `reset --yes` to start from fresh synthetic data; issue links with `--session-starting`.
2. **Android member:** sign in → campaign list → eligibility (direct member) → join → card shows stamps.
3. **Partner phone / portal:** staff QR check-in of the member → stamp lands once (retry the scan: no second stamp).
4. Repeat to the target → reward issued → member opens the code (QR + short code).
5. **Counter:** desk staff validates (camera on the partner phone, then the USB scanner on the laptop portal), confirms,
   then retries confirm (same answer, one redemption).
6. **Network:** airplane mode mid-confirm → clear message → reconnect → retry succeeds once.
7. **Pass visitor** (persona with platform Pass visits) joins via Pass history; a member with too few visits is refused.
8. **iPhone Safari**, then **Simulator**, repeat steps 2 and 4 (member side only).
9. Large text and Swahili on the small Android phone: screens fit, no clipped buttons.
10. `revoke --all` at the end of each day.

Record every step in the workbook with time, device, route label and screenshot or video. A step without device
evidence stays "not verified".

## 9. Cleanup and shutdown

| Step | Who |
|---|---|
| `revoke --all`, then `stop` (instance m6f only) | C |
| Export evidence and the workbook | C, **F** checks |
| `teardown --yes` (drops `fitflex_uat_m6f`, its account and `~/.fitflex-uat-m6f`) after sign-off | C on **F** OK |
| `scripts/uat/ios-uat.sh clean`; delete the Simulator app | C |
| Uninstall FitFlex UAT from phones; remove the test certificate (doc 47 §4) | **F** |
| Delete the `uat/rewards-apk` branch when no longer needed | **F** OK |
| Optionally remove `GOOGLE_SERVICES_JSON_UAT` and the UAT variables, and the Firebase UAT project | **F** |

Sign-off does **not** turn on any production flag. That needs a separate founder instruction.

## 10. Known gaps carried into M6f

- Every Rewards flag is off in production; nothing here changes that.
- Swahili strings are drafts pending native review; legal text is draft pending Tanzanian counsel.
- Vendor and trainer settlement remain manual; Rewards changes no payment or payout.
- No physical device has run any Rewards build yet. Native iOS device testing needs the §6 decision.
- Two mobile tests fail on release-candidate independently of Rewards (`test/member_activity_test.dart`, the visit
  log tiles); reported, not fixed here.
- The Mac disk was 99% full on 2026-12-23 (about 6 GB free). Free space before building the APK or iOS app locally.
