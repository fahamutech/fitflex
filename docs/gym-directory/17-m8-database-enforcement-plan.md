# Gym Directory & Ownership Claiming — 17 M8 database enforcement plan

2026-12-13. **M8a is built and tested** (migration `20270228090000-gym-directory-m8a-listing-guard.cjs`, spec `gym-directory-m8a-listing-guard`), in its own pull request into `release-candidate`. **M8b is a plan only.** Owner decision 6: M8 must be implemented and tested before any directory listing enters a shared environment.

## Why

Phase 1 enforces the rules in the application. The closure review found six paths the application had missed (doc 12, "Was a gap"). A database rule catches the next one, including scripts and code written later.

## Recommended split

| Part | Rule | Exceptions | When |
|---|---|---|---|
| **M8a** | No commercial or visit row may ever be created for a directory listing or a merged record | None for a listing. Settlement of what a merged record is owed is allowed | Before the first listing exists in any shared environment. This meets decision 6 |
| **M8b** | No new commercial or visit row for a gym that is suspended, onboarding or closed | Several (below) | Its own later release, after the gate has run in `shadow` in a shared environment |

M8a is small and cannot refuse a real partner. M8b touches live partners, so it should not hold up M8a.

## M8a

One function, `gym_must_be_commercial()`, runs before a row is inserted and before its gym is changed. It looks the gym up by primary key and raises `gym_not_partner` (SQLSTATE `P0001`).

| Table | Gym column | Applies when |
|---|---|---|
| `Checkin` | `gymId` | always |
| `Subscription` | `homeGymId` | not null |
| `GymPassPlan`, `GymPassPurchase` | `gymId` | always |
| `TrainerBooking` | `gymId` | not null |
| `PaymentRequest` | `gymId` | not null |
| `B2BBenefitConsumption` | `providerId` | `providerType = 'gym'` |
| `ShopOrder` | `pickupGymId` | not null |
| `Invoice`, `GymSettlement`, `GymSettlementLine`, `SettlementVisit`, `GymPayout`, `GymRateCard` | `gymId` | directory listings only |

- Settlement tables refuse a listing but accept a merged record. It may have been a partner, and what it is owed must still be settled. This is the one change from the first version of this plan.
- An existing row is never judged again. Saving it whole, voiding it or completing a late payment still works.
- A gym id that does not exist is left to the existing rules, so nothing changes for old data.
- A partner cannot be turned back into a listing through `status` (trigger `gym_state_sync`). M8a adds the same refusal for `commercialStatus` (trigger `zz_gym_never_back_to_listing`): once commercial, never `none`. This closes the gap between checking a gym and writing the row.
- Merging (a later phase) must move or keep history **before** setting `mergedIntoGymId`.

- The application refuses first, with its usual message. Only code that forgot to ask reaches the trigger, and it then gets a server error instead of a sale.

### M8a results

| Check | Result |
|---|---|
| M8a tests, raw SQL on all 14 tables | 8 of 8 pass |
| Full backend regression, new isolated database | 4481 of 4481 pass (4473 before, 8 new) |
| Migration up, down, up on sample rows | data identical each time; no trigger or function left after down |
| Check-in insert time, average of 2,000 | 0.108 ms without, 0.106 ms with: no measurable cost |

One test lists every table that names a gym. A new table fails it until someone decides whether it needs the guard.

## M8b

Same function style, `gym_must_be_trading()`, on new rows only in `Checkin`, `Subscription` (gym-bound), `GymPassPurchase`, `TrainerBooking` and `B2BBenefitConsumption`. It takes a share lock on the gym row, so a suspension and a sale cannot cross.

| Case | Treatment |
|---|---|
| **Legacy exceptions** | Partners from before 2026-09-28 without a KYC case are `commercialStatus = 'active'`, so they pass. The trigger reads the gym's state, never KYC. Active gyms with no owner also pass: that rule stays in the application because it depends on the flag |
| **Refunds** | `Refund` is not covered, so a refund is never refused |
| **Payments arriving late** | These update an existing `PaymentRequest`, and updates are not covered. The application holds the plan |
| **Voids and status corrections** | Updates to existing rows; not covered |
| **Historical corrections** (a missed visit from before the suspension) | Allowed only inside a transaction that sets `SET LOCAL fitflex.gym_history_write = 'on'`, from an admin route that requires a reason and writes an audit entry. The visit date must be before `stateChangedAt`. Never available for listings |
| **Admin reconciliation** | Settlement, statement, payout and invoice tables are not covered by M8b |
| **Paid entitlements** | A `Subscription` row made for a place on a custom pass that is already active is allowed (`passPurchaseId` points to an active purchase). Visits stay refused while the gym is suspended |
| **Held payments** | Never activated by the trigger or a callback. An admin decides |

The session setting follows a pattern already in this codebase (`fitflex.identity_relink`, `fitflex.audit_scrub`).

## Tests required before it ships

Items 1 to 4, 8 and 9 are done for M8a. The rest belong to M8b.

1. Raw SQL insert for a listing is refused on every M8a table, with every flag off.
2. Raw SQL insert for a merged record is refused on every sale and visit table.
3. Every active partner path still passes: the full suite plus `gym-directory-p1a` to `p1f`.
4. `commercialStatus` cannot go from active, onboarding or suspended to `none`.
5. Refund, void, late payment, settlement run and invoice for a suspended gym all pass.
6. Historical correction: refused without the setting; allowed with it; refused for a date after the suspension; refused for a listing even with it.
7. A suspension and a sale at the same moment never leave a sale after the suspension.
8. Migration up, down and up with realistic rows gives the same state.
9. Check-in insert time before and after, measured on an isolated database.

## Rollout and rollback

1. Before applying: run a read-only count of existing rows that point at a gym with `commercialStatus = 'none'`. It must be zero. Running it on production needs separate approval.
2. Apply M8a as its own migration. It adds functions and triggers and changes no data.
3. Only then may `GYM_DIRECTORY` be turned on in a shared environment, with the owner's go-ahead.
4. M8b follows after the shadow log has been reviewed.

Rollback: drop the triggers, then the functions. No data changes. If M8a is rolled back while listings exist, turn `GYM_DIRECTORY` off first. The application rules still refuse listings in every mode.

## Size

M8b: one migration, the admin correction route, and one spec file. The correction route is new behaviour and needs its own approval.
