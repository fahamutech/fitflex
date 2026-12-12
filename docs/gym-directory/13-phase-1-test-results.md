# Gym Directory & Ownership Claiming — 13 Phase 1 test results

Phase 1. 2026-12-13. All runs on isolated local CI databases (`fitflex_ci_gymdir_*`), synthetic data only. No shared, staging or production database was used.

## Runs

| Run | Database | Result |
|---|---|---|
| Baseline: `release-candidate` 60ec4e4, untouched copy, full suite | fitflex_ci_gymdir_base2 | 4374 / 4374 pass |
| Phase 1 branch, full suite (final code, fresh DB) | fitflex_ci_gymdir_3 | **4407 / 4407 pass** (baseline 4374 + 33 new) |
| Phase 1 branch, full suite (mid-build) | fitflex_ci_gymdir_2 | 4330 / 4387 — 57 failures from two causes, both fixed (fallback check refused bare gym ids; payment checks refused specs' invented gym ids — now handled as before), plus one fixture relying on the old `status` default |
| Phase 1A + 1B specs | fitflex_ci_gymdir_1 | 33 / 33 pass |
| Older specs touching gyms, check-ins, owners, KYC, media (42 files, mid-build) | fitflex_ci_gymdir_1 | 488 / 488 after 2 intended expectation updates |
| Migration up → down ×3 → up with synthetic rows | fitflex_ci_gymdir_mig | identical state after the round trip; no columns, triggers or constraints left after down; old defaults restored |

## New scenarios

| # | Scenario | Spec | Result |
|---|---|---|---|
| S-01 | Active partner, all purposes, all modes | p1b | pass |
| S-02/03 | Suspended / inactive partner | p1b | pass |
| S-04/10 | Pending KYC / onboarding → approval | p1b | pass |
| S-05 | KYC-exempt legacy owner keeps trading | p1b | pass |
| S-06 | Ownerless active: off/shadow/enforce; owner link clears flag | p1b | pass |
| S-07 | New directory record defaults, no terms | p1b | pass |
| S-08/09 | Claim-pending and claimed-inactive never eligible; activation needs approved KYC | p1b | pass |
| S-11/12 | Temporarily / permanently closed | p1b | pass |
| S-13 | Disputed partner keeps trading | p1b | pass |
| S-14 | Hidden gym unchanged | p1b | pass |
| S-15 | Invalid combinations refused (DB + service); no placeholder terms | p1b | pass |
| S-16 | Flag off → 404 | p1b | pass |
| S-17 | Every purpose × state × mode for listings | p1b | pass |
| S-18 | History kept after owner removal | p1a R-03 | pass |
| S-19 | Duplicate ids | p1a R-01 | pass |
| S-20 | Old-app compatibility (lists, detail, refusal keys) | p1b | pass |
| S-21 | Direct API bypass with a listing id | p1b | pass |
| S-22 | Old QR after suspension | p1a R-05 | pass |
| S-23 | Payment callback after suspension; replay | p1b | pass |
| S-24 | Corporate benefits exclude listings | code path in `b2b-program-service.checkProviders`; **NOT VERIFIED by a dedicated test** (internal function; existing B2B specs pass) |
| S-25 | Cache refresh / other-server suspension | p1b | pass |
| S-26 | Reports exclude listings | p1b | pass |
| S-27 | Assessment script read-only, aggregated | p1b | pass |
| S-28 | Migration up/down/up | manual rehearsal (log in §Runs) | pass |
| S-29 | Settlement preserved for suspended partners | p1b | pass |
| S-30 | Registration / onboarding regression | p1a + p1b | pass |

## Regression list RG-01..RG-18 (05-testing-strategy)

| RG | Covered by | Status |
|---|---|---|
| 01 GET /gyms, 02 discovery | gym-public-projection, homepage-listing-controls, discovery specs in the full suite | pass (full suite); no byte-for-byte snapshot against production taken |
| 03 pass check-in scan/operator/web | web-checkin-*, scan-preview, gate-refuses-suspended-account | pass |
| 04 KYC-pending owner, 05 exempt partner | partner-kyc-enforcement, S-05 | pass |
| 06 direct subscription | direct-subscription, S-23 | pass (AzamPay sandbox not called) |
| 07 custom pass | gym-custom-passes, gym-pass-* | pass |
| 08 trainer apply / pass / plan | trainer-pass-flow, owner-trainer-link-consent, self-service-allowlist | pass |
| 09 B2B by gymIds / tiers | b2b-* | pass |
| 10 settlement, statements, payout owner | settlement-views, gym-payout-owner | pass |
| 11 owner registration, 12 admin create/edit/delete | R-01, R-03, S-30 | pass (delete now refuses more, by design) |
| 13 reviews | gym-review specs | pass |
| 14 favourites, sharing, communications | full suite | pass |
| 15 promotions & moderation | promotion-*, partner-media | pass |
| 16 Flutter 1.0.5 against the new backend | — | **NOT VERIFIED**: no Flutter web run in this session; contract kept by using existing codes and keys |
| 17 portal `/g` | web-checkin-*, web-gym-profile | pass (backend side; portal not run) |
| 18 finance, analytics | finance specs, S-26 | pass |

## Older specs changed

`partner-media` (owner removal outcome), `member-scan-url-form` (entrance QR awaited), `owner-trainer-link-consent` (stand-in gains `insertNewGym`), `review-rating-persistence` (fixture now says `status: 'active'`, since a gym with no status is now a directory listing). No assertion was weakened.

## Not verified

- Flutter app and portal UI against this backend (no UI run).
- AzamPay sandbox calls (specs use the existing doubles).
- Real devices, real gym QR prints.
- The assessment on production data (not authorised).
- S-24 dedicated test.
