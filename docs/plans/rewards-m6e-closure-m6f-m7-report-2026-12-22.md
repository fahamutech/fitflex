# FitFlex Rewards: M6e conditional closure, M6f readiness and M7 blueprint, consolidated report

22 Dec 2026. This responds to the founder brief "M6E conditional closure, M6F readiness and M7 design authorisation".
**Stopped for founder review.** Nothing has been merged into any branch, and there have been no changes to main,
production, flags, secrets, Firebase or stores.

Labels used throughout:
- **Implemented** – code written and committed.
- **Verified** – automated tests pass, run locally on isolated databases and/or in remote CI.
- **Simulated** – automation stands in for the real thing.
- **Pending physical** – needs real devices (M6f).
- **Proposed** – a design or decision awaiting the founder.

## 1. Executive summary

- **M6e amendments are implemented** across portal#365 and three new PRs: fitflex-functions#476, fitflex-mobile#362 and fitflex-functions#477. The amendments are:
  - exact reference and EAT date search, done on the server (D-R72);
  - recovery bound to the staff account and the gym, on the portal (D-R73) and mobile (D-R74);
  - a read-only "Check what happened" status enquiry, separate from confirm (D-R75).
- **#365 is not merged.** The brief allows it only after its backend dependency (#476) is reviewed by you and merged. #476 is new and needs your review.
- **Mobile #357 has been revised (D-R76).** I found and fixed a real isolation defect. The app passed **hard-coded production Firebase options** on Android, so the original proposal would have signed UAT testers into production Firebase. The workflow could also never have started, because `workflow_dispatch` needs the file on `main`.
- **The M6f readiness pack and workbook are written.** There are no device passes. **The M7 blueprint is written.** M7 implementation has not started.

## 2. Verified state (Part A)

| Item | State checked 22 Dec |
|---|---|
| functions#474 → d343282, #475 → 76788bd | Merged; functions RC = d343282 at start |
| mobile#360 → d9f0fda, #361 → 03bcb9e | Merged; mobile RC = 03bcb9e at start |
| portal#365 | Was open at f409e9d, clean; **now b49bdbd** (my amendments) |
| mobile#357 | Was open at 0b5d0dd; **now 727d239** (D-R76) |
| parent #216 | Open; this report and the new docs are added to it |
| Changes since the M6e completion report | None by others |

## 3. D-R72..D-R80 traceability

All nine are recorded in `docs/decisions/rewards-decision-register.md`, which also indexes where D-R01..D-R71 live, so their wording is not retyped.

| ID | Where applied | Status |
|---|---|---|
| D-R72 | functions#476 (`?reference`, `?from`, `?to`), portal#365, mobile#362 | Implemented; verified locally; remote CI §12 |
| D-R73 | portal#365 | Implemented; verified (e2e) |
| D-R74 | mobile#362 | Implemented; **simulated** restart; real kill pending physical |
| D-R75 | functions#476 (`GET …/validations/:id/status`), portal#365, mobile#362 | Implemented; verified |
| D-R76 | mobile#357 + functions#477 | Implemented; nothing run on GitHub; no external resource created |
| D-R77 | readiness pack §9, workbook | Written |
| D-R78 | readiness pack §10, workbook Timing/Invariants | Written |
| D-R79 | readiness pack §11, workbook Evidence classes | Written |
| D-R80 | M7 blueprint; register | Proposed; M7 code not started |

## 4. M6e amendments and status

| Amendment | Status |
|---|---|
| Recovery bound to account and gym, 10 min, strict record, removed when malformed/expired/future, cleared on sign-out; nothing sensitive stored | Done (portal and mobile) |
| Read-only status enquiry; retry only through "Confirm redemption now", after "No confirmation recorded" | Done |
| Late validate/confirm/status answers after a gym or account change are dropped; a late validation is ended at its own gym | Done (finding below) |
| An in-flight confirmation is never cancelled by a gym change or leaving the page | Done (portal b49bdbd) |
| History search on the server | Done |

**Late-answer investigation (finding).** Before the amendments, a validate answer arriving after a gym change could show a validation for the old gym under the new gym's header, and leaving it open kept a live check at the old gym. A gym change while a confirmation was unanswered also cancelled the validation, so a confirmation the server had already committed could be followed by a misleading cancel. All three are now handled. An epoch counter drops stale answers, a stale validation is cancelled at its own gym, and an unanswered confirmation stays with its own gym and is offered again there. E2e tests (4) and (5) and the mobile tests cover this.

**#365 merge conditions:**

| Condition | Met? |
|---|---|
| Amendments done | Yes |
| Backend dependency on RC | **No.** functions#476 is open, awaiting your review |
| Remote CI on the final head | See §12 |
| New tests pass | Yes, locally |
| No unresolved review threads | Yes (none) |
| No unexpected changes or conflicts | Yes (clean) |
| Flag defaults off | Yes |
| No new infrastructure | Yes |

→ **#365 stays open** until #476 is reviewed and merged.

**Dev-server memory restart (reviewed separately).** During the earlier M6e browser UAT, the local `next dev` server was restarted once after it grew large. Next dev keeps compiled routes in memory, and long Playwright sessions with many route compilations add up. This is local tooling only. CI and every run in this round use `next build` + `next start` (the e2e config), and none needed a restart. No code change is needed. If it recurs during M6f, run the portal from a production build (`next start`) rather than `next dev`.

## 5. New PRs and commits

| PR | Repo | Head | Into | Merge? |
|---|---|---|---|---|
| [fitflex-functions#476](https://github.com/fahamutech/fitflex-functions/pull/476) | D-R72 search + D-R75 status route | bad402c | release-candidate | **Founder review required** |
| [fitflex-functions#477](https://github.com/fahamutech/fitflex-functions/pull/477) | `/health` declares `environment: uat` when `FITFLEX_ENVIRONMENT_LABEL=uat` | d1f8ba6 | release-candidate | **Founder review required** |
| [fitflex-portal#365](https://github.com/fahamutech/fitflex-portal/pull/365) | Amended: 5abc77f, b49bdbd | b49bdbd | release-candidate | After #476 |
| [fitflex-mobile#362](https://github.com/fahamutech/fitflex-mobile/pull/362) | Mobile D-R72/74/75 | 5c9a99f | release-candidate | **Founder review required** |
| [fitflex-mobile#357](https://github.com/fahamutech/fitflex-mobile/pull/357) | UAT build, D-R76 | 727d239 | release-candidate | Proposal, not to be merged |

The backend branch for #476 has the **same name** as the portal branch, so portal CI tests them together. This is the workflow's existing rule.

**Endpoint-signature call-outs:**
- One existing route gains optional query parameters.
- One new GET route.
- `/health` gains an optional field, only when the env var is set.
- No auth, pricing, payout, check-in or settlement code is touched.

## 6. Recovery architecture and state transitions

The record is `{v:1, userId, gymId, validationId, idempotencyKey, at}`. It lives in portal `sessionStorage` and mobile `shared_preferences`, which already hold the session, so no new dependency was added. It is written **before** the confirm request leaves.

```
validated ──confirm sent──▶ confirming ──answer: confirmed──▶ success (record cleared)
                              │            └─answer: refused──▶ refused (record cleared)
                              └─no answer / 5xx / timeout──▶ pending (record kept)
pending ──"Check what happened" (read-only GET status)──▶
   confirmed            → success with the ORIGINAL reference (cleared)
   processing           → pending, "still processing, check again"
   not_recorded         → pending + "Confirm redemption now" (same key) | "Don't hand over — cancel"
   validation_expired   → expired, "don't hand over, ask for a new code" (cleared)
   refused(reason)      → "Don't hand over" with the reason (cleared)
   403                  → permission removed (cleared)
   other failure        → "unable to establish", record kept, look in history
Reopen / restart within 10 min, same account + same gym → pending (nothing is sent automatically)
Other account, other gym, >10 min, malformed or future-dated → nothing shown; record removed when invalid
Sign-out → record removed
```

"Hand over" appears only on a confirmed outcome.

## 7. History search

- Server side over the whole history: an exact `FFR-XXXXXX` reference (case and spaces forgiven), plus `from`/`to` as inclusive EAT days, at most 366 days apart.
- These combine with the status filter and keyset pagination. Bad input returns 422.
- No member contact data is returned, and another gym's history returns 403.
- The portal and mobile send a partial reference nowhere: they show a hint instead.
- Verified boundaries: 23:59:30 EAT included, 00:00 EAT the next day excluded, and a reference found beyond the first page.

## 8. Mobile process recovery

- **Implemented and verified (simulated).** A widget test writes the record during a lost confirm, unmounts the whole page, which frees its memory, and pumps a fresh page. The recovery card appears, nothing is sent automatically, and the enquiry returns the original reference.
- Store tests cover expired, future-dated, malformed, extra-field and old-shape records, plus account and gym binding.
- **Pending physical.** An OS-level kill (force-stop or swipe-away) on a real phone is workbook tests M6F-416 and M6F-R77-15.

## 9. UAT workflow readiness (#357)

- **Switches:**
  - all three Rewards switches, plus `UAT_BUILD`, are set only in this workflow;
  - production defaults are unchanged, and a unit test checks this;
  - the app shows a UAT ribbon.
- **Isolation (defect fixed):**
  - Android Firebase options are now overridable at build time, derived from the UAT file;
  - with no overrides, the production values are used exactly as before.
- **Fail-safe checks:**
  1. approved hosts (`UAT_API_ALLOWED_HOSTS`);
  2. a Firebase project declared independently (`UAT_FIREBASE_PROJECT_ID`), with project id **and** number different from production, and a package match;
  3. the app refuses to start if its API is live, its Firebase project is production's, or its backend does not declare `environment: uat` (checked on the phone, because GitHub cannot reach a private-LAN backend).
- **Branch prerequisite:**
  - `workflow_dispatch` is unavailable while the file is not on `main`, so a push trigger on `uat/rewards-apk` was added;
  - no default-branch change and no main merge.
- **Manifest:** a sanitised JSON file next to the APK. It contains no keys or paths, and the Firebase key is masked.
- **Install identity:** assessed. The UAT build cannot install over the Play app. A `.uat` suffix is proposed (F-UAT-5) but not made.

## 10. Isolation evidence

| Check | Evidence | Class |
|---|---|---|
| Production defaults unchanged | `test/uat_build_test.dart` passes without defines; with UAT defines, the two "no defines" tests fail as intended (proves the overrides take effect) | Verified |
| App refuses live API / prod Firebase / non-UAT backend | 7 isolation cases + 6 `/health` answers, all as expected | Verified (unit) |
| Workflow Firebase step | Simulated with synthetic configs: correct UAT accepted; prod id, prod number, mismatched declaration and wrong package each refused | Simulated |
| Workflow lint | actionlint clean | Verified |
| GitHub run | **Not run.** Needs the founder's secret and variables | Pending |

## 11. Automated tests (local, isolated databases, synthetic data)

| Suite | Result |
|---|---|
| Backend M6d/M6e spec file (`fitflex_ci_m6e_hist_1222b`) | 19/19 |
| Backend full suite, fresh DB (`fitflex_ci_m6e_hist_full_1222`) | **5051/5051**, 737 s |
| Backend `/health` label spec | 3/3 (no DB) |
| Portal loyalty-partner e2e, flag on (`fitflex_e2e_m6e_close_1222c`, final code) | 19 passed, 1 skipped (the flag-off test, by design) |
| Portal e2e, flag off | 1 passed, 19 skipped (by design) |
| Portal type-check; `next build` flag on and off | Clean; both build |
| Mobile `rewards_partner_test.dart` | 54/54 |
| Mobile full (#362) | analyze clean; 5112 passed, 1 skipped |
| Mobile full (#357) | analyze clean; 5012 passed, 1 skipped |
| `uat_build_test.dart` | 17/17 |

The 15 required regression tests map as follows. Each is also covered on mobile unless marked.

| # | Required test | Covered by |
|---|---|---|
| 1 | Same-account recovery | Portal reload test; mobile restart test |
| 2 | Different-account refusal | Portal (2); mobile account test |
| 3 | Logout during confirmation | Portal (3); mobile sign-out |
| 4 | Gym switch during confirmation | Portal (4); mobile gym-change test |
| 5 | Late validation after a gym switch | Portal (5); mobile late-validation test |
| 6 | Recovery after expiry | Portal (6); mobile store test |
| 7 | Revoked permission | Portal (7); mobile 403; backend spec |
| 8 | Missing or malformed record | Portal (8); mobile store test |
| 9 | First request never reached the server | Portal (9); mobile not-recorded test |
| 10 | Server committed but response lost | Portal (10); mobile committed-lost test |
| 11 | Concurrent confirmation | Backend spec |
| 12 | Repeated enquiries cause no change | Portal (12) with SQL snapshot; backend 5× snapshot; mobile 3× |
| 13 | Exact search beyond page 1 | Backend; portal (13); mobile search test |
| 14 | EAT date boundaries | Backend; portal (14) |
| 15 | Search against an unauthorised gym | Backend 403; portal (15) |

## 12. Remote CI (final heads, 22 Dec)

| PR | Head | Result |
|---|---|---|
| portal#365 | b49bdbd | **All green**: type-check/build, e2e 1/3–3/3, build flags, and the real-backend job against `fitflex-functions@feat/loyalty-m6e-partner-portal-redemption-1222 (bad402c)`. Partner redemption: flag on 19 passed / 1 skipped, flag off 1 passed / 19 skipped. Also commercial 47, gym directory 65, reward cases 5 passed. |
| functions#476 | bad402c | Backend unit tests ✓ |
| functions#477 | d1f8ba6 | Backend unit tests ✓ |
| mobile#362 | 5c9a99f | Build Android APK ✓ |
| mobile#357 | 727d239 | First run **failed**: a Gradle network error downloading `dev.flutter.flutter-plugin-loader` on the GitHub runner, so not a code fault. The rerun of the failed job (run 50989379508) ✓ |

## 13. Failures and skips (honest record)

Every failure below was fixed and re-run green. No test was disabled.

- **Backend, first run of the new specs: 5 failures.**
  - Postgres refuses `FOR SHARE` in a read-only transaction (25006); fixed with a plain short transaction that writes nothing.
  - An invalid month crashed date parsing (RangeError → 503); fixed with a guard.
  - Two test mistakes.
  - One hung test (a lock holder never released after a failure); fixed with try/finally. I stopped my own hung processes.
- **Portal e2e, first run: 2 failures, both in tests.**
  - A duplicate text locator.
  - A notice overwritten by a later, less specific one; the UI fixed so it no longer overwrites.
- **Mobile.**
  - First test run blocked by the missing local `.env` asset (local setup only).
  - One failure: the same notice-overwrite pattern, fixed in the app.
- **Skips.**
  - Portal flag-off test skipped in the flag-on run, and vice versa (by design).
  - 1 pre-existing mobile skip.
- **Not verified:** a real process kill, real camera/scanner, native iOS, and the GitHub UAT workflow run.

## 14. Updated device plan

See `rewards-m6f-readiness-pack-2026-12-22.md` and `rewards-m6f-uat-workbook-2026-12-22.xlsx`. The workbook has 49 tests:
- every earlier scenario;
- the 22 D-R77 scenarios (network loss is split before/after, giving 23 rows);
- the D-R72–D-R75 checks.

It also holds the personas, timing to the D-R78 targets (≥ 20 per method; median/p95/worst formulas), the invariants, the defect register, the evidence classes and sign-off.

## 15. Founder actions

1. Review and decide on merging functions#476, functions#477 and mobile#362. Then #365 can be merged under its conditions.
2. Decide F-UAT-5 (`.uat` install identity).
3. **[Firebase admin]** Create the UAT project and Android app.
4. **[GitHub admin]** Add `GOOGLE_SERVICES_JSON_UAT`, `UAT_FIREBASE_PROJECT_ID`, `UAT_API_ALLOWED_HOSTS` and `UAT_API_BASE`.
5. Approve the local UAT backend on the LAN, then the `uat/rewards-apk` push.
6. **[Physical]** Provide the devices and scanner; choose the iPhone route.
7. Review the M7 blueprint and answer F-M7-1..6.

## 16. M7 blueprint

See `rewards-m7-campaign-management-blueprint-2026-12-22.md`.

- The campaign API already exists, so M7 is mostly front end.
- Six backend gaps are to be confirmed (G1–G6), all read-only or notices; none is financial.
- Phases M7-0..M7-6, each with its flags.
- `loyalty_manage` stays separate from `loyalty_redeem`, and neither is auto-granted.
- Six founder decisions are listed.

## 17. Risks

- **The isolation defect found in #357.** Had the original #357 been run, UAT testers would have used production Firebase. It is fixed, but **iOS options are still compiled in**; the app refuses an iOS UAT build rather than use them.
- UAT APKs stop at start-up until #477 is in the UAT backend. This is by design but easy to misread as a bug.
- Physical evidence is still zero: every device behaviour, timing and lighting result is unproven.
- Pass-visitor campaigns could raise FitFlex payout exposure. This is unchanged by M7, but it should be watched at approval.
- Swahili: all new strings are drafts pending native review. Legal text is still draft pending Tanzanian counsel.
- Rewards flags stay off in production. Vendor/trainer settlement is still manual, and Rewards changes no payout.

## 18. Next sequence

1. You review #476, #477 and #362, then I merge them into release-candidate on your word.
2. #365 is merged once its conditions are met.
3. The parent #216 docs are merged on your word, not automatically.
4. You complete the Firebase and GitHub setup.
5. The UAT APK is built.
6. M6f device sessions run against the workbook.
7. Sign-off.
8. M7-0 runs alongside steps 4–7 once the blueprint is approved.
9. Any production activation or pilot needs a separate instruction from you, after M6f sign-off.
