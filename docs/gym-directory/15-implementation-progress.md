# Gym Directory & Ownership Claiming — 15 Implementation progress

Updated 2026-12-13 (Phase 1 closure).

| Item | State |
|---|---|
| Phase 0 docs (00–07) and Phase 1 docs (08–15) | fitflex#166, open into release-candidate |
| Phase 1A and 1B code | functions#412, open into release-candidate, CI green, not merged |
| Closure fixes and tests | in functions#412 |
| Closure docs (updates, 16, 17) | in fitflex#166 |
| Full regression on the closure code | 4473 of 4473 pass |
| M8 database enforcement | planned (17), not built |
| Production assessment | not run; needs separate approval |
| Phase 2 | not started; not authorised |

Code: `fitflex-functions` worktree `.wt-fn-gym-dir-p1-1213`, branch `feat/gym-directory-p1-1213-0126`, on top of `release-candidate` 1f134cc.

## Owner decisions

Decided on 2026-12-13 (recorded in 08): last owner leaving, ownerless gyms, held payments, gate modes, mandatory rules, M8 timing, transfer and refund screens.

Still needed:

1. Approval to merge functions#412 and fitflex#166 into `release-candidate`.
2. Approval to run the read-only assessment on production.
3. M8 split (17): M8a before the first listing, M8b later. Recommended.
4. When `GYM_COMMERCE_GATE` goes to `shadow` in a shared environment.
5. Native Swahili review of the two refusal texts.
6. Authorisation for AzamPay sandbox testing.

## Known gaps to keep in view

- All flags stay off.
- Publishing a listing without the gym's consent (Q-01) still needs Tanzanian counsel; legal texts remain drafts.
- Trainer and vendor settlement exists but payouts are still made by hand.
- Finance has no worklist for held payments yet; they are found through the audit log.
