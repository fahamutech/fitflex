# Gym directory: UAT test pack (16 December 2026)

> **16 Dec 2026.** The same 57 cases, organised into four rounds with separate Android and iPhone results, a defect register and the acceptance thresholds: [doc 48](48-uat-workbook-rounds.md). Use doc 48 for execution.

The pack is **`41-uat-test-pack.xlsx`**. It replaces the table in doc 26 for running the tests. The doc 26 CSV stays as the record of 15 December.

**Status: NOT RUN.** No physical-device test has been done.

## What is in the workbook

| Sheet | Contents |
|---|---|
| Read me | Rules, Pass/fail values, data rules, and what changed from doc 26 |
| Test cases | UAT-GD-01 to UAT-GD-57 (see the columns below) |
| Summary | Updates from the Test cases sheet. It counts cases, critical cases, and passed, failed, blocked and not run. It also shows critical cases passed, the pass rate, Android and iPhone runs, open defects, and a breakdown by module. |
| Automated results | The CI suites and their results on release-candidate, what each covers, and what it does not |
| Sign-off | Build, environment, devices, results, accepted limitations, decision, and signatures |

### Test cases sheet columns

- Test case ID
- Requirement ID (doc 34)
- Module
- Priority
- Critical
- User role
- Target device(s)
- Preconditions
- Test data
- Steps
- Expected result
- Actual result
- Pass/fail
- Device
- Browser
- Evidence ref
- Defect ID
- Tester
- Execution date
- Execution type
- Automated coverage

## Priorities

**21 cases are critical**, marked YES and coloured. Every critical case must pass before business sign-off. They cover these areas:

| Area | Cases |
|---|---|
| Access | 01, 02, 21 |
| Duplicate prevention | 15, 17, 55 |
| Publishing and consent | 22–26, 37–40, 48 |
| Photo withdrawal | 42, 43 |
| Report and export access | 50 |
| Cross-user drafts | 56 |
| Environment banner | 57 |

The other cases are **High** (26) or **Medium** (10).

## Automated and device results are kept apart

The "Automated coverage" column names the automated tests that cover similar ground. Those tests run in Chromium on an isolated database, so they are **not** device results. Device results go only in the Actual, Pass/fail, Device and Browser columns, filled in by a tester.

## Change from doc 26

The expected result for UAT-GD-18 was updated. Quick Add recovery is now built, and the old text described it as a known gap.
