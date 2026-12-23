# FitFlex Rewards — M6f device UAT: founder setup guide (standalone)

**Date:** 22 Dec 2026. **Status:** guide only. Nothing below has been created or run for you. No Apple or Firebase resource,
GitHub secret or variable exists yet; `uat/rewards-apk` has not been pushed; the UAT workflow has never run.

What you need first: fitflex-functions#480 (backend proves isolation on `/health`) and fitflex-mobile#357 (UAT app
"FitFlex UAT") **reviewed and merged into release-candidate** — on your word only. Neither touches `main`, production
signing, the Play listing or production Firebase.

Order: **Android first** (§1–§4), then iPhone Safari (§5), then native iPhone through Xcode (§6, route i1 — selected).

---

## 0. What "isolated" means here (checked automatically; you only confirm the result)

The UAT app opens only if **all** hold, otherwise it shows a stop screen with a code:
- its API is **HTTPS to a private address** on your Wi-Fi (the Mac's gateway), never the live server;
- its Firebase project is the **UAT** project, never production (`fitflex-af-pilot`);
- it runs as `com.fitflexafrica.mobile.uat` ("FitFlex UAT"), never the production package;
- the backend's `/health` **proves**: a local `fitflex_uat_*` database through a restricted `fitflex_uat_*` account, checked
  at start-up and again live; **no** production integration configured (no Firebase service account, SMS, e-mail,
  AzamPay/Selcom, WhatsApp, alerts), so no live payment, payout, settlement or message can happen; and **only made-up
  accounts** (reserved test e-mail domains). A label alone is never accepted.

Checked in code: the app's test (`uatHealthProvesIsolation`) and the backend's answer (`uat-database-guard`) use the same
fields — `environment: "uat"`, `uat.database` matching `fitflex_uat_…`, `databaseVerified: true`,
`integrations: "none"`, `data: "synthetic"` (compared 22 Dec 2026).

## 1. Firebase UAT project (Firebase console, you)
1. console.firebase.google.com → **Add project** → "FitFlex UAT" (id e.g. `fitflex-uat`; **not** `fitflex-af-pilot`).
   Analytics off; Spark (free) plan. Cost: none.
2. **Add app → Android**: package **`com.fitflexafrica.mobile.uat`**, nickname "FitFlex UAT". No SHA needed.
3. Download `google-services.json`. Do not put it in a chat, a shared drive or a repository.

## 2. GitHub (fitflex-mobile → Settings → Secrets and variables → Actions, you)
| Kind | Name | Value |
|---|---|---|
| Secret | `GOOGLE_SERVICES_JSON_UAT` | the whole file from §1.3 (then delete the file) |
| Variable | `UAT_FIREBASE_PROJECT_ID` | the UAT project id, typed by hand |
| Variable | `UAT_API_ALLOWED_HOSTS` | the Mac's private Wi-Fi address and/or `.local` name (printed by `uat.mjs start`), comma-separated |
| Variable | `UAT_API_BASE` | `https://<one of those hosts>:4310` |

The workflow refuses: a public host, plain HTTP, the live server, a Firebase file naming production's id or number, or a
file without the `com.fitflexafrica.mobile.uat` app.

## 3. The isolated backend on the Mac (you, in a fitflex-functions release-candidate checkout)
1. First time: `node scripts/uat/uat.mjs setup --portal-repo=<fitflex-portal RC checkout>`.
2. Rewards on (once) in `~/.fitflex-uat/uat.env`: `UAT_REWARDS=true` and
   `UAT_LOYALTY_CODE_HMAC_KEYS=uat1:<output of openssl rand -hex 32>`.
3. `node scripts/uat/uat.mjs reset --yes`, then load the Rewards scenario (made-up accounts only):
   `scripts/uat/README-rewards-demo.md`.
4. `node scripts/uat/uat.mjs start` — every line green, including **"Backend proves it is an isolated UAT backend
   (/health)"**. Listens on 127.0.0.1; phones use the HTTPS gateway (4310 backend, 4311 portal, 4312 certificate). No
   tunnel, no port forwarding.
5. Each test phone: install and trust the test certificate (parent repo `docs/gym-directory/47-uat-device-connection.md`
   §3 Android, §2 iPhone); compare the fingerprint `uat.mjs start` prints.

**Second stack (updated 2026-12-23).** With functions#489 (stacked on #480) a Mac can run more than one stack: see §7.
The end-to-end gateway run was done on 23 Dec 2026 on a second instance, `m6f`, while the other session's stack kept
4310–4320. All 18 health checks passed.

## 4. Build and install the Android UAT app
1. On your word only: the reviewed `release-candidate` commit is pushed to branch **`uat/rewards-apk`** (the workflow
   is not on `main`, so the button does not exist yet; this branch starts it). It builds a **debug** APK.
2. Actions → the run → Artifacts. In `uat-build-manifest.json` check: package `com.fitflexafrica.mobile.uat`, your API
   host, your UAT Firebase project, switches `LOYALTY_REWARDS`, `LOYALTY_REDEMPTION`, `LOYALTY_PARTNER_REDEMPTION`.
3. Dedicated test phone: install `app-debug.apk`. "FitFlex UAT" (amber "UAT" icon) installs **beside** FitFlex Af.
4. Before any test: UAT ribbon on every screen; it opens past the start screen; sign in with a seeded test account
   only; `node scripts/uat/uat.mjs health` all green. A stop screen means stop: note the code, do not work around it.
5. Afterwards: `uat.mjs revoke --all`, `uat.mjs stop`; uninstall FitFlex UAT; remove the certificate. When UAT is
   finished: delete the secret, the three variables, the `uat/rewards-apk` branch and the Firebase UAT project.

Production build unchanged (verified locally 22 Dec 2026 with `aapt2`): `com.fitflexafrica.mobile`, "FitFlex Af", no
network policy, no UAT icons; a UAT **release** build is refused.

## 5. iPhone Safari (no new Apple or Firebase resources)
- **Now:** the partner side runs in iPhone Safari on the UAT portal `https://<Mac IP>:4311/` (redemption, history,
  status, cases) with the test certificate trusted.
- **Member app in Safari — gateway side built (functions#489, not merged):** the gateway serves a member web build on its
  own HTTPS port (4313, or base + 3 on an instance), applying the same address swap as the portal. `health` checks it.
  - What is still needed (your steps first):
    1. Firebase UAT project → Add app → **Web**; keep the web config off repositories and chats.
    2. After #357 is approved, build from it in a mobile checkout:
       `flutter build web --dart-define=API_BASE=https://uat-backend.fitflex.invalid:4310 --dart-define=UAT_BUILD=true`
       plus the three Rewards switches and the Firebase UAT web options as dart-defines.
    3. Run `FITFLEX_UAT_INSTANCE=m6f node scripts/uat/uat.mjs setup --member-web=<that checkout>/build/web`, then `start`.
  - The web start-up applies the same `/health` proof. Web has no package name, so the package check does not apply there.
  - A web UAT build made with the production Firebase options must never be served: the UAT start-up refuses the
    production project.
  - Evidence class: **iPhone Safari web**, never native iOS (D-R79).

## 6. Native iPhone — route i1 (Xcode install to registered test iPhones): approach and UAT configuration proposal
Selected by you on 22 Dec 2026. **Nothing created.** No App Store Connect change, no TestFlight, no distribution.

| Step | What | Who |
|---|---|---|
| 1 | Install Xcode on the Mac (App Store); sign in with the Apple ID on team **UT3M2LB58H** in Xcode → Settings → Accounts | you |
| 2 | Register each test iPhone's UDID on the team (Apple developer account → Devices); enable Developer Mode on each iPhone | you |
| 3 | Register bundle id **`com.fitflexafrica.app.uat`** (Identifiers). Explicit id, no new capabilities except those the production app already uses | you (Apple admin) |
| 4 | Firebase UAT project → **Add app → iOS**, bundle `com.fitflexafrica.app.uat`; download `GoogleService-Info.plist` and keep it off repositories and chats | you |
| 5 | Code (proposed, built only after your OK): see below | me |
| 6 | On the Mac: `flutter build ios --debug --flavor uat` / run from Xcode with the **UAT** scheme to a connected iPhone; automatic signing with a development profile for `com.fitflexafrica.app.uat` | you (Xcode signs with your account) |
| 7 | On the iPhone: trust the developer (Settings → General → VPN & Device Management), install the test CA (§3.5), open "FitFlex UAT" | you |

**Proposed UAT configuration (code, not made):**
- An Xcode build configuration and scheme **UAT** (Debug-based): `PRODUCT_BUNDLE_IDENTIFIER = com.fitflexafrica.app.uat`,
  display name "FitFlex UAT", the amber UAT app icon set, `UAT_BUILD=true`. Production configurations, bundle id
  `com.fitflexafrica.app`, signing and the TestFlight workflow stay untouched.
- iOS Firebase options overridable by `FIREBASE_IOS_*` dart-defines (as Android already is in #357); without them the
  production values are used exactly as now (unit test). The plist is supplied locally at build time from a path outside
  the repository; never committed.
- App Transport Security for the UAT configuration only: HTTPS to the Mac's private address/`.local` name, trusting the
  installed test CA (no `NSAllowsArbitraryLoads`).
- Start-up check extended to iOS: refuse unless bundle id is `com.fitflexafrica.app.uat`, the Firebase project is not
  production's, and `/health` proves isolation (today a UAT build refuses to start on iOS at all).
- Limits of i1: development builds expire (7 days on a free account, a year with the paid team profile); only registered
  devices; push needs an APNs key in the **UAT** Firebase project if push is ever tested (not in M6f).

## 7. A second UAT stack on one Mac (built 2026-12-23: functions#489, stacked on #480, not merged)

Every command takes `FITFLEX_UAT_INSTANCE=<name>`. Without it, the default stack is unchanged.

1. Use a fitflex-portal checkout of its own: its `out/` folder is served live, and setup refuses a checkout that another stack uses.
2. `FITFLEX_UAT_INSTANCE=m6f FITFLEX_UAT_PORT_BASE=4330 node scripts/uat/uat.mjs setup --portal-repo=<own portal checkout>`
   - Ports: 4330 backend, 4331 portal, 4332 certificate, 4333 member web, 4340 internal.
   - Account: `fitflex_uat_app_m6f`. Database: `fitflex_uat_m6f`. Folder: `~/.fitflex-uat-m6f`.
3. Rewards on: add `UAT_REWARDS=true` and a UAT key to `~/.fitflex-uat-m6f/uat.env`, as in §3. Then `build-portal`, so the
   partner Rewards screens are in the UAT portal.
4. `FITFLEX_UAT_INSTANCE=m6f node scripts/uat/uat.mjs start` (or `health`, `links --session-starting`, `stop`).
5. When finished: `FITFLEX_UAT_INSTANCE=m6f node scripts/uat/uat.mjs teardown --yes`. This drops the instance's database and
   account and deletes its folder. It is never allowed on the default stack.

Setup refuses a database, portal checkout or port range that another stack on the Mac already uses.

**State on 23 Dec 2026:** instance `m6f` exists on the Mac. It is stopped, with Rewards on and a portal built from portal
RC b27c965 before the Rewards portal flag was added. Run `build-portal` once more before a rehearsal.

## 8. What stays pending
Physical-device evidence (Android phone, iPhone Safari, native iPhone), the end-to-end gateway run, side-by-side install
on a real phone, camera, push, background/kill and real networks. Swahili native review. Legal text pending Tanzanian
counsel. All Rewards flags stay off in production.
