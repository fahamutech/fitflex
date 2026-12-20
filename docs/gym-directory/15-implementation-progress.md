# Gym Directory & Ownership Claiming — 15 Implementation progress

Updated 2026-12-15 (Phase 2 corrections built, waiting for review).

| Item | State |
|---|---|
| Phase 0 and Phase 1 docs (00–17) | fitflex#166, **merged** into release-candidate |
| Phase 1A, 1B and closure fixes | functions#412, **merged** into release-candidate (70380cc) |
| M8a database guard for listings | functions#413 and fitflex#168, **merged** into release-candidate (437d038, cbe20cc) |
| M8a lifecycle (19), dispute fix, ownerless gym script (18) | functions#415 and fitflex#171, **merged** into release-candidate |
| M8b database guard for suspended and closed gyms | planned (17), not built |
| Production assessment | run by the owner on 2026-12-13 (below) |
| Promotion to `main`, flags | not requested |
| Phase 2, Admin Directory Management | **merged** into release-candidate (21): functions#418, portal#322; switched off |
| Phase 2 corrections | built, **not merged** (22): functions#421, portal#329; switched off |
| Seven ownerless gyms | separate workstream; script ready, not run (18) |

**Production assessment (2026-12-13).** Run by the owner with `docs/uat/gym-directory-prod-assessment-1213.sh`: read-only, rolled back, no names or amounts read.

| Finding | Gyms |
|---|---|
| All gyms, every one active | 19 |
| Active with an owner | 12 |
| Active with no owner, to review | 7 |
| of those, with open member plans (review first) | 2: `gym_1ca47963`, `gym_e7e39bd5` |
| of those, without open member plans | 5: `gym_098fbf85`, `gym_27fab5ac`, `gym_7826b01f`, `gym_8c3afcba`, `gym_9337ceb8` |
| Owner never verified by KYC (joined before 2026-09-28, exempt) | 9 |
| Unknown status, or an owner account linked to a missing gym | 0 |

Two owner accounts have no gym. Phase 1 keeps the seven gyms trading and flags them. They would only be refused if `GYM_COMMERCE_GATE` is set to `enforce`, so decide each one before that.

Code: `fitflex-functions`, branch `feat/gym-directory-phase2-readiness-1213` on top of `release-candidate` 476bc5a.

## Owner decisions

Decided on 2026-12-13 (recorded in 08): last owner leaving, ownerless gyms, held payments, gate modes, mandatory rules, M8 timing, transfer and refund screens.

Still needed:

1. Decide each of the seven gyms with no owner: link an owner, or suspend.
2. Approval to run the ownerless gym review on production (18).
3. Approval to promote to `main`, after the assessment has been reviewed.
4. When `GYM_COMMERCE_GATE` goes to `shadow` in a shared environment.
5. Native Swahili review of the two refusal texts.
6. Authorisation for AzamPay sandbox testing.

## Known gaps to keep in view

- All flags stay off.
- Publishing a listing without the gym's consent (Q-01) still needs Tanzanian counsel; legal texts remain drafts.
- Trainer and vendor settlement exists but payouts are still made by hand.
- Finance has no worklist for held payments yet; they are found through the audit log.

## Phase 2 readiness

| Needed before Phase 2 | State |
|---|---|
| State model, admin service and audit (Phase 1B) | in release-candidate |
| Listings cannot sell, admit or be settled: application and database | in release-candidate |
| Current app and portal never show a listing | checked again on 2026-12-13 with a published listing |
| Lifecycle without duplicate records | defined (19) |
| Flags | off everywhere; Phase 2 stays behind `GYM_DIRECTORY` and a portal switch |

Phase 2 should also pick up, from 19: a new publication basis when a former partner is published, and an "ever active" partner count. From the code: the owner's own gym screen receives the new internal state fields, so they should be trimmed.

No directory listing may enter a shared environment until the M8a migration has run there.
