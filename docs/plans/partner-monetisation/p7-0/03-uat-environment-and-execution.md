# P7.0 — UAT environment verification and execution (§8, §9)

Runbook: `../p6-1-uat/00-strategy-and-runbook.md`; personas `../p6-1-uat/03-persona-matrix.md` (18); cases `../p6-1-uat/04-test-cases.md` (91). Everything below ran on 24 Dec 2026 on the owner's Mac, on isolated databases only. **Automated evidence is kept separate from tester evidence. No case is signed off: that needs an authorised tester (§9).**

## 1. Environment verification (§8)

| §8 requirement | How verified | Result |
|---|---|---|
| Isolated database | Seeder and checker refuse any database not named `fitflex_(ci\|uat\|e2e)_*`; `current_database()` = `fitflex_ci_uat_p70`; the sessions file names the same database | Pass |
| Synthetic financial records only | Seeder creates the 18 personas through the real routes, with TEST plans (illustrative prices) and TEST tax configuration `TZ-UAT`; every financial row `isTest = true`. Accounts use `example.test` / `fitflex.test` only. | Pass |
| Test-only switches | Checker and local stack turn on exactly the runbook §3 list, for the process only | Pass |
| Mocked provider | `PARTNER_BILLING_PROVIDER_PAYMENTS` unset. Portal "MOCKED payment states" e2e: 13 states, unknown never "failed". Mobile shows "MOCKED for testing: not a real AzamPay answer". | Pass |
| Enforcement off | `PARTNER_PLANS_ENFORCE` unset | Pass |
| Attestation off | `PARTNER_BILLING_PROVIDER_AMOUNT_ATTESTED` unset | Pass |
| Real notifications off | `PARTNER_BILLING_NOTIFICATIONS` unset; no notification provider in the UAT environment (allow-listed env, test `uat-operator.specs` "no production integration") | Pass |
| No auto-issue in the general UAT environment | `PARTNER_BILLING_STANDARD_AUTO_ISSUE` unset. The local launcher **cannot** add it (P7.0 change: `PARTNER_COMMERCIAL_UAT_NEVER`, tested). It is used only in the isolated TC-P61-10 scenario, with its own database. | Pass |
| No production data | Checks above, plus the UAT database guard at backend start-up; `/health` must prove `data: synthetic`. Production was not connected to at any point. | Pass |
| Short-lived sessions | Sessions file 8 h, mode 600, in the session scratchpad (outside every repository). One-time sign-in links on the device stack expire in 15 minutes and are single-use. | Pass |
| Teardown procedure | Runbook §2.3, with §1.2 below | Documented |

### 1.1 Local device stack (`uat.mjs`) — not running now

`uat.mjs health` on the existing default instance (the gym-directory stack) reports:
- 8 checks failed: backend stopped; certificate issued for an old LAN address;
- the database checks pass (`fitflex_uat_gymdir`, least-privilege account, made-up accounts only).

That stack is not the partner stack. P7.0 adds `UAT_PARTNER_COMMERCIAL=true` to `uat.env`. It turns on the runbook switch list in the backend and the partner screens in the UAT portal build, and never the money switches; health checks both.

Operator steps for device UAT:
1. `FITFLEX_UAT_INSTANCE=p70 FITFLEX_UAT_PORT_BASE=4330 node scripts/uat/uat.mjs setup --portal-repo=<portal RC worktree>`.
2. Add `UAT_PARTNER_COMMERCIAL=true` to `~/.fitflex-uat-p70/uat.env`.
3. Seed with `partner-commercial-uat.mjs` against that instance's database, using its own signing secret.
4. Run `start`, then `health`; every line must pass.

### 1.2 Teardown (additions to runbook §2.3)

- Delete the sessions files (`uat-p70-sessions.json`) and the key inventory (`key-inventory.tsv`).
- Drop the synthetic databases: `fitflex_ci_uat_p70`, `fitflex_ci_p70`, `fitflex_ci_p70_all`.
- Uninstall the UAT apps:
  - `xcrun simctl uninstall booted com.fitflexafrica.app.uat`;
  - `adb uninstall com.fitflexafrica.mobile.uat`.
- Remove the test CA from tester phones.
- Delete downloaded APK artifacts.

## 2. Automated and synthetic results (this round)

| Suite | Where | Result |
|---|---|---|
| UAT seeder (18 personas) | `fitflex_ci_uat_p70` | 18 seeded |
| Synthetic UAT checker (persona journeys through real routes, forbidden-key scan) | same | **50/50 pass** |
| Partner key inventory (all partner GET routes × personas) | same | 271 keys; 1 exposure found and fixed (doc 01 §2.2) |
| Backend partner specs (all `partner-*.specs.mjs`) | fresh `fitflex_ci_p70_all` | see readiness report §7 for the final run |
| OD-1 + attribution hold | `fitflex_ci_p70` | 15/15 (`partner-usage-p5a`) |
| Centre (contract source ids, escalation) | `fitflex_ci_p70` | 24/24 |
| UAT operator / instances (new partner switch profile) | `fitflex_ci_p70` | 21/21 |
| **Browser:** portal real-backend partner e2e (Chromium, P7.0 backend, fresh `fitflex_e2e_p70`) | local | **62 pass, 1 skipped, 0 fail**: commercial + billing 22, add-ons 6, usage 5, costs 6, intelligence 8, provider (mocked) 5, centre 10 |
| Mobile partner centre + UAT build tests (switch on) | local | 51 pass, 10 skipped (screenshot-only) |
| `flutter analyze` | local | clean |
| iOS Simulator UAT build (`com.fitflexafrica.app.uat`, partner switch on, throwaway non-production Firebase config) | iPhone 18 Pro Simulator, iOS 27 | Built and installed beside the store app. It stopped on the bilingual "not isolated (backend)" screen, as designed with no proven UAT backend. Evidence: `evidence/ios-sim-uat-partner-stop-backend-2026-12-24.png`. |

Finding from the simulator run (D-P70-01 in the defect register): `ios-uat.sh` accepts a plist whose `API_KEY` is not 39 characters. Firebase then aborts the app at launch with an uncaught exception, which is not the safe stop screen. Low severity: the operator's real plist will be well-formed. Recommended: the script checks the key length. Not changed in P7.0.

## 3. Journey coverage (§9)

"Auto" is automated evidence. "Tester" is what still needs a human. Device-only checks are marked "needs a real device".

| Journey | Personas | Auto (this round) | Tester status |
|---|---|---|---|
| Owner / co-owner / staff | 1–5 | checker, centre e2e, OD-1 spec | Not run |
| Trainer / vendor | 6–9 | checker, centre e2e | Not run |
| Plan and entitlement visibility | 1, 5, 7, 10 | checker, centre e2e | Not run |
| Subscription activation, upgrade, downgrade, cancellation | 1, 2, 15 | commercial + billing e2e, centre specs | Not run |
| Add-ons | 7, 9 | add-ons e2e | Not run |
| Prepaid packs and allowances | 9 | usage e2e, usage specs | Not run |
| Manual payment ("I have paid") | 11 | billing e2e, checker | Not run |
| Mocked checkout | 11 | provider e2e (MOCKED) | Not run; mobile-money prompt **needs a real device** and stays mocked |
| Unknown payment outcome | 13 | centre e2e (13 states) | Not run |
| Paid-but-unapplied recovery | 14 | checker, billing specs | Not run |
| Account credit | 12 | checker | Not run |
| Invoice documents | 2, 11 | billing e2e | Not run; wording is draft pending counsel |
| Support and disputes (incl. P7.0 escalation) | 13, 18 | centre specs | Not run |
| Maker-checker | 16, 17 | billing e2e, checker | Not run |
| Cross-account isolation | all | checker, OD-1 spec, contract test | Not run |
| Mobile / portal parity | all | mobile tests + portal e2e on the same backend | Not run; needs the Android UAT APK or the iOS signed build |

## 4. Physical-device evidence pack (prepared, empty)

Per tester and device, save under `evidence/device/<tester>/<device>/`:
1. Device model, OS version, app build: from the UAT manifest (`apkSha256` or simulator manifest commit).
2. Screenshots of the UAT ribbon and the backend proof (no stop screen).
3. Per case: TC id, persona, steps, expected, actual, Pass / Fail / Blocked, screenshots, timestamp.
4. Every defect logged in `../p6-1-uat/06-defect-register.csv`, using the template in `05-checklists-and-templates.md`.
5. A tester sign-off line (name, role, date). Only an **authorised tester** may sign. Claude cannot sign.

Physical-device evidence collected so far: **none**.
