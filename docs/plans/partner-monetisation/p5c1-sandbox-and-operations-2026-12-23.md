# P5c.1 — Sandbox configuration, operations and production prerequisites (23 Dec 2026)

This document **supersedes** the following parts of `p5c-operations-and-handover-2026-12-23.md`:
- "When a callback is missing";
- the recovery rows for timeouts and missing callbacks;
- reconciliation runbook step 2.

Everything else there still applies. Everything here is SANDBOX and TEST data. All switches are off. No live provider call, real charge, cash refund, automated mandate or commercial enforcement is authorised.

## 1. Sandbox configuration checklist (names only; values are never written anywhere in the repository, chat, logs or reports)

An **authorised administrator** sets these in the backend secret configuration (BFast → `fitflex_faas` → Environment, or the secret store) for a **non-production** backend that uses an isolated database:

| # | Setting | What | Who confirms |
|---|---|---|---|
| 1 | `AZAMPAY_APP_NAME` | Sandbox app name from the AzamPay developer portal | Administrator |
| 2 | `AZAMPAY_CLIENT_ID` | Sandbox client ID (secret) | Administrator |
| 3 | `AZAMPAY_CLIENT_SECRET` | Sandbox client secret (secret) | Administrator |
| 4 | `AZAMPAY_ENV` | Unset or `sandbox`. `live` is refused by design. | Administrator |
| 5 | `AZAMPAY_AUTH_URL`, `AZAMPAY_CHECKOUT_URL` | Leave unset to use the sandbox defaults (`authenticator-sandbox.azampay.co.tz`, `sandbox.azampay.co.tz`) | Administrator |
| 6 | Callback URL in the AzamPay sandbox portal | `https://<non-production backend>/webhooks/azampay` | Administrator |
| 7 | `AZAMPAY_CALLBACK_USER`, `AZAMPAY_CALLBACK_PASSWORD` (optional) | Extra callback check, if AzamPay is set to send them (secret) | Administrator |
| 8 | `PARTNER_PAYMENT_FINGERPRINT_KEYS` | `v1:<≥32 random characters>` (secret). Generate with a password manager; never reuse another secret. | Administrator |
| 9 | Switches | `PARTNER_PLANS`, `PARTNER_COMMERCIAL`, `PARTNER_BILLING`, `PARTNER_BILLING_INVOICING`, `PARTNER_BILLING_PAYMENTS`, `PARTNER_BILLING_PROVIDER`, `_ADMIN`, `_RECONCILE`, `_CHECKOUT`, `_INITIATION`. **Keep `PARTNER_BILLING_PROVIDER_AMOUNT_ATTESTED` off.** | Owner go-ahead for the sandbox run only |
| 10 | Not to be set | `AZAMPAY_SANDBOX_UNSIGNED_CALLBACKS` has no effect on partner billing and must not be relied on | — |
| 11 | Staff | One `partner_billing_reconcile` and two different `partner_finance_approve` test admins | Owner |
| 12 | Test partner | A TEST trainer, vendor or gym billing account with one issued TEST invoice; a sandbox test wallet number from AzamPay | Owner |

**Status on 23 Dec 2026: BLOCKED.** None of items 1–3, 6 or 8 is configured on any non-production backend that Claude can reach. Claude did not request credentials and did not run a sandbox payment. No sandbox evidence exists. Every P5c and P5c.1 payment result is **mocked-provider evidence**.

### Flows to demonstrate once configured (P5c.1 §4)

For each flow, record: date and time (EAT), the attempt id, the stage seen by the partner, the case (if any), the Revenue Centre figures before and after, and a screenshot of the AzamPay sandbox portal line **with the wallet number masked**.

| Flow | Expected with `AMOUNT_ATTESTED` off |
|---|---|
| Exact payment | `amount_not_attested` case; two people allocate from portal evidence; invoice paid |
| Declined / cancelled at the phone | Signed failure → `failed`; 60-second cooldown; new checkout allowed |
| No answer | `expired` + `outcome_unknown`; checkout refused `previous_payment_unresolved` until a callback or two-person resolution |
| Duplicate callback (AzamPay retry) | Recorded once; nothing applied twice |
| Unsigned callback (if sandbox sends them) | `unsigned_ignored`; attempt becomes `outcome_unknown` at its deadline |
| Rate limit | Fourth checkout on one invoice within an hour → `checkout_rate_limited` with `Retry-After` |
| Reconciliation job | Health shows a successful run under 30 minutes old; `booksBalanced: true` |

## 2. Daily manual reconciliation (owner: the named daily reconciler; deputy: a second `partner_billing_reconcile` holder)

Every working day before 10:00 EAT, and whenever `provider_reconciliation_alert` arrives:

1. **Health.** The last successful run is under 30 minutes old, and the switches are as expected.
2. **Figures (today and the previous day).** Check that `booksBalanced` is true; the portal shows a red banner if not. Note the totals for:
   - verified (automated / two-person);
   - applied;
   - credit;
   - reversed;
   - held;
   - outcome unknown;
   - unsigned;
   - outstanding.
3. **AzamPay portal export** for the same window. Match every successful collection with a `pbk…` reference to exactly one verified receipt or one open case. List anything unmatched, either way.
4. **Open cases**, oldest first (see §3).
5. **Paid, not applied.** Fix the cause, then retry activation (P4).
6. **Record** the day's check (who, when, totals, exceptions) in the finance log.

## 3. Unresolved-payment resolution (two people; never the same person)

| Case kind | Maker evidence required | Resolution |
|---|---|---|
| `outcome_unknown` | AzamPay portal search by our `pbk` reference **and** by the wallet's last three digits, over the attempt's window plus 24 h | Collection found: `allocate`, with the transaction id from the portal, the amount up to what was asked, and the evidence reference. Nothing found **24 h or more after the attempt**: `no_funds`, quoting the search. Searching sooner proves nothing. |
| `amount_not_attested` | Portal line with the same transaction id, amount and TZS | `allocate` the portal amount (never above the reported amount). Any difference → treat as `amount_mismatch`. |
| `amount_mismatch` | Portal line | `allocate` what arrived: a partial payment activates nothing, and an excess becomes non-cash credit once. |
| `second_success`, `success_after_failure`, `success_for_closed_attempt`, `reference_conflict` | Portal line, and confirmation that it is a separate collection | `allocate` (usually becomes credit) or `no_funds` |
| `unreadable_success` | Portal line; the transaction id is typed from the portal | `allocate` or `no_funds` |
| `allocation_retries_exhausted` | The attempt's `lastAllocationError` | Fix the cause first, then `allocate` |

**Evidence reference format:** `AZP-PORTAL <date> <portal transaction id> <masked wallet ***NNN> <who looked>`. Store screenshots in the finance evidence folder, never in the repository. Mask the wallet number. No credentials may appear in a screenshot.

**Never:**
- resolve your own proposal;
- type an amount you did not see in the portal;
- "fix" a row in the database;
- refund cash: credit is non-cash, and refunds stay out of scope.

## 4. Monitoring thresholds (proposed; owner to confirm)

| Signal | Threshold | Severity | Owner |
|---|---|---|---|
| Last successful reconciliation run | > 30 min | High | On-call engineer |
| `booksBalanced` false | Any | Critical: stop. Turn off `_CHECKOUT` and `_INITIATION`, keep `_RECONCILE`. | Finance lead + engineer |
| `outcome_unknown` open | > 0 older than 24 h | High | Daily reconciler |
| Held cases open | Any older than 2 working days | Medium | Daily reconciler |
| Verification pending without allocation | Any older than 10 min | High | Engineer |
| Unsigned callbacks for `pbk` references | > 3 a day | Medium: possible forgery or misconfiguration | Security |
| `checkout_rate_limited` / `checkout_cooldown` | > 20 a day | Low: abuse or UX problem | Product |
| Paid, not applied | Any older than 1 working day | Medium | Finance + engineer |

Alerts route through `OPS_ALERT_EMAILS` (not configured; prerequisite).

## 5. Exception ownership

| Exception | Owner | Backup |
|---|---|---|
| Open cases and daily reconciliation | Daily reconciler (`partner_billing_reconcile`) | Second reconciler |
| Case decisions | Finance approver (`partner_finance_approve`) | Second finance approver |
| Reversals, credit obligations (P4) | Finance lead | Owner |
| Job failures, books imbalance | Backend engineer on call | Owner |
| Suspected forged callbacks | Security reviewer | Owner |
| AzamPay contract questions | Owner (commercial relationship) | — |

## 6. Safe in-flight drain (switching off with money possibly moving)

1. Turn off `PARTNER_BILLING_PROVIDER_CHECKOUT` (no new checkouts), then `_INITIATION` (no new pushes).
2. Keep `PARTNER_BILLING_PROVIDER`, `_RECONCILE` and `_ADMIN` **on**. Callbacks for existing attempts are still recorded. With the amount not attested, they are held, never left behind.
3. Wait at least 10 minutes plus one job run. Every unanswered attempt becomes `outcome_unknown`.
4. Resolve every open case (§3), waiting 24 h before any `no_funds`.
5. Only when no attempt is `created`, `initiating`, `pending_provider`, `verification_pending` or `verified`, and no case is open, turn off `_RECONCILE`, `_ADMIN` and then `PARTNER_BILLING_PROVIDER`.

## 7. Forward-compatible rollback

- The migration `down` is **refused** while any attempt, event, case or resolve request exists. That is by design: payment history is never dropped.
- **Code rollback with data present:** roll back to a build that still contains the P5c tables. The earlier P5c build ignores the new columns, but its checkout would fail the new CHECK and NOT NULL constraints. So **drain first (§6) and keep checkout off** on the older build. Callbacks still work.
- **Never** delete provider rows to make `down` pass outside CI.
- **Fingerprint key loss:** checkout answers 503 until a key is configured. Replays of old keys are refused, never accepted. No money effect.

## 8. Production prerequisites (retained; none authorised)

All of the following stay open and are required before any production use:

- **R-01:** maker/checker separation for every scope, not only partner checker scopes.
- **R-07:** per-run key moved to the secret store (K-1, needs BFast).
- **R-13:** closed for P5c's own references. Keep the cross-product reference check under review before live.
- **R-16:** capture-trigger hardening.
- **BL-53:** hot-account throughput (measure).
- **AzamPay written confirmation** of the amount/currency guarantee and of the signed text (§4 of the contract doc), before `PARTNER_BILLING_PROVIDER_AMOUNT_ATTESTED` is ever turned on.
- **A real sandbox run** (§1), reviewed.
- **Legal:** the partner payment and account-credit terms (draft for counsel, `p5c1-payment-credit-terms-draft-for-counsel-2026-12-23.md`), invoice and receipt wording, and the refund policy, all pending Tanzanian counsel. Also the fiscal receipt decision (VFD/EFD).
- **Accounting:** sign-off of the figures definitions (credit is not revenue; verified = applied + credit + reversed), and of the daily reconciliation log.
- **Infrastructure:**
  - the fingerprint key in the secret store, with a rotation owner;
  - alert routing (`OPS_ALERT_EMAILS`);
  - BFast job logs retained.
- **Staffing:** a named daily reconciler and deputy, and two finance approvers.
- **Native Swahili review:** all P5c/P5c.1 texts are English placeholders marked for native review.
- **P6 partner UI** built against the stages and `reconciliation` field.
- **Release:** promotion RC → `main` on the owner's go-ahead, then a separate live authorisation (P5C-5 forbids live now).
- **Unchanged reminders:** trainer and vendor settlement and payouts stay manual; P5c collects partner fees only.
