# Gym Directory & Ownership Claiming — 11 Existing gym data assessment

Phase 1 (Q-09). 2026-12-13. Script: `fitflex-functions/scripts/gym-directory-assessment.mjs`. **Not run against production.** Validated on the isolated CI database only.

## Safety

- Runs inside a `READ ONLY` transaction that is rolled back: it cannot write.
- Refuses a database whose name does not look like a CI/test database unless `--i-have-approval` is given. Use that flag on production only after the owner approves in chat.
- Prints counts by category. Reads no names, contacts, amounts or payment details. `--ids` adds gym ids (business record ids) for the categories marked [REVIEW] only.
- Works before and after the Phase 1B migrations; run it **before** migrating production to see what the backfill will do.

```bash
FITFLEX_USE_CI_DB=1 node scripts/gym-directory-assessment.mjs            # counts
FITFLEX_USE_CI_DB=1 node scripts/gym-directory-assessment.mjs --ids      # + gym ids to review
```

## Categories and what each needs

| Category | Meaning | Backfill does | Decision needed |
|---|---|---|---|
| active_with_owner | Trading, owner account linked | claimed / active / published | none |
| active_without_owner [REVIEW] | Trading, nobody to run or pay it | active, flagged `ownerReviewRequired` — keeps trading | per gym: link an owner, keep, or suspend |
| active_all_owner_accounts_suspended [REVIEW] | Owner accounts suspended, gym still trading | unchanged | per gym |
| active_hidden_from_homepage | `homepageVisible = false` | unchanged (still sells) | none |
| suspended / inactive | Not trading | suspended / unlisted, status kept | none |
| pending_verification | Awaiting KYC | onboarding | none |
| unknown_status:* [REVIEW] | Status value outside the known set | suspended, status `inactive`, flagged; old value kept in `commercialStatusReason` (it was already refused everywhere) | per gym |
| owner_kyc_pending / owner_kyc_rejected [REVIEW] | Owner KYC position | unchanged | rejected: per gym |
| owner_kyc_exempt_legacy | Owner created before 2026-09-28, no approved case | unchanged (exemption kept for existing partners) | none now |
| several_owner_accounts [REVIEW] | More than one owner account links the gym | claimed | confirm it is co-ownership, not a conflict |
| open_member_plans_but_no_owner [REVIEW] | Paying members, no owner | unchanged | per gym |
| not_active_but_open_member_plans [REVIEW] | Suspended/inactive with members still holding plans | unchanged (plans not cancelled) | refunds/extension policy |
| historical_financial_or_visit_records | Visits, invoices or payouts exist | kept | none |
| Owner accounts linked to missing gyms / gymId not in gymIds [REVIEW] | Broken links | unchanged | data fix |
| After 1B: ownership_status_drift, directory_listing_with_partner_history [REVIEW] | Sync drift, impossible combinations | — | investigate |

## Reviewed again at closure

Confirmed: read-only transaction that is always rolled back; refuses a database that does not look like a test database unless `--i-have-approval` is given; counts only by default; `--ids` prints ids for [REVIEW] categories only. Still not run on production.

## Result on the isolated CI database (synthetic data left by test runs)

`fitflex_ci_gymdir_1`, 42 gyms: 18 active_with_owner, 21 active_without_owner (all flagged), 2 active_all_owner_accounts_suspended, 3 suspended, 2 hidden, 4 with history, 0 broken owner links. These are test rows, not real gyms. The production numbers are unknown until the owner approves a run.
