# P5c decision register: partner invoices through AzamPay

## Owner decisions (2026-12-23)

Source: "FitFlex Africa — P5c Instruction 1 of 4, Automated Partner Payment Collection: Authorization, Scope and
Commercial Policies" (23 December 2026), §4. That instruction belongs to the replacement set of Instructions 1–4,
which supersedes the unavailable original P5c prompts. **All five decisions are now made.** Implementation waits until
Instructions 2–4 are received.

| # | Decision | Owner decision (2026-12-23) |
|---|---|---|
| P5C-1 | Automated verification | **Approved.** An independently authenticated and verified provider transaction may replace manual payment verification and approval for eligible automated payments. A checkout response, client redirect or unverified callback is not enough. Verify purpose, merchant, provider identity, reference, invoice, account, amount, currency and final status. Manual maker-checker stays for manual payments and exceptional financial decisions. Automated payments are reconciled daily. |
| P5C-2 | Amount | **Whole outstanding balance.** Automated checkout first requests the entire outstanding invoice balance; the server sets the amount and never accepts a client-supplied amount. The existing manual partial-payment process stays. An unexpected verified underpayment goes through controlled allocation or reconciliation under the existing P4 policies. Benefits are never activated early. |
| P5C-3 | Who may pay | **The authorised billing-account owner only**, under the existing explicit billing-account ownership model. Authority is never inferred from payout ownership, gym employment, trainer affiliation or vendor staff membership. Administrative support may inspect and reconcile payments under approved permissions. Delegated partner payment initiation is deferred. |
| P5C-4 | Overpayment | **Non-cash account credit** through the existing financial engine, never duplicated. No automatic refund. Excess credit is not applied automatically to unrelated invoices unless an approved existing allocation policy allows it. |
| P5C-5 | Provider activation | **Sandbox implementation and testing only.** Live AzamPay KYC, merchant approval, production credentials and commercial activation need separate owner authorisation. No live provider calls. |

## Preparation record (2026-12-15)

Date: 2026-12-15. Owner instruction P5b 4 of 4, §4. **No AzamPay change is made in P5b and none is authorised.** This
register completes the five owner decisions named in `p5c-azampay-assessment-2026-12-15.md` with options and a
recommendation each. All five were undecided on that date; the owner decisions above replace them.

| # | Decision | Options | Recommendation | Needs live AzamPay KYC? | Status |
|---|---|---|---|---|---|
| P5C-1 | Second-person approval for provider-verified payments | (a) The verified, signed callback replaces the second person for this channel only; finance reviews daily reconciliation. (b) Finance still approves each payment after the money has moved | (a), with daily reconciliation against the AzamPay settlement report before live use | No: decidable and testable in sandbox | Decided 2026-12-23 (above) |
| P5C-2 | Partial payments | (a) Whole unpaid balance only. (b) Partial amounts allowed, each a separate attempt against the balance at the time | (a) for the first release; simpler reconciliation | No | Decided 2026-12-23 (above) |
| P5C-3 | Who may pay a partner invoice | (a) The partner's account owner only. (b) Owner and named staff with a billing role | (a) first; (b) once partner staff roles exist (Partner Portal parity D-items) | No | Decided 2026-12-23 (above) |
| P5C-4 | Overpayment (balance shrank between attempt and callback) | (a) Excess becomes account credit (P4 rule, never cash) plus a finance exception. (b) Refund by hand outside the system | (a): matches the existing P4 credit rule | No | Decided 2026-12-23 (above) |
| P5C-5 | When live AzamPay is used for partner invoices | (a) After AzamPay live KYC, confirmation that B2B invoice collection is allowed on the merchant account, and settlement-report access. (b) Later, after partner billing itself goes live | (a) is the minimum; the date is the owner's | **Yes** | Decided 2026-12-23: sandbox only (above) |

Also open (not P5C-numbered): tax documents D-25 / D-27; counsel review of the partner terms.

## Sandbox vs live

- **Sandbox only (can proceed once authorised):** the attempt model, callback path, duplicate and expiry handling,
  overpayment-to-credit, reconciliation against a sandbox settlement file, specs. Sandbox mobile money already works
  (first payment 2026-11-25).
- **Needs live KYC:** production credentials, real settlement report access, the B2B-collection confirmation, any real
  partner payment.

## Independence from P5b observation

P5c sandbox development does **not** depend on P5b observation: it uses the P4 invoice and payment-notice engine and the
existing AzamPay adapter, not usage data. It can be authorised and built in the sandbox whether or not observation is
ever approved. Live P5c depends on P5C-5, not on P5b.

## Estimate (unchanged from the assessment)

About 8 to 10 working days after approval (backend 4–5, portal and app 3, sandbox runs and documentation 1–2). Live use
waits for KYC and the settlement report.
