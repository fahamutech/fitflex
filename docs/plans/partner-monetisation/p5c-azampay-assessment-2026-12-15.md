# P5c assessment: paying partner invoices through AzamPay (read-only)

Date: 2026-12-15. Owner instruction P5a 4 of 4, §5. **Assessment only. No AzamPay code, setting or account was changed.**
P5c is not authorised. Sources: `fitflex-functions` at `release-candidate` (`src/integrations/payments/azampay.mjs`,
`src/services/mobile-money-service.mjs`, `src/services/partner-billing-service.mjs`, `src/shared/feature-flags.mjs`).

## 1. Where things stand

| Area | Today |
|---|---|
| AzamPay environment | **Sandbox** (`AZAMPAY_ENV`). Live hosts are issued by AzamPay after KYC approval |
| Products paid by AzamPay | Passes, pass upgrades, gym plans, custom gym passes; behind switches also trainer products (`AZAMPAY_TRAINER_PRODUCTS`), event orders, shop orders (`AZAMPAY_SHOP_ORDERS`) |
| Ways to pay | Phone prompt (USSD push), bank checkout CRDB / NMB with OTP (`AZAMPAY_BANK_CHECKOUT`), hosted page (`AZAMPAY_CHECKOUT_PAGE`) |
| Confirmation | Only the RSA-signed callback, verified against AzamPay's public key. **AzamPay has no status query for collections** |
| Partner invoices (P4) | Paid **outside** AzamPay: a payment notice (bank transfer, mobile money, cash deposit, cheque, other) entered with a reference, verified by one person and approved by another. `beforePaymentDecision` refuses any channel other than `partner_billing` (`use_partner_billing`), so an AzamPay callback **cannot** settle a partner invoice today |
| Payouts | `disburse` is in the adapter but no service calls it. Trainer and vendor settlements are paid by hand |
| Mandates / recurring charges | Not in the adapter; not offered by the AzamPay collection APIs used |

## 2. Product classification

A partner invoice is a **business-to-business receivable** (FitFlex is the seller, the partner the buyer), unlike every
current AzamPay product (member or customer purchases). It needs its own payment purpose (proposal:
`partner_invoice`), its own reporting line and, for tax, the invoice's own tax treatment (D-25 / D-27 still open with
counsel). It must not reuse the member `PaymentRequest` products.

## 3. Proposed flow (not built)

1. Partner opens an **issued** invoice (or partly paid) and chooses AzamPay. Amount = the unpaid balance at that moment;
   a partial amount only if the owner allows it (decision P5C-2).
2. The server creates a payment attempt tied to the invoice and its balance version; `externalId` = our reference
   (`<attempt id>`, at most 30 characters as for the page).
3. Prompt / bank OTP / hosted page, as today.
4. The signed callback is verified as today. Then, in one transaction under the invoice lock: amount equals the attempt,
   the attempt is unused, the invoice still has at least that balance. Result: a **payment notice created as verified by
   the provider**, then the P4 allocation path (`writePaymentDecision`) with channel `partner_billing_azampay`.
5. Second-person approval: decision P5C-1. Either the verified provider callback replaces the second person for this
   channel only, or finance still approves (slower; the money has already moved).

## 4. Risks and how each is handled

| Topic | Approach |
|---|---|
| Provider references | Store AzamPay's transaction id and our reference on the notice (unique). No payload stored (ids and amounts only) |
| Callback verification | Reuse `verifyCallbackSignature`; unsigned sandbox callbacks stay a sandbox-only switch, never in live |
| Duplicates | Unique provider transaction id; one attempt can settle once; a repeated callback returns the first result |
| Partial payments | Allowed only if P5C-2 says so; each is a separate attempt against the balance at that time |
| Overpayment | Refused at attempt creation (amount ≤ balance). If the balance shrank meanwhile (another payment), the excess becomes account credit under the P4 rule, never cash, and opens an exception for finance |
| Failed payment | Attempt marked failed; invoice unchanged; the partner may try again |
| Expiry | Attempts expire (proposal 15 minutes, like reservations); a late success after expiry still settles if the invoice has the balance, else goes to the exception queue |
| No status query | A callback lost in transit is found only through AzamPay's settlement report: reconciliation against that report is required before live use (like Beem statements in P5a) |
| Reconciliation | Daily: attempts vs callbacks vs AzamPay settlement file. Differences open items (reuse the P5a reconciliation pattern) |
| Refunds / reversals | No automatic cash refund (P4 rule). A reversal reported by AzamPay opens an exception; finance decides by request (credit note or re-opened balance) |
| Sandbox testing | Sandbox already works for member payments (first payment 2026-11-25). Partner invoices would need sandbox runs for every row above |
| Provider approvals | AzamPay live KYC and production credentials; confirmation that B2B invoice collection is allowed on the current merchant account; settlement report access |
| Existing products | No change to member, trainer, event or shop payments: a separate purpose and channel. Shared code (adapter, signature check) is reused, not edited |

## 5. Decisions the owner would need to make

P5C-1 second-person approval for provider-verified payments. P5C-2 partial payments allowed. P5C-3 who may pay (partner
owner only, or staff too). P5C-4 overpayment treatment. P5C-5 when live AzamPay is approved (KYC). Plus tax documents
(D-25, D-27) and counsel review of the partner terms.

## 6. Estimate

About 8 to 10 working days after approval and AzamPay confirmation: backend 4 to 5 (attempts, callback path,
reconciliation, specs), portal and app screens 3 (partner side is P6 work today), sandbox runs and documentation 1 to 2.
Live use additionally waits for AzamPay KYC and the settlement report.
