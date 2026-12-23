# P5c entry gate acceptance: status report (first issued 2026-12-16, updated 2026-12-23 after replacement Instruction 1)

This report answers the owner instruction "FitFlex Africa — P5c Entry Gate Acceptance and Sandbox Implementation Authorization".

## What changed since the 2026-12-16 issue
- **The gate and controls PRs are merged into release-candidate**, the controls PRs on the owner's instruction "Merge into RC".
- **All of it is now on `main`, dormant.** The owner approved two whole-release-candidate promotions:
  - 2026-12-20: functions#465 → `3bd7247`, portal#363 → `a009829`, parent fitflex#214.
  - 2026-12-22: functions#479 → `aaf2bd0`.

  The 2026-12-20 promotion carried P4c, P5a, P5b, P5b.1, the P5c entry gate and the controls (functions#411, #434, #441, #443, #445, #446). Every partner switch stays off.
- **Release 2 (functions#435, portal#341) is closed as superseded.** P4c reached `main` through the whole-release-candidate promotion instead.
- **P5c itself has not started.** The originals were never found. The owner has now issued a replacement set, and Instruction 1 arrived on 2026-12-23 (see below).

No production observation, live provider call, real charge, real invoice, data copy or permission change took place. This session ran no production migration or deployment. The promotions and their deploys ran under the owner's separate go-ahead, outside this workstream.

## Headline: replacement P5c Instruction 1 of 4 received (2026-12-23)
The owner issued a **replacement set of P5c Instructions 1–4**. It supersedes the unavailable original prompts and their acceptance criteria. Waiting for the originals has stopped.

**Received:** Instruction 1 of 4, "Automated Partner Payment Collection: Authorization, Scope and Commercial Policies". It does the following:
- accepts this report and the development closure of P5b.1, the entry gate and the controls;
- authorises merging this docs PR (fitflex#198) into release-candidate, never `main`;
- sets the P5c objective: partner invoices paid through the AzamPay sandbox and allocated by the existing partner financial engine;
- records owner decisions P5C-1..5, now in `p5c-decision-register-2026-12-15.md`.

**Not yet received:** Instructions 2, 3 and 4. **Implementation does not start until all four are in.** Instruction 1 §8 lists the assessment to do before any code changes.

## Status by section

| § | Item | Status |
|---|---|---|
| 1 | P5b.1 final acceptance | **Done.** RC run on `ce75a72` passed all 6 portal jobs. |
| 2 | Gate PRs functions#445, portal#350 | **Merged into RC 2026-12-16** (`8e9a2c8`, `b8fe60b`), after a green final-head CI, the combined real-backend run and an independent re-review (nothing critical or high left). Post-merge RC CI was green on both. **On `main` since 2026-12-20.** |
| 3 | R-13 | **Documented** in `p5c-gate-controls-2026-12-16.md` part A. The read-only production preflight there has **not been run**. |
| 4 | R-01 checker scopes | **Plan only** (`r01-checker-scope-workstream-2026-12-16.md`). No permission changed. Waiting for the owner to run the read-only query. |
| 5 | R-14 idempotency + business duplicates | **Built, merged, on `main`, dormant** (functions#446, portal#353). |
| 6 | R-16 option B | **Built, on `main`, dormant.** The default stays `fail_closed`; `isolate` mode is not switched on anywhere. |
| 7 | R-07 key wrapping, R-08 lookup limits | **Built, on `main`.** R-07 refuses to approve an observation run without a key-encryption key. That key is **not set in any environment** (CI generates a random test key per run). |
| 8 | Tax first-jurisdiction rule | **Built, on `main`** (functions#445). |
| 9 | BL-53 monitoring | **Partly built, on `main`.** Before live charging, it still needs a named alert owner and an alert channel. |
| 10 | Release 2 | **Superseded** (see above). The B1–B7 owner checks were not separately recorded for it. |
| 11 | P5c sandbox | **Not started.** Replacement Instruction 1 received 2026-12-23; waiting for Instructions 2–4. Decisions P5C-1..5 recorded. |

## Controls PRs: merge record
| PR | Final head | Merged into RC | Notes |
|---|---|---|---|
| functions#446 | `ad040bd` | 2026-12-16 → `7af4db4` | Backend Tests passed on the head. A trial merge with RC (then including loyalty M1) was clean; our migrations `20270308120500` and `120600` sort before loyalty's `20270309090000`. |
| portal#353 | `4eb774f` | 2026-12-16 → `fc0479e` | All 6 jobs passed, including the real-backend job against `ad040bd`. That job needed a fix, see below. |

**Post-merge CI for those two exact merge commits did not complete.** Docker Hub refused the `postgres:16` image pull. GitHub runs 49898854165 (functions, re-run once) and 49898896026 (portal) failed at "Initialize containers" before any test ran. I started a local full run on `7af4db4`, but it was cut off when the session ended and has no result.

**Later green runs cover both commits:**
- functions release-candidate `8387f39` (2026-12-23) passed Backend Tests;
- functions `main` `aaf2bd0` (2026-12-22) passed Backend Tests;
- the functions#465 promotion recorded **4891/4891** on `74cfae7`;
- portal release-candidate `b27c965` (2026-12-22) passed Portal Checks;
- the portal `main` deploy `b6012c3` (2026-12-22) succeeded.

`7af4db4` and `fc0479e` are ancestors of all of these.

### Fix made during the portal#353 review
- **Problem:** the portal real-backend e2e failed with `409 key_store_unavailable`, because the e2e backend had no key-encryption key.
- **Fix:** `playwright.partner-commercial.config.ts` now gives the e2e backend a fresh random 32-byte key on each start. Nothing is committed, nothing is reused across runs, and no CI workflow changed.
- **Check:** run locally against the controls backend, 47 passed and 1 skipped; then green in CI.
- **Unrelated flake:** a gym-directory Zanzibar test (`gym-directory-corrections.spec.ts:277`) failed once and passed on re-run.

## Before any partner switch is turned on in production
- Set `PARTNER_OBSERVATION_KEY_ENCRYPTION_KEY` in the secret store (R-07). Observation approval refuses without it.
- Run the R-13 read-only preflight (owner).
- Name an alert owner and an alert channel for BL-53.
- Make the R-01 scope decision after the owner runs the query.
- Get counsel and accountant sign-off on the billing legal texts and the tax policy.

None of these is authorised or done.

## Known gaps
- Trainer and vendor settlement are still paid by hand.
- Partner billing legal texts and tax policy are drafts pending Tanzanian counsel and an accountant.
- Every partner flag is off, in production too.
- AzamPay is sandbox only.
- Swahili strings are English placeholders awaiting native review.
- The key-encryption key is not set in any environment.

## What I need from the owner
1. P5c replacement Instructions 2, 3 and 4.
2. The output of the R-01 read-only permissions query (a production activation dependency, not a sandbox blocker).
