# Gym Directory & Ownership Claiming — 15 Implementation progress

Updated 2026-12-13.

| Item | State |
|---|---|
| Phase 0 assessment docs (00–07) | fitflex#166 open into release-candidate |
| Phase 1A R-01, R-03, R-04, R-05 | built + tested locally; **not committed** |
| Phase 1B M1–M3, gate, flags, admin tools, assessment script | built + tested locally; **not committed** |
| Docs 08–15 | written in the Phase 0 docs worktree; **not committed** |
| Full-suite regression on the final code | 4407 / 4407 pass on a fresh isolated DB |
| Commit / PR into release-candidate | waiting for owner approval |
| Production assessment run | waiting for owner approval |
| Phase 2 (claims, admin directory UI) | not started — not authorised in this session |

Code: `fitflex-functions` worktree `.wt-fn-gym-dir-p1-1213`, branch `feat/gym-directory-p1-1213-0126`, rebased onto `release-candidate` 1f134cc.

## Decisions needed from the owner

1. **Last owner leaves a trading gym**: suspend until an admin decides (built), or keep it trading with a review flag?
2. **Ownerless active gyms** (flagged by the backfill): which to keep, give an owner, or suspend — after the production assessment.
3. **Payments that arrive after a gym is suspended**: refund-due is recorded, the refund itself is manual today. Who processes it, and within what time?
4. **When to turn `GYM_COMMERCE_GATE` to `shadow`** in a shared environment, and whether `enforce` is wanted at all for ownerless gyms.
5. **M8 database enforcement**: build it before the first listing is created in a shared environment, or rely on the application rules?
6. Swahili: native review of the two refusal texts (one is the owner-supplied draft, one a `[SW-DRAFT]` placeholder).

## Known gaps to keep in view

- Flags stay off; nothing customer-facing changes until the owner turns something on.
- Legal: publishing listings without the gym's consent (Q-01) still needs Tanzanian counsel; legal texts remain drafts pending counsel.
- Vendor and trainer settlement status is as before (unchanged by this work).
- Flutter and portal were not run against this backend.
