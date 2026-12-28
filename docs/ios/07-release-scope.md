# IOS · 07 — Minimum commercially viable App Store release (IOS-6)

Classification is from code reading on mobile `release-candidate` `a866808`. It is a proposal; the owner fixes the scope (D-IOS-03). Unrelated workstreams (Rewards, Programmes, WhatsApp bot, Branded Solutions, Partner monetisation) are **not** dependencies.

## 1. Principle

Ship what a member in Dar es Salaam can do end to end today: sign up, find a partner gym, hold a pass, check in, book a trainer, buy gear. Leave switched-off modules switched off, and say so in the review notes. The build Apple reviews is the build customers get; there is no reviewer-only behaviour.

## 2. Modules

| Module | Class | Notes |
|---|---|---|
| Registration, sign-in, PIN reset, account recovery | Ready after minor remediation | Reviewer accounts (C-01); confirm Firebase config on device (C-16) |
| Member onboarding, language choice (EN/SW) | Ready after minor remediation | Remove visible `[SW-PENDING]` (C-11) |
| Gym discovery, map, directions | Ready after minor remediation | Test gyms out of the list (C-02); location refusal path (C-21) |
| FitFlex Pass purchase | **Requires owner clarification** | Payment state for release (C-03, D-IOS-07) |
| Gym's own plans | Ready with the same payment decision | Custom passes are not in iOS builds today; leave out |
| QR check-in | Ready (device test needed) | Camera permission, rotating QR |
| Trainer discovery and one-to-one booking | Ready after minor remediation | Report control on reviews and threads (C-07). Settlement to trainers is still manual. |
| Shop (physical goods, collect at gym) | Ready after minor remediation | Report on product reviews (C-07). Vendor settlement is still manual. |
| Activity: workouts, goals, run recording | Ready after minor remediation | Motion string (C-09); background-location evidence (C-13); iPhone wording fixed on branch (C-10) |
| Community: feed, groups, profiles, kudos, comments | Ready after minor remediation | Report/block exist; confirm moderation handling (C-07) |
| Challenges and leaderboards | Ready | Opt-in |
| Account deletion | Requires material remediation | Refused cases (C-06) |
| Privacy policy and terms in the app | Requires material remediation | Link missing; legal text is draft pending counsel (C-04) |
| Push notifications on iPhone | Not required for first release | Hide the offers toggle on iOS (C-08) |
| Step counting on iPhone, Apple Health, wearables | Not required for first release | Remove the motion purpose string (C-09) |
| Events (discovery, tickets, results) | Not required for first release | Switch exists; include later after its own device test |
| Rewards | Not required for first release | All flags off in production |
| Programmes (free catalogue) | Not required for first release | Owner order: Programmes gate first, separately |
| Paid programmes, nutrition logging | Not required; **requires owner clarification before it ever ships on iPhone** | In-app purchase question (C-30, D-IOS-06); sensitive data |
| Flexi AI | Not required for first release | Dormant; consent rules before it is switched on (C-23) |
| Corporate wellness (member side) | Ready where already live | No purchase in the app |
| Owner, trainer, vendor workspaces in the app | Ready after minor remediation | Reviewer needs approved partner accounts |
| Partner plans, billing, add-ons | **Keep out of the iPhone app** | 3.1.1 (C-14) |
| Branded solutions, partner media, custom passes, photo hero extras | Not required for first release | Not in iOS builds |
| iPad | Requires owner clarification | Recommend iPhone-only first (D-IOS-04) |

## 3. Remediation list for the release build

| # | Item | Finding | Repo | State |
|---|---|---|---|---|
| R1 | iPhone-neutral activity wording | C-10 | mobile | On branch, awaiting CI |
| R2 | Reviewer accounts and data | C-01 | backend data | Not started (owner) |
| R3 | Test gyms out of the live list | C-02 | data | Not started (owner decision) |
| R4 | Payment state decided and described | C-03 | — | Owner |
| R5 | Policy published; link in app | C-04 | website, mobile | Blocked on counsel |
| R6 | App privacy manifest | C-05 | mobile | Not started (needs a Mac build) |
| R7 | Deletion request path for refused cases; staff | C-06 | backend, mobile | Not started; touches account logic, needs plan |
| R8 | Report on reviews and enquiry threads | C-07 | mobile, backend | Not started |
| R9 | Hide offers toggle on iOS | C-08 | mobile | Not started (small) |
| R10 | Remove motion purpose string on iOS | C-09 | mobile | Not started (small; pinned test changes) |
| R11 | Visible Swahili placeholders | C-11 | mobile | Not started |
| R12 | One support contact everywhere | C-15 | all | Owner (D-IOS-05) |
| R13 | iPhone-only target | C-12 | mobile | Owner (D-IOS-04) |
| R14 | Privacy label, age rating, listing | C-31, C-32 | App Store Connect | Drafted in [13](13-app-store-submission-checklist.md) |

R1 was done in this pass because it is text-only. R6, R9, R10 and R13 are small but were **not** done here: no Flutter or Xcode is available in this environment to build or test them, and `test/ios_store_readiness_test.dart` pins the affected files.

## 4. Recommended build

- **For the public TestFlight link:** a build from mobile `main` after R1–R4 and R11 are in, at the current version. Not chosen yet; see screen 1 in [02](02-testflight-owner-action-guide.md) §1.
- **For App Store review:** the first build that has R1–R14, with the same switches as the current iOS workflow. No build is recommended today.

## 5. Readiness estimate

| | 2026-12-28 |
|---|---|
| Public TestFlight link | Blocked by R2, R3, R4, R5 (URL at least), then Apple's beta review |
| App Store submission | Blocked by R2–R8 and the forms. Earliest realistic: after counsel returns the policy and one device UAT round passes. No date is proposed until D-IOS-03, -04, -06, -07 are answered. |
