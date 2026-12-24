# P7.0 — Android and iOS UAT builds (§6, §7)

No secret, key, plist content or credential is in this document, in git or in chat. Operators enter them only in GitHub secrets / variables (Android) or keep them in `~/.fitflex-uat/` on the operator's Mac (iOS).

## 1. Android UAT build (§6) — `fitflex-mobile/.github/workflows/uat-rewards-apk.yml`

**Change (approved under engineering rule 8, narrowly scoped):**
- adds the client switch `PARTNER_COMMERCIAL_CENTRE=true` to the UAT dart-defines;
- records `PARTNER_COMMERCIAL_CENTRE` in the sanitised build manifest.

Every existing control is unchanged:

| Requirement (§6) | How the workflow enforces it |
|---|---|
| UAT-only configuration | Builds only from the `uat/rewards-apk` branch push or a manual dispatch; never on PRs, tags or main |
| Isolated API endpoint | https only, to a private LAN address or `.local` name, listed in the owner-set `UAT_API_ALLOWED_HOSTS`; refuses the live server and the repository `API_BASE`. At start-up the app refuses a backend whose `/health` does not prove `environment: uat`, `databaseVerified`, `integrations: none`, `data: synthetic`. |
| Synthetic database | The backend proves it at `/health` (UAT database guard); seeded by `partner-commercial-uat.mjs` |
| No production credentials | Separate Firebase UAT project (`GOOGLE_SERVICES_JSON_UAT`). Its id and number must differ from production's; the API key is masked. |
| No live provider calls | Client switch only; the UAT backend has `PARTNER_BILLING_PROVIDER_PAYMENTS` unset (and the launcher never adds it, see doc 03) |
| No production switch changes | None. Play / App Store workflows untouched. |
| Identifiable tester app | Package `com.fitflexafrica.mobile.uat`, label "FitFlex UAT", UAT ribbon, debug build, own icon. The APK badging is checked in the workflow. |
| Secure distribution, not public | Artifact kept 7 days in GitHub Actions (repository members only). Download by the operator; install by cable or private share to named testers; never Play, a public link or a store. |
| Rewards UAT keeps working | The three Rewards switches are unchanged in the same defines |

Verification done here (24 Dec 2026):
- `actionlint` clean; YAML parses; a dry run of the defines JSON includes `PARTNER_COMMERCIAL_CENTRE`;
- `flutter analyze` clean;
- `partner_centre_test`, `uat_build_test` and `uat_phase2_test` with the switch on: 51 pass, 10 skipped (screenshots only).

**Not done: the APK build itself.** The workflow cannot run yet because the owner's inputs are missing in the repository (checked by name only):
- variables `UAT_API_BASE` / `UAT_API_ALLOWED_HOSTS` / `UAT_FIREBASE_PROJECT_ID` are **not set**;
- secret `GOOGLE_SERVICES_JSON_UAT` is **not set**;
- the branch `uat/rewards-apk` does not exist.

Operator steps, after the mobile PR is merged into release-candidate:
1. Create the Firebase UAT project, or reuse the Rewards one, with an Android app for `com.fitflexafrica.mobile.uat`.
2. Add secret `GOOGLE_SERVICES_JSON_UAT` (that app's google-services.json).
3. Add variables:
   - `UAT_FIREBASE_PROJECT_ID`;
   - `UAT_API_ALLOWED_HOSTS` (the Mac's LAN IP or `.local` name);
   - `UAT_API_BASE` (`https://<that host>:4310`).
4. Push release-candidate to `uat/rewards-apk`, for example `git push origin origin/release-candidate:refs/heads/uat/rewards-apk`. The manual button works only once the file is on main.
5. Download the artifact, then check `uat-build-manifest.json`:
   - `package: com.fitflexafrica.mobile.uat`;
   - `switches.PARTNER_COMMERCIAL_CENTRE: true`;
   - `apiHost` is the LAN host;
   - `secretsPrinted: false`;
   - the APK SHA-256 matches.

## 2. iOS UAT build (§7)

### 2.1 What exists

`scripts/uat/ios-uat.sh` (`check | build | run | clean`) builds a **Simulator** debug app with:
- bundle `com.fitflexafrica.app.uat` beside the store app;
- the UAT ribbon;
- the UAT backend and the UAT Firebase iOS app.

`UAT_PARTNER_COMMERCIAL_CENTRE=true` turns on the partner centre entry (client switch). The script refuses:
- the live API, or a non-https, non-loopback API;
- a plist inside a repository;
- the production Firebase project or sender;
- a plist for another bundle, or a non-iOS app id;
- an existing bundled plist (which could be production's).

### 2.2 Owner / operator setup for a physical iPhone (not done; needs your approval)

| Item | Exact value / action | Who |
|---|---|---|
| Apple Developer team | `UT3M2LB58H` (existing) | — |
| **App ID** | Explicit App ID `com.fitflexafrica.app.uat`, description "FitFlex UAT". Capabilities: none needed for the partner centre. Add Push Notifications only if a push UAT is approved later (real notifications stay off in P7.0). | Owner (Account Holder / Admin) |
| Devices | Register each tester iPhone's UDID in the team (Certificates, IDs & Profiles → Devices). Ad-hoc distribution needs this. | Owner |
| Signing certificate | Apple Development (Xcode-managed) for a cable install; or Apple Distribution for an ad-hoc .ipa | Owner |
| **Provisioning profile** | "FitFlex UAT Development" (iOS App Development, App ID `com.fitflexafrica.app.uat`, the registered devices, the development certificate). For testers not at the Mac: "FitFlex UAT Ad Hoc" (Ad Hoc, same App ID and devices). **Not** App Store / TestFlight: TestFlight would put the UAT app in App Store Connect. | Owner |
| **Firebase plist** | In the **UAT** Firebase project (not `fitflex-af-pilot`), add an iOS app with bundle `com.fitflexafrica.app.uat` and download `GoogleService-Info.plist`. Keep it at `~/.fitflex-uat/ios/GoogleService-Info-UAT.plist`, mode 600, outside every repository. Never commit it, paste it or upload it as a production secret. | Owner |
| UAT backend | The Mac stack (`uat.mjs start`) with `UAT_PARTNER_COMMERCIAL=true`; the iPhone trusts the test CA (`docs/gym-directory/47-uat-device-connection.md`) | Operator |
| Signed build | After the four items above: `scripts/uat/ios-uat.sh check <https gateway> <plist>`, then in Xcode open `ios/Runner.xcworkspace`. Set the bundle id override to `com.fitflexafrica.app.uat` with the "FitFlex UAT Development" profile, and run on the plugged-in iPhone with the same dart-defines (`--dart-define-from-file` from the script). Never commit `project.pbxproj` changes from a UAT build. | Operator (Claude can prepare the command once the setup exists) |
| Distribution | Cable install, or the ad-hoc .ipa shared privately to registered devices. Never public or TestFlight. | Operator |

### 2.3 Simulator evidence (24 Dec 2026)

There is no UAT Firebase plist on this Mac. Only the isolation path could be run, with a **throwaway, non-production plist**: made-up project `fitflex-uat-x` and a format-valid fake key in the session scratchpad, deleted afterwards.
- `check` passed for a loopback API with `UAT_PARTNER_COMMERCIAL_CENTRE=true`.
- `UAT_PARTNER_COMMERCIAL_CENTRE=maybe` is refused.
- The live API is refused.
- Simulator build and run: see the P7.0 readiness report §5 for the result.

This proves the build compiles with the partner switch and stops safely without a proven UAT backend. It does **not** prove the partner centre on iOS against the UAT backend; that needs the real UAT plist. **No physical device was used**, and simulator evidence is not device acceptance.
