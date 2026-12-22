# FitFlex Rewards — decision register

Founder decisions for the Rewards (loyalty) module. Each decision applies as written. A later decision changes an
earlier one only where it says so explicitly; nothing here reinterprets an earlier founder decision.

## Where D-R01..D-R71 are recorded

This register was started on 2026-12-22. The earlier decisions stay in the dated reports where they were made. They
are not re-typed here, so the wording cannot drift.

| Range | Recorded in |
|---|---|
| D-R01..D-R16 | `docs/plans/rewards-m0-assessment-2026-12-16.md` (assessment); confirmed in `rewards-m6-blueprint-v2-2026-12-21.md` |
| D-R17..D-R25 | `docs/plans/rewards-m3-m4-completion-report-2026-12-20.md` |
| D-R26..D-R30 | `docs/plans/rewards-m5-completion-report-2026-12-20.md` |
| D-R31..D-R43 | `docs/plans/rewards-m6-blueprint-2026-12-20.md`, `rewards-m5-closure-m5b-report-2026-12-20.md` |
| D-R44..D-R51 (M5B eligibility and welcome credits) | `docs/plans/rewards-m5b-closure-m6a-report-2026-12-21.md` |
| D-R52..D-R58 | `docs/plans/rewards-m6a-closure-m6b-report-2026-12-21.md` |
| D-R59..D-R61 | `docs/plans/rewards-m6b-closure-m6c-report-2026-12-21.md` |
| D-R62..D-R66 | `docs/plans/rewards-m6c-closure-m6d-report-2026-12-22.md` |
| D-R67..D-R71 | `docs/plans/rewards-m6d-closure-m6e-report-2026-12-22.md` |

## D-R72..D-R80 (founder brief "M6E conditional closure, M6F readiness and M7 design authorisation", 2026-12-22)

The status column describes the work, not founder acceptance. Nothing here is accepted until the founder reviews it.

| ID | Decision (as given) | Applied in | Status |
|---|---|---|---|
| **D-R72** | Partner redemption history gets an **exact reference search** and **server-side from/to dates in EAT**. Gym isolation, permissions, status filter, pagination and EAT boundaries are preserved. The search covers the gym's whole history. Portal support plus mobile parity. No cross-gym data and no unnecessary member data. The backend change ships in a focused PR. | fitflex-functions#476; fitflex-portal#365; fitflex-mobile#362 | Built; tests pass locally; not merged |
| **D-R73** | Portal recovery uses `sessionStorage` for **10 minutes**. It is bound to the original staff account **and** gym, and a different account never inherits it. A gym change must not allow confirming under a misleading gym. Expired records are removed. Logout, account change, permission revocation, unavailable storage and malformed state are all handled. The raw QR, 6-digit code, member identity, reward description, credentials and auth tokens are never stored. | fitflex-portal#365 | Built; e2e 19/19 locally |
| **D-R74** | Mobile recovery survives app termination. It uses the existing storage infrastructure; any new dependency is reviewed first. The record is scoped to actor and gym and keeps the original idempotency key. It is valid for 10 minutes, after which history/status is the fallback. Completed or invalid records are cleared, and no credentials are stored. Restart and termination are tested in automation as far as possible; the physical-device check is part of M6f. | fitflex-mobile#362 (`shared_preferences`, already used for the session; no new dependency) | Built; widget tests simulate restart. **Real process kill: pending (M6f)** |
| **D-R75** | A **read-only status enquiry**, separate from confirm. Outcomes: Confirmed (with reference), Still processing, No confirmation recorded, Validation expired, Confirmation refused, Permission revoked, Unable to establish status. Staff are never told to hand over while the outcome is uncertain. Retrying needs a deliberate staff action. The same principles apply on mobile and the portal. | fitflex-functions#476 (`GET …/redemptions/validations/:id/status`); portal #365; mobile #362 | Built; not merged |
| **D-R76** | Update mobile #357. The UAT build turns on `LOYALTY_REWARDS`, `LOYALTY_REDEMPTION` and `LOYALTY_PARTNER_REDEMPTION`; production defaults stay unchanged. It requires a verified isolated UAT backend identity under an approved destination policy, and an independently verified Firebase UAT project; it fails safe when isolation cannot be established. The app is visibly UAT, and a separate install identity is assessed. Workflow dispatch and branch prerequisites are verified, with no default-branch change and no merge to main. A sanitised configuration manifest is produced and no secrets are printed. No Firebase projects or apps, GitHub secrets or production Firebase changes are created or made, and #357 is not merged. | fitflex-mobile#357 (727d239); fitflex-functions#477 (`/health` UAT label) | Built; not run on GitHub; no external resource created |
| **D-R77** | The M6f device plan is expanded with 22 named scenarios; all earlier scenarios are kept. | `docs/plans/rewards-m6f-readiness-pack-2026-12-22.md` §9 and workbook | Written |
| **D-R78** | Performance targets are QR median ≤ 15 s, USB scanner median ≤ 12 s, manual median ≤ 25 s, member status update ≤ 5 s, and QR recognised within 2 attempts ≥ 95%. Each method gets ≥ 20 attempts, recording median, p95 and worst. The mandatory zeros are duplicate effective redemptions, false successes, cross-gym redemptions, unauthorised redemptions, unexplained lost rewards, credential exposure, and unrelated financial or membership effects. Legitimate corrected records are accounted for. Redemption, lifecycle and inventory invariants are checked together. | readiness pack §10, workbook "Timing" and "Invariants" sheets | Written |
| **D-R79** | Evidence is reported separately for native Android, native iOS, iPhone Safari web, Android browser, desktop portal, tablet portal, real webcam, real USB scanner and simulated browser. Flutter web or Safari is never presented as native iOS evidence. Every credential is masked in screenshots and recordings, including spent ones. | readiness pack §11; workbook "Evidence classes" | Written |
| **D-R80** | M7 design may run alongside M6f preparation. **Physical-device UAT is mandatory before production activation or any pilot.** | `docs/plans/rewards-m7-campaign-management-blueprint-2026-12-22.md` | Blueprint written; M7 implementation **not started** |
