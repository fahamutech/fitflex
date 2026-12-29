# §13 Ownership assessment: controlled execution checklist and approval record

Procedure: `../05-billing-ownership-designation-procedure.md`. **Not executed.** Running it needs a separate written authorisation from the authorised data owner. Claude does not run the backup, does not hold the connection string, and never designates anyone. No automatic designation of payout owners, oldest owners or co-owners exists or will be scripted.

## 1. Approval record (to be completed by the data owner before anything runs)

| Field | Entry |
|---|---|
| Authorised data owner (name, role) | |
| Date and time of authorisation | |
| Purpose | Billing-ownership impact count (counts and gym ids only) |
| Operator (name) | |
| Backup file (name, date, SHA-256) | |
| Restore database name | `fitflex_restore_ownership_<yyyymmdd>` (local only; never `uat`/`ci` in the name) |
| Output file | `~/fitflex-backups/ownership-impact-<yyyymmdd>.json`, mode 600 |
| Deletion deadline | Same day |
| Signature | |

## 2. Execution checklist (operator ticks each line)

| # | Step | Done | Evidence |
|---|---|---|---|
| 1 | Approval record complete and signed | ☐ | the record |
| 2 | Backup taken with the owner-run script | ☐ | file name, SHA-256 |
| 3 | Restored on the owner's Mac into the named local database; no network exposure | ☐ | `psql -l` line |
| 4 | Impact script run, read-only, with `--i-have-approval` | ☐ | JSON SHA-256 |
| 5 | Review with the owner: counts and gym ids only; nothing copied to git or chat beyond counts | ☐ | meeting note |
| 6 | Restored database dropped (`WITH (FORCE)`); copies of the dump deleted | ☐ | time of deletion |
| 7 | Evidence filed in the finance/ops log | ☐ | log reference |

## 3. Designations that follow (each one separately)

For each gym needing a decision:
1. Get written confirmation from the gym of who holds commercial authority. Payout ownership, being the oldest owner, or employment is not evidence.
2. The maker files `billing_owner_set` with the evidence reference.
3. A different person approves it.
4. File the request id against the gym in the log.

Disputes go to the escalation owner. Purchases stay blocked and usage stays held until a decision is made (doc 05 §4).
