# P6.1 UAT checklists, defect register, sign-off and evidence

## 1. Portal ↔ mobile parity checklist

Mark each row for both surfaces: Same / Differs (defect id) / Not on this surface by design.

| Area | Portal | Mobile |
|---|---|---|
| Overview: plan, money strip, TEST banner, notices | ☐ | ☐ |
| Billing-owner notices (billed to another owner / not designated) | ☐ | ☐ |
| Plan catalogue, comparison, preview, request, withdraw | ☐ | ☐ |
| Downgrade / cancel at period end / resume | ☐ | ☐ |
| What your plan includes (with origin) | ☐ | ☐ |
| Add-ons: offers, preview, order, held list, stop/keep | ☐ | ☐ |
| Invoices: filter, detail, PDF (TEST) | ☐ | ☐ |
| Payments: states, "I have paid", unknown outcome wording | ☐ | ☐ |
| Account credit (not cash) | ☐ | ☐ |
| Usage: allowances, packs, unlimited | ☐ | ☐ |
| Billing details card (four states, correction reason) | ☐ | ☐ |
| Enquiries: categories, duplicate, limits, replies shown as FitFlex | ☐ | ☐ |
| Terms (draft pending counsel; no acceptance required) | ☐ | ☐ |
| Kiswahili toggle shows placeholders, not machine translation | ☐ | ☐ |
| Finance: Revenue → Billing details, Partner enquiries (queue) | ☐ | n/a (portal only) |

## 2. Financial reconciliation checklist (per session, finance tester)

| # | Check | Result |
|---|---|---|
| F-1 | For every persona invoice, total = lines + TEST tax; paid + credited + balance = total | ☐ |
| F-2 | Persona 12: credit = amount paid − invoice total; credit is not cash; no withdrawal path | ☐ |
| F-3 | Persona 14: an open paid-not-applied case; money kept; no automatic refund; retry activation closes it once | ☐ |
| F-4 | Persona 13: notice "reported", not counted until two people check it | ☐ |
| F-5 | No invoice was issued without a person, except with the auto-issue switch on (TC-P61-10), and then only standard self-service ones | ☐ |
| F-6 | Every approval has a different maker and checker | ☐ |
| F-7 | Enquiries changed no financial record (compare totals before and after) | ☐ |
| F-8 | Billing-details approval changed no tax setting by itself (a pending request only) | ☐ |
| F-9 | Setting or changing a gym's billing owner moved no subscription, invoice, credit or add-on | ☐ |
| F-10 | Payout and settlement figures for the seeded gyms are unchanged | ☐ |

## 3. Android / iOS device checklist (only when the owner unlocks a device build)

| # | Check | Android | iOS |
|---|---|---|---|
| D-1 | The app is the UAT app (UAT ribbon, separate install) and reaches only the UAT backend | ☐ | ☐ |
| D-2 | Plans & billing opens from the owner, trainer and vendor menus | ☐ | ☐ |
| D-3 | Small screen: no overflow on plan cards, preview, invoice detail, billing details form | ☐ | ☐ |
| D-4 | Keyboard does not hide the billing details send button | ☐ | ☐ |
| D-5 | Back navigation keeps the selected tab | ☐ | ☐ |
| D-6 | Offline: retry message, nothing sent twice | ☐ | ☐ |
| D-7 | Kiswahili toggle: placeholders fit or wrap | ☐ | ☐ |
| D-8 | Push payment (provider) is **not** testable: mocked only | n/a | n/a |

## 4. Defect register

Also kept as `06-defect-register.csv`.

| ID | Date | Tester | Persona | TC | Surface | Severity (Critical/High/Medium/Low) | Summary | Steps | Expected | Actual | Evidence | Status | Owner decision |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| | | | | | | | | | | | | | |

Severity:
- **Critical**: money wrong, data of another partner shown, or a charge without a person.
- **High**: a journey cannot be completed, or wording that misleads about money.
- **Medium**: a workaround exists.
- **Low**: cosmetic.

## 5. Evidence requirements

- One screenshot per test case at the expected result, with the persona number and TEST banner visible. Never a token, URL with a token, or a person's real data.
- For money cases, also record the invoice number and totals, or the admin reconciliation screen.
- For refusals, the refusal wording and the fact that nothing changed (list before and after).
- Device cases: device model, OS version, app build manifest (commit, switches).
- Store evidence in the UAT evidence folder outside the repository unless the owner asks for it in the repository; nothing secret in it.

## 6. Sign-off template

| | |
|---|---|
| UAT window | ____ to ____ |
| Builds | functions ____ · portal ____ · mobile ____ (release-candidate commits) |
| Environment | database ____ (isolated), switches as in `00` §3 |
| Results | Pass __ · Fail __ · Blocked __ · Gated __ (of 91 cases) |
| Open defects | Critical __ · High __ · Medium __ · Low __ |
| Gated items accepted | Device ☐ · Provider ☐ · Counsel ☐ · Kiswahili ☐ |
| Financial reconciliation | Signed by finance tester ☐ |
| Decision | ☐ Accept for P7 planning ☐ Accept with conditions ☐ Reject |
| Conditions | |
| Owner | name ____ date ____ |

Sign-off does **not** authorise main promotion, deployment, production switches or production migrations. Each of those needs its own go-ahead.
