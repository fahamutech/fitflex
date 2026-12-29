# IOS · 09 — Owner decision register

Decisions given in the brief apply as written. Open decisions list a recommendation; nothing is assumed approved. The status column describes the work, not acceptance.

## 1. Decisions given (brief of 2026-12-28)

| ID | Decision (as given) | Applied in | Status |
|---|---|---|---|
| D-IOS-A | Public external TestFlight link is the immediate iPhone channel | [02](02-testflight-owner-action-guide.md) | Guide written; nothing done in App Store Connect |
| D-IOS-B | Permanent acquisition gateway, preferred route `/join` | [03](03-acquisition-gateway-architecture.md) | Built on branches |
| D-IOS-C | Attribution and conversion monitoring | [04](04-attribution-and-event-catalogue.md), [05](05-growth-dashboard-requirements.md) | Built on branches, dormant |
| D-IOS-D | App Store approval pursued in parallel | [06](06-app-store-compliance-matrix.md)–[13](13-app-store-submission-checklist.md) | Assessed; remediation open |
| D-IOS-E | No personalised invitations, no App Store Connect API integration | — | Respected |
| D-IOS-F | Never collect Apple IDs, passwords or codes | `/join` copy says so | Respected |
| D-IOS-G | No sign-up step before the store link | `/join` | Respected |
| D-IOS-H | Group name "FitFlex Africa – Early Access 2027" | [02](02-testflight-owner-action-guide.md) §3 | In guide |

## 2. Defaults applied without asking (reversible)

| ID | Default | Why | To reverse |
|---|---|---|---|
| D-IOS-01 | `/join` is on `www.fitflex.africa` (website repo), not the portal | Existing site, real domain, link previews | Move the page; links would change, so decide before printing |
| D-IOS-02 | Build expiry is tracked from a date an admin types, with the existing ops email | Simpler than an Apple API key | Add API integration later |
| D-IOS-11 | New admin scope `growth`; super-admins have it | Follows existing scope pattern | Rename or fold into `analytics` |
| D-IOS-12 | Public link tester limit starts at 1,000 | Controlled first cohort | Any value 1–10,000 in App Store Connect |

## 3. Open decisions

| ID | Decision | Options | Recommendation | Blocks |
|---|---|---|---|---|
| D-IOS-03 | First App Store release scope | As [07](07-release-scope.md) §2 / wider / narrower | As proposed | Submission |
| D-IOS-04 | iPad in the first release | iPhone-only / iPhone + iPad | iPhone-only: no iPad testing or screenshots needed. Must be set before the first App Store release; it cannot be removed afterwards. | R13, screenshots |
| D-IOS-05 | The one support email and WhatsApp number | `support@fitflex.africa` + `+255 722 710 695` (website) / the app's values | Website values, if those inboxes are monitored | Listing, app, policy |
| D-IOS-06 | Paid digital programmes on iPhone | Apple in-app purchase / free on iPhone / not offered on iPhone | Decide before Programmes P3; does not block this release | Programmes P3 |
| D-IOS-07 | Payment state for external testers and for release | (a) AzamPay live, real money (b) staff-approved manual payment (c) stay in sandbox | (a) or (b). (c) cannot be described truthfully to Apple or to customers. Commercial decision. | Beta review, submission, revenue figures |
| D-IOS-08 | Privacy policy: who approves the text, and add two sentences on campaign counting and the optional source question | Counsel / owner interim sign-off | Send the counsel pack (prepared 2026-10-18, not sent) | C-04 |
| D-IOS-09 | Partner and referral codes | Free text agreed per campaign / a registry tied to partner records | Free text for the first campaigns; registry when partners are paid on results | Partner-type reporting |
| D-IOS-10 | App analytics SDK (first launch, crashes) | None / Firebase Analytics + Crashlytics | None for first release | Event 11 |
| D-IOS-13 | App Store name | "FitFlex Africa" / "FitFlex" / "Fitflex Af" (Play) | "FitFlex Africa", and align Play | Listing |
| D-IOS-14 | Storefronts | Tanzania only / East Africa / all | Tanzania only at first | Listing |
| D-IOS-15 | What to do with posts that already say "App Store" | Edit / delete / leave | Edit or delete before Apple review | C-28 |
| D-IOS-16 | Update social rules, DM replies and the Flexi knowledge line once the public link is live | — | Yes, at gate G5 | Marketing |
| D-IOS-17 | Timeframe promised for an in-app deletion request | 30 days / other | 30 days, confirmed with counsel; it also belongs in the privacy policy | R7 |
| D-IOS-18 | Trainers who have ever had a booking: deletion is refused today and cannot be completed | Anonymise the profile and keep bookings / keep refusing | Anonymise and keep bookings | R7 |
| D-IOS-19 | Gym owner asks to delete | FitFlex closes the gym / wait for a transfer | Contact the owner, close the listing if nobody takes over in the window, then delete | R7 |
| D-IOS-20 | Staff accounts | Self-delete in the app / "ask your employer" | Self-delete, if a test shows the business's records survive | R7 |
| D-IOS-21 | Admin permission for reading reported conversations and hiding product reviews | `social` only / also `shop` | Owner's call; today `social` | R8 switch-on |
| D-IOS-22 | A vendor's account deletion leaves customers' enquiry threads (existing behaviour) | Delete them / keep | Delete them | Privacy; not changed |
| D-IOS-23 | Response time stated to people who report content, and who checks the queue daily | 24 hours / none stated | 24 hours, with a named person | R8 copy |
| D-IOS-24 | Offensive-word filter (Apple 1.2): behaviour and who supplies the Swahili and English list | Reject on submit / hold as flagged | Reject on submit | R8-D, not built |
| D-IOS-25 | Closing a reported thread does not hide messages or stop replies; no block between a member and a trainer or vendor | Build hide and block / defer and explain to Apple | Build before App Store review | R8 |

## 4. Approval gates (each needs an explicit go-ahead in chat; approval does not carry over)

| Gate | Action |
|---|---|
| G1 | Merge the four PRs into `release-candidate`; merge the website PR (publishes `/join`) |
| G2 | Submit a build for Beta App Review |
| G3 | Enable the public TestFlight link |
| G4 | Put the link behind `/join` (portal or `site.config.json`) |
| G5 | Promote `/join` in campaigns, after the device run passes |
| G6 | Promote RC → `main` and switch on `ACQUISITION_GATEWAY` in production |
| G7 | Submit to App Store review |
| G8 | Release on the App Store and switch `/join` to `app_store` |
| G9 | Send the tester messages in [14](14-testflight-to-app-store-migration.md) |
