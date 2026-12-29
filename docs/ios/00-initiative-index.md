# FitFlex Africa — IOS initiative index

iOS distribution, customer acquisition and App Store readiness. Identifier **IOS**. Started 2026-12-28 from the owner's brief of that date.

Status 2026-12-28: **discovery done; `/join`, attribution and the admin section are implemented on branches with draft PRs. Nothing is merged, deployed, switched on or available to customers. Nothing has been done in App Store Connect.**

Words used for status in every file here, and they are not interchangeable: *implemented* (code on a branch) → *tested* (stated tests ran, with results) → *approved* (owner said so) → *merged* → *deployed* → *activated* (switch on) → *available to customers*.

## Document map

| # | Deliverable | File |
|---|---|---|
| 1 | Initiative index | this file |
| 2 | Current-state assessment (IOS-0) | [01](01-current-state-assessment.md) |
| 3 | TestFlight configuration and owner action guide (IOS-1) | [02](02-testflight-owner-action-guide.md) |
| 4 | Acquisition gateway architecture (IOS-2) | [03](03-acquisition-gateway-architecture.md) |
| 5 | Attribution and event catalogue (IOS-3) | [04](04-attribution-and-event-catalogue.md) |
| 6 | Growth dashboard requirements (IOS-4) | [05](05-growth-dashboard-requirements.md) |
| 7 | App Store compliance matrix (IOS-5) | [06](06-app-store-compliance-matrix.md) |
| 8 | Commercially viable release scope (IOS-6) | [07](07-release-scope.md) |
| 9 | Implementation tracker | [08](08-implementation-tracker.md) |
| 10 | Owner decision register | [09](09-owner-decision-register.md) |
| 11 | Risk and dependency register | [10](10-risk-and-dependency-register.md) |
| 12 | Physical-device UAT workbook (IOS-7) | [11](11-physical-device-uat-workbook.md) |
| 13 | Apple reviewer package (IOS-7) | [12](12-apple-reviewer-package.md) |
| 14 | App Store submission readiness checklist (IOS-8) | [13](13-app-store-submission-checklist.md) |
| 15 | TestFlight-to-App Store migration plan (IOS-9) | [14](14-testflight-to-app-store-migration.md) |
| 16 | Operational support runbook | [15](15-operational-runbook.md) |

## Workstreams

| ID | Workstream | State |
|---|---|---|
| IOS-0 | Discovery and baseline | Done from code; Apple console facts outstanding |
| IOS-1 | Public TestFlight distribution | Owner guide written; **blocked on owner actions in App Store Connect** and on four content blockers |
| IOS-2 | `/join` gateway | Implemented and browser-tested; draft PR; not published |
| IOS-3 | Attribution | Implemented, dormant; draft PRs |
| IOS-4 | Growth & Acquisition admin | Version 1 implemented, dormant; draft PR |
| IOS-5 | Compliance assessment | Done from code: 6 P0, 15 P1 |
| IOS-6 | Release scope and remediation | Scope proposed; one remediation on a branch; rest open |
| IOS-7 | Device UAT and reviewer package | Workbook and template written; **nothing executed** |
| IOS-8 | Submission preparation | Drafts written; gate closed |
| IOS-9 | Transition to the App Store | Plan written; inactive |

## The three findings that matter most

1. The manual whitelisting comes from TestFlight internal testing. FitFlex's backend and app have no gate. A public external link fixes it without code.
2. Apple reviews a build before it can go to external testers. That review needs a reviewer login, a clean gym list, a real privacy policy and a decision on how payments work. Those four items are now the critical path for the public link.
3. Installs through TestFlight or the App Store carry no campaign information into the app. Campaign and partner results are therefore measured as page visits and taps (anonymous), plus what new members choose to tell us.

## Reminders that apply to this work

- Trainer and vendor settlement is still manual.
- Every legal text is a draft pending Tanzanian counsel; the counsel pack has not been sent.
- AzamPay is sandbox only in production; partner and Rewards switches are off.
- The four new switches in this initiative are off.
- All new Swahili is a draft for native review.
