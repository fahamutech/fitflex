# 46 · UAT operator procedure: local HTTPS on the Mac (option B2)

Date: 16 December 2026. Approved by the owner on 16 December 2026: option B2, local HTTPS for the first physical-device UAT. B3 is for later.
Phones: [doc 47](47-uat-device-connection.md). Cases: [48-uat-workbook-rounds.xlsx](48-uat-workbook-rounds.xlsx).

Everything runs on the owner's Mac. There is no tunnel, no public address, no paid service and nothing deployed. Phones on the same Wi-Fi reach the Mac over HTTPS, using a test certificate authority (CA) the operator creates and the phones trust (doc 47).

| What | Where |
|---|---|
| Operator command | `fitflex-functions/scripts/uat/uat.mjs` (run from a release-candidate checkout) |
| Private files: CA key, server key, signing secret, database password, logs | `~/.fitflex-uat/` (folder mode 700, files 600). Never inside a repository; the command refuses if it is. |
| UAT database | `fitflex_uat_gymdir` on the Mac's Postgres. Owned by the database account `fitflex_uat_app`, which has no superuser, create-database, create-role, replication or row-security-bypass rights. |
| Phone addresses | `https://<Mac IP>:4311/` portal · `https://<Mac IP>:4310/` backend · `http://<Mac IP>:4312/` certificate download only |
| Backend itself | `127.0.0.1:4320`, plain HTTP, reachable **only from the Mac**. Phones go through the HTTPS gateway. |

## How isolation is enforced

The start script is not the only safeguard. The backend checks itself whenever `FITFLEX_ENV=uat` (`src/infra/uat-database-guard.mjs`):

1. **Before connecting**, it refuses to start if any of these hold:
   - `FITFLEX_EXPECTED_DB` is missing or not a `fitflex_uat_*` database;
   - `DATABASE_URL` names another database;
   - the database host is not this computer;
   - the database account is not a `fitflex_uat_*` account (a production account is refused before it is ever used);
   - `JWT_SECRET` is missing or the development default;
   - any production integration setting is present (Firebase service account, SMS, email, AzamPay, Selcom, WhatsApp/Meta, alerts);
   - `NODE_ENV=production` or the CI database switch is set.
2. **On every new connection**, it asks the database itself. The connection is refused unless:
   - it is the expected database;
   - the account is the UAT one and owns that database;
   - the account has none of the rights listed above and inherits no other role.
3. **At start-up**, it makes one direct check and stops the process on any mismatch.

The operator command adds three more safeguards:
- It gives the backend an environment built from an allow-list, so nothing is inherited from the shell.
- It makes the backend listen on 127.0.0.1 only.
- Its health check repeats the database check independently.

Specs: `specs/uat-database-guard.specs.mjs`. These use throwaway roles and databases on the isolated test server, and start the backend for real with a wrong database, a powerful account, a hosted address and a payments setting. Each one stops it. No production resource is used in any test.

## Daily procedure

All commands run from the fitflex-functions checkout:

```bash
cd <fitflex-functions release-candidate checkout>
```

### 1. Start and check (one command)

**Run from release-candidate only.** Formal business UAT runs from the merged release-candidate code, never from a feature branch or a local merge. Since 16 Dec 2026 the Mac runs:
- backend: fitflex-functions release-candidate **9cb66e6** (checkout `.wt-fn-rc-uat-1216b`);
- portal: fitflex-portal release-candidate **2f513a1** (checkout `.wt-portal-rc-uat-1216b`, built for UAT).

At the start of each session, confirm both commits against the workbook's Sign-off sheet: `git -C <backend checkout> log --oneline -1`, and `out/.fitflex-uat-build.json` in the portal checkout. If release-candidate moves on and you want the newer code, record the new commits in the workbook before testing on them.

```bash
node scripts/uat/uat.mjs start
```

This stops anything still running from before, then:
1. re-issues the server certificate if the Mac's address changed;
2. starts the backend and waits for it;
3. starts the HTTPS gateway;
4. runs every health check (below).

At the end it prints the phone address and the certificate fingerprint. **Do not start testing unless it ends with "All checks passed."**

### 2. Health check (any time)

```bash
node scripts/uat/uat.mjs health
```

| Check | Meaning when it fails |
|---|---|
| Private files outside every repository | Keys or secret are in the wrong place or readable by others |
| Test CA valid for 7+ days | Make a new CA (`setup --new-ca`); phones must trust the new one |
| Server certificate covers this Mac's current address | Address changed: run `start` |
| Connected database is the expected UAT database | Wrong database: stop |
| UAT database account has no extra rights… | The account was given rights it must not have: stop |
| Accounts are made up | An account with a real-looking address exists: stop and investigate |
| Backend running / answers on this Mac | Run `start`; read `~/.fitflex-uat/logs/backend.log` |
| Backend verified its own database at start-up (guard) | The backend is not running the guarded code: stop |
| No production integration settings in the backend | A production setting reached the process: stop |
| Plain-HTTP backend NOT reachable from the network | The backend is exposed without HTTPS: stop |
| HTTPS backend / HTTPS portal sign-in page | Gateway down or certificate problem: run `start` |
| Test sign-in available on this UAT backend | The backend is not in UAT mode |
| Portal points at this Mac's HTTPS backend | Mixed content or wrong build: `build-portal`, then `start` |

### 3. Fresh sign-in links (only when the session is starting)

```bash
node scripts/uat/uat.mjs links --session-starting
node scripts/uat/uat.mjs links --session-starting --only=rep
node scripts/uat/uat.mjs links --session-starting --testers=t1,t2
```

- **Single use.** Each link works once, within 15 minutes. The session it opens lasts at most 8 hours.
- **Newer links win.** A newer link for the same person stops any unused older one at once.
- **Separate testers.** `--testers=t1,t2` gives each tester their own accounts, for example `uat_gd_rep_t1` (named "UAT Field Representative (T1)"), so several people can test at the same time and their drafts stay separate.
- **Roles:**
  - `rep`: field representative (`directory`);
  - `supervisor`: directory supervisor (`directory_manage`);
  - `gyms`: gyms-only administrator (`gyms`).
- **Treat a link like a password until it is used.** Send each link only to its tester by direct message, never in a group or a shared file. The command writes no file.
- **Nothing sensitive in the link or the logs.** The link holds only a random code after `#`, which browsers never send to a server. The phone sends it once in a request body; the server stores only its hash, and logs record no codes or sessions.

### 4. End sessions

**What signing out actually does.** When a tester taps **Sign out**, the portal clears the session from that browser at once, then sends one request to the backend to end the session on the server. The portal does not wait for an answer, does not retry, and shows no error if the request fails.

| Situation | This device | Server session |
|---|---|---|
| Sign out with network | Signed out at once | Ends at once on this backend: the next request with it is refused (`session_ended`) |
| Sign out with the network down or the Mac unreachable | Signed out at once (nothing kept on the device) | **Still valid** until the operator runs `revoke`, or until it expires 8 hours after sign-in |
| Operator `revoke` | Next request refused | Unused links stop at once; sessions are refused within **30 seconds** (the backend re-reads account status every 30 s) |
| Nothing done | — | Expires **8 hours** after sign-in |

So the longest a session can outlive its sign-out is: **30 seconds** after an operator `revoke`, or **8 hours** if nobody revokes and the sign-out request was lost. A signed-out device holds no copy of the session, so a lost sign-out request matters only if the session was copied elsewhere first. If a tester signed out while offline, or a phone is lost, the operator revokes that person.

**Commands.**

```bash
node scripts/uat/uat.mjs revoke --testers=t1        # one tester (lost phone, offline sign-out)
node scripts/uat/uat.mjs revoke --only=rep          # one role
node scripts/uat/uat.mjs revoke --all               # every UAT test account
node scripts/uat/uat.mjs list                       # accounts, unused links, last cut-off
```

**When testing ends each day, always run `revoke --all`.** It stops every unused link and ends every session of every `uat_gd_*` account, testers included. Then wait 30 seconds before `stop`, or simply `stop` (a stopped backend serves no sessions, and the next `start` reads the cut-off fresh).

Automated coverage (no phone needed): successful server sign-out, sign-out with no network, operator revocation, 8-hour expiry and reuse of a used link are covered by `specs/uat-sign-in-routes.specs.mjs`, `specs/uat-sign-in.specs.mjs` (backend) and `tests/e2e/gym-directory-uat-sign-in.spec.ts` (portal). On phones they are the five **session checks S-01 to S-05** (workbook sheet "Session checks"): run them in Round 1 on both phones. They are a Round 1 gate and required for sign-off, but are not part of the 57 business cases or the pass rate.

### 5. Reset the made-up data

```bash
node scripts/uat/uat.mjs reset --yes
node scripts/uat/uat.mjs start
```

`reset` does the following:
1. stops the backend;
2. drops and recreates `fitflex_uat_gymdir`, owned by `fitflex_uat_app`;
3. runs all migrations, the seed (admin `uat-admin@example.test`), the 388 Zanzibar shehia and the test staff accounts, all as the UAT account.

It makes no links. Everything in the database is made up. Never type a real gym, owner, phone number or photo of a person.

### 6. Restart

```bash
node scripts/uat/uat.mjs start
```

`start` is also the restart command: it stops what is running first.

### 7. Safe stop

```bash
node scripts/uat/uat.mjs stop
```

Before stopping each day: `node scripts/uat/uat.mjs revoke --all`.

At the end of the UAT programme (not each day):
1. remove the test certificate from every phone and from the Mac ([doc 47 §4](47-uat-device-connection.md#4-remove-the-certificate-after-uat));
2. optionally delete `~/.fitflex-uat`.

### 8. Recovery after the Mac's IP address changes

1. Run `node scripts/uat/uat.mjs start`.
   - It notices the new address and issues a new server certificate from the **same** test CA, so phones need nothing new.
   - It restarts and prints the new phone address.
2. Testers open the new address.
   - The portal does not need a rebuild: the gateway serves the backend address the phone used.
   - Browsers keep sign-ins per address, so testers on a new address need new links (step 3).
   - An iPhone using the printed `https://<name>.local:4311/` address keeps working across IP changes, if the Wi-Fi allows Bonjour.
3. If phones cannot reach the Mac at all, the Wi-Fi may keep devices apart ("client isolation", common on guest or office networks).
   - Do not change the network's settings.
   - Use a network where phones can reach each other, for example the Mac joined to a tester's phone hotspot. Then run `start` again.

## First-time setup (already done on the owner's Mac, 16 Dec 2026)

```bash
node scripts/uat/uat.mjs setup --portal-repo=<fitflex-portal release-candidate checkout>
```

This creates:
- `~/.fitflex-uat` and `uat.env`, holding a random signing secret and database password (never printed);
- the test CA: 180 days, name-constrained to private addresses, `localhost` and `*.local`, so it cannot vouch for any public site;
- the database account;
- the made-up data;
- the UAT portal build.

The test CA's SHA-256 fingerprint is printed: read it to testers when they install it. Show it again with:

```bash
node scripts/uat/uat.mjs ca
```

Other setup options:
- `--new-ca` replaces the CA; phones must then trust the new one.
- The test CA is **always** name-constrained; there is no option to make an unrestricted one (owner, 16 Dec 2026). `health` checks it.
- **If a phone refuses the certificate, stop that activity.** Do not work around it. Record it as a Blocked result with the phone model and OS version, and raise it with the owner. Safe alternatives to review then: (a) test that platform on another phone model or OS version; (b) use the other platform for the location cases and mark the refused platform Blocked; (c) option B3 (a hosted staging environment), which the owner has deferred. None of these is done automatically.
- `build-portal` rebuilds the portal after portal code changes.

## Do not

- Do not open tunnels, port forwards or any public address.
- Do not tap through a certificate warning on a phone ("Proceed anyway"). Stop and check the fingerprint.
- Do not copy `~/.fitflex-uat` or `uat.env` anywhere, or put links in shared places.
- Do not point any of this at a non-UAT database. The guard refuses it, and so must you.
