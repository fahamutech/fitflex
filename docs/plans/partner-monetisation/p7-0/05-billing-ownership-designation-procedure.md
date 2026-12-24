# P7.0 §11 — Gym billing-ownership readiness: impact review and designation procedure

**Not run on production. No production data copied.** Running anything on a restored production backup needs a separate, written owner approval. This document is the procedure for that approval.

## 1. Impact script review (`fitflex-functions/scripts/partner-billing-ownership-impact.mjs`)

| Property | Finding |
|---|---|
| Writes | None. One `READ ONLY` transaction, rolled back; the database refuses writes. |
| Target guard | Refuses a database whose name has no `ci/test/local/dev/uat/e2e` segment unless `--i-have-approval` is given. Tested: `fitflex_prodcopy` is refused. |
| Output | Counts and gym ids only. No names, phones, emails, account ids, payout details or amounts. |
| Ownership read | Same as the plan service: `gymId` / `gymIds` on open `gym_operator` users, plus `OrgMembership` owners counted separately |
| Rehearsal (24 Dec, synthetic `fitflex_ci_uat_p70`) | 4 gyms; 1 with more than one owner; 4 designated; 4 owner accounts, of which 3 may buy and 1 (the co-owner persona) would need a designation; commitments held by owners without authority: 0 |
| Limits | Counts accounts, not money. Does not see owners added only through invitations not yet accepted. "Payout owner differs" only compares the current designation. |
| P7.0 effect | OD-1 adds usage funding by designation. A gym with no designation now holds its usage (no charge) instead of funding it from the fallback owner, so "gyms needing a decision" also means "usage held". |

## 2. Controlled restored-backup run (procedure; requires owner approval)

1. **Approval record.** The owner writes: date, purpose ("billing-ownership impact count"), operator, the backup file, and that the restored copy is deleted the same day.
2. **Backup.** The owner runs the existing owner-run backup (`~/fitflex-backups/backup-live-db.sh`). Claude does not run it and does not hold the connection string.
3. **Restore** on the owner's Mac only, into a new local database named `fitflex_restore_ownership_<yyyymmdd>`. Do not add `uat`/`ci` to the name: it is **not** synthetic, and must not pass the UAT or CI guards by name. Use the known `pg_attver` restore workaround from the backup rehearsal recipe. No network exposure; local Postgres only.
4. **Run** `DATABASE_URL=<local restored db> node scripts/partner-billing-ownership-impact.mjs --json --i-have-approval > ~/fitflex-backups/ownership-impact-<yyyymmdd>.json` (chmod 600, outside every repository).
5. **Review** with the owner: counts and gym ids only. No personal data leaves the Mac; nothing goes into git or chat beyond counts.
6. **Destroy**: `DROP DATABASE fitflex_restore_ownership_<yyyymmdd> WITH (FORCE)`. Delete the restored dump if it was copied. Record the time of deletion.
7. **Audit evidence**: approval record, the JSON's SHA-256, deletion time, and who ran it, in the finance/ops log.

## 3. Designation process (for each gym listed as needing a decision)

1. **Identify** the gym's open owners from the admin portal (Admin → Commercial → billing owner, `GET /admin/partner-commercial/gyms/:gymId/billing-owner`).
2. **Confirm in writing with the gym** which owner holds commercial authority to buy for the gym, for example a signed partner agreement or an email from all listed owners. Payout ownership, being the oldest owner, or employment is **not** evidence (P6 rule).
3. **Maker** files `billing_owner_set`, with the evidence reference.
4. **Checker** (a different person, `partner_commercial_approve`) approves it.
5. **Effect:**
   - the designated owner's account may buy for every gym they own only once all their gyms are decided (OD-1);
   - usage at that gym is funded by that account from the designation time;
   - nothing earlier moves.
6. **Changing or ending a designation** is also two-person. Existing subscriptions, invoices, credits and add-ons stay on the account that holds them.

**Never automatic.** The system never designates the payout owner or the oldest owner. A bulk "designate all" is not offered and must not be scripted.

## 4. Exceptions

| Case | Handling |
|---|---|
| Owners disagree | No designation; purchases stay blocked; usage held; support records the dispute |
| Single owner, no response | Designate only with written confirmation from that owner |
| Owner account closed | Designation stops counting automatically; refile for a remaining owner |
| OrgMembership-only owners | Counted separately; designate only after confirming they hold a `gym_operator` account |
| Gym with no owner account | Nothing to designate; usage is held |

## 5. Financial attribution implications

- Before designation: no purchase is possible for multi-gym owners with any undecided gym. Usage at undecided gyms is recorded but held as `unfunded_usage` exceptions (`obligation: none`).
- Finance resolves held usage case by case (waive, or attribute after designation through the existing two-person exception resolution). It is never billed automatically.
- Existing records are never re-attributed by designation.

## 6. Audit evidence kept

- the `billing_owner_set` request (maker, checker, evidence reference, times);
- the impact JSON hash;
- the approval record for any restored-backup run;
- exception resolutions for held usage.
