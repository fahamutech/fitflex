# Release 2 (P4c only): final approval pack (2026-12-16)

> **Superseded (2026-12-23):** Release 2 was not used. functions#435 and portal#341 were closed on 2026-12-20, because P4c reached `main` through the owner-approved whole-release-candidate promotion (functions#465 `3bd7247`, portal#363 `a009829`). This pack is kept as a record only.

**Nothing here has been merged to `main`, migrated in production or deployed.** This pack asks for the owner's decision. The runbook is `docs/release/release-2-p4c-runbook-2026-12-15.md`.

## 1. What is in Release 2

| Repo | PR | Head (2026-12-16) | CI on that head |
|---|---|---|---|
| functions | fahamutech/fitflex-functions#435 `release/p4c-r2-1215` → `main` | `6182efd` (latest `main` already merged; `main` has not moved since) | Backend Unit Tests: **pass** |
| portal | fahamutech/fitflex-portal#341 `release/p4c-r2-1215` → `main` | `e14945e`: today's `main` (5 commits of event fixes from another session) merged in. The only overlapping file, `src/lib/i18n.ts`, merged without conflict. Type-check passed locally | **re-running** on `e14945e` at the time of writing; the previous head `3b78447` passed. Not to be treated as passed until it reports |

- **Included:** P4c usage management, including functions#414.
- **Excluded:** P5a, P5b, P5b.1 and the P5c gate work. A path check of the portal diff against `main` found no intelligence, observation or P5 files.

## 2. Evidence

| Check | Result |
|---|---|
| Combined commercial e2e against the actual combined Release 2 backend and portal (isolated DB `fitflex_e2e_r2_1216`) | 33 passed, 1 skipped, 0 failed (on `6182efd` + `3b78447`; the portal head has since gained only the event fixes from `main`) |
| Portal job "Build static export and deploy" | Deploys **only** on a push to `main` or a manual run (`workflow_dispatch`). On a PR it builds and the deploy step is skipped (seen in run 49636979299) |
| Migration ordering | Two additive migrations: `20270226090000-partner-unapplied-p4c0`, `20270226090100-partner-usage-p4c`. Both sort after the newest on `main` (`20270225090000-partner-addons-p4b1`) and before every RC-only migration (P5a onward, `2027030…`), so a later P5 release applies cleanly after them |
| Runtime compatibility | No literal `onGuard: [...]` arrays in the Release 2 diff (the 2026-12-10 BFast image breaks them); routes use the composed guard |
| Rollback | Code revert is the normal path. Both migrations are reversible on empty tables; restore is the last resort |

## 3. Owner checks before any merge (B1–B7)

I have no production access. These are the owner's checks in the BFast console: backup taken (B1), restore proven or confirmed (B2), who restores and how long it takes (B3), no `PARTNER_USAGE*` settings (B4), no `PARTNER_OBSERVATION*` or `PARTNER_INTELLIGENCE*` settings (B5), runtime image unchanged (B6), a quiet window (B7). **All seven are open.**

## 4. Decision requested

Approve or decline Release 2 promotion: functions#435, then portal#341, then the parent re-point. This becomes a go only after B1–B7 are recorded and CI on the portal head `e14945e` is green. Approval of P5c does not carry over to this release.

Known gaps: trainer and vendor settlement are still paid by hand; legal texts are drafts pending Tanzanian counsel; every partner flag stays off; AzamPay is sandbox; Swahili strings are English placeholders.
