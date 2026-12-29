# §15 Manual payment pilot and updated P7 readiness matrix (24 Dec 2026, after the closure)

## Manual payment is the pilot method (§15)

- Pilot payments use "I have paid" plus two-person verification by finance.
- Provider checkout stays separately gated: E-08, E-09, E-10 and E-16 must all be met first.
- Amount attestation (`PARTNER_BILLING_PROVIDER_AMOUNT_ATTESTED`) stays off.
- No live provider call has been made.
- No real invoice has been issued and no real payment accepted.

## Readiness matrix

| Area | Engineering (RC) | Closure change | Open before use | Stage blocked |
|---|---|---|---|---|
| OD-1 account-wide entitlements, conservative rule | Done | Mobile + portal show eligible and excluded gyms, usage-only vs account-wide, scope before confirm | Designations (E-24) | P7.4 for multi-owner gyms |
| L-1 authority before approval | Done (closure PR) | Setup approval refused without authority; collection still allowed | — | — |
| L-2 authority inside the transaction | Done (closure PR) | Shared and exclusive gym locks; re-check under lock for subscriptions, add-ons and overage approval | — | — |
| L-3 idempotent filing | Done (closure PR) | Recovery route, needs-filing list, no duplicate requests, issued invoices unchanged | Tax configurations (E-07) | P7.4 |
| Response contract | Done (closure PR) | Allow-lists per family, strict in CI, withhold in production; two pre-existing leaks closed (`submittedBy`, `raisedBy`) | — | — |
| Support targets | Done (closure PR), defaults only | Owner targets approved; business-hours and ordinary-enquiry targets are a recorded configuration gap (doc 10 §0) | People (E-18/E-19); holiday calendar | P7.3 |
| UAT environment | Tooling ready | Per-module instances; p70 plan (port base 4350) | Operator setup; testers (E-22) | P7.3 |
| Android UAT APK | Workflow ready | — | Secret, variables, branch (doc 11 §3) | P7.3 |
| iOS UAT | Script ready; D-P70-01 fixed | Full plist validation; safe stop in app | App ID, devices, profile, plist (doc 11 §4) | P7.3 |
| Human UAT | 0 cases run | 7 P7.0 cases added | Testers, devices | P7.3 |
| Kiswahili / currency | Pack ready | New keys are placeholders; currency option C (TSh display; partner centre corrected) | Native reviewer (E-20) | P7.3 (Swahili partners) |
| Observation | Built, dormant | Checklist (doc 13) | E-12, E-14, E-17, privacy, retention, roles | P7.1 |
| Ownership assessment | Procedure ready | Approval record and checklist (doc 14) | Data-owner authorisation | P7.4 for affected gyms |
| Legal, tax, provider | Packs ready (doc 15) | — | E-01..E-10 | P7.3/P7.4 |

**Not production-ready.** Internal development and synthetic tests passing does not make it so.

Standing reminders:
- trainer and vendor settlement is manual;
- legal texts are drafts pending Tanzanian counsel;
- every partner switch is off in production;
- AzamPay is sandbox only;
- Swahili is placeholder text;
- KEK, fingerprint key and alert routing are unset.
