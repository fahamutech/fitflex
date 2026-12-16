# Gym directory Phase 2: readiness report (16 December 2026)

This is part 13 of the 16 December request. It sets out what is true today about the Phase 2 work and the corrections that followed it (Scopes A, B, C1, C2 and Quick Add recovery). Each readiness level has its evidence and what it still depends on.

| Item | State |
|---|---|
| **Code checked** | `release-candidate`: fitflex-functions d21cf33, fitflex-portal ce75a72 |
| **Portal RC since then** | Moved to f91cbf3 with an events fix (portal#349). It changes no gym-directory file. |
| **On `main`** | Nothing |
| **Production flags** | All off |
| **Production data** | Not touched |
| **Phase 3 and M8b** | Not started |

## Summary

| Level | Ready? | In one line |
|---|---|---|
| 1. Development complete | **Yes, for the approved scope, with 6 named exceptions** | 76 requirements traced: 70 built (40 fully; 30 awaiting business validation), 4 partial, 1 missing (needs your decision), 1 deferred as approved |
| 2. Automated testing complete | **Yes** | Backend and portal CI green on RC; evidence run passed on an isolated database |
| 3. Ready for business UAT | **Ready to start once you approve the environment** | Test pack, environment plan and reset procedure are ready. Laptop UAT can start on your OK. Phones need the Wi-Fi session and test-account script approved. |
| 4. Ready for a controlled field pilot | **No** | Needs UAT sign-off, then promotion, live flags for staff only, the shehia load, retired-district checks, staff permissions, and counsel on recording owner answers and photos |
| 5. Ready for production | **No** | Everything in level 4, plus native Swahili, the workflow fallback fix, and wiring the portal flag into deploy |
| 6. Ready for Phase 3 | **No** | Phase 2 must be accepted first. Public listings need counsel Q-01, a public photo policy and a map-tile decision. Not authorised. |

## 1. Development complete

**Evidence.**

- **Doc 34, the traceability matrix** covers 76 requirements:
  - 40 fully implemented;
  - 30 implemented and awaiting business validation;
  - 4 partially implemented;
  - 1 missing;
  - 1 deferred.

  No status was given only because a PR was merged or CI was green. Each status was checked against the code and the tests, and against the 16 December evidence run where it applies.
- **Merged into RC:** functions #412, #413, #415, #418, #423, #427, #432, #433, #439, #444 and others; portal #322, #331, #334, #335, #336, #337, #338. Dates and commits are in doc 33 and the memory note.

**Exceptions.**

1. **A-09 Missing.** There is no "not available" exemption in the completeness score. Your decision.
2. **C1-03 Partial.** The shehia are loaded only by a script, not by migration. No shared or live database has them.
3. **C2-01 Partial.** A build with no environment name on the live address is treated as production with no banner. Both workflows still fall back to the live address (a CI change, needs approval).
4. **PC-14 Partial.** HEIC is converted in the browser where the browser supports it. The server cannot read HEIC.
5. **P2-16 Partial.** Swahili: 0 of 585 strings approved (doc 43).
6. **C1-08 Deferred** as approved: no Mainland wards.

## 2. Automated testing complete

| Suite | Result |
|---|---|
| Backend Tests (all specs, including gym-directory D, E, C, R, Z, MA-N and NA-N) | **Passed** on d21cf33, run 49669123904 (15 Dec 2026) |
| Portal Checks (6 jobs, including 43 gym-directory e2e tests and 4 environment tests) | **Passed** on ce75a72, run 49689746469 (16 Dec 2026) |
| Evidence run, isolated database `fitflex_e2e_gd_evidence_ci` | **Passed** (1 test, 1.1 min). It produced 28 screenshots, 3 sample CSVs and worked figures that were recounted by hand (doc 35). |

**Not covered by automation:**

- real phones;
- Safari's engine;
- real camera, GPS or network loss;
- large data volumes;
- anything on the live system.

The phone-size tests run in Chromium with emulated sizes. They are not device results.

**Findings from this verification. No code was changed.**

- **F-01.** Phone numbers in CSV exports start with an apostrophe. This comes from the formula guard. Your choice whether to keep it (doc 35).
- **O-02.** The original photo permission is kept only in the history after a withdrawal (doc 35).
- **Doc 29 corrected in two places:**
  - a withdrawn photo answers 410, not 404;
  - a merged record still accepts a no.
- **Route description text** for the photo file says 404. This is wording only; the code answers 410.
- **Matrix cell K = unknown, D = yes.** The duplicate's yes counts for the kept listing. Please confirm (doc 37 §1).

## 3. Ready for business UAT

**Ready:**

- **Test pack.** `41-uat-test-pack.xlsx` has 57 cases, 21 of them critical. It includes requirement IDs, a dashboard that updates itself, the automated results and a sign-off sheet.
- **Environment plan.** Doc 40 covers the options, the allowed settings, start-up checks, the reset procedure and evidence that wrong settings are refused.
- **Evidence pack.** Doc 35, so testers know what to expect.
- **Reconciliation plan.** Doc 42, read-only.

**Depends on your approval** (doc 40 §8):

1. Running UAT on your Mac, plus opening the Wi-Fi ports for phone sessions (Option B1).
2. A small test-only script that creates the test staff on `fitflex_uat_*` databases. *Update 16 Dec: approvals 1 and 2 were given. PIN cannot open staff accounts, so the script prints test sign-in links instead (functions#449, portal#355, on `release-candidate`). B1 is running on the owner's Mac; see doc 40.*
3. For the location cases: a local certificate tool (B2) or a tunnel (B3).
4. Naming the testers and their phones: at least one Android with Chrome and one iPhone with Safari.

## 4. Ready for a controlled field pilot

A field pilot means staff record real gyms. That makes it production data, so all of the following are needed:

1. Business UAT signed off, with every critical case passed.
2. Your go-ahead to promote RC to `main` (functions, then portal, then the parent re-point), and a check of RC contents just before.
3. `GYM_DIRECTORY` switched on in BFast for staff routes only, and the portal flag wired into the deploy workflow (a CI change). Public screens do not exist yet.
4. A read-only count of gyms on Zanzibar West and Nanyumbu Urban (doc 42). Each gym found gets a supervisor decision.
5. The shehia loaded on the live database: a separate, approved step (doc 38 §3).
6. Real staff given `directory` or `directory_manage`. Your decision for each person.
7. Counsel's view on recording owners' answers, people's names in answers, and photos (doc 37 §4, items 1 to 4).
8. A decision on the seven ownerless gyms (doc 18, doc 42). These are separate from the pilot, but they are on the same list.

## 5. Ready for production (full use)

Everything in level 4, plus:

- native Swahili review of 585 strings: 361 drafts and 224 with no draft (doc 43);
- the workflow fallback fix (doc 32 §4);
- optionally, a backend guard against a wrong database;
- your decisions on A-05, A-06, A-09 and F-01.

## 6. Ready for Phase 3 (public discovery)

**Not ready and not authorised.** It depends on:

- Phase 2 being accepted;
- counsel Q-01 (publishing on a recorded owner yes);
- the public photo policy, including withdrawal for public media and caches;
- a decision on the map-tile service for public use;
- the Phase 3 design.

Doc 44 (partner pipeline) is a separate, unbuilt design that waits for your five answers.

## 7. Known gaps (standing reminder)

- **Payouts:** trainer and vendor payouts are paid by hand. Settlement runs only as statements.
- **Legal:** all legal and consent text is still a draft pending Tanzanian counsel.
- **Flags:** every gym-directory flag is off in production. Nothing in this report changes that.
- **Swahili:** no native-speaker review yet. Every Swahili label is a marked placeholder.
- **Payments:** AzamPay is still in sandbox.
- **Devices:** no real-phone test has been done for the directory.
- **Ownerless gyms:** the seven ownerless gyms are still waiting for your decisions.

## 8. Documents in this pack

| Doc | What |
|---|---|
| 34 (`.md`, `.xlsx`) | Requirements traceability |
| 35 + `evidence-2026-12-16/` | Functional evidence: screens, sample CSVs, worked figures |
| 36 | Reporting validation: definitions, worked examples, completeness model |
| 37 | Consent and duplicate safety: matrix, scenarios, limitations |
| 38 | Geography: districts and councils, the Zanzibar hierarchy, shehia |
| 39 | Quick Add draft recovery |
| 40 | UAT environment plan |
| 41 (`.xlsx`) | UAT test pack UAT-GD-01 to 57, dashboard, sign-off |
| 42 | Read-only reconciliation plan |
| 43 (`.xlsx`) | Swahili review workbook |
| 44 | Partner pipeline (doc 27): business review copy |
| 45 | This report |
