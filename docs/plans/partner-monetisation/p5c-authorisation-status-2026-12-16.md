# P5c entry gate acceptance: status report (2026-12-16)

This report answers the owner instruction "FitFlex Africa — P5c Entry Gate Acceptance and Sandbox Implementation Authorization".

**Nothing went to `main`.** No production migration, deployment, production observation, live provider call, real charge or real invoice took place. Every new switch is off.

## Headline: P5c has not started. The original P5c Instructions 1–4 are missing.

The authorisation says: "Confirm receipt of all four original instructions. If any instruction is missing, request the missing instruction before implementing."

**I cannot confirm receipt.** None of the four is in this session or in the repository:
- What exists: only the P5c preparation documents, `p5c-azampay-assessment-2026-12-15.md` and `p5c-decision-register-2026-12-15.md` (P5C-1..5, all undecided).
- Another session received "P5c Instruction 1 of 4", which was then withdrawn as the wrong prompt.

**Please paste P5c Instructions 1, 2, 3 and 4.** Once they arrive, I will reconcile them against the 55 acceptance criteria and this authorisation, then build in the sandbox only.

## §1 P5b.1 final acceptance: done
- The portal RC run on `fbbf815` failed the CIC test (`partner-billing.spec.ts:75`); that run predates the fix.
- The next RC run, on `ce75a72` (which contains `fbbf815`), passed all 6 jobs, including the commercial-centre real-backend job.
- No regression remains.

## §2 Gate PRs functions#445 and portal#350

| Condition | Status |
|---|---|
| Independent re-review of F1–F3 | **Done, 3 read-only passes.** F3 was fixed. F1 and F2 were partial and are now fixed. New findings N1–N6, R1–R6 and T1 are fixed, and each fix has a test; N1, N2, R1, R2, R4, R6 and T1 are mutation-checked. R5 (one repayment closes one obligation) is a documented limitation. Final verdict: nothing critical or high remains. |
| Full backend regression with the review fixes | **4666/4666** on `790da92` (fresh CI database). The T1 change after it: billing spec 58/58. CI runs the full suite on `881baa0`. |
| Mandatory CI on the final exact heads | Backend `790da92` **pass**. Backend `881baa0` **running**. Portal `be30b89` **pass**, with its real-backend job **re-running** against `881baa0`. |
| Combined backend + portal compatibility | The portal real-backend job checks out the same-named functions branch. That re-run is the combined check. |
| Payment and mobile contract regression | The payment specs are part of the suite above. The mobile app uses no changed contract: the new codes affect admin and portal only, and `reference_already_used` is unchanged. |
| Merge into RC | **Not yet.** I will use a plain merge only when both runs above are green, then verify post-merge RC CI. Never `main`. |

## §3 R-13: documented
See `p5c-gate-controls-2026-12-16.md` part A:
- uniqueness per product;
- historical compatibility;
- cross-product protection;
- a read-only production preflight for the owner to run (**not run**);
- a recovery procedure.

Provider uniqueness is not weakened.

## §4 R-01: plan only
See `r01-checker-scope-workstream-2026-12-16.md`:
- the scope inventory;
- the proposed one-line extension of the super-admin-only grant list;
- a read-only query for the owner to run.

**No permission was changed.** I will write the account-by-account recommendations after the owner shares the query output.

## §5 R-14: built (functions#446, portal#353)
- An idempotency key for financial requests: replay, conflict, per person, concurrent-safe.
- Business-duplicate flagging, with the approver's acknowledgement recorded.
- Payment initiation in P5c will reuse the same helper.

## §6 R-16 option B: built dormant (functions#446)
- The default stays fail-closed.
- In `isolate` mode: content-free failure rows, recovery from the authoritative source, and a vanished source is never billed.
- Tested in isolation.

## §7 R-07 and R-08: built (functions#446)
- **R-07:** per-run keys are stored wrapped by a key-encryption key from the secret store. Without it the run fails closed. No cross-run identifier.
- **R-08:** 20 a minute and 200 an hour, minimum 3 characters, at most 20 results (the cap is 25), HTTP 429 plus an audit row. Applies to the finance lookup only.

## §8 Tax: done (functions#445)
- A single person may set the first jurisdiction only while the account has no financial activity: a non-draft invoice, notice, credit, credit note, adjustment, charge, add-on order, rating, reservation or pack.
- Otherwise the first assignment also needs two people.

## §9 BL-53: documented and partly built
- **Built:** reconciliation runs are recorded, a stale or never-run indicator, and reconcile on each run of the dormant usage job.
- **Kept:** exact calculation and account locking.
- **Still needed before live charging:** a named owner for alerts and an alert channel.

## §10 Release 2
No change. functions#435 (`6182efd`) and portal#341 (`e14945e`), with combined e2e 33 passed and 1 skipped. Both heads must be re-verified before promotion. B1–B7 are owner checks.

## Tests on the controls head (`ad040bd`)
- Full backend suite: 4672/4673.
- The one failure was `partner-media` L7, an upload that timed out at 30 s under load. It passed 37/37 when re-run alone, so it is a flake unrelated to this change.
- CI on functions#446 is running.

## Known gaps
- Trainer and vendor settlement are still paid by hand.
- Partner billing legal texts and tax policy are drafts pending Tanzanian counsel and an accountant.
- Every partner flag is off.
- AzamPay is sandbox only.
- Swahili strings are English placeholders.
- The key-encryption key is not set in any environment.
