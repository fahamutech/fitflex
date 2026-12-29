# Operator setup checklist: Partner Monetisation UAT (`p70`)

Owner authorisation 24 Dec 2026, §7. This is one checklist. No secret value appears here: each row gives a name, a value **type**, a location and how it is checked. Values go only where the row says, never into chat or git.

Instance: `p70`; database `fitflex_uat_p70`; port base **4350**: api 4350, portal 4351, certificate 4352, member web 4353, backend 4360.

## A. Claude runs these locally (no outside access needed)

| # | Action | Where | Verify |
|---|---|---|---|
| A1 | Create the instance from the functions RC worktree | `FITFLEX_UAT_INSTANCE=p70 FITFLEX_UAT_PORT_BASE=4350 node scripts/uat/uat.mjs setup --portal-repo=<portal RC worktree>` | `~/.fitflex-uat-p70` (mode 700) and DB `fitflex_uat_p70` exist; setup refuses a port or folder clash |
| A2 | Turn the module on | `UAT_PARTNER_COMMERCIAL=true` in `~/.fitflex-uat-p70/uat.env` | `health` line "Partner commercial UAT switches on in the backend" passes; the money switches (provider payments, attestation, notifications, enforcement, auto-issue) are refused by the launcher |
| A3 | Seed the 18 personas | `scripts/uat/partner-commercial-uat.mjs` against `fitflex_uat_p70` | "Seeded 18 UAT personas"; every money row `isTest` |
| A4 | OD-1 priced usage-pack demonstration (§3) | `scripts/uat/partner-od1-usage-demo.mjs <evidence.json>` against `fitflex_uat_p70` | 8/8 checks. This is automated evidence, kept apart from tester results |
| A5 | Start and check | `FITFLEX_UAT_INSTANCE=p70 node scripts/uat/uat.mjs start`, then `health` | Every line passes: `environment: uat`, `databaseVerified`, `integrations: none`, `data: synthetic`, certificate covers the LAN host |
| A6 | Synthetic contract check | `scripts/uat/partner-commercial-uat-check.mjs` | 50/50; the forbidden-key scan is clean |
| A7 | Session links (per test session) | `uat.mjs links --session-starting --testers=<ids>`; at the end `uat.mjs revoke --all` | Links expire after 15 minutes and work once |
| A8 | Teardown (end of UAT) | `uat.mjs teardown --yes` | DB, account and folder gone; the `default` and `m6f` instances are untouched |

**Blocked inside A:** the certificate needs the Mac's current LAN address (or `.local` name). Claude reads this from the Mac at A5. Testers' phones must be on that network.

## B. GitHub repository administration (fitflex-mobile)

| # | Name | Type | Location | Verify |
|---|---|---|---|---|
| B1 | `GOOGLE_SERVICES_JSON_UAT` | **secret**: the full content of the UAT Android app's `google-services.json` | Settings → Secrets and variables → Actions → Secrets | The UAT workflow step "UAT Firebase config" passes; the project matches B2 |
| B2 | `UAT_FIREBASE_PROJECT_ID` | variable: Firebase project id (text; must differ from production's) | Settings → … → Variables | Workflow check "The UAT secret's project matches" passes |
| B3 | `UAT_API_ALLOWED_HOSTS` | variable: comma list of hosts (the Mac's LAN IP and/or `<name>.local`) | Variables | Workflow check "UAT API host … in UAT_API_ALLOWED_HOSTS" passes |
| B4 | `UAT_API_BASE` | variable: URL `https://<host from B3>:4350` | Variables | Workflow accepts it (https and an allowed host) |
| B5 | Branch `uat/rewards-apk` | git ref at the mobile RC commit (starts the build) | `git push origin <RC sha>:refs/heads/uat/rewards-apk`, by you or with your go-ahead to Claude | Actions run "UAT APK" starts |

## C. Firebase administration (a separate UAT project, never `fitflex-af-pilot`)

| # | Item | Type | Location | Verify |
|---|---|---|---|---|
| C1 | UAT project | Firebase project | Firebase console | Its id goes into B2 |
| C2 | Android app | package `com.fitflexafrica.mobile.uat` | That project → Project settings → Your apps | Its `google-services.json` goes into B1 |
| C3 | iOS app | bundle `com.fitflexafrica.app.uat` | Same | Download `GoogleService-Info.plist` and save it as D4 |
| C4 | Sign-in method | Email/password or phone, matching the seed's TEST accounts | Authentication → Sign-in method | Persona links open signed in (the UAT backend issues its own sessions; Firebase proves identity only) |

## D. Apple Developer administration (team `UT3M2LB58H`)

| # | Item | Type | Location | Verify |
|---|---|---|---|---|
| D1 | App ID | explicit `com.fitflexafrica.app.uat` ("FitFlex UAT"), no capabilities | Certificates, IDs & Profiles → Identifiers | Listed |
| D2 | Tester devices | one UDID per tester iPhone | → Devices | Each device is listed |
| D3 | Provisioning profile | Development "FitFlex UAT Development" (or Ad Hoc), with D1 and D2; never App Store or TestFlight | → Profiles | Xcode shows it under the team |
| D4 | UAT plist on the Mac | file `~/.fitflex-uat/ios/GoogleService-Info-UAT.plist`, mode 600, outside every repository | Operator's Mac | `scripts/uat/ios-uat.sh check https://<host>:4350 <plist>` passes (D-P70-01 retest) |

## E. Physical test devices and testers

| # | Item | Type | Verify |
|---|---|---|---|
| E1 | Android phones | Android 8+ on the Mac's network, test CA installed (`docs/gym-directory/47-uat-device-connection.md`) | Opening `https://<host>:4352` installs the CA; `https://<host>:4350/health` loads |
| E2 | iPhones | registered in D2, test CA installed and trusted | Same |
| E3 | Authorised testers | a named person for each persona group (owner, trainer, vendor, finance maker and checker, support) | Their name, device and build go in the execution log; their sign-off is recorded |
| E4 | Kiswahili reviewer | a native speaker, for `p7-0/kiswahili/p7-0-kiswahili-reviewer-workbook.xlsx` | Rows are approved one at a time |

## Order and stop points

A1–A6 run once B–D are ready; A1–A6 do not need B–E and can run now. A7 runs per session. Claude stops at each lettered group that is not done and asks for that exact action. Nothing here connects to production, provisions paid infrastructure, sends a message or turns on a money switch.
