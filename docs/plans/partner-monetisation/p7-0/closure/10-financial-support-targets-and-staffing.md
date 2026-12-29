# §6 Financial support: targets, escalation at the caps, staffing

## 0. Owner-approved targets (24 Dec 2026) and configuration gap

Approved initial **internal response** targets. They are not resolution times and are never published externally:

| Class | Approved target | Can the build express it exactly? |
|---|---|---|
| Potentially unauthorised charge | 2 business hours | **No.** `<n>h` counts elapsed hours, not business hours |
| Duplicate charge | 4 business hours | **No** (same reason) |
| Paid but unapplied | 4 business hours | **No** (same reason) |
| Standard financial enquiry | 1 working day | **Yes** (default `1d`) |
| Ordinary commercial enquiry | 2 working days | **No.** One "standard" class covers every non-priority enquiry, so financial and ordinary cannot have different targets |

**Decision applied (owner §5):** the implementation is kept as is, and there is no SLA engine:
- every class keeps the one-working-day default;
- none of the `PARTNER_ENQUIRY_TARGET_*` variables is set;
- priority cases are still listed first.

**Configuration gap, recorded:**
1. Business-hours counting: configurable opening hours, with hour targets counted only inside them.
2. A separate target for ordinary (non-financial) enquiries.
3. An approved annual holiday calendar, including the applicable Zanzibar holidays. `PARTNER_SUPPORT_HOLIDAYS` accepts dates, but **no dates are entered or invented**; finance supplies the approved list.

Until the gap is closed, the support routine treats the approved figures as working guidance. Staff answer the three priority classes first, the same business day.

**Owner acceptance (30 Dec 2026, Final Integration §9):** the one-working-day default and the priority queue are accepted for the pilot. The approved targets are monitored **manually**. There is no SLA engine.

**Post-pilot backlog item P7-BL-SLA-01:** business-hours SLA support covering items 1–3 of the configuration gap above. It is not scheduled and not authorised for build. It needs an owner decision after the pilot, and the holiday list must come from finance.

## 1. Targets (built, configurable, internal)

Owner decision (24 Dec 2026): **one working day** is the initial target for a financial enquiry. The higher-priority classes get their own targets, which are configurable. Their values are an owner decision: until set, they equal the standard target. No faster figure has been assumed.

| Class | How a case gets it | Configuration (backend env) | Default |
|---|---|---|---|
| Standard | Everything else | `PARTNER_ENQUIRY_TARGET_STANDARD` | `1d` (one working day) |
| Duplicate charge | Set by FitFlex staff only (no partner category says it) | `PARTNER_ENQUIRY_TARGET_DUPLICATE_CHARGE` | standard |
| Possibly unauthorised charge | Suggested by category `unrecognised_payment`, or set by staff | `PARTNER_ENQUIRY_TARGET_UNAUTHORISED_CHARGE` | standard |
| Paid, not applied | Suggested by category `payment_not_confirmed`, or set by staff | `PARTNER_ENQUIRY_TARGET_PAID_NOT_APPLIED` | standard |

- Format: `<n>d` (working days) or `<n>h` (elapsed hours). Invalid values fall back to the default.
- Working days are Monday to Friday, Africa/Dar_es_Salaam. Public holidays are **not** built in: list them in `PARTNER_SUPPORT_HOLIDAYS` (`YYYY-MM-DD,…`). Finance supplies the list; none is assumed.
- The target counts from when the enquiry was opened. FitFlex's first reply meets it.
- States: due, overdue, met, missed, closed without a reply.
- **Internal only.** Targets and classes appear only in Admin → Revenue → Partner enquiries. Partner screens and the partner API do not show them. They are not a contractual service level and are not stated in any partner text. Nothing is notified to anyone.
- Staff (`partner_billing`) change the class with a reason. The change is kept in the billing event history (`billing_enquiry_priority_set`, from → to, reason, who, when). Readers (`partner_finance_view`) see it but cannot change it.
- Queue order: open priority cases first, then open finance cases, then the rest.

Evidence:
- backend spec "P7.0 closure §6" in `partner-centre.specs.mjs`;
- portal real-backend e2e (finance raises a case to "Duplicate charge"; the partner's thread does not show it).

## 2. Escalation and history at the caps (unchanged, confirmed)

- The open-enquiry caps (`PARTNER_ENQUIRY_MAX_OPEN`, `PARTNER_ENQUIRY_MAX_OPEN_FINANCIAL`) and the P7.0 escalation are untouched: at the financial cap, a discrepancy naming the partner's own record is accepted as an escalation; anything else is pointed to the open cases.
- History stays readable (closed cases included), and follow-ups on open cases are allowed.
- A class change never closes, merges or deletes a case.

## 3. Staffing matrix (prepared; names are the owner's to fill)

Every row is a role, not a person. FitFlex staff only, with admin scopes from the P6.1 persona matrix. The same person must never be both maker and checker on one request (the server enforces it).

| Role | Scopes | Covers | Minimum people | Cover when absent | Named person (owner) | Trained on |
|---|---|---|---|---|---|---|
| Support officer (first line) | `partner_billing`, `partner_finance_view`, `partner_commercial` | Reads the queue each working day, replies, sets the class, closes duplicates | 1 + 1 cover | Finance maker | — | P7.0 doc 01 §3.2; this doc |
| Finance maker | `partner_billing`, `partner_finance_adjust`, `partner_billing_verify`, `partner_finance_view` | Priority classes; records or verifies payments, files credits, retries, adjustments (two-person) | 1 | Support officer reads; money waits | — | P5c runbook; P6.1 runbook §5 |
| Finance checker | `partner_finance_approve`, `partner_billing_approve`, `partner_commercial_approve` | Approves the maker's requests | 1 (different person) | None: requests wait | — | Same |
| Escalation owner | owner or delegate | Overdue priority cases; disputes about authority (billing-owner designation) | 1 | Owner | Owner | doc 05 |
| Tax filing (L-3) | `partner_commercial` (maker) + checker | Files a requested tax configuration from a setup; recovers missed filings (`needs_filing`) | the maker / checker above | — | — | P7.0 closure L-3 note |

Daily routine (each working day):
1. Open Revenue → Partner enquiries (Open). Priority cases are on top.
2. Any **overdue** case goes to the escalation owner the same day.
3. Classify new cases; record the reason.
4. Act on money only through the two-person requests, never from the enquiry.
5. Check Setups → "needs filing" (L-3). File or link each one.

This matrix is register items **E-18 / E-19**: still open until the owner names the people.
