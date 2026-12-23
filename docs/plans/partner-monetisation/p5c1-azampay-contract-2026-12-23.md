# P5c.1 — AzamPay signature contract: evidence and residual limits (23 Dec 2026)

**Status:** P5c.1 §3 reassessment. **Sources:** AzamPay's public developer documentation, read on 23 Dec 2026: the MNO checkout reference, the callback reference and signature verification, the public-key endpoint, the disbursement status query and the changelog. **No written confirmation from AzamPay** has been obtained, so every question below that the documentation does not answer stays **unconfirmed**.

**Rule applied** (owner, P5c.1 §3): a guarantee that cannot be established is not assumed. Affected transactions are held for independently evidenced, two-person reconciliation. Callback authentication is not weakened to make sandbox testing pass.

## 1. What the documentation says

| Item | Documented behaviour |
|---|---|
| MNO checkout request | `accountNumber`, `amount` (0–5,000,000), `currency`, `externalId` (≤128), `provider` (Airtel, Tigo, Halopesa, Azampesa, Mpesa), `additionalProperties` |
| Checkout response | `transactionId`, `message`, `success`. A `success: true` means the request was accepted, not that money moved. |
| Callback fields | `message`, `user`, `password`, `clientId`, `transactionstatus` (success/failure), `operator`, `reference`, `externalreference`, `utilityref`, `amount` (string), `transid`, `msisdn`, `mnoreference`, `submerchantAcc`, `additionalProperties`, `signature` (nullable) |
| Signature | RSA SHA-256, PKCS#1 v1.5, over `{utilityref}{externalreference}{transactionstatus}{operator}`. One field description says only `{utilityref}{externalreference}`. This is a **documentation conflict**; FitFlex verifies the four-field form, which the worked example uses. |
| Public key | `GET /azampay/v1/public-key?format=Pem`; cache about 24 h; re-fetch once on a verification failure |
| Status query | Documented only for **disbursement** (`GET /api/v1/azampay/transactionstatus`). Changelog v1.2.0 mentions a checkout "transaction status query endpoint", but none is documented. This is a discrepancy to raise with AzamPay. |

## 2. The P5c.1 §3 questions

| Question | Answer from the evidence | FitFlex control |
|---|---|---|
| Is a signed success guaranteed to match the checkout amount? | **Not established.** The amount is not in the signed text, and no guarantee is documented. | Every signed success is held (`amount_not_attested`) unless `PARTNER_BILLING_PROVIDER_AMOUNT_ATTESTED` is on. That switch is **off** and may be turned on only after written AzamPay confirmation. Two people apply the money with portal evidence, never above the reported amount. |
| Is the currency guaranteed? | **Not established.** The callback carries no currency. | TZS comes from our attempt. A held case is resolved only with portal evidence that shows the currency. |
| Can the payer change the amount? | **Not documented either way.** USSD push prompts normally show a fixed amount, but this is not confirmed by AzamPay. | Same hold. An unsigned amount that matches is not treated as proof. |
| Are merchant and reference bound to the authenticated response? | **Partly.** The reference fields (`utilityref`, `externalreference`) and the status are signed. `clientId` is not signed; the callback `user`/`password` are a shared secret, not a signature. | We accept only our client ID, our `pbk` reference in the attempt's environment, and a valid signature. An unsigned callback is recorded and ignored. |
| Are sandbox callbacks signed? | **Not established.** The docs say "All callbacks from AzamPay include an RSA digital signature" but never say sandbox does too. The existing member-flow switch `AZAMPAY_SANDBOX_UNSIGNED_CALLBACKS` exists because sandbox callbacks have arrived unsigned before. | The partner path **never** honours that switch. If sandbox callbacks are unsigned, sandbox payments stay `pending` and then `outcome_unknown`, and are resolved by two people with portal evidence. Authentication is not relaxed. |
| Are partial payments, overpayments and reversals supported outcomes? | **Not documented.** Only `success` / `failure` exist. No reversal or chargeback callback is documented. | Any amount difference → `amount_mismatch` case. Overpayment → non-cash credit exactly once (P5C-4), by two people. Reversals are recorded only through the existing two-person P4 `payment_reversal`, from evidence. |
| Status query, statement API, retry policy, rate limits | Not documented for checkout. | No automatic "no funds" decision. A missing answer → `outcome_unknown`, which blocks checkout. Daily manual reconciliation against the AzamPay merchant portal. FitFlex's own checkout limits apply. |

## 3. Residual limitations (still true after P5c.1)

1. Automatic allocation is **disabled by default**. Every sandbox success needs two people until AzamPay confirms the amount and currency guarantee in writing.
2. There is no programmatic way to confirm "no funds". An unknown outcome is resolved by a person from the AzamPay portal (evidence requirements in `p5c1-sandbox-and-operations-2026-12-23.md`).
3. The signed-text definition conflicts within the AzamPay documentation. If AzamPay signs only `{utilityref}{externalreference}`, every real callback fails verification and is recorded as unsigned. That is safe: nothing is applied, and the payment becomes an unknown outcome.
4. No reversal or chargeback notification exists. A reversal is found only by daily reconciliation.
5. Nothing here has been seen against the real AzamPay sandbox (no credentials configured; see the sandbox blocker).

## 4. Questions to send to AzamPay (owner or authorised administrator; not sent by Claude)

1. Is a `success` callback guaranteed to be for exactly the `amount` and `currency` in the checkout request? Can the payer or MNO change the amount?
2. Which signed text is current: `{utilityref}{externalreference}{transactionstatus}{operator}` or `{utilityref}{externalreference}`? Will the amount be signed?
3. Are **sandbox** callbacks signed with the same key as production?
4. Is there a checkout transaction status query (changelog v1.2.0)? What are its path and fields?
5. Can a collection be partial, over, reversed or charged back? How is FitFlex notified?
6. What is the callback retry policy (attempts, interval) when we answer 5xx?
7. Are there rate limits for MNO checkout per merchant, number or reference?
8. Is a statement or settlement report available (API or portal export) for daily reconciliation?

A written answer to (1) and (2) is the precondition for turning on `PARTNER_BILLING_PROVIDER_AMOUNT_ATTESTED`, and only with the owner's go-ahead.
