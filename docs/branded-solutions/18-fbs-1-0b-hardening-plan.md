# FBS-1.0b — authorisation hardening slice: plan for approval

Status: **Approved 2026-12-17 (A, B1, C, D). Merged into functions `release-candidate` 2026-12-20** (#459 41b94af, #460 dbe55c3, #462 74cfae7) **and on functions `main` since 2026-12-20 via the promotion #465.** The staff re-add fix (B1) is functions #467 (339dec3 on RC 2026-12-21), on `main` since 2026-12-22 via #479. Client messages for the new refusals and the re-add notice: portal #368 (5a6ccd1) and mobile #369 (498d9c8), merged into `release-candidate` 2026-12-23, not on `main`; their Swahili is placeholder text pending native review. Deployment of `main` was not verified as part of this work. D-FBS-23 = B1; D-FBS-24 = now. D-FBS-25 and D-FBS-26 are still open. Flags `STAFF_SESSION_REVOCATION` and `STRICT_GYM_SCOPE` are not set in any environment.

- Prerequisites: functions #459 (FBS-1.0) and #460 (FBS-1.1) merged into `release-candidate`. This slice builds on their specs.
- Repository: `fitflex-functions` only.
- Portal and mobile: no change was needed for the slice itself (messages for its refusals followed later in portal #368 and mobile #369). Both already sign the user out on any 401 (`fitflex-portal/src/lib/api.ts`, `fitflexmobile/lib/shared/api_client.dart`). No other client depends on the responses that change.

## 1. Goal

Close the gaps FBS-1.1 found that block a branded pilot. Do it with the mechanisms that already exist and without a platform-wide authentication redesign.

## 2. What already exists and is reused

| Mechanism | Where | Used for today |
|---|---|---|
| `User.sessionsValidAfter` plus the `iat` check in `requireAuth` | `src/auth/jwt.mjs`, `src/bootstrap/services.mjs` (account-status lookup) | Ending sessions after a PIN reset or change (B3a, I7a) |
| `invalidateAccountStatus(userId)` | `src/auth/jwt.mjs` | Dropping the 30-second status cache after a change (per process) |
| "Deleted account ⇒ `session_ended`" via an audit row | account-status lookup (portal staff, admin audit S1) | Portal staff only |
| `gym_staff_removed` / `gym_staff_updated` audit rows | `owner-staff-service.mjs` | Already written on every staff change |
| `leftGyms` computation on owner reassignment | `admin-owner-service.mjs` `upsert` | Clearing the payout owner |

## 3. Scope

### Item A — staff sessions end on revocation (pilot blocker)

| Event | Change | Files |
|---|---|---|
| Staff removed by an owner | The account-status lookup also treats a deleted id with a `gym_staff_removed` audit row as `missing`; `requireAuth` answers **401 `session_ended`** for a `gym_staff` token whose account is missing | `src/bootstrap/services.mjs`, `src/auth/jwt.mjs` |
| Staff permissions reduced (any scope removed), branch removed, or account suspended | `owner-staff-service.update` sets `sessionsValidAfter` to now and calls `invalidateAccountStatus`. **Adding** scopes or gyms does not end the session | `src/services/owner-staff-service.mjs` |

Effect:
- The person must sign in again with their PIN, and their next token carries the reduced ACL.
- This closes the 7-day stale-permission gap in **legacy mode**, without `V2_ORG_AUTHZ`.

### Item B — ownership transfer (pilot blocker where gyms change hands)

When a gym leaves an owner and a different owner holds it afterwards:
- `admin-owner-service.upsert` computes `leftGyms`.
- The gym-directory claim approval does the same if it replaces an owner.

**Decision needed (D-FBS-23).** What happens to the previous owner's staff at that gym?

| Option | Behaviour | Note |
|---|---|---|
| **B1 (recommended)** | The gym is removed from each staff member's `gymIds`. If they have no gym left, their account is suspended. Their sessions end (as Item A). Audit row `gym_staff_unassigned_on_transfer`. The new owner re-adds the people they want from the Staff screen | Fail closed; uses existing screens |
| B2 | Staff keep the gym, but their sessions end and the new owner sees them flagged "to confirm" | Needs a new state and UI: larger, and out of a hardening slice |
| B3 | No change (today) | Previous owner's appointees keep access |

### Item C — strict gym scope (defects FBS10-D1, FBS10-D2, FBS11-D1)

| Defect | Today | Change |
|---|---|---|
| FBS10-D2 | A `gymId` that is not the caller's is silently replaced by all of their gyms (or the first gym). Five sites: `member-management-service` (create member, list/stats, manual check-in), `owner-gym-service` (earnings, trainers) | **403 `not_your_gym`** when a `gymId` is given and is not the caller's. No `gymId` keeps today's "all my gyms" behaviour |
| FBS10-D1 | `GET /operator/dashboard` shows settlement figures when the **token** has `payments` | Decide from the account row (fresh), and under enforce from the membership |
| FBS11-D1 | Removing another org's trainer answers `200 {ok:true}` | **403 `trainer_not_at_your_gym`** when the trainer shares no gym with the caller |

Client check before release: portal and app only send `gymId`s from the caller's own gym list, so a refusal can only appear for stale selections. A contract check confirms this per call site.

### Item D — staff shared by two owners (FBS11-D2/D3; blocks multi-owner and chain pilots). Optional in this slice

| Today | Change (smallest safe) |
|---|---|
| One owner's edit replaces the shared staff member's whole `gymIds` | Edit only the gyms the caller owns; keep the other owners' gyms |
| One owner's edit changes the global ACL used at every owner's gym | Refuse with **409 `staff_shared_with_other_owner`** when the target also works at a gym the caller does not own. Per-gym permissions wait for FBS-1.4 |
| One owner's removal deletes the account | Unlink only the caller's gyms. Delete the account only when no gym is left |

**Decision needed (D-FBS-24):** include D now, or defer to FBS-1.4?

### Out of scope

- Shorter tokens or refresh tokens; any platform-wide auth redesign.
- Turning `V2_ORG_AUTHZ` to shadow or enforce in any shared environment (D-FBS-10).
- Organisation tables (FBS-1.2).
- Portal or app UI.
- The open question of whether a suspended gym's staff keep read access (D-FBS-25, below). It is not implemented here.

## 4. Flags (project rule 4: new behaviour ships dormant)

| Flag | Covers | Default |
|---|---|---|
| `STAFF_SESSION_REVOCATION` | Items A and B | off |
| `STRICT_GYM_SCOPE` | Items C and D | off |

**Decision needed (D-FBS-26).** Ship dormant as the rule requires, or treat these as security fixes switched on in RC/UAT only? Production stays off until you say so either way.

## 5. Tests

- The existing FBS-1.1 specs assert today's behaviour. They become **two-sided**: with the flag off, the legacy result is asserted exactly as now; with the flag on, the hardened result. No assertion is removed or weakened.
- New cases:
  - the removed staff token gets 401 `session_ended` (flag on);
  - after an ACL reduction the old token gets 401, and a new sign-in has the reduced ACL;
  - adding a scope does not end the session;
  - transfer B1 unassigns the old staff and writes an audit row;
  - each of the 5 `gymId` sites refuses a foreign gym (flag on) and is unchanged (flag off);
  - dashboard settlement with a stale token;
  - trainer 403;
  - shared-staff edit and remove (if D is in scope).
- Full suite on a fresh isolated CI database before and after. The comparison is against the #460 baseline of 4,829/4,829.

## 6. Acceptance criteria

1. Flags off: every existing spec and the FBS-1.0 equivalence test pass unchanged, so legacy behaviour is identical.
2. `STAFF_SESSION_REVOCATION` on:
   - a removed, suspended or permission-reduced staff member's existing token is refused on the next request in the process that made the change, and within 30 seconds in other processes;
   - adding permissions never signs anyone out.
3. With B1 chosen and the flag on: after a transfer, no staff member appointed by the previous owner can act at the gym until the new owner adds them. Every unassignment is audited.
4. `STRICT_GYM_SCOPE` on:
   - a foreign `gymId` is refused with 403 at all 5 sites;
   - the dashboard settlement block follows the fresh scope;
   - a foreign trainer removal is refused;
   - no Org B row changes on any refused request.
5. Called out in the PR per CONTRIBUTING.md:
   - `src/auth/jwt.mjs` and the account-status lookup change;
   - check-in logic is touched only for the manual check-in `gymId` refusal.

## 7. Risks

| Risk | Mitigation |
|---|---|
| Staff are signed out more often (every permission cut) | Only on reductions and removals, never on additions; the PIN sign-in is quick |
| 30-second cache across server instances | Documented; the same window as today's suspension |
| A stale portal gym selection now meets a 403 | Contract check per call site before release; flag off by default |
| Transfer B1 removes staff the new owner wanted to keep | Audited; the new owner re-adds them in one step |

## 8. Effort and order

- One functions PR into `release-candidate`, about 1 day including specs. It merges after #459 and #460.
- Items run A → B → C (→ D if approved), each in its own commit.
- Report and stop after the PR is open. No merge, deploy or flag change.

## 9. Decisions requested

| ID | Question | Recommendation |
|---|---|---|
| D-FBS-23 | Staff at a gym that changes owner | B1: unassign, end sessions, new owner re-adds |
| D-FBS-24 | Fix shared-staff cross-owner edits now (Item D) or in FBS-1.4 | Now, if a multi-owner or chain pilot is planned before FBS-1.4; otherwise defer |
| D-FBS-25 | Do a suspended gym's staff keep read access to its member data? | Keep read access (history, settlements, disputes); revisit with counsel for PDPA retention |
| D-FBS-26 | Flags dormant everywhere, or on in RC/UAT | Dormant in production; on in RC/UAT for testing |
| — | Approve FBS-1.0b scope A + B + C (+ D?) | Approve A + B + C |
