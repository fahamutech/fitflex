# P5c decision register: partner invoices through AzamPay (preparation only)

Date: 2026-12-15. Owner instruction P5b 4 of 4, §4. **No AzamPay change is made in P5b and none is authorised.** This
register completes the five owner decisions named in `p5c-azampay-assessment-2026-12-15.md` with options and a
recommendation each. **All five are undecided** until the owner chooses.

| # | Decision | Options | Recommendation | Needs live AzamPay KYC? | Status |
|---|---|---|---|---|---|
| P5C-1 | Second-person approval for provider-verified payments | (a) The verified, signed callback replaces the second person for this channel only; finance reviews daily reconciliation. (b) Finance still approves each payment after the money has moved | (a), with daily reconciliation against the AzamPay settlement report before live use | No: decidable and testable in sandbox | Undecided |
| P5C-2 | Partial payments | (a) Whole unpaid balance only. (b) Partial amounts allowed, each a separate attempt against the balance at the time | (a) for the first release; simpler reconciliation | No | Undecided |
| P5C-3 | Who may pay a partner invoice | (a) The partner's account owner only. (b) Owner and named staff with a billing role | (a) first; (b) once partner staff roles exist (Partner Portal parity D-items) | No | Undecided |
| P5C-4 | Overpayment (balance shrank between attempt and callback) | (a) Excess becomes account credit (P4 rule, never cash) plus a finance exception. (b) Refund by hand outside the system | (a): matches the existing P4 credit rule | No | Undecided |
| P5C-5 | When live AzamPay is used for partner invoices | (a) After AzamPay live KYC, confirmation that B2B invoice collection is allowed on the merchant account, and settlement-report access. (b) Later, after partner billing itself goes live | (a) is the minimum; the date is the owner's | **Yes** | Undecided |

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
