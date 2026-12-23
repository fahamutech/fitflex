# P6.1 UAT persona matrix

All 18 personas are made by `fitflex-functions/scripts/uat/partner-commercial-uat.mjs` through the real routes, with TEST plans (illustrative prices, not FitFlex prices) and the TEST tax configuration `TZ-UAT`. Money states come from manual "I have paid" notices checked by two TEST finance accounts (the P4 path). One synthetic direct write is made: persona 14's subscription is set to cancelled before payment so that activation fails, then reset so finance can retry.

| # | Persona | Account | Seeded state | What to try | Must NOT happen | Auto check (23 Dec, fitflex_ci_uat_p61) |
|---|---|---|---|---|---|---|
| 1 | Free gym owner | gym_operator, designated billing owner | Free default plan | Preview and request a paid plan; billing details | Charge before FitFlex issues an invoice | Pass |
| 2 | Paid gym owner | gym_operator, designated | TEST plan active, invoice paid | Plan, invoices, downgrade preview | Lose the paid period | Pass |
| 3 | Multi-location owner | gym_operator, 2 gyms, designated at both | Free | One account for both gyms | Purchases while a gym is undecided (TC-P61-02) | Pass |
| 4 | Co-owner without billing authority | gym_operator, same gym as 2 | Read-only | Try to buy; read invoices | Any purchase; a transfer of anything | Pass |
| 5 | Gym staff | gym_staff of 2's gym | — | See what the plan includes | Money, plans, enquiries | Pass |
| 6 | Free trainer | trainer | Free | Plans, billing details | — | Pass |
| 7 | Trainer with add-ons | trainer | TEST plan + active add-on (extra clients) | Stop at period end, keep | Refund, immediate loss | Pass |
| 8 | Free vendor | vendor | Free | Plans | — | Pass |
| 9 | Vendor with extra capacity | vendor | TEST plan (20 products) + capacity add-on ×2 | Usage, capacity | — | Pass |
| 10 | Protected benefits | trainer | Protected TEST plan grant (180 days) | Choose the granted plan | Being sold what is already granted | Pass |
| 11 | Outstanding invoice | trainer | One issued TEST invoice | Pay manually ("I have paid") | Benefits before finance checks | Pass |
| 12 | Account credit | trainer | Overpaid by 5,000 TZS TEST → credit | Read credit | Credit shown as cash or withdrawable | Pass |
| 13 | Unresolved payment | trainer | Notice reported, not checked; open payment enquiry | Duplicate enquiry, escalation | "Failed" for an unknown outcome | Pass |
| 14 | Paid-but-unapplied | trainer | Approved payment, activation failed, case open | Read the state; finance retries activation | Money lost or refunded automatically | Pass |
| 15 | Scheduled cancel | trainer | TEST plan, cancel at period end | Resume | Immediate cancellation, refund | Pass |
| 16 | Finance maker | admin: partner_billing, partner_finance_adjust, partner_billing_verify, partner_finance_view | — | Issue, record, verify, request adjustments, review billing details | Approve own request | Pass |
| 17 | Finance checker | admin: partner_finance_approve, partner_billing_approve, partner_commercial_approve, partner_finance_view | — | Approve others' requests | Make and approve the same request | Pass |
| 18 | Commercial support officer | admin: partner_billing, partner_finance_view, partner_commercial | — | Answer enquiries (finance queue first), billing details | Change a financial record from an enquiry | Pass |
