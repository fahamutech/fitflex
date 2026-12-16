# P5b.1 observation readiness: isolation, removal, pseudonymisation, intelligence scope

Date: 2026-12-15. Owner instruction "P5b Conditional Acceptance and P5b.1 Observation Readiness". **Nothing here has run
in production. Production observation is not authorised. No production deletion is authorised. No retention period is
approved.** Every switch below is off by default.

Backend branch `feat/partner-usage-p5b1-1215` (fitflex-functions), portal branch `feat/partner-usage-p5b1-1215`
(fitflex-portal), both into `release-candidate`.

## 1. Observation database isolation (Instruction 3)

### 1.1 Three identities, not one

| Identity | Used for | Can | Cannot |
|---|---|---|---|
| Application user (as today) | runs, requests, audit, mapping a source row to its billing account, removal | what the app does today | (unchanged) |
| Observation **source** role (`PARTNER_OBS_SOURCE_ROLE`) | reading source rows during collection and reconciliation | `SELECT` on the five allowlisted views in schema `partner_observation_src` only; every session read-only (`default_transaction_read_only = on`) | read any table directly; write anything; create objects |
| Observation **store** role (`PARTNER_OBS_STORE_ROLE`) | writing observation records | `SELECT`, `INSERT` on `PartnerObservationRecord` (and its id sequence) | update or delete records; touch any money, entitlement, billing, usage or source table; read the views |

Both roles are created `NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS NOINHERIT`, `CONNECTION LIMIT 4`,
`statement_timeout` 5 s, `lock_timeout` 1 s, `idle_in_transaction_session_timeout` 10 s, and lose `CREATE` on `public`.

### 1.2 Allowlisted views (`partner_observation_src`, `REVOKE ALL FROM PUBLIC`)

| View | Columns exposed | Notably absent |
|---|---|---|
| `obs_comms_message` | id, gymId, channel, category, status, deliveredAt, updatedAt, **smsUnits**, **smsEncoding** (computed in SQL); sender type gym only | message body, recipient, phone number, provider payload |
| `obs_comms_campaign` | id, gymId, category, sentAt, updatedAt; sender type gym only | campaign text, audience |
| `obs_vendor_import_row` | id, vendorId, applyState, appliedAt | row contents |
| `obs_gym_size` | gymId, members90 (distinct members checked in over 90 days, a count) | member ids |
| `obs_vendor_size` | vendorId, products (a count) | products |

The SMS segment estimate is now computed inside the database from character classes (GSM-7 basic and extension
tables, else UCS-2), so the message text never leaves the database. A spec checks the SQL result against the
application's own estimator on the same texts (section 7).

### 1.3 What stays in force

- The transaction guard: observation writes still need `fitflex.observation = on` in the transaction, and the
  `partner_observation_guard` triggers still refuse writes to financial and entitlement tables in such a transaction.
  The roles are an additional layer, not a replacement.
- The production prohibition: runs refuse when `PARTNER_OBSERVATION_ENVIRONMENT` is unset or `production`, and now also
  when the connected database name is not in `PARTNER_OBSERVATION_DATABASES` (review R-05).
- At collection, all three connections must report the same `current_database()`; each identity is inspected live
  (`observation_identity_unsafe` lists the problems if it can write, read a base table, create, or is privileged).

### 1.4 Infrastructure dependencies (none exist in production; none requested)

1. A database administrator with `CREATEROLE` runs `node scripts/db/partner-observation-roles.mjs provision` (and
   `check`, `drop`) against the **target non-production** database. The script refuses when the environment label is
   unset or `production`, and prints no URL or password.
2. Two login secrets, stored in the backend secret store (never in the repository): source and store passwords.
3. Environment: `PARTNER_OBSERVATION_ENVIRONMENT` (non-production label), `PARTNER_OBSERVATION_DATABASES` (allowlist),
   `PARTNER_OBSERVATION_SOURCE_DATABASE_URL`, `PARTNER_OBSERVATION_STORE_DATABASE_URL`, and the switches
   `PARTNER_USAGE_OBSERVATION` (off) and `PARTNER_OBSERVATION_REMOVAL` (off).
4. BFast: whether the hosting plan lets us create roles and a second connection pool (2 connections each) is not
   known. To confirm with BFast before any staging run.
5. Roles are cluster-wide in Postgres: on a shared cluster, role names must be unique per environment.

### 1.5 Collection cursor (fixed in P5b.1 after the rehearsal)

The rehearsal (section 6) found that 293 of 2,700 synthetic SMS rows were never collected: the cursor kept only the last
row's time, so rows sharing that time across a batch boundary were skipped. Reconciliation reported the gap, which is
what it is for. Fixed: the cursor is now the pair (time to the millisecond, id), reads continue strictly after it, and
reconciliation counts up to the same pair. A regression test (ten rows with one timestamp, batches of three) fails on
the old code and passes on the new.

## 2. Controlled removal of observation data (Instruction 4)

Switch `PARTNER_OBSERVATION_REMOVAL` (off; needs `PARTNER_USAGE_OBSERVATION` too). Request kind `observation_removal`: one
person requests, a second person approves (the engine refuses the requester as approver).

**Preview (read-only)** `GET /admin/partner-intelligence/observation/runs/:id/removal-preview` returns:
- counts of raw records, derived aggregates and whether the key is still held;
- active legal holds that cover observation data (any hold with no category, or category `observation_records` /
  `aggregate_statistics`; account-level holds block too, because pseudonyms cannot be matched to an account once the
  key is gone);
- blockers: `removal_switch_off`, `environment_not_allowed`, `run_from_another_environment`, `database_not_allowed`,
  `run_not_ended` (only killed or completed runs), `already_removed`, `legal_hold`;
- any pending request.

**What a removal covers:** raw records, derived aggregates and the run key of one run. There are no temporary records
outside these tables (collection writes straight to `PartnerObservationRecord`; the cursor is cleared). **What it never
touches:** audit log, the run row itself (kept with `removedAt`), requests, legal holds, and every financial table.
Financial preservation is not affected because observation data was never financial data (the guard refuses writes there).

**Approval applies it in one transaction:** lock the run, re-check every blocker, write a `PartnerObservationRemoval`
row (`in_progress`), compute a SHA-256 **checksum manifest** of the sorted record keys and aggregate ids, delete, verify
nothing is left, mark `completed`, audit `partner_observation_removed`.

The manifest is **evidence of what was removed, not an archive**: it cannot rebuild a record. Nothing is copied
anywhere before deletion.

**Database protections:** records and aggregates can never be updated; they can be deleted only inside a transaction
that names an `in_progress` removal of that same run; `TRUNCATE` is refused; a completed removal can never change;
`requestedBy <> approvedBy`, `environment <> 'production'` and `isTest` are database checks.

**Verification** `GET /observation/removals/:id/verify` re-checks at any time that nothing of the run exists.

## 3. Pseudonymisation and keys (Instruction 5)

| Topic | What the code does today |
|---|---|
| Key creation | 32 random bytes (`crypto.randomBytes`) when the second person approves the run; one key per run |
| Key storage | `PartnerObservationRunKey` in the application database, readable by the application user only (not by the source or store roles). Not in a secret store: see open item K-1 |
| What is pseudonymised | billing account → `HMAC-SHA256(key, "account:<id>")`; source row → `HMAC-SHA256(key, "<meter>:<row id>:<state>")`. No raw id is stored in a record |
| Key destruction | on kill, on complete, on removal, and automatically when the window ends (review R-07: a run past its end is completed by `system:window_ended`, audited) |
| Failure recovery | key destruction and the status change are in one transaction: either both happen or neither. If the app stops mid-collection, the transaction rolls back and nothing partial is kept; the next collection re-reads idempotently (record keys are unique). If the key is lost by accident, the run cannot collect any more; records already written stay usable as aggregates but can never be linked again. That is the intended failure direction |
| Legal holds on an account | while the key exists, account-level holds can be honoured exactly. After destruction they cannot be matched, so any open account-level hold blocks removal of the whole run (the safe direction) |
| Removal after key destruction | allowed (records are already unlinkable); removal deletes records and aggregates; the manifest uses record keys, which are themselves pseudonyms |
| Overlapping runs | each run has its own key, so the same account has **different** pseudonyms in two runs. No cross-run join is possible |
| Within-run vs cross-run | within a run: per-account distributions, sampling and segments are possible. Across runs: only aggregate statistics can be compared, never accounts. A trend per account across runs would need a permanent identifier, which is **not introduced** (owner: not without approval) |
| Sampling | decided from the pseudonym, so it is stable within a run and independent between runs |

Open item **K-1**: holding the run key in an external secret store (so a database copy alone cannot re-link) is not built.
It needs a BFast-supported secret store. Backlog, not a blocker for non-production runs.

## 4. Commercial Intelligence Centre vs P5b Instruction 3 (Instruction 6)

| Area in Instruction 3 | Before P5b.1 | P5b.1 | Source |
|---|---|---|---|
| Partner activity | metrics per meter only | **added** active accounts per partner type, share of eligible | usage ledger / run |
| Feature adoption | not separate | **added** adopting accounts per meter, share of eligible and of active | usage ledger / run |
| Account-level adoption for gym owners, trainers, vendors | no | **added** `/adoption`; billing accounts only, no member identity, health or training detail | ledger |
| Active-account vs all-eligible distributions | one distribution (zeros only in ledger) | **added** two separate distributions per meter, labelled | ledger; a run cannot see eligible accounts and says so |
| Segmentation | yes | unchanged | |
| Plan simulation | draft plans, fit and price input | unchanged | |
| Add-on / pack simulation | pack quantity and price in the allowance simulator | unchanged | |
| Protected arrangements | not considered | **added**: protected arrangements and protected cohorts excluded from upgrade candidates and counted apart | commercial tables |
| Upgrade candidates | no | **added** `/upgrade-candidates`: counts only, nobody listed, contacted or moved | ledger + draft plans |
| Discount / exemption simulation | discount only | **added** exemption | input |
| Tax assumptions | not passed | **added** test tax rate (information only, not revenue) | input |
| Complimentary usage | not passed | **added** complimentary units and their cost | input |
| Delivery-failure costs | not passed | **added** failure rate and failed-delivery cost | input |
| Adoption assumptions | no | **added** adoption % (a straight proportion, labelled) | input |
| Controlled exports | metrics, segments, accounting, provider validation | **added** adoption export; aggregates only; audited | |

**Why `services.completed` is excluded.** It counts add-on services delivered, which the partner already pays for as the
service itself. Treating it as usage would count (and, if ever billed, charge) the same delivery twice. It is shown as
`excluded` with that reason in adoption, and it is left out of activity and upgrade candidates.

**Unavailable stays unavailable.** Meters without an implemented source (`promo.impressions`, `promo.clicks`,
`reports.premium`, `ai.operations`, `api.premium_calls`, `promo.listing_days`) are marked `unavailable` with the reason.
Nothing is estimated for them.

## 5. BL-53 hot-account optimisation (Instruction 7)

Order followed:
1. Indexes and SQL aggregation first: no lasting gain.
2. Profile: at 68k ratings the cap-check sum is about 42 ms of each event and grows linearly; EXPLAIN shows a full
   scan is the correct plan.
3. Only then a running total, `PartnerUsageOverageUse`, kept by database triggers on every rating write. The exact
   sum is the fallback.

Same data, three ways, at each checkpoint (one account, isolated database, 2026-12-16):
- **rows** = the P5b behaviour (summed in the application, no BL-53 indexes);
- **sql** = summed in the database with the indexes;
- **running** = the trigger-kept total.

| History | Mode | Median | p95 | Events/s (sequential) | Events/s (4 writers) | Lock-wait share | Max connections | Peak heap |
|---|---|---|---|---|---|---|---|---|
| 1k | rows | 15.2 ms | 18.8 ms | 64 | 68 | 0.97 | 4 | 69 MB |
| 1k | sql | 15.8 ms | 20.9 ms | 61 | 68 | 0.98 | 4 | 61 MB |
| 1k | running | **9.9 ms** | 12.6 ms | 99 | 101 | 0.97 | 4 | 59 MB |
| 10k | rows | 27.0 ms | 47.5 ms | 33 | 53 | 0.98 | 4 | 60 MB |
| 10k | sql | 23.4 ms | 45.2 ms | 39 | 45 | 0.98 | 4 | 60 MB |
| 10k | running | **8.4 ms** | 10.3 ms | 116 | 116 | 0.97 | 4 | 59 MB |
| 100k | rows | 69.8 ms | 168.2 ms | 11 | 15 | 0.99 | 4 | 196 MB |
| 100k | sql | 43.0 ms | 55.6 ms | 22 | 22 | 0.99 | 6 | 96 MB |
| 100k | running | **4.6 ms** | 8.2 ms | 190 | 277 | 0.94 | 4 | 106 MB |

Correctness:
- The cap check gave identical results in all three modes at every checkpoint.
- The running total matched an exact recount: zero drift.

How to read the other columns:
- The lock-wait share stays near 1 by design: four writers on ONE account queue on its lock, which is what keeps the
  money exact. Throughput is the number to watch.
- The running total's cost no longer depends on history.
- The process heap of the rows mode grows with history, because it loads every rating; the other two modes do not.

Limits of this measurement:
- Local Postgres 18 on a laptop, not BFast.
- Numbers from separate runs are not comparable to each other; compare within a row group.

Reproduce with `scripts/perf/partner-usage-bl53-compare.mjs` and `scripts/perf/partner-usage-bl53-profile.mjs` in
fitflex-functions.

## 6. Staging rehearsal (Instruction 9)

`scripts/perf/partner-observation-rehearsal.mjs` in fitflex-functions, on a throw-away database
(`fitflex_ci_rehearsal_*`, refused otherwise), environment label `staging-rehearsal`, **synthetic data generated by the
script** (20 gyms with owners and billing accounts, 10 members, 3,000 messages: 2,700 SMS of four bodies including a
long and an emoji one, 300 WhatsApp, 1 in 25 failed; 5 campaigns). No production data, no copy, no provider call. Roles
with random names and passwords are created for the run and dropped after.

| Check | Result (re-run after the cursor fix) |
|---|---|
| Source identity: real privileges, refused writes (charge insert, message update, message body read, record delete) | pass, no problems |
| Store identity: same | pass, no problems |
| Collect before approval refused; requester cannot approve own run | pass |
| Pause → collect refused → resume needs a second person | pass |
| Resource limits: 600 rows per call, batches of 200 | pass: 15 calls, at most 405 rows in one call, slowest 145 ms, 3,005 recorded |
| Source reconciliation | pass: SMS 2,700 / 2,700, WhatsApp 300 / 300, campaigns 5 / 5 (first run: SMS 2,407 / 2,700, which found the cursor bug) |
| Financial, entitlement and source tables unchanged | pass (12 tables counted before and after) |
| No gym, member id or message text in records | pass |
| Retention preview deletes nothing | pass |
| Kill destroys the key; collect refused after | pass |
| Removal: preview eligible, two people, 3,005 removed, verified, run kept, then `already_removed` | pass (manifest SHA-256 recorded; not an archive) |
| Financial tables unchanged after removal | pass |
| Roles dropped | pass |

Limits: this is a local Postgres 18 database, not BFast; BFast role creation and connection limits are unknown (1.4).

## 7. Tests (isolated CI database only)

`specs/partner-intelligence-p5b.specs.mjs` creates real restricted roles for every run and drops them after. P5b.1 adds:
identity privileges (each identity tries and fails to write money, entitlements, sources, and to read base tables),
refusals (missing, unsafe, mismatched or non-allowlisted database), SMS SQL vs application parity, removal (blockers,
legal hold, two people, manifest, verification, immutability), key expiry at window end, adoption, upgrade candidates
and the simulator assumptions.
