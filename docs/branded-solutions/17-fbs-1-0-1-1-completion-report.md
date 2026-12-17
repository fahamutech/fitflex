# FBS-1.0 and FBS-1.1 — completion report

FitFlex Branded Solutions. Date: 2026-12-17. Scope approved by the owner: FBS-1.0 (authorisation coverage) and FBS-1.1 (isolation suite) only. Nothing is merged, deployed or switched on.

Status labels used: Implemented / Tested / Passing / Failing / Blocked / Not applicable / Not yet implemented / Awaiting approval.

## 1. Executive summary

- **FBS-1.0 — Implemented, Tested, Passing.**
  - Every gym owner/staff route that relied on the JWT-only `requireGymAcl` now runs through the org-authz compatibility layer: 72 routes in 8 modules.
  - Of the 105 `/owner` + `/operator` routes, 103 now use the layer. The other 2 are scope-less by design and documented.
  - With `V2_ORG_AUTHZ` unset (production and every shared environment) behaviour is unchanged. Proof:
    - a spec drives all 105 routes with 12 token kinds in off and shadow;
    - a separate guard-level diff of RC against the branch found 0 differences.
- **FBS-1.1 — Implemented, Tested, Passing.**
  - 27 isolation and revocation tests on synthetic two-organisation data, each in off, shadow and enforce.
  - Today's production paths keep organisations apart for the 18 capabilities covered.
  - Enforce adds per-gym staff permissions and prompt revocation.
- **Findings: 5 legacy defects and 3 revocation gaps.** All are documented and asserted as they are; none were fixed silently, because every fix changes legacy behaviour.
  - Pilot-blocking: stale staff permissions for up to 7 days, and staff surviving an ownership transfer.
  - Shared-staff cross-owner edits and deletes block multi-owner and chain pilots.
- **Tenant isolation is not complete.**
  - Enforce is off everywhere (D-FBS-10 allows isolated testing only).
  - No organisation entity or org roles exist yet.
  - The defects above are open.
- Full backend suite: RC baseline **4,794 / 4,794**. FBS-1.0 branch ****4,802 / 4,802****. FBS-1.1 branch ****4,829 / 4,829**** (§7).

## 2. Repositories and branches

| Repo | Branch | Base | Commits | State |
|---|---|---|---|---|
| fitflex-functions | `feat/fbs-1-0-authz-coverage-1217` | `release-candidate` 257eb6c | 96b2aad (code + spec + IDENTITY_AUTHZ_MIGRATION.md), 560f642 (matrix doc) | Pushed, PR open |
| fitflex-functions | `feat/fbs-1-1-isolation-suite-1217` | stacked on the FBS-1.0 branch | e34ecb7 (2 specs), 34bdf64 (matrix + findings docs) | Pushed, PR open |
| fitflex (parent) | `docs/fbs-0-assessment-1217` | `release-candidate` 506e4ae | FBS-0 pack 00–16 + this report + owner rulings | Pushed, PR open |
| fitflex-portal, fitflex-mobile | — | — | none | Not applicable (no API or contract change) |

## 3. Pull requests

functions [#459](https://github.com/fahamutech/fitflex-functions/pull/459) (FBS-1.0, into `release-candidate`), functions [#460](https://github.com/fahamutech/fitflex-functions/pull/460) (FBS-1.1, stacked on #459), and the parent docs PR in §18. **Merge order:** functions FBS-1.0 → functions FBS-1.1 (retarget to `release-candidate` once 1.0 is merged, or merge 1.0 first and let GitHub retarget) → parent docs. No submodule re-point is included; that follows the release captain's usual RC re-point after the functions merges.

## 4. Coverage before and after

Measured by loading every module and running its guards (not by counting call sites).

| Gym owner/staff routes (`/owner`, `/operator`, with a handler) | RC 257eb6c | FBS-1.0 |
|---|---|---|
| Total | 105 | 105 |
| On org-authz (requireGymAccess / requireGymOwner) | 31 | **103** |
| JWT-only `requireGymAcl` | 72 | **0** |
| Scope-less by design (`GET /owner/gyms`, `GET /operator/dashboard`) | 2 | 2 |
| `requireGymAcl(` call sites in `functions/` | 24 | 2 (deliberate dual guards, #199) |

**Why FBS-0 said "38 / 24".**
- 38 = 14 `requireGymAccess(` + 24 `requireGymAcl(` **call sites**; the 5 `requireGymOwner` sites were not counted.
- Factories (communications, groups, challenges, settlements) put one call site on many routes.
- Route counts are the measure used here, and the discovery counts were not used as targets.

## 5. Migration matrix

`fitflex-functions/docs/branded-solutions/fbs-1-0-migration-matrix.md` on the FBS-1.0 branch. It has all 105 rows with the 12 requested columns, the handler-level choices, the tenant-sensitive paths outside the inventory, and the defects. Summary:

| Migration status | Routes |
|---|---|
| Implemented in FBS-1.0 | 72 |
| Previously migrated (I5/I6), unchanged | 29 |
| Dual guard kept on purpose, unchanged | 2 |
| Not migrated by design (scope-less), documented | 2 |

## 6. Isolation test matrix

`fitflex-functions/docs/branded-solutions/fbs-1-1-isolation-matrix.md` on the FBS-1.1 branch.

The 18 capability rows plus the "no side effects on denial" check (19 tests) cover all 10 requested verification points:
- same-gym success
- cross-gym denial
- branch staff restriction
- multi-gym assigned permissions
- missing/invalid tenant context
- suspended/revoked access
- network visitor ≠ direct member
- consent
- admin rules
- no side effects on denial

Not covered: products/passes cross-org (own specs), exports, partner media, marketing consent, devices. These are listed as "Not tested" or "Not yet implemented".

## 7. Results by authorisation mode

| Suite | Off (legacy) | Shadow | Enforce |
|---|---|---|---|
| `fbs-1-0-authz-coverage` (8 tests) | Passing | Passing | Passing |
| `fbs-1-1-tenant-isolation` (19 tests) | Passing | Passing | Passing |
| `fbs-1-1-staff-revocation` (8 tests) | Passing (asserts the legacy gaps) | Passing | Passing |
| Guard diff RC vs branch, 105 routes × 12 tokens | 0 differences | 0 differences | 72 routes differ (intended: staff without a membership refused) |

**Full backend suite** (each run on its own fresh isolated DB, `FITFLEX_USE_CI_DB=1`, one run per DB):

| Run | DB | Tests | Pass | Fail |
|---|---|---|---|---|
| Baseline RC 257eb6c | `fitflex_ci_fbs_base_1217` | 4,794 | 4,794 | 0 |
| FBS-1.0 branch | `fitflex_ci_fbs_after10_1217` | 4,802 | 4,802 | 0 |
| FBS-1.1 branch | `fitflex_ci_fbs_after11_1217` | 4,829 (at e34ecb7; later commits are docs only) | 4,829 | 0 |

Lint and type checks: the functions repo has no lint or type-check script (`package.json` has only test and DB scripts); `node --check` passed on every changed module. The CI workflow runs the same `npm test`.

## 8. Existing defects (found, documented, not fixed)

| Id | Defect | Severity | Fix needs |
|---|---|---|---|
| FBS10-D1 | `GET /operator/dashboard` shows settlement figures from the JWT `payments` scope (stale up to 7 days) | Medium | Approval (behaviour change) |
| FBS10-D2 | A foreign `gymId` is silently replaced by the caller's own gyms in several services (no leak; misleading; a manual check-in can land on another branch) | Low–Medium | Approval |
| FBS11-D1 | Removing another org's trainer answers `200 {ok:true}` (no change made) | Low | Approval |
| FBS11-D2 | One owner's staff edit replaces a shared staff member's gyms and ACL at another owner's gym | High (multi-owner) | Approval; FBS-1.4 |
| FBS11-D3 | One owner's staff removal deletes the shared account for every owner | High (multi-owner) | Approval; FBS-1.4 |

## 9. New regressions

None found. Off and shadow behaviour is identical route by route. The full suite is in §7. No existing assertion was weakened or skipped. Two routes kept their dual guard so that `route-guard-lockouts.specs.mjs` stays exactly as written.

## 10. Revocation findings

`fitflex-functions/docs/branded-solutions/fbs-1-1-revocation-findings.md`.

| Event | Today (legacy) | Under enforce |
|---|---|---|
| Termination | No data returned, session not ended | Ends at once |
| Permission reduction | **Old scope works up to 7 days** | Ends at once |
| Branch reassignment | Immediate | Immediate |
| Account suspension | Immediate (≤ 30 s cache) | Immediate (≤ 30 s cache) |
| Gym suspension | Staff keep read access (decision needed) | Same |
| Ownership transfer | **Previous owner's staff keep working** | Same |

Recommended, backward compatible and not implemented:
1. Shadow then enforce for gym routes.
2. Bump `sessionsValidAfter` on revocation. The check already exists.
3. End or re-confirm staff on transfer.
4. Per-gym staff edits.

No platform-wide auth redesign.

## 11. Outstanding gaps

- Enforce is off everywhere; production shadow is not approved (D-FBS-10).
- There is no organisation entity, organisation role, brand model or participation model yet (FBS-1.2 → 1.7).
- Defects FBS10-D1..D2 and FBS11-D1..D3 are open.
- Isolation is not tested for: exports, partner media, marketing consent, devices, multi-instance cache.
- The roadmap and data model are not yet updated for D-FBS-01 (basic communication and classes in the MVP) and D-FBS-02 (several brands per organisation). R-23 and R-24 track this.
- Existing gaps unrelated to FBS that still stand:
  - vendor and trainer payouts are manual;
  - AzamPay is still sandbox;
  - partner billing is TEST-only;
  - legal texts are drafts pending Tanzanian counsel;
  - Swahili still needs native review;
  - FBS and identity flags are off.

## 12. Dependencies

- FBS-1.1 depends on FBS-1.0 (stacked branch).
- No dependency on the open functions PRs: #435 (Release 2, to main) and #340 (vendor import test). Neither touches the changed files.
- functions RC has not moved since 257eb6c. Parent RC moved to 506e4ae (re-point only).
- Portal RC 90b8e24 and mobile RC 6e7693d are unaffected: no endpoint, body or flag changed.
- The isolated CI database is required for the specs.

## 13. Rollback

- **FBS-1.0:** revert 96b2aad. It is code-only, with no migration, data or flag. Off-mode behaviour is identical, so a revert is invisible to users.
- **FBS-1.1:** tests and docs only; reverting has no runtime effect.
- **Parent:** docs only.

## 14. Updated risk register

`13-risk-and-dependency-register.md` §3: R-01 updated; R-18..R-24 added.

## 15. Updated product-owner decision register

`16-decisions-for-owner.md` §2 holds the owner rulings of 2026-12-17, reconciled with the original wording:
- D-FBS-01 approved as amended. It conflicts with "6 before 4".
- D-FBS-02 approved. It conflicts with the D-FBS-03 recommendation.
- D-FBS-04 approved as direction only. FBS-1.3 becomes strategy and dry-run.
- D-FBS-05 approved.
- D-FBS-10 approved for isolated environments only. Narrower than proposed.
- D-FBS-22 approved.

All others pending.

**New decisions for the owner:**
- Approve fixes for FBS10-D1..D2 and FBS11-D1..D3.
- Approve a `sessionsValidAfter` bump on staff revocation.
- Decide whether a suspended gym's staff keep read access.
- Decide shadow in a shared test environment (needs a D-FBS-10 extension).

## 16. Recommended next slice

Detailed plan for approval: [18-fbs-1-0b-hardening-plan.md](18-fbs-1-0b-hardening-plan.md).

Before FBS-1.2, as one small authorised hardening slice (FBS-1.0b):
1. `sessionsValidAfter` bump on staff removal and ACL reduction.
2. Fixes for FBS11-D1, FBS10-D1 and FBS10-D2.
3. End staff memberships on ownership transfer.

Then FBS-1.2 (organisation table). Its data model first needs revising for multiple brands per organisation (D-FBS-02) and the no-consolidation rule (D-FBS-04).

## 17. Readiness to proceed to FBS-1.2

**Awaiting approval.**
- Technically ready: FBS-1.2 needs no output from 1.0/1.1 beyond the merged guards.
- Readiness assumes the following:
  - the FBS-1.0 and FBS-1.1 PRs are reviewed and merged into RC;
  - the owner decides on the defect fixes and the revocation approach in §15;
  - the `03` data model is revised for several brands per organisation;
  - FBS-1.3 is re-scoped to strategy only.
- FBS-1.2 was not started.

## 18. Links

- Pull requests: FBS-1.0: https://github.com/fahamutech/fitflex-functions/pull/459, FBS-1.1: https://github.com/fahamutech/fitflex-functions/pull/460; parent docs: this PR
