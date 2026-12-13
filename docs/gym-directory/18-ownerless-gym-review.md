# Gym Directory & Ownership Claiming — 18 Review of the seven ownerless gyms

2026-12-13. **Prepared, not run.** Running it on production needs the owner's separate approval. This is a production readiness workstream. It does not block isolated Phase 2 development.

Gyms: `gym_1ca47963`, `gym_e7e39bd5` (both with open member plans), `gym_098fbf85`, `gym_27fab5ac`, `gym_7826b01f`, `gym_8c3afcba`, `gym_9337ceb8`.

## How to run it, once approved

```bash
bash docs/uat/gym-ownerless-prod-review-1213.sh
```

It asks for the production database address without showing or saving it, and saves the result next to the script. It needs the functions worktree `.wt-fn-gym-dir-phase2-ready-1213`.

## What it returns for each gym

| Asked for | Where it comes from | Limit |
|---|---|---|
| Name, location, tier, status, creation date | `Gym` | Phone numbers and emails are cut out of free text |
| Region and city | `GeoArea` | "not set" when the gym was never placed |
| Creation source | Audit entries, the form of the id, gyms created within two minutes | **Was not recorded before Phase 1.** An 8-character id can come from the admin form, owner sign-up or "add gym" |
| Test or demo record | Signs for and against, each one listed | A suggestion, never a decision |
| Active and expired memberships | `Subscription` for this gym | A plan past its end date counts as expired, whatever its status says |
| Check-ins and the latest date | `Checkin` | Voided visits are in the total and out of "valid" |
| Completed payments | `PaymentRequest` named on the gym, its plans or its custom passes | Counts only |
| Outstanding obligations | Plans, waiting payments, invoices, payouts, statements, unsettled visits, refunds, sessions, passes, orders | Yes / no / unknown, with the reasons. No amounts |
| Corporate and insurance | Benefits naming the gym or covering its tier, sponsored visits | Organisation type and count, not names |
| Staff and trainers | `User`, `OrgMembership`, `TrainerProfileGym` | Counts |
| Earlier owner | Owner memberships, invoices, audit entries | Whether the account still exists, not who it was |
| Payout owner | `Gym.payoutOwnerId`, billing owner | Yes / no. Payout details are never read out |
| Other dependencies | Every table with a gym column | Row counts |

## Safety

- One read-only transaction, rolled back. The database refuses any write.
- The seven ids are fixed in the script. Other gyms can be named on a test database only.
- No people's names, account ids, contacts, documents, payout details or amounts are printed. A test checks this.
- Tested on the schema `main` runs today and on the newer one.

## Deciding

| If the gym is | Then |
|---|---|
| A real partner | Link its owner account. The review flag clears by itself |
| A test or abandoned record, nothing outstanding | Suspend it. History is kept |
| Either, with active plans | Settle what happens to those members first |

Nothing here was suspended, deleted, relinked or converted.
