# P6.1 UAT: strategy, environment runbook and tester access

**Status:** prepared, not started with testers. Everything here is synthetic TEST data on an isolated database. No production data, no live credentials, no real provider, no notifications. Physical-device acceptance is **not** claimed anywhere.

## 1. Strategy

| | |
|---|---|
| Goal | Business acceptance of the Partner Commercial Centre (P6 + P6.1) on portal and mobile before any owner decision about P7. |
| Scope | AC-01..AC-80 plus the P6.1 additions (`04-test-cases.md`), for the 18 personas (`03-persona-matrix.md`). |
| Out of scope | Real payments, live AzamPay, real invoices, production enforcement, notification delivery, legal acceptance (drafts pending counsel), native Kiswahili (placeholders only). |
| Layers | 1. Automated specs (backend, portal e2e, mobile). 2. Automated synthetic UAT (`partner-commercial-uat-check.mjs`, 50 checks). 3. Browser UAT by testers on the isolated portal build and Flutter web. 4. Device UAT (Android tester build, iOS Simulator; physical iPhone needs an owner decision). |
| Entry criteria | PRs merged into release-candidate with green CI; the UAT database seeded and its health checked; switches as in §3; testers briefed. |
| Exit criteria | Every test case Pass, Gated (with the reason) or a defect accepted by the owner; no open Critical or High defect; the financial reconciliation checklist signed; the sign-off template signed by the owner. |
| Roles | Owner: approves start, scope changes and sign-off. Operator: runs the environment. Testers: run the cases and record evidence. Finance tester: personas 16–18. |

## 2. Environment

The UAT uses the existing local UAT stack (`fitflex-functions/scripts/uat/uat.mjs`, procedure in `docs/gym-directory/46-uat-operator-procedure.md`) or, for a one-off run, a dedicated `fitflex_ci_uat_*` database. Isolation is the stack's own:
- an allow-listed environment, with nothing from the operator's shell;
- the backend on 127.0.0.1 behind the local HTTPS gateway;
- the database guard at start-up;
- fake e-mail and SMS providers;
- no Firebase production sign-in.

### 2.1 Setup (operator)

1. Check out `release-candidate` of functions, portal and mobile in their own worktrees (never switch branches in a shared checkout).
2. Create the database. Either:
   - a named UAT instance (`FITFLEX_UAT_INSTANCE=p61 … uat.mjs setup`); or
   - a one-off database: `DROP DATABASE IF EXISTS fitflex_ci_uat_p61`, then `FITFLEX_USE_CI_DB=1 DATABASE_URL_CI=…/fitflex_ci_uat_p61 npm run db:setup:ci`.
3. Seed the personas:
   ```
   FITFLEX_USE_CI_DB=1 DATABASE_URL_CI=…/fitflex_ci_uat_p61 JWT_SECRET=<the UAT backend's own secret> \
     node scripts/uat/partner-commercial-uat.mjs ~/.fitflex-uat/p61-sessions.json --hours=8
   ```
   The sessions file is written outside every repository, with mode 600.
4. Verify:
   ```
   … node scripts/uat/partner-commercial-uat-check.mjs ~/.fitflex-uat/p61-sessions.json
   ```
   Expect `50/50 synthetic checks passed`.
5. Start the UAT backend on that database with the switches in §3, then run `uat.mjs health`.
6. Build the isolated portal with `uat.mjs build-portal`. The portal build needs `NEXT_PUBLIC_API_BASE` set to the UAT gateway and `NEXT_PUBLIC_PARTNER_COMMERCIAL=true`, `NEXT_PUBLIC_PARTNER_COMMERCIAL_CENTRE=true`. It is never deployed to Firebase Hosting.

### 2.2 Environment verification (before every session)

| Check | How | Expected |
|---|---|---|
| Database name | `uat.mjs health` / `select current_database()` | `fitflex_uat_*` or `fitflex_ci_uat_*` |
| Not production | health "isolation" line | pass |
| Switches | health switch list | exactly §3 |
| Provider | `PARTNER_BILLING_PROVIDER_PAYMENTS` | unset |
| Attestation | `PARTNER_BILLING_PROVIDER_AMOUNT_ATTESTED` | unset |
| Notifications | `PARTNER_BILLING_NOTIFICATIONS` | unset |
| Enforcement | `PARTNER_PLANS_ENFORCE` | unset |
| Sessions file | `ls -l` | mode 600, outside any repository, not expired |

### 2.3 Teardown

1. Revoke testers: `uat.mjs revoke --all`, and delete the sessions file.
2. Stop the stack: `uat.mjs stop`.
3. Remove the data: `uat.mjs teardown --yes` (named instance), or `DROP DATABASE fitflex_ci_uat_p61 WITH (FORCE)`.
4. Remove the test certificate from phones (`47-uat-device-connection.md` §4).
5. Uninstall the UAT app builds.

## 3. Switches in the UAT backend only (TEST)

| On | Off (must stay off) |
|---|---|
| `PARTNER_PLANS`, `PARTNER_COMMERCIAL`, `PARTNER_BILLING`, `PARTNER_BILLING_INVOICING`, `PARTNER_BILLING_PAYMENTS`, `PARTNER_COMMERCIAL_CENTRE`, `PARTNER_SUBSCRIPTION_SELF_SERVICE`, `PARTNER_ADDONS`, `PARTNER_ADDONS_SELF_SERVICE`, `PARTNER_USAGE` | `PARTNER_PLANS_ENFORCE`, `PARTNER_BILLING_NOTIFICATIONS`, `PARTNER_BILLING_PROVIDER_PAYMENTS`, `PARTNER_BILLING_PROVIDER_AMOUNT_ATTESTED`, `PARTNER_BILLING_STANDARD_AUTO_ISSUE` (except for TC-P61-10, turned on and off again by the operator) |

Production and every other environment keep all of these off.

## 4. Tester access

- **Partners (personas 1–15).** The seeder writes short-lived sessions (8 hours by default, at most 12). The operator opens each persona in the isolated portal for the tester at the start of a session. Tokens are never sent through chat, e-mail or documents, and never committed. When the session ends, the file is deleted.
- **Finance (personas 16–18).** Use the existing UAT staff mechanism: one-time links from `uat.mjs links --session-starting`. These work once, within 15 minutes; the session lasts at most 8 hours; revoke with `uat.mjs revoke`. Personas 16–18 are created by the seeder with the scopes listed in `03-persona-matrix.md`.
- No real phone numbers, e-mails or passwords are used. Accounts are named "UAT …".

## 5. Devices

| Platform | Arrangement | Status |
|---|---|---|
| Flutter web | `flutter run -d web-server --web-port 7357 --dart-define=API_BASE=<UAT gateway> --dart-define=PARTNER_COMMERCIAL_CENTRE=true` | Ready to run; synthetic browser run not by testers yet |
| Android | The existing `uat-rewards-apk.yml` builds an isolated debug APK. Adding the partner switch to it is a CI change, which needs owner approval (engineering rule 8). | **Gated: owner approval** |
| iOS Simulator | `UAT_PARTNER_COMMERCIAL_CENTRE=true scripts/uat/ios-uat.sh run <UAT API> <UAT plist>` (fitflex-mobile) | Script ready; needs the owner's UAT Firebase plist; not run |
| Physical iPhone | Needs a signed UAT App ID (owner decision, `docs/uat/rewards-ios-uat.md` §4) | **Gated** |

Camera, push and native payments: "needs a real device". No device result is claimed.
