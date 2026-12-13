# Gym Directory & Ownership Claiming — 15 Implementation progress

Updated 2026-12-13 (M8a).

| Item | State |
|---|---|
| Phase 0 and Phase 1 docs (00–17) | fitflex#166, **merged** into release-candidate |
| Phase 1A, 1B and closure fixes | functions#412, **merged** into release-candidate (70380cc) |
| M8a database guard for listings | built and tested; functions#413, open |
| M8b database guard for suspended and closed gyms | planned (17), not built |
| Production assessment | approved; script ready, waiting for the owner to run it (below) |
| Promotion to `main`, flags | not requested |
| Phase 2 | not started; not authorised |

**Production assessment.** The development machine has no production database address, so the owner runs `docs/uat/gym-directory-prod-assessment-1213.sh`. It asks for the address without showing or saving it, uses a read-only session, and prints counts plus the ids of gyms to review.

Code: `fitflex-functions`, branch `feat/gym-directory-m8a-1213` on top of `release-candidate` 70380cc.

## Owner decisions

Decided on 2026-12-13 (recorded in 08): last owner leaving, ownerless gyms, held payments, gate modes, mandatory rules, M8 timing, transfer and refund screens.

Still needed:

1. Run the production assessment, then decide each flagged gym.
2. Approval to merge functions#413 (M8a) into `release-candidate`.
3. Approval to promote to `main`, after the assessment has been reviewed.
4. When `GYM_COMMERCE_GATE` goes to `shadow` in a shared environment.
5. Native Swahili review of the two refusal texts.
6. Authorisation for AzamPay sandbox testing.

## Known gaps to keep in view

- All flags stay off.
- Publishing a listing without the gym's consent (Q-01) still needs Tanzanian counsel; legal texts remain drafts.
- Trainer and vendor settlement exists but payouts are still made by hand.
- Finance has no worklist for held payments yet; they are found through the audit log.
