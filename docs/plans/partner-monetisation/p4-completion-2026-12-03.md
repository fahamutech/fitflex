# Partner Monetisation — P4 Completion Report (Billing, Invoicing and Subscription Lifecycle)

Date: 2026-12-03

**State: P2 and P3 are merged into `release-candidate`. P4 is built and tested in two local worktrees and is NOT committed: no P4 pull request exists. Nothing is on `main`, nothing is deployed, no flag is set, and no production database or server was touched. No partner was charged, invoiced or restricted.**

Labels used below: **[BUILT]** implemented in P4 · **[TEST-ONLY]** configuration or data that exists only in isolated test databases · **[FUTURE]** proposed, not built.

---

## 1. P2 / P3 merge status and CI evidence

| PR | Contents | Merged into release-candidate | CI before merge |
|---|---|---|---|
| fitflex-functions#395 | P2 backend | 6f248f2 | Backend tests pass |
| fitflex-portal#266 | P2 portal + CI job | 1342795 | 6 of 6 checks pass |
| fitflex-functions#397 | P3 backend | b870312 | Backend tests pass |
| fitflex-portal#269 | P3 portal | cf9d448 | 6 of 6 checks pass |

Merged in the documented order. CI on `release-candidate` after the last merge of each repo: success (functions b870312, portal cf9d448).

Checks made before each merge:

- **Latest CI:** read immediately before every merge.
- **Final diff:** file lists compared with the reported scope; no unrelated file.
- **Migration ids:** `20270221090000` and `20270222090000` were unused on release-candidate and on main.
- **Compatibility:** each portal branch ran its commercial job against the backend branch of the same name.
- **Credentials:** added lines scanned; only CI-only test values (a local Postgres password and a test signing secret in the workflow).
- **Reconciliation:** release-candidate moved three times under these branches (other sessions' portal#267, portal#268, functions#396). Each time I merged it in, resolved conflicts by keeping both sides (three portal files), re-ran the affected tests (71 backend specs for functions#396) and waited for CI again.

**The commercial CI job no longer skips.** If the backend under test has no commercial routes the job now fails with an error naming the fix. Its log prints the backend branch and commit it ran against. On portal#266 it ran against `feat/partner-commercial-p2-1130`; on portal#269 against `feat/partner-commercial-p3-1201`.

One run on portal release-candidate (1342795) shows "cancelled": it was superseded by the next push (cf9d448), which passed.

---

## 2. Tracked backlog (your section 2)

`docs/plans/partner-monetisation/backlog-2026-12-01.md`: 23 rows. BL-1 to BL-10 are your ten items; BL-11 to BL-13 hold the standing rules (separate consumption ledger, matrix before publication, planned stays planned); BL-14 to BL-23 are new from P4. The file is in the parent repo's `docs/plans`, which is not committed to git; say if you want it committed.

Nothing in P4 reads the shadow tables. No cap was raised. No simulation plan was priced or sold (refused in the service; tested).

---

## 3. P4 implementation summary [BUILT]

- **Charge ledger** with a unique, deterministic source key per obligation. Sources: subscription activation, renewal, approved one-time charge, approved debit adjustment.
- **Commercial arrangements are weighed before any charge**: commitment, then exemption, then the single best discount; conflicts hold the charge.
- **Invoices**: draft and preview, issue with a sequential number taken under a lock, part paid, paid, void, credit notes, balances, PDF, history. Immutable once issued (database trigger).
- **Tax configuration**: versioned, approved, per jurisdiction; inclusive or exclusive; four rounding rules; line or invoice level. No rate is assumed.
- **Payment notices**: recorded, verified by a second person, approved by a third, through the existing `adminPaymentService.decide` as the isolated product `PARTNER_BILLING`.
- **Allocation and reconciliation**: exact, partial, overpayment, duplicate reference, void / lapsed / already-paid invoice, reversal, failed verification.
- **Activation exactly once**, in the payment's transaction; a failure keeps every financial record and can be retried.
- **Subscription lifecycle**: seven stored states, explicit transitions, trial, renewal, early renewal, grace, cancellation, resume, scheduled downgrade, upgrade after payment, return to the default plan.
- **Scheduled run**: hourly job, idempotent, safe under repetition, concurrency, missed schedules and restarts.
- **Credits, adjustments, refund requests**: recorded with two-person approval. Nothing is disbursed.
- **Revenue section** in the Commercial Management Centre: eleven areas, six new permissions.
- **Notifications**: ten templates prepared as rows; none is sent.
- **Partner API contract** (own invoices, PDF, payment notice) for portal and app. No partner screen.
- **Agreement record**: version and references per subscription.

Not built, as instructed: live charging, real invoices, AzamPay changes, automated collection, recurring mandates, add-on purchases, usage charging, refund disbursement, any change to commissions, settlements or payouts, any live restriction.

---

## 4. Financial architecture

```
partner / staff ──► payment notice ──► verify (person A) ──► approve (person B)
                          │                                        │
                          ▼                                        ▼
                 PaymentRequest (PARTNER_BILLING) ──► adminPaymentService.decide
                                                              │  one transaction
                              ┌───────────────────────────────┼─────────────────────────┐
                              ▼                               ▼                         ▼
                       allocation rows                 invoice settled          account credit
                                                              │
                                                              ▼ (savepoint)
                                                  subscription activated / renewed (once)

plan + price version ─► charge (weighed against arrangements) ─► draft invoice ─► issued (numbered)
financial request (maker) ─► decision (different person) ─► void | credit note | credit | reversal | refund request
```

Three independent layers, each with its own switch: commercial configuration (P2), observation (P3, capped at shadow), billing (P4). A paid subscription changes which plan the resolver reports; it does not switch enforcement on.

**The test ceiling.** Every financial table has `"isTest" = true` as a database check. A real invoice cannot be stored until a later migration lifts it on your authorisation (backlog BL-21).

---

## 5. Data model

Entity-relationship diagram and the full table list (contents, uniqueness, retention): `fitflex-functions/docs/partner-billing-api.md` §3.

| Evaluated in your list | Built as |
|---|---|
| PartnerCharge | `PartnerCharge` |
| PartnerInvoice / Line / NumberCounter | `PartnerInvoice`, `PartnerInvoiceLine`, `PartnerInvoiceNumberCounter` |
| PartnerPaymentNotice / Allocation | `PartnerPaymentNotice`, `PartnerPaymentAllocation` |
| PartnerCreditNote | `PartnerCreditNote` |
| PartnerFinancialAdjustment | `PartnerFinancialAdjustment` |
| PartnerBillingEvent | `PartnerBillingEvent` |
| PartnerBillingPolicyVersion | `PartnerBillingPolicyVersion` |
| (added) | `PartnerFinancialRequest` (maker-checker), `PartnerTaxPolicyVersion`, `PartnerPlanPrice` (per period), `PartnerCreditEntry` (account-credit ledger), `PartnerBillingNotification`, `PartnerSubscriptionAgreement` |

Every record you asked to be retained is on the charge and its invoice line: billing account, commercial source, plan and price version, billing period, quantity, unit price, discount, tax treatment and rate, currency, net and gross, effective dates, the approving request, payment references, reconciliation status.

Money is integer shillings calculated in `BigInt`. No floating-point value becomes an amount. The database checks `net + tax = gross` on every charge.

---

## 6. Charge and invoice lifecycles

State diagrams: `docs/partner-billing-api.md` §4 (charge), §5 (invoice), §6 (payment notice).

| Charge | Invoice | Payment notice |
|---|---|---|
| pending → invoiced | draft → issued | submitted → verified → approved |
| waived (exemption, commitment, full discount, free plan) | issued → partially paid → paid | submitted / verified → rejected |
| held (conflict) → pending by approval | issued → void (nothing settled) | submitted → withdrawn |
| pending / held → cancelled by approval | paid → issued by an approved reversal | approved → reversed |

How overlapping arrangements resolve: a commitment that already gives the plan → no charge and the sale is refused; an exemption → no charge; several discounts → the highest one, once; unresolved conflicts → held for an approved release.

---

## 7. Subscription state-transition matrix

| From ↓ / To → | trialing | payment_pending | active | past_due | grace | cancelled | expired |
|---|---|---|---|---|---|---|---|
| **trialing** | | | paid plan replaces it | | | at trial end if cancelled; replaced | trial ended unpaid |
| **payment_pending** | | | verified payment | | | withdrawn; invoice voided | invoice lapsed |
| **active** | | | renewal paid | period ended unpaid (if a past-due window is set) | period ended unpaid | cancellation at period end; replaced by upgrade | nothing to renew |
| **past_due** | | | renewal paid | | window ended | by approved request | |
| **grace** | | | renewal paid | | | | grace ended unpaid |
| **cancelled** / **expired** | final | | | | | | |

Empty cells are refused. "Scheduled change" is shown for an active or trial subscription with a cancellation or lower plan booked; it is not a stored state.

Monthly renewal for the 29th, 30th and 31st: the start day is kept as an anchor. A plan that starts on 31 January renews on 28 February (29 in a leap year) and on 31 March. Timezone: Africa/Dar_es_Salaam.

---

## 8. Financial permissions matrix

| Action | finance view | billing admin | verify | approve payment | adjust | approve adjustment | commercial maker | commercial approver | audit |
|---|---|---|---|---|---|---|---|---|---|
| Read revenue screens | Yes | Yes | Yes | Yes | Yes | Yes | requests and configuration only | requests and configuration only | history only |
| Subscriptions, draft / issue invoice, apply credit, run lifecycle | | Yes | | | | | | | |
| Record a payment notice, verify | | | Yes | | | | | | |
| Approve / reject a payment | | | | Yes | | | | | |
| Ask for void, credit note, credit, refund request, reversal, one-time charge | | | | | Yes | | | | |
| Decide those | | | | | | Yes | | | |
| Ask for billing policy, tax configuration, price, trial extension | | | | | | | Yes | | |
| Decide those | | | | | | | | Yes | |

Scopes: `partner_finance_view`, `partner_billing`, `partner_billing_verify`, `partner_billing_approve`, `partner_finance_adjust`, `partner_finance_approve` (new); `partner_commercial`, `partner_commercial_approve`, `audit` (existing).

No scope, and no super-admin, can: decide their own request; verify a notice they recorded; approve a payment they recorded or verified. Each rule is enforced in the service and by a database check. A reason is mandatory. Direct API calls go through the same guards: the generic payment routes refuse partner billing requests (`use_partner_billing`).

---

## 9. Files

**Backend — worktree `.wt-fn-partner-commercial-p3-1201`, branch `feat/partner-billing-p4-1201` (uncommitted)**

Created (8, about 3,700 lines): `db/migrations/20270223090000-partner-billing.cjs`, `src/shared/partner-billing.mjs`, `src/services/partner-billing-service.mjs`, `src/services/partner-billing-lifecycle.mjs`, `src/shared/partner-invoice-pdf.mjs`, `functions/partner-billing.mjs`, `specs/partner-billing.specs.mjs`, `docs/partner-billing-api.md`.

Modified (11, +90 −12): `src/services/admin-payment-service.mjs`, `src/shared/payment-product.mjs`, `src/services/finance-service.mjs`, `src/services/subscription-service.mjs`, `src/services/admin-member-service.mjs`, `src/infra/knex-store.mjs`, `src/bootstrap/services.mjs`, `src/shared/feature-flags.mjs`, `src/services/portal-user-service.mjs`, and two earlier specs (`partner-commercial`, `partner-shadow`) whose "no billing table exists" assertion became "no billing row exists for these partners, and no usage table exists".

**Portal — worktree `.wt-portal-partner-commercial-p2-1130`, branch `feat/partner-billing-p4-1201` (uncommitted)**

Created (4): `src/components/commercial/sections-revenue.tsx`, `src/lib/partner-billing.ts`, `src/lib/i18n-partner-billing.ts`, `tests/e2e/partner-billing.spec.ts`.

Modified (9): `src/components/commercial-centre.tsx`, `src/components/Shell.tsx`, `src/lib/flags.ts`, `src/lib/i18n.ts`, `app/admin/users/page.tsx`, `playwright.config.ts`, `playwright.partner-commercial.config.ts`, `tests/e2e/helpers/partner-commercial-setup.ts`, `tests/e2e/partner-commercial.spec.ts`.

No mobile file changed. No CI workflow changed in P4 (the existing commercial job runs the new revenue tests, because the portal branch and the backend branch share a name).

---

## 10. Migration

`20270223090000-partner-billing.cjs`. Additive: 16 new tables, columns on three existing tables, one widened status check, triggers.

- `PartnerSubscription`: + `payment_pending` status and seven columns. `PartnerBillingAccount`: + `trialUsedAt`, `taxJurisdiction`. `PaymentRequest`: + `partnerNoticeId` with a unique partial index.
- **Nothing is seeded**: no policy, no tax configuration, no price. With no approved billing policy the engine refuses to work.
- Applied, rolled back and re-applied on an isolated database.
- `down` drops the tables and must never be run where real financial records exist.

---

## 11. API

`fitflex-functions/docs/partner-billing-api.md`: switches, permissions, data model, charges, invoices, tax, payment notices, lifecycle, notifications, 37 admin routes and 5 partner routes, request kinds and payloads, rule-6 changes, roll-back.

---

## 12. Payment integration changes and rule-6 review

**These need your explicit review before any commit.**

| File | Lines | What changed |
|---|---|---|
| `src/shared/payment-product.mjs` | +5 | New product type `PARTNER_BILLING`; a request with `partnerNoticeId` is identified before anything else |
| `src/services/admin-payment-service.mjs` | +25 −3 | Two new injected functions, reached only by a request with `partnerNoticeId`; `decide` accepts `channel`; the generic decide, update, verify, change-request, cancel and confirm paths answer `409 use_partner_billing` for such a request; nothing is applied to a member plan for it |
| `src/services/finance-service.mjs` | +1 | Partner billing requests are left out of member income |
| `src/services/subscription-service.mjs` | 2 lines | A partner's own "pending payments" (trainer passes; `/me` status) leave out partner billing requests |
| `src/services/admin-member-service.mjs` | 2 lines | The admin member view's payments leave them out |
| `src/infra/knex-store.mjs` | 1 line | `partnerNoticeId` added to the known `PaymentRequest` columns |

Why these and no fewer: `PaymentRequest.memberId` is mandatory, so a partner's billing request carries the partner's user id. Without the four small exclusions it would have appeared as a pending member payment in the partner's app and as member income in finance.

Not changed: AzamPay code and routes, `payerGuard`, refund services, held payments, settlement and payout code, check-in, `src/auth/*`, every existing endpoint signature. AzamPay does not list `PARTNER_BILLING` among payable products for any role (tested). A provider-confirmed (`automated`) decision is refused for these requests.

Regression evidence: every existing payment spec is in the full backend run (section 18).

---

## 13. Invoice PDF examples

`docs/plans/partner-monetisation/invoice-examples/` [TEST-ONLY]:

| File | Shows |
|---|---|
| `1-invoice-paid-with-credit-note.pdf` | TEST-INV-2026-000001, paid, 18% test tax, a credit note listed |
| `2-invoice-draft-preview.pdf` | A draft: no number, marked preview |
| `3-invoice-void.pdf` | TEST-INV-2026-000002, void, VOID watermark |

Each page carries the black notice bar "TEST DOCUMENT. Not a tax invoice. Not a valid fiscal receipt. No payment is due.", a diagonal watermark, the tax configuration marked test, and a footer saying the tax treatment has not been approved by an accountant or legal adviser. Labels are English only.

---

## 14. Revenue section screenshots

`docs/plans/partner-monetisation/screens/` (numbering continues from P3):

| # | Screen |
|---|---|
| 20, 21 | Financial approvals: the maker's own request (no approve button); the checker's view |
| 22, 23 | New subscription form; subscriptions list ("Awaiting payment") |
| 24, 25 | Invoice draft preview; invoice issued with its number |
| 26, 27, 28 | Payment notice form; "you recorded this: someone else verifies it"; verified |
| 29, 30 | Invoice paid; subscription active |
| 31, 32 | Credit note request; credits and adjustments |
| 33 | Revenue overview (invoiced, collected, outstanding, actual revenue zero, switches) |
| 34 | Reconciliation and allocations |
| 35, 36, 37, 38 | Charges; receivables and ageing; history; reports and exports |
| 39 | Phone width |

The eleven areas you listed map to the tabs: Overview, Charges, Invoices, Payment notices, Reconciliation (allocations), Subscriptions, Credits and adjustments, Receivables, Financial approvals, History, Reports. Filters: partner type, status and date range on every list; partner, billing account, plan version, cohort and billing period are supported by the API and not yet offered in the screens (limitation L-4).

---

## 15. Manual payment verification demonstration

From the browser test "manual payment" (real backend, test accounts), in order:

1. **Payment Recorder** records a notice: TZS 17,700, bank transfer, a reference, a slip reference. The invoice stays "Issued"; the subscription stays "Awaiting payment".
2. The same reference typed again in lower case is refused: "already on another payment notice".
3. The recorder sees "You recorded this: someone else verifies it" and no Verify button.
4. **Billing Admin** has no Verify button (not a verifier).
5. **Finance Checker** verifies. They also hold the approve permission and still see "someone else approves it", with no Approve button.
6. **Payment Approver** approves. The invoice shows Paid, balance TZS 0; the subscription shows Active.

Three people, three steps, one transaction at the end. Screens 26 to 30.

---

## 16. Reconciliation examples (from the automated tests) [TEST-ONLY]

Invoice of TZS 41,300 (TZS 35,000 + 18% test tax):

| Payment | Result |
|---|---|
| 20,000 | Part paid; balance 21,300; subscription not activated |
| Same reference again | Refused at submission |
| 21,300 rejected with a reason | Nothing changes; the reference is free again |
| 30,000 | Invoice takes 21,300 → paid, subscription active; 8,700 becomes account credit |
| 5,000 more, invoice already paid | All 5,000 to account credit, flagged "invoice already paid" |
| Totals | Allocated 20,000 + 21,300 + 8,700 = 50,000 approved; invoice paid 41,300 = its allocations |

Other cases tested: payment against a void invoice (held as credit, flagged); against a lapsed invoice (a partner is refused; staff may record it; held as credit); reversal (opposite rows, invoice back to issued, credit removed, subscription left for a person); four people approving the same payment at once (one succeeds, three refused, one allocation, one activation).

---

## 17. Financial adjustment and lifecycle demonstrations [TEST-ONLY]

**Adjustments**

- **Void:** asked by one person, approved by another. The invoice keeps its number and amounts and becomes void; its charge is cancelled; the unpaid subscription request ends. A paid invoice cannot be voided (`invoice_has_payments`).
- **Credit note:** TZS 11,800 against a paid TZS 41,300 invoice → number `TEST-CN-…`, tax part 1,800 in proportion, invoice untouched, 11,800 to account credit.
- **Refund request:** capped at the credit held; approved → "approved, not disbursed"; set aside from the credit; `refundsDisbursedTzs` stays 0.
- **Unused prepaid time:** an upgrade raised a review with days left and a suggested value; a credit above what was paid was refused; the suggested amount was approved by a second person.

**Renewal and expiry**

- Renewal prepared five days before the period end: one charge, one invoice, for exactly the next period. Three more runs, two at once: nothing new.
- Paid five days early: the running period is untouched and the next one is added to its end; the plan applies throughout; the period turns over once on the day.
- Unpaid: grace for seven days from the period end; paid on a later day inside grace → active, with the new period counted from the old end.
- Never paid, and no run for three weeks: one run moves it active → grace → expired, marks the invoice no longer payable, and the partner resolves to the default plan. The partner's account and every record are still there.
- Trial: 30 days, once per account, no charge; an approved 15-day extension; expiry back to the default plan; a second trial refused.
- Cancellation and downgrade take effect at the period end; resume withdraws a cancellation.

---

## 18. Automated test results

| Run | Result |
|---|---|
| Backend: `specs/partner-billing.specs.mjs` | 24 of 24 |
| Backend: all partner specs + route and scope lint specs | 97 of 97 |
| **Backend: full suite, fresh isolated database, after merging release-candidate** | **4325 of 4325, 0 failed, 0 skipped** |
| Portal: commercial centre + revenue, flags on, real P4 backend | 21 of 21 (14 commercial, 7 revenue) |
| Portal: flag off | 1 of 1 |
| Portal: type-check | pass |
| Portal: production build, the three mocked e2e shards, other build-flag suites | **not run locally** (CI runs them on a pull request) |
| Mobile | no mobile code changed; **no mobile test was run** |
| CI | none: P4 is not pushed |

"Relevant mobile API compatibility" (criterion 26): the routes the app calls are covered by the backend full suite, and the two readers that feed the app's pending-payment views were changed only to exclude partner billing requests. The Flutter test suite itself was not run; see BL-7.

**Acceptance criteria**

| # | Criterion | Evidence |
|---|---|---|
| 1 | P2 and P3 merged | Section 1 |
| 2 | Billing flags default off | Test "every billing switch defaults to off…" |
| 3 | Migrations additive | Section 10 |
| 4 | Subscription and one-time charges | Test "charges: a subscription charge and an approved one-time charge…" |
| 5 | Exemptions prevent charges | Test "commercial arrangements come first…" |
| 6 | Protected commitments | Same test: `covered_by_commercial_arrangement`, nothing left behind |
| 7 | Numbering unique and concurrency-safe | Test "invoice numbers are unique and gapless under concurrency…" (8 concurrent issues; a three-way race on one draft) |
| 8 | Duplicate invoices prevented | Same test; unique charge per line |
| 9 | Issued invoices immutable | Test "invoices: …immutable afterwards" (five rewrite attempts refused by the database) |
| 10 | Tax: explicit test configurations, exact arithmetic | Tests "money is exact…", "configuration is versioned…" |
| 11 | Notices need independent approval | Test "a payment notice activates nothing…" |
| 12 | Duplicate references | Test "duplicate references, partial payments…" |
| 13 | Partial and overpayments | Same test |
| 14 | Allocation cannot exceed approved amounts | Same test; `amount_differs_from_notice`; `already_allocated` |
| 15 | Activation exactly once | Test "activation happens exactly once, even when two people approve…" |
| 16 | Failed activation recoverable | Test "a failed activation keeps every financial record…" |
| 17 | Early renewal keeps the period | Test "renewal: … paid early…" |
| 18 | Trials and grace expire | Tests "trial: …", "unpaid renewal: …" |
| 19 | Jobs idempotent | Tests "renewal…", "unpaid renewal…", "flag off…" |
| 20 | Adjustments need approval | Tests "who may do what…", "corrections never rewrite history…" |
| 21 | Cross-partner isolation | Test "partners see and pay only their own invoices…" |
| 22 | Records and audit events reconcile | Test "reports keep … apart, and add up to the records" |
| 23 | Reports distinguish invoices from collections | Same test; screen 33 |
| 24 | Existing payment products | Full backend suite |
| 25 | Backend and portal regression | Backend: full suite. Portal: commercial suite; the main mocked suite not run locally |
| 26 | Mobile API compatibility | Backend suite only; Flutter tests not run |
| 27 | No partner charged | Test ceiling in the database; isolated databases only |
| 28 | No functionality restricted | Test "…nothing in billing restricts a partner…" |
| 29 | No production deployment | Nothing committed |

---

## 19. Financial integrity and concurrency tests

| Scenario | Result |
|---|---|
| 8 invoices issued at once | 8 different, consecutive numbers |
| The same draft issued by 3 people at once | 1 issued, 2 refused; no number wasted |
| 3 drafts for the same pending charge at once | 1 invoice |
| 4 approvals of one payment at once | 1 succeeds; 1 allocation; 1 activation event |
| Lifecycle run 3 times, two concurrently | 1 renewal charge, 1 invoice, 1 notification |
| Run after 21 days of no runs | Catches up in one pass with the right dates |
| Activation fails after payment approval | Payment, allocation and invoice kept; flagged; retried successfully; a third retry does nothing |
| Rewriting an issued invoice, its lines, an allocation, a credit entry, a credit note, an event, a decided request | Each refused by the database |
| Storing a non-test invoice, charge, price, tax or policy | Refused by the database |
| A value float arithmetic gets wrong (3 × 333,333,333 at 33% discount and 18% tax) | Exact to the shilling |

Not tested: more than one server process running the lifecycle job against one database at production scale; behaviour with thousands of subscriptions.

---

## 20. Security and privacy

- **Access:** admin routes need sign-in and a scope; partner routes answer only for the signed-in owner, trainer or vendor's own account. Another partner's invoice and any draft read as "not found". Staff of a partner get 403.
- **Separation of duties:** section 8; enforced in the service and by database checks.
- **Isolation of the payment path:** the generic payment routes and provider callbacks cannot decide a partner billing request.
- **Data held:** invoices carry the partner's display name, type and account id. Payment notices carry an amount, method, a transaction reference, a date and a text reference to evidence. No bank account number, card number, phone number or file is stored. No member data is involved.
- **Logs:** failures log ids and an error message; no amounts with names, no references.
- **Audit:** every change writes an append-only billing event and an `AuditLog` row with the actor, before and after.
- **PDF:** generated on request, not stored; contains only what the invoice holds.
- **Exports:** CSV, admin only, every row marked TEST.
- **Open:** retention period for financial records (BL-19); evidence file storage and its access rules (BL-17); the partner privacy notice still does not mention commercial analysis of feature use (BL-9), which gates live shadow observation, not P4.

---

## 21. Outstanding legal and tax dependencies

Nothing below is assumed in the code. Live billing must stay off until each is answered.

| # | Question | For |
|---|---|---|
| T-1 | Is FitFlex VAT-registered, and from what date? What rate applies to partner subscriptions? | Accountant |
| T-2 | Mainland and Zanzibar: separate registration, rates or documents? | Accountant, counsel |
| T-3 | Are plan prices to be quoted inclusive or exclusive of tax? | Owner, accountant |
| T-4 | Fiscal receipt duty (EFD / VFD) for subscription invoices; when the receipt is raised (issue or payment) | Accountant |
| T-5 | Required contents and numbering of a tax invoice and a credit note | Accountant |
| T-6 | Tax treatment of credits, refunds and unused prepaid value | Accountant |
| L-1 | Partner subscription agreement: text, acceptance method, versioning | Counsel |
| L-2 | Refund, cancellation and proration policy | Counsel, owner |
| L-3 | Trial and grace terms as partner-facing promises | Counsel, owner |
| L-4 | Retention period for financial records and audit history | Counsel |
| L-5 | Privacy notice line on commercial analysis of feature use (gates live shadow) | Counsel |
| O-1 | Production prices (the figures in section 22 are proposals) | Owner |
| O-2 | Who holds each of the six finance permissions; finance runbook | Owner |

---

## 22. Test-only configuration used

Your figures were used as fixtures in isolated databases only. They are in no migration, no seed and no source constant.

| | Basic | Growth | Pro |
|---|---|---|---|
| Gym owners | TZS 0 | 35,000 / month | 75,000 / month |
| Trainers | TZS 0 | 15,000 / month | 35,000 / month |
| Vendors | TZS 0 | 25,000 / month | 60,000 / month |

Tests used the Growth figures for all three partner types, Pro for trainers, quarterly (42,000) and annual (150,000) trainer fixtures of my own to exercise the periods, and an 18% test tax rate chosen only to exercise rounding. **The 18% is not a statement about the applicable rate.**

Policy fixture: trial 30 days, grace 7 days, one trial per account, renewal prepared 7 days ahead, invoices due in 7 days, reminders 3 and 1 days before, early renewal extends from the period end, downgrades and cancellations at period end, upgrades after verified payment, no proration. Stored only as an approved, versioned policy row in test databases. Trial, grace, lead, due and reminder days are configurable per policy version; the other five choices accept one value each in this phase.

Test plans were created for the tests as operational plans. The `sim_basic / sim_growth / sim_pro` drafts were not converted, priced or sold; the service refuses it.

---

## 23. Defects and limitations

| # | Item |
|---|---|
| L-1 | **P4 is uncommitted and has had no CI run.** The portal build, the three mocked e2e shards and the other build-flag suites were not run locally. |
| L-2 | No mobile test was run. |
| L-3 | The full backend suite was run on the final code after merging release-candidate. An earlier full run had one failure (the repo's money-format rule, in the invoice PDF), which was fixed before this run. |
| L-4 | Revenue screens filter by partner type, status and dates. Partner, billing account, plan version, cohort, billing period and arrangement filters exist in the API (the first four) or are not built (period, arrangement). |
| L-5 | Invoice approval before issue: not a separate step. One-time charges and adjustments are approved before they exist; subscription invoices follow approved prices. Say if you want a second person on every issue. |
| L-6 | Five policy choices are fixed to one value (section 22). Proration is "none" only. |
| L-7 | The past-due state exists and is tested in the state machine; the lifecycle tests ran with the proposed policy (no past-due window), so the `active → past_due → grace` path has unit coverage only. |
| L-8 | `duplicate_payment_credit`, `debit_adjustment`, `charge_release`, `charge_cancel` and `subscription_period_correction` are implemented; of these only the request plumbing is covered by tests, not each end-to-end. |
| L-9 | No evidence file upload; a text reference only. |
| L-10 | Notifications have no wording and are never sent. |
| L-11 | A payment reversal leaves the subscription as it is, for a person to decide; there is no guided follow-up action. |
| L-12 | A partner whose plan is replaced by an upgrade gets a review item for unused time, not an automatic credit. |
| L-13 | The revenue overview's recurring-revenue figure uses each subscription's latest paid net price; discounts that end later are not projected. |
| L-14 | English only. About 330 new admin strings; Swahili is the English text pending native review. No translation was written. |
| L-15 | Design QA was by reviewing the captured screens. Sub-labels that were cut off on the overview tiles were shortened after capture; screen 33 was re-captured in the final run. |
| L-16 | The lifecycle job has been exercised in-process only, never on a deployed scheduler. |

---

## 24. Risk register

| # | Risk | Status |
|---|---|---|
| R-1 | Taking features away from partners | Unchanged: nothing enforced; ceiling shadow |
| R-3 | AzamPay sandbox only | Open; not touched in P4 |
| R-5, R-6 | VAT, fiscal receipts, terms | Open; section 21; live billing blocked on them |
| R-15 – R-19 | P3 risks | Unchanged; tracked in the backlog |
| R-20 [NEW] | Rule-6 edits to the shared payment path | Small and isolated; full suite run; **needs your review** |
| R-21 [NEW] | A real partner invoiced by mistake | Mitigated three ways: switches off, database test ceiling, TEST series and watermark |
| R-22 [NEW] | Partner billing requests leaking into member views or income | Mitigated: four exclusions, tested; any *new* reader of `PaymentRequest` by member id must exclude them too |
| R-23 [NEW] | Test tax figure mistaken for a decision | Marked test everywhere; section 22 |
| R-24 [NEW] | One person holding verify and approve scopes | Allowed by design; the per-payment rule still stops them approving what they verified |
| R-25 [NEW] | Lifecycle job creating obligations when billing is meant to be off | Three guards: job flag, engine flag, approved policy; issuing has its own flag |
| R-26 [NEW] | Deploying the migration to production | Harmless with flags off (nothing seeded); still needs your go-ahead |
| R-27 [NEW] | Portal revenue users without commercial read access | Finance-only mode shows Revenue alone; the billing administrator needs `partner_plans` to pick partners and plans |

Standing gaps, unchanged: AzamPay is sandbox-only; trainer and vendor payouts are made by hand; partner legal texts are drafts pending Tanzanian counsel; Swahili awaits native review; all these flags are off.

---

## 25. Roll-back and financial data preservation

1. Unset `PARTNER_BILLING_JOBS` first (no new obligations), then the other billing switches, then `PARTNER_BILLING`. Every route is 404; records stay.
2. Portal: unset `NEXT_PUBLIC_PARTNER_BILLING`; the Revenue tab and the six permissions disappear.
3. Revert application code if needed. The rule-6 branches are unreachable without a request that carries `partnerNoticeId`.
4. **Never run the migration's `down` where real financial records exist.** It drops them. In this phase only test records can exist.
5. Financial history is never rewritten: corrections are new rows (void flag, credit note, opposite allocation, adjustment).

---

## 26. Estimates

| Phase | Days |
|---|---|
| P1 – P4 | done (P4 awaiting commit and CI) |
| P4b Add-ons (catalogue, recurring and one-time, approval, on the same ledger) | 5–6 |
| P4c Usage charges (consumption ledger, rating, reconciliation) | 5–6 |
| P5 AzamPay for partner invoices | 3–4 |
| P6 Partner billing screens, portal and app; trainer web area | 9–10 (+6–8 trainer web) |
| P7 Enforcement by cohort, with UAT | 4–5 |
| Backlog BL-1 to BL-5 (coverage, rule UI, batching, monitoring, bulk dates) | 6–8 |
| **Remaining** | **≈ 32–39** (+6–8 with the trainer web area) |

---

## 27. Recommended P4b scope

First, close P4: your review of the rule-6 changes, then commit, pull requests into release-candidate and CI.

Then P4b, add-ons, still test-only and non-enforcing:

1. `PartnerAddOn` and versioned add-on prices, configured with the same two-person approval.
2. Recurring add-ons attached to a subscription, charged on its renewal with their own source keys (`addon_recurring`); one-time add-ons as `addon_one_time`.
3. Add-on entitlements resolved alongside the plan (P2 resolver), so shadow reports show them.
4. Admin screens: add-on catalogue, a partner's add-ons, add-on lines on invoices.
5. No partner purchase flow (P6), no usage charging (P4c).

From the backlog, worth doing alongside: BL-2 (rule interfaces), the missing revenue filters (L-4), and BL-4 (observation failure monitoring).

Needed from you first: the add-on catalogue (which capabilities, per partner type), whether add-ons follow the plan's billing period, and answers to the matrix's open points (BL-12).

**Stopped after P4. Awaiting your review of the rule-6 changes, your word on committing P4 and opening its pull requests, and your authorisation for P4b.**
