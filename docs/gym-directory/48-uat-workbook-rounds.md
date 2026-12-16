# 48 · UAT workbook in four rounds

Date: 16 December 2026. Workbook: [48-uat-workbook-rounds.xlsx](48-uat-workbook-rounds.xlsx).

This reorganises the 57 cases of [doc 41](41-uat-test-pack.md) (UAT-GD-01 to 57) into four rounds. The IDs, steps, expected results and requirement links (doc 34) are unchanged.

**Status: NOT RUN.** No physical-device test has happened, so every case shows "Not run".

| Round | Scope | Cases | Critical |
|---|---|---|---|
| 1 | Environment, authentication and authorisation | 57, 01, 02, 21, 50, 56 | 6 |
| 2 | Field representative journeys | 03–14, 19, 20, 22, 25, 28, 35, 36, 40, 42, 44, 46, 47 | 4 |
| 3 | Supervisor and reporting journeys | 23, 24, 26, 27, 29–34, 37–39, 41, 43, 45, 48, 49, 51–53 | 8 |
| 4 | Exceptions, resilience and recovery | 15, 16, 17, 18, 54, 55 | 3 |

The workbook's sheets:
- **Read me**: how to use the workbook.
- **Execution summary**: updates itself. It counts executed, passed, failed, blocked and not run cases, the pass % per round and overall, critical cases passed, and results per platform, and it checks each acceptance threshold.
- **Rounds**: the cases in each round, plus entry and exit criteria.
- **Test cases**:
  - separate Android and iPhone results, each with device, browser, actual result, evidence reference and defect ID;
  - an automatic overall result, plus retest status;
  - "N/A" pre-filled for cases that target one platform: UAT-GD-03 and 10 are Android only, and UAT-GD-04, 11 and 12 are iPhone only.
- **Devices**: model, OS, browser, and the dates the test certificate was trusted and removed.
- **Defect register**: severity, category, status and retest. The categories "Unauthorised publication", "Consent violation", "Production data impact" and "Cross-user draft disclosure" feed the zero-tolerance thresholds.
- **Severity**: what each severity level means.
- **Traceability**: each requirement and the cases that test it.
- **Automated results**: the automated checks and their results.
- **Sign-off**: the business sign-off form.

Acceptance thresholds (from the owner's instruction), each computed on the Execution summary:

| Threshold | Required |
|---|---|
| Planned cases executed | 100% |
| Overall pass rate | at least 95% |
| Critical cases passed | 100% |
| Unresolved critical or high-severity defects | 0 |
| Unauthorised publications | 0 |
| Consent violations | 0 |
| Production data impact | 0 |
| Cross-user draft disclosure | 0 |

The location cases (UAT-GD-03 to 07 and 32) need a secure page and a location permission. Option B2 (docs 46 and 47) supports both. They are not passed until they have been run on a real phone.
