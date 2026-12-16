# Gym directory: UAT environment plan (16 December 2026)

Part 8 of the 16 December request. Doc 33 gave the steps for a laptop. This document starts from what actually exists, says what is missing, and gives options and the approvals each one needs. **Nothing was deployed, created or paid for.**

## 1. What exists today (inspected 16 December)

| Piece | What is there | Source |
|---|---|---|
| Portal hosting | One Firebase project, `fitflex-af-pilot`, deployed to the **live** channel only. There is no staging or UAT site. | `.firebaserc`, `deploy-hosting.yml` lines 97–98 |
| Portal build settings | Both workflows **fall back to the live backend address** when the repository variable is unset (`deploy-hosting.yml:27`, `portal-checks.yml:31`). | Workflows |
| Portal safety (Scope C2) | No address in code. A build with no address is refused. A `uat`, `staging`, `test` or `development` build pointed at the live address is refused. A banner shows on every non-production page. | `config/environment.mjs`; 4 tests |
| Backend hosting | One BFast service (live). There is no staging or UAT backend. | BFast console; memory notes |
| Backend database choice | `DATABASE_URL` (or `DATABASE_URL_CI` when `FITFLEX_USE_CI_DB=1`), also read from a `.env` file. **If it is missing, the backend stops** ("FATAL: DATABASE_URL must be set"). **There is no check of which database it is:** a live address given by mistake would be used. | `src/infra/knex-store.mjs` lines 18–21 |
| Staff sign-in | The portal signs staff in through **Firebase** (Google, or email and password) or through the backend's **number/email + PIN** when the backend has `V2_PIN_LOGIN` on. If the `NEXT_PUBLIC_FIREBASE_*` settings are missing, the Firebase buttons fail with "Firebase web config is missing" and nothing reaches Firebase. | `app/login/page.tsx`, `src/lib/firebase.ts` |
| Outgoing services | Nothing is sent unless a provider is configured: SMS (`SMS_PROVIDER` and Beem keys), verification codes (`VERIFICATION_*_PROVIDER`; `fake` is refused when `NODE_ENV=production`), push (Firebase service account), payments (AzamPay keys), WhatsApp (Meta settings). | `.env.example`; `src/infra/verification-senders.mjs` |
| Seeded admin | On a new database the seed creates `usr_admin_1` with the development password and the first address in `FITFLEX_ADMIN_EMAILS`. If that is unset, it uses a real person's address. | `src/infra/seed-db.mjs` |
| Isolated databases | Local Postgres on the owner's Mac. The CI and e2e databases `fitflex_ci_*` and `fitflex_e2e_*` are created and dropped freely. | Memory note "Local CI database" |

**Conclusion.** There is **no hosted UAT environment**. The only safe UAT today is the owner's Mac: a local backend on its own database and a local portal, as in doc 35. Hosting one for phones needs at least one deployment decision.

## 2. Requirements and how each is met

| Requirement | How | Status |
|---|---|---|
| Separate database | `fitflex_uat_gymdir` on local Postgres (or a hosted test database, option C) | Ready to create |
| Separate backend | Local `npx bfast fs serve` from a `release-candidate` worktree (option A/B), or a second BFast service (option C) | A/B ready; C needs approval and possibly cost |
| Synthetic accounts | Three staff (field representative, supervisor, gyms-only) plus a setup admin with made-up names and `@example.test` addresses. **Missing:** there is no script that creates PIN accounts on a UAT database. Proposed: a small test-only script, `scripts/uat-staff.mjs`, that refuses any database not named `fitflex_uat_*`. | **Needs your approval** (new tooling) |
| No production integrations | Start the backend with **no** provider settings; see the allowed list in §3. Do not copy the live `.env`. | Ready |
| No payments, SMS or notifications | As above. With no AzamPay, SMS or push settings, nothing can be sent. | Ready |
| Visible indicator | `NEXT_PUBLIC_FITFLEX_ENV=uat` gives the "UAT" strip on every page, with the backend address | Built (C2) |
| Configuration validation | Portal: refuses a missing address, and refuses a UAT build on the live address. **Backend: no equivalent.** Proposed: a start-up check in the UAT start command (§4 step 3) that refuses unless the database name starts with `fitflex_uat_`. | Portal built; backend check is part of the start command below |
| Protection against production connections | Portal: built. Backend: the database-name check below, no `.env` file in the UAT worktree, and Firebase hosts blocked for sign-in (PIN sign-in only). | See §4 |
| Reset procedure | §6 | Ready |
| Restricted access | Option A: the laptop only. Option B: the office Wi-Fi only, for the session. Option C: needs a password or IP restriction (§5). | Depends on the option |

## 3. Allowed backend settings for UAT (nothing else)

```
NODE_ENV=development
DATABASE_URL=postgresql://localhost:5432/fitflex_uat_gymdir
JWT_SECRET=<a new random value used only for UAT>
GYM_DIRECTORY=true
IDENTITY_V2=true
V2_PIN_LOGIN=true
VERIFICATION_EMAIL_PROVIDER=fake
VERIFICATION_SMS_PROVIDER=fake
FITFLEX_ADMIN_EMAILS=uat-admin@example.test
KYC_ENFORCEMENT=off
ZEBRA_BASE_URL=http://127.0.0.1:9
```

**Never set in UAT:** any `FIREBASE_*` service account, `SMS_PROVIDER`, `BEEM_*`, `MAILGUN_*`, `AZAMPAY_*`, `WHATSAPP_*`/Meta settings, or `OPS_ALERT_EMAILS`.

Portal:

```
NEXT_PUBLIC_API_BASE=http://localhost:4310    (or the LAN/HTTPS address of the UAT backend)
NEXT_PUBLIC_FITFLEX_ENV=uat
NEXT_PUBLIC_GYM_DIRECTORY=true
# NEXT_PUBLIC_FIREBASE_* deliberately NOT set: Firebase sign-in cannot reach the live project
```

## 4. Option A: laptop only (no cost, nothing deployed)

Use this for business users at the owner's Mac, and for the Chromium phone-size checks.

1. Create worktrees on `origin/release-candidate` (functions, portal) with unique names, `|| exit 1`, and `npm ci`.
2. `createdb fitflex_uat_gymdir`, then `npx knex migrate:latest --knexfile knexfile.cjs` with the settings in §3. Then the shehia import:

   ```
   node scripts/import-admin-areas.mjs --file=db/data/zanzibar-shehia-nbs-2022.csv --expect-db=fitflex_uat_gymdir
   ```

   Run it once to check, then again with `--apply`.
3. Start the backend only after this check passes. It refuses unless the database name is a UAT one, and refuses if a `.env` file exists:

   ```
   test ! -f .env || { echo ".env present: refuse"; exit 1; }
   case "$DATABASE_URL" in */fitflex_uat_*) ;; *) echo "not a UAT database: refuse"; exit 1;; esac
   npx bfast fs serve --port 4310 --static
   ```

4. Create the test staff accounts. This needs the approved script, or for laptop-only use, the signed test tokens the e2e suites use.
5. Start the portal with the §3 settings. **Check that the UAT strip shows `localhost:4310`.** If it does not, stop.

## 5. Phones: options for physical-device testing

Phones need to reach the portal and backend. **Location (GPS) works only on HTTPS pages.** The camera through the photo picker, file choice, `localStorage` and refresh all work over plain HTTP.

| Option | What | Covers | Cost / approvals |
|---|---|---|---|
| **B1. Office Wi-Fi, HTTP** | The Mac serves the portal and backend on its LAN address (`http://192.168.x.x`). The phones join the same Wi-Fi. | Everything **except location**: Quick Add, camera/HEIC through the picker, refresh/close recovery, flight mode, exports, small screens | No cost. Nothing deployed. Needs the Mac's firewall to allow the two ports for the session, and the backend started on the LAN address. **Your OK** to run it. |
| **B2. Office Wi-Fi, HTTPS with a local certificate** | As B1, plus a local certificate authority (for example mkcert) trusted on each test phone | Everything, including location | No cost. **New tool** (mkcert) and installing a certificate profile on the test phones. **Your approval.** |
| **B3. Tunnel** | A tunnel service gives the Mac an HTTPS address | Everything | **New tool and a third-party service** that sees UAT traffic (made-up data only). Free tiers exist. **Your approval.** |
| **C. Hosted UAT** | A Firebase Hosting **preview channel** on `fitflex-af-pilot` for the portal (expires automatically), plus a second BFast service and a hosted test database | Everything, from anywhere | **A deployment.** The preview channel shares the live Firebase project but not live data. The second BFast service and database may cost money. Needs CORS for the preview address, and access restricted with a password or IP. **Your approval.** |

**Recommendation.** Start with **B1** for the 40-odd cases that do not need GPS. Add **B2** for the location cases (UAT-GD-03 to 07, 32). Keep C for a later pilot with field staff away from the office.

### Steps for a phone session (B1)

1. Do Option A steps 1–5, but start the backend and portal on the Mac's LAN address. Set `NEXT_PUBLIC_API_BASE=http://<mac-lan-ip>:4310`, and serve the portal build on port 4311.
2. On each phone, join the office Wi-Fi and open `http://<mac-lan-ip>:4311`. **Check the UAT strip at the bottom names the Mac's address.** If it does not, stop.
3. Sign in with the test PIN account for the role in the case.
4. Run the cases in `41-uat-test-pack.xlsx`. Note the phone model, OS version and browser version in the Device and Browser columns.
5. Take evidence as screenshots or screen recordings named `UAT-GD-xx_<device>_<date>`, and store them in a shared folder you choose (not in the repository).
6. Log each defect as `GD-DEF-nnn` with steps, the device and evidence.
7. At the end, stop both servers, close the firewall ports, and reset the database (§6).

## 6. Reset procedure

```
dropdb fitflex_uat_gymdir && createdb fitflex_uat_gymdir
# then §4 steps 2 and 4 (migrate, shehia import, test staff)
```

On the phones: sign out. Sign-out removes Quick Add drafts. Then clear the site data for the UAT address. Nothing outside the UAT database and the phones needs resetting, because nothing else was touched.

## 7. Evidence that wrong settings cannot silently reach production

| Case | Result | Evidence |
|---|---|---|
| Portal built with no backend address | Build refused | `portal-environment.spec` "refuses…"; doc 32 |
| Portal `uat` build pointed at the live address | Build refused | same |
| Portal dev server with no env name on the live address | Refused | same |
| Portal non-production page | Banner names the environment and backend | Every doc 35 screenshot |
| Portal build with **no env name** on the live address | **Treated as production, no banner.** This is the remaining gap: it is how the live deploy builds today. | doc 32 "Remaining gap" |
| Portal Firebase sign-in with no Firebase settings | Fails with "Firebase web config is missing"; nothing reaches Firebase | `src/lib/firebase.ts` line 38 |
| Backend with no database setting | Stops with FATAL | `knex-store.mjs` line 21 |
| Backend given the **live** database address by mistake | **Would connect.** This is protected only by the start-command check in §4 step 3, which is a procedure, not code. | Gap: a backend guard would be new code and needs approval |
| Backend `fake` providers with `NODE_ENV=production` | Refused | `verification-senders.mjs` lines 79, 86 |
| Backend with no SMS, push or payment settings | Nothing is sent ("not configured") | `.env.example` and the sender code |

## 8. Approvals needed

1. **Run UAT** on the owner's Mac (Option A), and **open the Wi-Fi ports** for phone sessions (B1).
2. **A test-staff script**, `scripts/uat-staff.mjs`, for PIN accounts on `fitflex_uat_*` only. This is new test tooling, not app behaviour.
3. **B2**: install mkcert and trust its certificate on the test phones. Or **B3**: a tunnel tool. Either one is needed only for the location cases.
4. **Option C**, if you want it: a preview channel, a second BFast service, a hosted test database, and the costs.
5. **The workflow fallback fix** (doc 32 §4). This is a CI change.
6. **Optionally, a backend start-up guard** that refuses a non-UAT database when an environment name says UAT. This is new code.
7. Who are the testers, and which phones they use (at least one Android with Chrome, and one iPhone with Safari on "High Efficiency" photos).
