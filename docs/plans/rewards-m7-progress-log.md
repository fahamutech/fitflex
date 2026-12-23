# Rewards M7 — progress log

Durable log of checkpoints for M7-1E, M7-2 and M6f (founder brief "Current state reconciliation, M7-1E approval, M7-2 authorisation and M6f readiness", 2026-12-23). Newest entry last. The conversation checkpoint is the primary delivery; this file is the record.

## 2026-12-23 — Checkpoint 1: current-state reconciliation

**Repository state (refreshed 2026-12-23)**

| Repo | release-candidate | main |
|---|---|---|
| fitflex-functions | 8387f39 | aaf2bd0 (unchanged) |
| fitflex-portal | b27c965 | b6012c3 |
| fitflex-mobile | 4a7acd6 | 934d48e |
| fitflex (parent) | 9071196 | f1d1c19 |

**Completed since the recovered report (`rewards-m7-1-report-2026-12-22.md`)**
- M7-1A..1D merged into functions release-candidate on the founder's chat instruction "Merge stack when green" (button answer to "Merge the M7-1 stack (#482→#485) into release-candidate once CI is green?"), each with `--match-head-commit`, after green CI: #482 → 89e87d3, #483 → a8b3661, #484 → 585ec28 (after one unrelated flake was re-run), #485 → 8387f39. The report was written before that instruction, so it still says "awaiting founder approval".
- RC 8387f39 has a tree identical to 32a5687, the revision at which the full suite passed locally (5129/5129, fresh isolated DB `fitflex_ci_m71full2_1222`). Post-merge RC CI run 51290888480: success.
- functions#486 (flake fix, test-only, `specs/web-gym-profile.specs.mjs`): CI run 51295089848 success at 49433ae. Not merged.

**Running:** nothing (no test, dev-server or build processes from this session).

**Local-only work:** none. All worktrees are clean and level with their remotes (untracked .DS_Store / duplicate screenshot folder in the docs worktree are deliberately not committed).

**M7-1E / M7-2 / later:** no implementation started. M7-1E exists only as the design document.

**Open PRs:** functions#480 (green, mergeable, 10 behind RC, no file overlap), functions#486 (green), mobile#357 (green, level with RC), parent#216 (mergeable). None merged.

**Production:** no main change, deployment, production flag, live data, Firebase/Apple resource, secret or variable was touched.

## Checkpoint 2 — 2026-12-23 — M7-1E backend PRs open

**Completed**
- functions#487 `feat/loyalty-m7-1e-enrolment-closure-1223` (be32ab8, base release-candidate 8387f39): controlled enrolment closure (D-R104, D-R105, D-R107, D-R108, member situation D-R109). New spec 10/10 (three consecutive runs); all Rewards specs 357/357 on `fitflex_ci_m71e_1223`.
- functions#488 `feat/loyalty-m7-1e-termination-1223` (766322d, stacked on #487): emergency termination by two independent administrators (D-R106, D-R109). New spec 6/6 (two runs); all Rewards specs 362/363, the one failure was the M2 code-isolation allow-list (added read-only `Person`), M2 spec then 21/21.
- Decision register D-R104..D-R109 + implementation choices; localisation rows for closure/termination copy (`[SW-PENDING]`, no translation written); design doc updated with the outcome.

**Founder tests 1–20 → where covered**
1 race (#487 spec) · 2 zero-stamp · 3 welcome-credit-only · 4 partial (#487 "every kind of card") · 5 last stamp 23:55 · 6 late processing · 7 00:15 refused · 10 release only by reconciliation (#487 deadline test) · 8 redemption after closure · 9 review + correction cases (#487 rewards test) · 11 reopening routes incl. database (#487) · 12 second earning campaign (#487 D-R105) · 13 independent approval · 14 self-approval incl. merged person and gym owner's admin account (#488) · 15 stale assessment (#488) · 16 owner/manager/redeemer (#487 routes, #488 admin routes) · 17 financial isolation (both) · 18 repeated + concurrent (#488) · 19 migration compatibility + fail-closed rollback (both) · 20 preview = outcome (#487, cancel preview too).

**Running:** full backend regression on fresh isolated DB `fitflex_ci_m71efull_1223` at 766322d (both PRs).

**Decisions needed:** confirm the proposed closure and termination category lists; agree that no separate switch is added (D-R104).

**Open PRs (none merged):** functions#487, #488, #486, #480; mobile#357; parent#216.

**Next:** M7-2 portal campaign creation (isolated fitflex-portal worktree), then M6f local UAT, then the final report.
