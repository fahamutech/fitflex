# Consolidated functional testing evidence

## 1. Founder

Eleven steps passed on Android: [03](03-founder-acceptance-record.md).

## 2. Engineering, M0 to M7 (24 December)

| Kind | Result | Evidence |
|---|---|---|
| Service journeys | 14 of 14 | `../rewards-m7-5-acceptance-2026-12-24/results/` |
| Real HTTP routes | 30 of 30 | same |
| Portal in a browser, real backend | 45 passed, 2 skipped; after the defect fixes 46 passed, 2 skipped | same, `defects/portal/` |
| App in a browser at phone size | 21 of 21, then D-R135 journeys J1 to J4 and DEMO-1 to 3: 7 of 7 | same, `d-r135/` |
| Reviewer cannot approve what they proposed to end | 4 of 4 | `portal/r120-*` |
| Money tables before and after a full run | 43 tables, 0 changed | acceptance results §4 |
| App test suite, each step of the M7-5 stack | #375 5,209 · #376 5,238 · #377 5,255 · #378 5,281 · #379 5,291 · #380 5,350 passed; 11 skipped each | progress log |

One D-R135 image (journey 3, Swahili) is blank, so it is not evidence.

## 3. Engineering, partner access (30 December)

| Kind | Result |
|---|---|
| Backend, full suite, local isolated database | 5,760 tests: 5,758 passed, 1 skipped, 1 failed. The failure ("the audit script refuses without a database") fails only on this computer and passes in CI |
| Backend CI, release-candidate change (functions#536) | passed |
| New backend tests | 10, plus the real claim, setup and activation journey. They cover: opened on approval; opened by the backfill; not opened when directory-only, onboarding, suspended or without an approved owner; never reopened after an administrator turned it off; no campaign created |
| App, full suite | 5,559 passed, 0 failed. 15 new tests for the first-campaign step and the build switches |
| App CI, Android build (mobile#403) | passed |
| Portal, first-campaign step on the real backend | 5 passed; with the switch off, passed |
| Portal, all campaign journeys on the real backend | 43 passed, 1 failed on the first run; the failed one passed when repeated |
| Portal, production build | passed |

**About the repeated portal test.** Two different existing tests each failed once while the computer was overloaded, then passed. One is explained: the test server loads a draft twice, and the late second load replaced what the test had just typed. The live portal does not load twice, so partners are not affected. The other was a page that took longer than 20 seconds to open.

**Not checked:** the automatic opening on live data, and anything new on a phone.

## 4. Built, awaiting device verification

| Item | Seen so far |
|---|---|
| Every M7-5 screen on an iPhone | Never run, Simulator included |
| TalkBack and VoiceOver | Not run |
| Small, low-cost Android phone; tablet | Not run |
| Swahili on a phone; 200% text on a phone | Automated checks and browser images only |
| Two phones acting at once; code replaced during a check; connection lost during confirmation | Automated only |
| USB scanner and webcam at the portal counter | Automated only |
| First-campaign step and Rewards in a store build | Not run on any phone |

## 5. Not run

- **M7-6:** the workbook round U-01 to U-37 was not run as written. Where the founder's test covers part of a case, the workbook says "partly", never "passed", unless the whole case was covered (U-08 and U-09).
- **D-R135 journeys 5 to 16** on screen.
- **Real-route tests** for cases 23, 25 and 27. These are service tests on a fake clock; the founder did redeem a reward on a live campaign.
- **M6f:** the two-device, scanner and accessibility scenarios.
