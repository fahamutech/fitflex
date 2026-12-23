# P5c: operations, permissions, runbooks and activation prerequisites (2026-12-23)

**Companions**
- `p5c-reconciliation-and-design-2026-12-23.md`: code baseline, AzamPay capability matrix, conflicts C-1..C-10, data, transaction boundaries, allocation matrix.
- `p5c-p6-ux-guide-2026-12-23.md`: guidance for the partner checkout screens in P6.
- `fitflex-functions/docs/partner-provider-payments-api.md`: the API contracts.

**Status**
- AzamPay **sandbox** only. Every switch is off. Nothing is on `main` or in production.
- No real sandbox transaction has been made: there are no sandbox credentials in this environment (see §9).

## Contents

| # | Instruction 3 documentation item | Where |
|---|---|---|
| 1 | Architecture and sequences | design doc §5 and §1 below |
| 2 | API contracts | `fitflex-functions/docs/partner-provider-payments-api.md` |
| 3 | Provider capability matrix | design doc §2 |
| 4 | Payment state matrix | §2 below |
| 5 | Financial allocation matrix | design doc §5.4 |
| 6 | Permissions matrix | §3 below |
| 7 | Reconciliation runbook | §4 below |
| 8 | Recovery runbook | §5 below |
| 9 | Feature-switch inventory | §6 below |
| 10 | Environment guide | §7 below |
| 11 | P6 implementation guide | `p5c-p6-ux-guide-2026-12-23.md` |
| 12 | Sandbox evidence inventory | §9 below |
| 13 | Activation prerequisites | §10 below |

## 1. Sequences

### Normal payment

1. **Partner app → `POST /partner/billing/invoices/:id/checkout`** with `Idempotency-Key`, the phone and the operator.
2. **T1** (inside the advisory lock):
   - checks ownership (`self` only), the invoice, the balance, the account, any live attempt and any manual notice still waiting;
   - inserts the attempt as `initiating` with the server amount.
3. **AzamPay MNO checkout**: no database transaction or lock is held, and initiation is never retried.
4. **T2**: the attempt becomes `pending_provider` (accepted or timed out) or `failed` (definitely refused).
5. **The payer approves the USSD prompt on their phone.**
6. **AzamPay → `POST /webhooks/azampay`**:
   - the signature, client and user/password are checked;
   - a reference that starts with `pbk` goes to partner billing.
7. **T3** (with the attempt row locked):
   - the event is recorded under the per-attempt dedupe key;
   - the verification is recorded and the attempt becomes `verification_pending`;
   - or the payment is held as a case.
8. **T4** (attempt, then invoice):
   - writes the notice (payer, then `system:azampay-verifier`, then `system:partner-billing-allocator`) and the decided `PaymentRequest`;
   - runs `allocateNotice` (P4);
   - the attempt becomes `allocated` or `paid_unapplied`;
   - prepares the notification (not sent).

### When a callback is missing

> **Superseded by P5c.1** (`p5c1-sandbox-and-operations-2026-12-23.md`): an expired attempt now opens an `outcome_unknown` case that blocks a new checkout until a signed callback arrives or two people resolve it. The text below is the original P5c behaviour, kept for history.

- The attempt stays `pending_provider`.
- After 10 minutes the job marks it `expired`. Expired is not failed, and the invoice can be paid again.
- A late signed success is still accepted (`expired` → `verification_pending` → `allocated`). If the invoice was paid in the meantime, the money becomes non-cash credit once and is flagged for review.

### Held payment

A held payment comes from one of these: amount mismatch, second success, transaction already used, success after failure, closed attempt, or allocation retries exhausted.

1. A case is opened and the money is not applied.
2. A person with `partner_billing_reconcile` proposes `allocate` (with the amount and evidence) or `no_funds`.
3. A **different** person with `partner_finance_approve` approves or rejects it.
4. On approval, `allocate` goes through the same P4 allocation (invoice first, then credit), and `no_funds` closes the attempt.

## 2. State matrix

| From | To | Who / what |
|---|---|---|
| (new) | `initiating` | Checkout T1 |
| `initiating` | `pending_provider` | Provider accepted, or the answer is unknown (timeout or 5xx) |
| `initiating` | `failed` | Provider definitely refused (4xx with a code) |
| `pending_provider`, `initiating` | `verification_pending` | Signed success with the matching amount, client and environment |
| `pending_provider` | `failed` | Signed failure callback |
| `pending_provider`, `initiating` | `expired` | Reconciliation job, after 10 minutes with no answer |
| `expired`, `cancelled` | `verification_pending` | Late signed success |
| `failed` | `reconciliation_required` | Success after a failure (held) |
| `pending_provider`, `initiating` | `reconciliation_required` | Amount mismatch (held) |
| `verification_pending`, `verified` | `allocated` | T4 allocation |
| `verification_pending`, `verified` | `paid_unapplied` | T4: paid, but activation failed (P4 `settleSafely`) |
| `verification_pending`, `verified` | `reconciliation_required` | Allocation retries exhausted, or reference conflict |
| `reconciliation_required` | `allocated`, `paid_unapplied` | Two-person `allocate` |
| `reconciliation_required` | `failed` | Two-person `no_funds` |
| `paid_unapplied` | `allocated` | The job, after activation is finished through P4 "retry activation" |
| `allocated`, `paid_unapplied` | `reversed` | The job, after the notice is reversed by the two-person `payment_reversal` request |

**Database guard.** Any other transition is refused by the `partner_attempt_guard` trigger. The trigger also keeps fixed:
- the reference, account, invoice, amount, currency, environment, initiator, idempotency key and request hash;
- the transaction and the notice, once set.

## 3. Permissions matrix

| Action | Who | Never |
|---|---|---|
| Pay an invoice | The billing-account owner (trainer, vendor, gym operator) | Staff, employees, payout owners, admins (403); another partner (404) |
| Read own attempts | The same owner (no provider internals) | Anyone else |
| Read the Revenue Centre provider views | `partner_finance_view`, `partner_billing`, `partner_billing_verify`, `partner_billing_approve`, `partner_finance_adjust`, `partner_finance_approve`, `partner_billing_reconcile` | Other scopes |
| Propose closing a held payment | `partner_billing_reconcile` | |
| Run reconciliation now | `partner_billing_reconcile` | |
| Decide a proposal | `partner_finance_approve`, and **not** the proposer | The proposer (DB and service checks) |
| Reverse a provider payment | Existing `payment_reversal` request: maker `partner_finance_adjust`, checker `partner_finance_approve` | Generic member refund and reversal paths (`use_partner_billing`) |
| Mark paid, type a verification, refund | Nobody: there are no such actions | |

## 4. Reconciliation runbook (daily, and whenever an alert appears)

> **P5c.1:** step 2's check is now `booksBalanced` (verified = applied + credit + reversed), and every signed success is held while `PARTNER_BILLING_PROVIDER_AMOUNT_ATTESTED` is off. See `p5c1-sandbox-and-operations-2026-12-23.md` §2–§3.

1. **Revenue Centre → Revenue → Provider payments → Health.** Confirm that the last successful run is less than 30 minutes old (the job runs every 15 minutes). If it is older, check `PARTNER_BILLING_PROVIDER_RECONCILE` and the BFast job logs (`[partner-provider] reconcile`).
2. **Figures.** "Applied to invoices" + "Kept as account credit" must not exceed "Verified receipts". Every run checks this; a breach raises `provider_reconciliation_alert` and lists the attempt ids in the run's stats.
3. **Held payments.** For each open case:
   - read the attempt detail;
   - check the AzamPay merchant portal (there is no statement API) for the transaction id;
   - propose `allocate` with the amount that actually arrived and the evidence (portal line, ticket number), or `no_funds`.
   - A finance approver decides. Never approve your own proposal.
4. **Callbacks with no effect.** Unknown, unsigned, unreadable or wrong-environment callbacks need no action unless they repeat. A repeat suggests a misconfigured callback URL or a forged sender: report it to security.
5. **Paid, not applied.** Fix the cause (for example, a cancelled subscription), then use **Revenue → Reconciliation → retry activation** (P4). The next run marks the attempt `allocated`.
6. **Never** change a provider row by hand. The guards refuse most changes. A correction is always a two-person request.

## 5. Recovery runbook

> **P5c.1:** the timeout and missing-callback rows below are superseded (unknown outcome, not "can be paid again"). See `p5c1-sandbox-and-operations-2026-12-23.md` §3 and §6.

| Situation | What happens on its own | What a person does |
|---|---|---|
| Process died after a signed success, before allocation | The next run (≤15 min) allocates the recorded verification once | Nothing; confirm in Health |
| Process died during allocation | The whole T4 rolled back; the next run retries (at most 5 tries, then a case) | Resolve the case if one opens |
| AzamPay timed out on initiation | The attempt stays `pending_provider`, outcome unknown; no second push | Nothing; it expires after 10 minutes if no callback arrives |
| Callback never arrives | The attempt expires; the invoice can be paid again | If the partner says they paid: check the AzamPay portal; a late callback still settles. Otherwise record a manual payment (P4 maker-checker) |
| Two reconciliation runs at once | The second answers `another_instance` | Nothing |
| A switch is turned off mid-flight | Callbacks for existing attempts are still processed; no new attempts | Nothing |
| Rollback of the release | The migration `down` is refused while rows exist (by design) | Turn the switches off instead; in-flight attempts still settle through callbacks and the job (keep `PARTNER_BILLING_PROVIDER` and `_RECONCILE` on until no attempt is `pending_provider` or `verification_pending`) |

## 6. Feature-switch inventory (all off by default)

| Server | Needs | Effect |
|---|---|---|
| `PARTNER_BILLING_PROVIDER` | `PARTNER_BILLING` | Master switch for every P5c switch below |
| `PARTNER_BILLING_PROVIDER_INITIATION` | Provider | Calls to AzamPay at all (the kill switch) |
| `PARTNER_BILLING_PROVIDER_CHECKOUT` | Provider | Partner checkout and attempt routes |
| `PARTNER_BILLING_PROVIDER_ADMIN` | Provider | Revenue Centre provider routes |
| `PARTNER_BILLING_PROVIDER_RECONCILE` | Provider | The 15-minute job |

| Portal build | Needs | Effect |
|---|---|---|
| `NEXT_PUBLIC_PARTNER_PROVIDER_PAYMENTS` | `NEXT_PUBLIC_PARTNER_BILLING` (and so `NEXT_PUBLIC_PARTNER_COMMERCIAL`) | The Revenue → Provider payments tab |

**Unchanged and not to be enabled:**
- `AZAMPAY_SANDBOX_UNSIGNED_CALLBACKS` is a member-flow switch. P5c ignores it and never acts on an unsigned callback.
- `PARTNER_PLANS_ENFORCE` stays at shadow at most.

## 7. Environment guide

| Variable | Purpose | Notes |
|---|---|---|
| `AZAMPAY_APP_NAME`, `AZAMPAY_CLIENT_ID`, `AZAMPAY_CLIENT_SECRET` | Sandbox app credentials | Secret configuration only (BFast Environment tab or the secret store). Never in source, fixtures, screenshots, logs or reports. |
| `AZAMPAY_ENV` | Must be unset or `sandbox` | `live` makes P5c refuse with `provider_environment_not_sandbox` |
| `AZAMPAY_CALLBACK_USER` / `_PASSWORD` (if configured) | Extra callback check | Existing member-flow configuration |
| Callback URL at AzamPay | `https://<backend>/webhooks/azampay` | Shared with member payments; `pbk…` references route to partner billing |
| `PARTNER_BILLING_PROVIDER_*` | §6 | Off |

**Local tests use a fake AzamPay.** The specs set `AZAMPAY_AUTH_URL` and `AZAMPAY_CHECKOUT_URL` to a local server that is never production, and sign callbacks with a spec RSA key pair.

**Portal e2e.** The run starts a real backend on an isolated `fitflex_e2e_*` database with the provider admin and reconcile switches on, and **no** AzamPay credentials.

## 8. Notifications (prepared, never sent)

| Template | Meaning |
|---|---|
| `provider_payment_received` | Payment received |
| `provider_payment_failed` | Payment failed |
| `provider_payment_held` | Payment held for review |
| `provider_payment_credit` | Extra money kept as credit |

- English text, with Swahili as a marked placeholder (`[SW-PENDING-NATIVE-REVIEW]`) pending native review.
- They are written as `PartnerBillingNotification` rows and deduplicated per attempt.
- No channel sends them in P5c.

## 9. Sandbox evidence inventory

| Evidence | Status |
|---|---|
| Real AzamPay sandbox checkout + callback | **Not produced.** No sandbox credentials are configured in this environment (variable names checked, not values). AC-51 is classified untested (environment). |
| Client request shape (MNO checkout fields, `externalId` = attempt reference, amount, currency) | **Mocked.** Asserted against the local fake. |
| Callback signature verification | **Mocked.** Signed with the spec key over the documented 4-field text, using the existing client verifier. |
| Every lifecycle, allocation, recovery, concurrency and authorisation scenario | **Mocked provider, real backend and database.** `specs/partner-provider-payments.specs.mjs` (33 scenarios + 1 performance run). |
| Revenue Centre screens | **Real backend and test database, no provider.** `tests/e2e/partner-provider.spec.ts` (screenshots in the completion report). |

**To produce real sandbox evidence** (owner action):
1. Put sandbox credentials in the secret configuration of an isolated backend.
2. Point the AzamPay sandbox callback URL at it.
3. Turn the P5c switches on there only.
4. Pay one TEST invoice from a sandbox phone.
5. Record the attempt id, transaction id, the event outcome and the allocation, with no phone number or credential.

## 10. Production activation prerequisites (not authorised; for the owner)

1. A real AzamPay sandbox run (§9) passed and reviewed.
2. A separate owner authorisation for live payments (P5C-5 forbids them now), with live AzamPay credentials in secret management and the live callback URL.
3. Counsel review of the partner terms, the invoice and receipt wording and the refund/credit policy (drafts pending Tanzanian counsel), and a fiscal decision on receipts (VFD / EFD not in scope).
4. Native-speaker Swahili for the four notification templates and the partner checkout screens (P6).
5. Monitoring: an alert route for `provider_reconciliation_alert` (`OPS_ALERT_EMAILS` or equivalent) and a named daily reconciliation owner.
6. Staff roles assigned:
   - at least one `partner_billing_reconcile`;
   - at least two `partner_finance_approve`, so nobody approves their own proposal.
7. The partner-facing checkout UI (P6) built against the stages in the API document.
8. Promotion RC → `main` in order (functions → portal → mobile → parent re-point) on the owner's go-ahead, then switches on in this order:
   1. provider + admin + reconcile, watched for a day;
   2. checkout;
   3. initiation, last, as the kill switch.
9. Trainer and vendor settlement and payouts stay manual: P5c collects partner fees only and pays nobody.
