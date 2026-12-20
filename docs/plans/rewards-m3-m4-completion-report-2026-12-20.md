# FitFlex Rewards: M3 and M4 completion report (2026-12-20)

**Status in one line:** M3 and M4 are built, tested and open for review as two PRs into `release-candidate`. **Neither is merged.** Nothing is deployed, every new flag is off, and no job or schedule is registered.

| | PR | Head | Local full suite (fresh isolated DB) | Remote CI |
|---|---|---|---|---|
| M3 | fahamutech/fitflex-functions#463 | 46a0023 | **4917/4917** | success (run 50544242451) |
| M4 | fahamutech/fitflex-functions#464 (contains M3) | 200890b | **4927/4927** (M3+M4) | success (run 50544614197) |

How to read the labels below: **[Done]** = implemented and tested. **[Prepared]** = built but switched off or not wired to anything live. **[Deferred]** = a later milestone. **[Decision]** = needs your answer.

---

## 1. M2 verification and merge status

**[Done]** M2 (fahamutech/fitflex-functions#461) was merged into `release-candidate` on 2026-12-18 under your "M2 REVIEW COMPLETED — MERGE APPROVED". Before merging I checked:
- the head was still 5a0dc26
- CI run 50126071355 had passed
- the PR was CLEAN / MERGEABLE with no unresolved threads
- RC had not moved since review

It is not on `main`. The parent repo was not re-pointed.

## 2. Merge commit and post-merge regression

**[Done]**
- Merge commit: **94a83380f9084966a58c7d16c3dd86cfc2e3452b** (2026-12-18 03:49 UTC).
- Post-merge full suite on fresh isolated DB `fitflex_ci_rc_m2_merge_1218` (201 migrations): **4844/4844 pass**.

RC has since moved to 74cfae7 (#459 and #462, both authorisation work). M3 and M4 are rebased onto it.

## 3. M3 summary

| Area | Status | What it does |
|---|---|---|
| M3A discovery | [Done] | Members see campaigns at their own gyms, each with one of 13 eligibility reasons. Members see only their own data; no partner cost or inventory figures are shown. |
| M3B enrolment | [Done] | Joining is one atomic step: eligibility check, current-terms check (refused with `terms_changed` if the terms moved on), consent version, one reservation, a numbered participation period, history and audit. A repeated request returns the same enrolment. Refused attempts are recorded, including "campaign full". |
| Withdrawal and rejoining | [Done] | Applied per D-R22 (§9). |
| Admin removal | [Done] | Removal is either administrative or for suspected fraud (§9). |
| M3C automatic stamps | [Done] | Stamps come from the existing check-in hook, judged on the facts at the visit (§10). Completing a card protects its reservation and creates a durable handoff record for M6. |
| M3D reversals | [Done] | Disputed, flagged and voided visits are reversed and reinstated visits restored, as immutable compensating entries. Each happens exactly once. D-R06 reward reviews apply. |
| D-R23 availability history | [Done] | FitFlex records what happened to programme or gym availability, and stamping follows that record (§11). |

## 4. M4 summary

| Area | Status | What it does |
|---|---|---|
| M4A reconciler | [Done] | Compares every check-in in a campaign's window with the stamp ledger, with no fixed lookback. It uses M3's stamp processor, so a replay re-checks eligibility. It repeats passes until nothing changes, is leased and idempotent, and records full counts. |
| M4B admin | [Done] | Run history, campaign or gym runs, previews and period replays (a reason is required; every run is audited), finalisation blockers, missing-stamp investigation, monitoring. |
| M4C finalisation | [Done] | Inventory is released only on a fresh, covering, settled run with no open items. Freshness is checked again inside the finalising transaction (§13). |
| M4D monitoring | [Done] | One counts endpoint (§13) and an ops runbook in the M4 doc. |
| Automated execution | [Prepared] | A job definition is exported but **not registered**. |

## 5. Files

**M3** (17 files, +2560 / −9):
- **Migration:** `db/migrations/20270320090000-loyalty-enrolment-stamps.cjs`
- **New services:** `src/services/loyalty-stamp-service.mjs`, `loyalty-enrolment-service.mjs`, `loyalty-items.mjs`
- **New routes:** `functions/loyalty-member.mjs`, `functions/loyalty-admin-enrolment.mjs`
- **Changed:**
  - `src/shared/loyalty-rules.mjs`, `src/shared/feature-flags.mjs`
  - `src/bootstrap/services.mjs`, `src/services/checkin-status-service.mjs` ⚠️ check-in logic touch, additive, called out in the PR
  - `src/services/loyalty-lifecycle-service.mjs`
- **Doc:** `docs/loyalty-m3-enrolment-stamps.md`
- **Specs:** 2 new, 3 updated

**M4** (14 files, +1299 / −13):
- **Migration:** `db/migrations/20270324090000-loyalty-reconciliation.cjs`
- **New service:** `src/services/loyalty-reconcile-service.mjs`
- **New routes:** `functions/loyalty-admin-reconcile.mjs`
- **Changed:** lifecycle service, flags, `src/bootstrap/services.mjs`
- **Doc:** `docs/loyalty-m4-reconciliation-recovery.md`
- **Specs:** 1 new, 6 updated

No payment, subscription, settlement, payout, pricing or `src/auth/*` code changed. No existing endpoint signature changed.

## 6. Migrations and rollback

| Migration | Adds | Rollback |
|---|---|---|
| M3 `20270320090000` | Tables `LoyaltyAvailabilityPeriod`, `LoyaltyCompletion`, `LoyaltyReconcileItem`. Enrolment period, consent and removal fields (period number set by the database). Ledger `via`/`runId`. Every new table is append-only or forward-only and never deleted. A completed card's reservation can never be released. | Fails closed if any M3 data exists; otherwise restores the M2 definitions. |
| M4 `20270324090000` | Reconcile-run scope, preview, lease, passes, fingerprint and watermark. One running run per campaign and per gym. A fingerprint function. A finalisation guard that also requires freshness and no open items. | Fails closed on M4 runs; otherwise restores the M2 guard. |

Both are backward-compatible (additive). Each was verified up → down → up on isolated DBs, and by specs inside rolled-back transactions.

## 7. Endpoint inventory (all new)

**Member** (needs `LOYALTY` + `LOYALTY_ENROLMENT`):

| Method | Path |
|---|---|
| GET | `/me/loyalty/campaigns` |
| GET | `/me/loyalty/campaigns/:id` |
| GET | `/me/loyalty/campaigns/:id/eligibility` |
| POST | `/me/loyalty/campaigns/:id/enrol` |
| GET | `/me/loyalty/campaigns/:id/withdrawal` |
| POST | `/me/loyalty/campaigns/:id/withdraw` |
| GET | `/me/loyalty/cards` |
| GET | `/me/loyalty/cards/:enrolmentId/stamps` |

**Admin, M3** (needs `LOYALTY` + `LOYALTY_ENROLMENT`, ACL `loyalty`):

| Method | Path |
|---|---|
| GET | `/admin/loyalty/availability` |
| POST | `/admin/loyalty/availability` |
| POST | `/admin/loyalty/availability/:id/close` |
| POST | `/admin/loyalty/availability/:id/void` |
| POST | `/admin/loyalty/enrolments/:id/remove` |
| GET | `/admin/loyalty/items` |
| POST | `/admin/loyalty/items/:id/resolve` |

**Admin, M4** (ACL `loyalty`): reads need `LOYALTY` + `LOYALTY_STAMPS` + `LOYALTY_RECONCILIATION`; starting runs also needs `LOYALTY_ADMIN_REPLAY`.

| Method | Path |
|---|---|
| GET | `/admin/loyalty/reconcile/runs` |
| GET | `/admin/loyalty/reconcile/runs/:runId` |
| POST | `/admin/loyalty/campaigns/:id/reconcile` |
| POST | `/admin/loyalty/gyms/:gymId/reconcile` |
| GET | `/admin/loyalty/campaigns/:id/finalisation-blockers` |
| GET | `/admin/loyalty/investigations/missing-stamps` |
| GET | `/admin/loyalty/monitoring` |

## 8. Member eligibility matrix

Checked in this order; the first that applies is the answer:

| # | Answer | When |
|---|---|---|
| 1 | programme unavailable | `LOYALTY` off, or an availability record disqualifies now |
| 2 | gym unavailable | gym not enabled, stamps off, or the gym gate refuses |
| 3 | campaign unavailable | draft, pending, cancelled, or no approved terms |
| 4 | campaign expired | closing or completed, or past its end |
| 5 | campaign paused / administrative restriction | paused by the owner / paused by FitFlex or the system |
| 6 | administrative restriction | the member's account is suspended |
| 7 | membership required / category excluded | no gym membership here / only a non-direct one |
| 8 | category excluded | direct members not allowed by the gym or the terms |
| 9 | membership expired | — |
| 10 | already enrolled | — |
| 11 | already rewarded | a reward was ever issued, or a completed card is waiting |
| 12 | campaign full | — |
| 13 | eligible | — |

Every answer is covered by a rules spec. Members only ever see these codes; the app (M5) owns the English and Swahili wording.

## 9. Enrolment and withdrawal lifecycle (D-R22)

- **Join:** creates participation period n+1 with consent and terms timestamps, a link to the previous period, and one reservation.
- **Withdraw:**
  - The preview comes first and states: stamps kept in history, progress does not resume, the reservation is released, rejoining needs space and fresh acceptance.
  - The member must acknowledge it. The unused reservation is released; stamps and every record are kept.
  - A completed card cannot be withdrawn.
- **Rejoin:** a new period at 0 stamps. It needs space and fresh acceptance. Withdrawing and rejoining can never produce a second reward.
- **Administrative removal:** releases the unused reservation. It is refused for a completed card.
- **Suspected-fraud removal:** keeps the reservation and all evidence, and opens an investigation item. The reservation is released only when an admin resolves the item that way.
- **History** is never destroyed; previous periods stay visible.

## 10. Stamp and reversal lifecycle

**What earns a stamp** (D-R21, D-R25): a verified-source visit, using the membership category recorded on the check-in, where at the time of the visit:
- the gym was enabled and the campaign was active
- the member's enrolment period covered the visit
- the availability record allowed it

It must also be within one live stamp per member, gym and EAT day across all campaigns. A membership that expired later does not undo a legitimate earlier visit. Owner-manual, admin-backfill, trainer, platform-pass and B2B visits never earn by default.

**Status changes:**

| Visit becomes | Ledger effect |
|---|---|
| disputed, flagged or voided | reverse (compensating entry) |
| reinstated | restore |
| repeated changes | each applied exactly once (tested: earn, reverse, restore, reverse, restore, reverse) |

**Effects on cards and rewards:**
- **Completion:** one record per card; revoked if the card drops below target, reinstated if it reaches it again. Extra visits on a completed card earn nothing.
- **An issued reward** behind a reversal goes under review.
- **A redeemed reward** is kept as evidence, with a review and an investigation item.
- **A reinstatement whose day was taken by another visit** is not stamped twice; it opens a conflict item.
- **Any change after finalisation** opens a correction item.

A Loyalty failure never blocks or changes a check-in or a status change; this is tested.

## 11. Availability architecture (D-R23)

The authoritative record is `LoyaltyAvailabilityPeriod`, entered by FitFlex admins. Periods can be backdated, and the recording time is kept. They are closed or voided, never deleted.

| Kind | Visits inside it |
|---|---|
| programme disabled, gym disabled (intentional) | never qualify |
| technical outage, processing interruption, operational recovery | still qualify if everything else held |
| availability unknown | become reconciliation items; never auto-awarded or rejected |

- Campaign pauses, partner suspension, gym enablement and category rules use their existing history and are also judged at the visit.
- The stamp processor being switched off is a processing pause only. Visits wait and are processed later, judged at the visit time.
- This works when the processor is disabled: the reconciler recovers it. It does not read environment variables to decide eligibility.

## 12. Reconciliation architecture

- **Scope:** every check-in at the gym in the campaign window, in any status, in keyset batches, with no lookback cap.
- **Processing:** each check-in goes through the same processor the hooks use. Passes repeat until one pass writes nothing and the campaign's fingerprint is unchanged.
- **Leases and retries:** one running run per campaign and per gym, with a 10-minute heartbeat lease. Abandoned runs are failed automatically. Retries are idempotent through the ledger's unique keys.
- **Failures:** a check-in that fails becomes an item and the run continues.
- **Previews** write nothing. **Gym replays** cover outages.
- **Each run records:** id, trigger, scope, window, start and end, examined, allocated, reversed, restored, duplicates ignored, unresolved, failures, passes, inventory check, finalisation eligibility and blockers, open items, fingerprint and watermark.

## 13. Finalisation guarantees (D-R24)

A closing campaign releases inventory only when all of these hold:
1. The window has ended (cut-off at 00:00 EAT after the last day).
2. A finished, settled run covers the whole window and started after the cut-off. Partial, failed, running and preview runs never qualify.
3. The run's fingerprint equals the campaign's fingerprint **now**. It is checked by the lifecycle under the campaign lock, and again by the database on the status update, in the same transaction as the release. The fingerprint covers attendance, statuses, stamps, enrolments, completions, items, availability records and the campaign and enablement history.
4. No reconciliation item is open.

**No gap between the freshness check and release:** stamping holds the campaign row while it works, so it either finishes first (and the run becomes stale) or happens after finalisation (and becomes a correction item). A stale result can never release inventory.

**Always protected:** completed cards awaiting M6, and issued, under-review and redeemed rewards.

**Tested:**
- The **23:55 / midnight / 00:15** case.
- **A late visit after a successful run, before finalisation:** the run is recognised as stale, the database refuses a direct finalisation, nothing is released. With reconciliation on, the lifecycle processes the visit first (the card completes), then finalises with that reservation protected.

**Monitoring** reports:
- items by kind and overdue items
- reaction failures and uncertain availability
- runs: running, lease expired, failed
- campaigns pending finalisation, and stale results
- disputed visits carrying stamps
- duplicate stamps (must be 0)
- inventory mismatches
- overdue reviews
- completed cards awaiting issuance

## 14. Inventory evidence

- **Concurrent joins:** 5 members competing for the last unit gave exactly 1 success and 4 "campaign full" attempts. Counter = total.
- **Releases:** withdrawal and administrative removal each release exactly one reservation. Fraud removal holds it until resolution.
- **Completed cards:** a completed card's reservation survived an M2 finalisation and an M4 finalisation; a direct release attempt is refused by the database.
- **Counter mismatch:** a deliberately corrupted counter is detected, reported in monitoring, and blocks finalisation.

## 15. Financial isolation (E5)

- **Specs:** they count every subscription, payment, payout, settlement, invoice, benefit-consumption, pass-purchase, wallet, clawback and statement table, plus check-ins, before and after:
  - joining, stamping, disputing, reinstating and withdrawing (M3)
  - reconciliation, gym replay and finalisation (M4)

  No change in either case. Check-in rows are unchanged.
- **Static check:** every write in the M3/M4 Loyalty services goes only to Loyalty tables or AuditLog.
- **Schema:** no new table links to check-in, subscription, payment, settlement or payout tables.
- **Loyalty on or off,** check-in outcomes are the same, and a throwing Loyalty hook leaves check-ins and status changes successful.

## 16. Flag matrix (all default off, enforced in the backend)

| Flag | Needs | Turns on |
|---|---|---|
| `LOYALTY` | — | umbrella |
| `LOYALTY_STAMPS` (M1) | `LOYALTY` | stamp processor |
| `LOYALTY_ENROLMENT` (new, M3) | `LOYALTY` | member routes, M3 admin routes |
| `LOYALTY_RECONCILIATION` (new, M4) | `LOYALTY` + `LOYALTY_STAMPS` | reconciler, reads; lifecycle reconciles before finalising |
| `LOYALTY_ADMIN_REPLAY` (new, M4) | `LOYALTY_RECONCILIATION` | admin runs, previews, replays |
| `LOYALTY_CAMPAIGNS`, `LOYALTY_LIFECYCLE` (M2) | `LOYALTY` | unchanged |

Turning any flag off never deletes or changes progress, reservations, completions, rewards or runs.

## 17. Test counts

**New specs:**
- M3 behaviour: 17
- M3 rules and schema: 9
- M4: 10
- M1/M2/M3 specs were updated for the new flags and migration order.

**Targeted runs:**
- Rebased M3 (Loyalty + authorisation + vendor guards): 186/186.
- Fresh M4 DB (Loyalty + authorisation + check-in specs): 243/243.
- Second Loyalty pass on the same DB: 162/162.

**E1–E5 coverage:**
- E1: enrolment, refusals, capacity race, withdrawal and rejoin.
- E2: sources and categories, D-R21 expiry/renewal, availability kinds, pause at visit, completion.
- E3: reversal and reinstatement through the real check-in status service, D-R06, D-R25 conflict.
- E4: recovery, idempotency, preview, leases, boundaries, staleness, blockers, inventory.
- E5: financial isolation and failure isolation.

## 18. Full regression and remote CI

| Run | Database | Result |
|---|---|---|
| M3 (46a0023) | `fitflex_ci_loyalty_m3_full2_1220`, 202 migrations | **4917/4917**, 685 s |
| M3+M4 (200890b) | `fitflex_ci_loyalty_m4_full_1220`, 203 migrations | **4927/4927**, 684 s |
| Remote CI | — | "Run Backend Unit Tests" **success** on both heads |

**Earlier failures, with evidence:**
- **Pre-rebase M3 full run: 4875/4878.**
  - Two authorisation-coverage failures named the **M2** owner campaign routes. They pass after rebasing onto RC 74cfae7 (#462). I did not re-run them on the old RC head, so I can't say whether RC itself failed them.
  - One vendor-spec `fetch failed`, after a single test ran 738 s in a run that took 3 h 58 min of wall time against 9.5 min of CPU. The machine slept; the spec passes when re-run.
- **A test-isolation defect in my M3 spec teardown:** platform-history events were left behind, so the M2 "recorded once per change" check failed on re-used DBs only. It is fixed in 46a0023; fresh DBs were never affected.
- **The reused spec DB** also failed one web-check-in notification spec. Unchanged RC code failed it identically on that DB, and it passes on fresh DBs. I treated it as database state, not as a code defect.

## 19. PR URLs and commits

- **M3:** https://github.com/fahamutech/fitflex-functions/pull/463
  - branch `feat/loyalty-m3-enrolment-stamps-1218`
  - commits 69862f7 (feature) and 46a0023 (spec teardown fix)
- **M4:** https://github.com/fahamutech/fitflex-functions/pull/464
  - branch `feat/loyalty-m4-reconciliation-recovery-1218`
  - M4 commit 200890b, on top of M3
- **Merge order:** M3, then M4. The M4 PR targets RC so CI runs; its diff shrinks to M4 once M3 lands.

## 20. Limitations, deferred items and founder decisions

**[Decision] — please answer:**
1. If `LOYALTY` is switched off **without** recording a programme-disabled period, I treat it as a technical pause, so members keep their stamps. Confirm, or tell me it should count as intentional.
2. Re-enrolment has no limit; each rejoin needs space and starts at 0. Confirm, or set a cap.
3. A suspected-fraud removal holds the reservation until the investigation is resolved, and any open item blocks finalisation. Confirm this is acceptable.
4. A reward review opened by a reversal is **not** closed automatically when the stamp is restored; an admin decides. Confirm.
5. A member enrolled in two campaigns at one gym earns on the earliest-joined one. Confirm.

**[Prepared] — not live:**
- The reconciliation job definition; registering it and choosing its interval is a production step that needs your go-ahead.
- All five new or updated routes and flag paths are dormant.

**[Deferred]:**
- M5 (mobile/portal UI)
- M6 (issuance, redemption, admin clearance of commercial/admin holds)
- notifications
- corporate, marketplace and trainer rewards; points; billing; production scheduling

**Limitations:**
- The freshness fingerprint lists every check-in in the window. That is fine at gym scale; a watermark column is ready if it is ever needed.
- A check-in row written late into an already finalised window becomes a correction item; it never silently changes stamps or inventory.

**Standing gaps (reminders):**
- Consent version `loyalty-consent-draft-1` and all legal text are **draft pending Tanzanian counsel**.
- All member copy needs **native Swahili review** (`[SW-PENDING]` placeholders only).
- Every Loyalty flag is **off**.
- Vendor and trainer settlement payouts are still made by hand.
- The M0 assessment doc in the parent repo is still **uncommitted**.
- The parent repo is **not re-pointed** to the M2 RC.

## 21. Recommended M5 plan (not started)

1. **Contract freeze:** take the M3 member routes, response shapes and eligibility codes as the M5 contract. Run the contract-checker against them.
2. **Design spec:** a design-agent spec for member screens (discover, campaign detail with terms and consent, join, card with stamps and remaining visits, withdrawal preview and confirm, history) and admin portal screens (availability periods, items queue, reconciliation runs, blockers, monitoring). Include every state, Swahili length and accessibility.
3. **Mobile:** member screens behind a mobile flag, with all copy in English plus `[SW-PENDING]` Swahili placeholders. Map eligibility codes to copy.
4. **Portal:** admin screens for M3/M4 operations; owner campaign screens for M2.
5. **UAT** on Flutter web from RC against an isolated backend with seeded synthetic gyms and members:
   - join, stamps from scans, dispute and reinstate
   - completion
   - withdraw and rejoin
   - outage recording and replay
   - finalisation

   Camera scanning needs a real device.
6. **Gates before any pilot:** counsel sign-off on terms and consent; native Swahili review; your approval to register the reconciliation job; your choice of 1–3 pilot gyms; flags enabled per environment only on your go-ahead.
