# IOS · 10 — Risk and dependency register

Likelihood / impact: L, M, H. Nothing is marked done without evidence.

## 1. Risks

| ID | Risk | L | I | Mitigation | Owner |
|---|---|---|---|---|---|
| R-01 | Beta App Review rejects the first external build (no reviewer login, test gyms, draft policy) | H | H | Do [02](02-testflight-owner-action-guide.md) §2 first | Owner |
| R-02 | TestFlight build expires during a campaign | M | H | Expiry date entered, alerts at 30/14/7 days, calendar backup, fallback state on `/join` | Owner / Eng |
| R-03 | An untested build reaches customers because CI uploads on every merge to `main` | M | H | Automatic distribution off; builds added to the group by hand | Owner |
| R-04 | Customers pay nothing because production payments are in sandbox, or believe they paid | H | H | D-IOS-07 before the public link | Owner |
| R-05 | Marketing says "App Store" while the app is a beta | H | M | D-IOS-15; `/join` wording says test version | Owner |
| R-06 | Store taps are read as installs | M | M | Wording on every dashboard tab; [04](04-attribution-and-event-catalogue.md) §5 | Eng |
| R-07 | Fake traffic inflates a campaign code | M | L | Origin check, rate limit, fixed patterns; numbers are indicative | Eng |
| R-08 | A partner disputes referral counts | M | M | Self-reported label; no payouts on these numbers until D-IOS-09 | Owner |
| R-09 | Public link fills (tester limit) | L | M | Raise the limit; `/join` tells people what to do | Owner |
| R-10 | Under-13s cannot use TestFlight; some Apple accounts or regions may not get it | L | L | Web version offered as fallback; verify on a Tanzanian Apple account (TF-01) | Owner |
| R-11 | On-device data lost when a tester moves to the App Store build | M | L | Data is server-side; tested in MIG-03; message tells people to sign in again | Eng |
| R-12 | Mobile change on the branch fails CI (nothing could be run here) | M | L | CI on the PR is the first run; fix before merge | Eng |
| R-13 | App Store rejection on account deletion or content reporting | M | H | R7, R8 before submission | Eng |
| R-14 | iOS 27 SDK requirement from April 2027 | M | M | Check the CI runner in March 2027 | Eng |
| R-15 | Swahili on `/join`, the admin page and the app prompt is a draft | H | L | Native review before promotion | Owner |
| R-16 | The website PR is previewed by Cloudflare at a public preview address before approval | H | L | iPhone channel is `none` and no TestFlight link is in the branch; nothing new is disclosed | — |

## 2. Dependencies

| ID | Dependency | Current state | Needed by |
|---|---|---|---|
| DP-01 | App Store Connect facts ([02](02-testflight-owner-action-guide.md) §1) | Not provided | Choosing the build; expiry date |
| DP-02 | Tanzanian counsel review of legal texts | Not started (pack of 2026-10-18 never sent) | C-04, submission |
| DP-03 | AzamPay production | Sandbox only | D-IOS-07 |
| DP-04 | A physical iPhone not in the developer team | Not arranged | [11](11-physical-device-uat-workbook.md) |
| DP-05 | A Mac with Xcode (or CI) for the privacy manifest and target changes | CI only | R6, R10, R13 |
| DP-06 | Backend deployed with the migration, then the flag | Not deployed | Central config, counting, alerts |
| DP-07 | `OPS_ALERT_EMAILS` set in production | Not verified | Expiry alerts |
| DP-08 | `ACQUISITION_ORIGINS` / CORS allows `https://www.fitflex.africa` | Default in code; production not verified | Page reading config |
| DP-09 | Native Swahili reviewer | Open on several workstreams | R-15, C-11 |
| DP-10 | Reviewer accounts and sample gym data in production | Not created | C-01 |

## 3. Known gaps carried from other workstreams (reminder)

- Trainer and vendor settlement is still manual (`docs/plans/partner-monetisation/p7-0/06-external-dependency-register.md:33`).
- Every legal text is a draft pending Tanzanian counsel (same file; E-01 not started).
- Partner switches are off in production; AzamPay is sandbox only (same file `:35`).
- Rewards flags are all off in production; Swahili pending native review; no device tested (`docs/plans/rewards-m7-3-m7-4-final-report-2026-12-23.md:333-338`).
- Gaps found here: G-03 no lead type for hotels or events; G-05 `WebsiteLead` rows are not removed by account deletion; the shared website header overflows by 4 px at 320 px.
