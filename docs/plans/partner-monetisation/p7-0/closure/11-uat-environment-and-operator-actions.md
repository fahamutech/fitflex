# §7–§9 Reusable UAT environment and exact operator actions

No secret value is in this document. Every value below is a name, a location or a format. Secrets go only into GitHub secrets (Android), `~/.fitflex-uat*/` on the operator's Mac (iOS, backend), or nowhere.

## 1. Assessment: one local UAT stack per module, same tooling (§7)

**Recommendation:** keep the local, no-cost model (owner approval 2026-12-16, option B2). Run **one named instance per module** with `fitflex-functions/scripts/uat/uat.mjs`. Do not combine modules into one database: each module's synthetic financial data stays independent. No hosted or paid infrastructure is needed or requested.

| | Gym Listings | Rewards | Partner Monetisation |
|---|---|---|---|
| Instance | default (no name) | `m6f` | **`p70`** (to create) |
| Folder (private) | `~/.fitflex-uat` | `~/.fitflex-uat-m6f` | `~/.fitflex-uat-p70` |
| Database | `fitflex_uat_gymdir` | `fitflex_uat_m6f` | `fitflex_uat_p70` |
| DB account | `fitflex_uat_app` | `fitflex_uat_app_m6f` | `fitflex_uat_app_p70` |
| Ports | 4310 api, 4311 portal, 4312 certificate, 4313 member web, 4320 backend | base **4330** | base **4350** (4330 belongs to `m6f`; setup refuses a clash) |
| Module switch in `uat.env` | — | `UAT_REWARDS=true` | `UAT_PARTNER_COMMERCIAL=true` |
| Seed | `uat.mjs setup` / `reset` | Rewards demo scripts | `scripts/uat/partner-commercial-uat.mjs` (18 personas) |
| Synthetic checker | `uat.mjs health` | `uat.mjs health` | `health` + `scripts/uat/partner-commercial-uat-check.mjs` |
| State today (24 Dec) | Configured; stopped; certificate issued for an old LAN address (8 health checks fail) | Configured | Not created |

> Correction to P7.0 doc 03 §1.1: it suggested port base 4330 for the partner instance. That base is already `m6f`'s, so use **4350**.

**Reusable as is:**
- HTTPS gateway with its own test CA; phones trust it per `docs/gym-directory/47-uat-device-connection.md`;
- the backend environment built from an allow-list (no production integration can be passed);
- the start-up database guard, and `/health` proving `environment: uat`, `databaseVerified`, `integrations: none`, `data: synthetic`;
- one-time sign-in links (15 minutes, single use), `revoke`, `teardown`.

**Missing configuration:** none in code. What is missing is the operator inputs in §3 and §4 and a Mac LAN address for the certificate.

## 2. Operator checklist: Partner Monetisation instance

Run from a `fitflex-functions` release-candidate worktree, with a `fitflex-portal` RC worktree that no other instance uses.

| # | Action | Command / location | Verify |
|---|---|---|---|
| 1 | Create the instance | `FITFLEX_UAT_INSTANCE=p70 FITFLEX_UAT_PORT_BASE=4350 node scripts/uat/uat.mjs setup --portal-repo=<portal RC worktree>` | Folder `~/.fitflex-uat-p70` (mode 700); DB `fitflex_uat_p70` |
| 2 | Turn on the module | Add `UAT_PARTNER_COMMERCIAL=true` to `~/.fitflex-uat-p70/uat.env` | Never add `PARTNER_BILLING_PROVIDER_PAYMENTS`, `PARTNER_BILLING_STANDARD_AUTO_ISSUE`, `PARTNER_BILLING_PROVIDER_AMOUNT_ATTESTED`, `PARTNER_BILLING_NOTIFICATIONS`, `PARTNER_PLANS_ENFORCE`: the launcher refuses them |
| 3 | Seed | `partner-commercial-uat.mjs` against `fitflex_uat_p70` with the instance's signing secret | 18 personas; every financial row `isTest` |
| 4 | Start and check | `FITFLEX_UAT_INSTANCE=p70 node scripts/uat/uat.mjs start`, then `health` | Every line passes, including "Partner commercial UAT switches on in the backend" |
| 5 | Synthetic check | `partner-commercial-uat-check.mjs` against the instance | All pass; forbidden-key scan clean |
| 6 | Session start | `uat.mjs links --session-starting --testers=<ids>` | Links expire in 15 minutes, single use |
| 7 | Session end | `uat.mjs revoke --all` | Unused links revoked; sessions ended on the server |
| 8 | Teardown (end of UAT) | `FITFLEX_UAT_INSTANCE=p70 node scripts/uat/uat.mjs teardown --yes`; remove the test CA from phones; uninstall `com.fitflexafrica.mobile.uat` and `com.fitflexafrica.app.uat`; delete APK downloads | DB, account and folder gone; other instances untouched |

**Isolation:** each instance has its own database, account, folder, ports and portal checkout, and setup refuses overlaps. Nothing is copied between instances. **Access expiry:** links last 15 minutes; `revoke --all` ends every session; sessions files are mode 600 outside repositories.

## 3. Android UAT APK: exact operator actions (§8)

Workflow `fitflex-mobile/.github/workflows/uat-rewards-apk.yml` (unchanged by the closure). Checked by name on 24 Dec: none of these exist yet.

| # | Where | Name | Value (format, never pasted in chat or git) |
|---|---|---|---|
| 1 | Firebase console, a **UAT** project (not `fitflex-af-pilot`) | Android app | Package `com.fitflexafrica.mobile.uat` |
| 2 | GitHub → fitflex-mobile → Settings → Secrets → Actions | **secret** `GOOGLE_SERVICES_JSON_UAT` | That app's `google-services.json` content |
| 3 | GitHub → Settings → Variables → Actions | variable `UAT_FIREBASE_PROJECT_ID` | The UAT project id (must differ from production's) |
| 4 | same | variable `UAT_API_ALLOWED_HOSTS` | The Mac's LAN IP or `.local` name (comma list) |
| 5 | same | variable `UAT_API_BASE` | `https://<that host>:4350` (the p70 gateway) |
| 6 | Backend | Named instance `p70` running, certificate issued for that host | `uat.mjs health` all pass |
| 7 | Git | branch `uat/rewards-apk` | `git push origin <RC sha>:refs/heads/uat/rewards-apk`, done by the owner or with their go-ahead (it starts the build) |
| 8 | Actions artifact | `uat-build-manifest.json` | `package: com.fitflexafrica.mobile.uat`; `switches.PARTNER_COMMERCIAL_CENTRE: true`; `apiHost` is the LAN host; `secretsPrinted: false`; APK SHA-256 matches |

Claude runs the workflow only after 2–6 exist. **A green ordinary Android CI build is not evidence of the UAT APK.** Only the UAT workflow's artifact and manifest are.

## 4. iOS UAT build: exact operator actions (§9)

| # | Where | Item | Exact value |
|---|---|---|---|
| 1 | Apple Developer → Identifiers | App ID | Explicit `com.fitflexafrica.app.uat`, "FitFlex UAT"; no capabilities needed |
| 2 | Apple Developer → Devices | Tester iPhones | Each UDID registered in team `UT3M2LB58H` |
| 3 | Apple Developer → Profiles | Provisioning profile | "FitFlex UAT Development" (development), or "FitFlex UAT Ad Hoc". Never App Store or TestFlight |
| 4 | Firebase UAT project | iOS app | Bundle `com.fitflexafrica.app.uat`; download `GoogleService-Info.plist` |
| 5 | Operator's Mac | plist location | `~/.fitflex-uat/ios/GoogleService-Info-UAT.plist`, mode 600, outside every repository |
| 6 | Backend | Instance `p70` running | `health` all pass |

**D-P70-01 fixed** (mobile closure PR). `scripts/uat/ios-uat.sh` now validates the whole plist before building or launching:
- plist syntax;
- required keys;
- the API key's prefix, characters and length;
- the app id bound to the project number and to iOS;
- the project id's format;
- the storage bucket belonging to that project;
- not the production project, number or key;
- the UAT bundle.

The app also checks its Firebase options before starting Firebase. A bad configuration shows the safe stop screen instead of crashing. Key length alone is never treated as proof.

Once 1–6 exist, Claude can:
1. run `ios-uat.sh check` and the Simulator build against the p70 backend, verifying the partner centre;
2. prepare the signed device build command (Xcode, development profile);
3. write tester install instructions (cable or ad-hoc).

Simulator results are never reported as device acceptance.
