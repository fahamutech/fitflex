# P7.0 §12 — External dependency register (24 Dec 2026)

Nothing is marked complete without evidence. "Blocks" names the first P7 stage that cannot start without the item. Stages: P7.1 observation, P7.2 pricing validation, P7.3 read-only pilot, P7.4 voluntary paid pilot, P7.5 limited enforcement, P7.6 controlled expansion.

| ID | Dependency | Status | Responsible role | Required evidence | Blocks | Next action |
|---|---|---|---|---|---|---|
| E-01 | Tanzanian counsel engagement | Not started (pack prepared 2026-10-18, never sent) | Owner | Engagement letter; counsel's written opinions on Q-01..Q-49 relevant to billing | P7.3 (partner-facing wording); P7.4 | Owner sends the counsel review pack |
| E-02 | Partner billing terms | Draft pending counsel | Counsel + owner | Counsel-approved terms text and version; acceptance flow reviewed | P7.4 | Include in E-01 |
| E-03 | Invoice wording | Draft (examples in `invoice-examples/`) | Counsel + finance | Approved invoice template and wording | P7.4 | Include in E-01 |
| E-04 | Payment and account-credit terms | Draft for counsel (`p5c1-payment-credit-terms-draft-for-counsel-2026-12-23.md`) | Counsel + finance | Approved terms (credit never cash, no withdrawals) | P7.4 | Include in E-01 |
| E-05 | TRA fiscal requirements (EFD/VFD, VAT treatment) | Open (Q-37..Q-49) | Counsel + tax adviser | Written advice on fiscal receipt obligations for partner subscriptions | P7.4 | Owner engages a tax adviser |
| E-06 | Zanzibar (ZRA) fiscal requirements | Open | Counsel + tax adviser | Written advice for Zanzibar partners | P7.4 for Zanzibar partners only | Same as E-05 |
| E-07 | Approved tax configurations | Only TEST `TZ-UAT` exists | Finance + tax adviser | Approved tax configuration per jurisdiction, two-person approved in production | P7.4 | After E-05 / E-06 |
| E-08 | AzamPay sandbox credentials for partner billing | Not supplied for this module | Owner | Credentials in the backend secret store (never chat or git) | Sandbox validation (E-10); P7.4 if provider payments are used | Owner places them in BFast env for a sandbox environment |
| E-09 | Written AzamPay amount and currency guarantee | Not received | Owner, with AzamPay | Written statement that the callback amount and currency are authoritative | Enabling `PARTNER_BILLING_PROVIDER_AMOUNT_ATTESTED` (never before P7.4; manual payment works without it) | Owner asks AzamPay in writing |
| E-10 | Actual AzamPay sandbox validation of partner checkout | Not done (all provider evidence is MOCKED) | Engineering + owner | Sandbox run log with real sandbox callbacks; no fabricated evidence | P7.4 if provider checkout is offered; manual payment does not need it | After E-08 |
| E-11 | R-01 checker-scope separation platform-wide | Partial: partner checker scopes fixed; platform-wide is an owner decision; read-only query not run | Owner | Query output and decision record | P7.4 | Owner runs the read-only query |
| E-12 | R-07 observation key-encryption key | Built; key **not set** in any environment | Owner + BFast | `PARTNER_OBSERVATION_KEY_ENCRYPTION_KEY` set in the secret store; approval of a run succeeds | P7.1 | Owner sets it in BFast |
| E-13 | R-13 member-payment reference collision preflight | Documented; read-only production preflight **not run** | Owner | Preflight output showing no collision | P7.4 | Owner runs it on approval |
| E-14 | R-16 capture failure isolation | Built, dormant (default `fail_closed`) | Owner | Decision to keep `fail_closed`, or approve `isolate`, recorded | P7.1 (decision) | Owner decides |
| E-15 | BL-53 usage running-total monitoring | Partly built; needs a named alert owner and channel | Owner + ops | Named owner, alert channel, test alert received | P7.4 (before live charging) | Name the owner and channel |
| E-16 | Payment fingerprint key (`PARTNER_PAYMENT_FINGERPRINT_KEY`) | Not set | Owner | Set in the secret store; provider initiation refuses without it | P7.4 if provider checkout is offered | Owner sets it |
| E-17 | Alert routing (`OPS_ALERT_EMAILS`, shadow failure alert) | Not set | Owner | Addresses set; a test alert received | P7.1 | Owner sets it |
| E-18 | Finance staffing (maker and checker, two different people) | Not named | Owner | Two named people with the scopes; trained on the runbook | P7.3 (read-only answers) / P7.4 | Owner names them |
| E-19 | Support staffing (enquiry queue, escalation, one working day) | Not named | Owner | Named people; service target agreed | P7.3 | Owner names them |
| E-20 | Native Kiswahili review | Pack ready (`kiswahili/`); not started | Owner (native reviewer) | Reviewed workbook with approvals; code PR | P7.3 for Swahili-speaking partners | Owner assigns the reviewer |
| E-21 | Physical devices for UAT (Android, iPhone) | Not done; Android APK inputs and iOS App ID / profile / plist missing | Owner + testers | Device evidence pack (doc 03 §4) signed by an authorised tester | P7.3 | Owner completes doc 02 setup |
| E-22 | Authorised UAT testers | Not named | Owner | Named testers and sign-off | P7.3 | Owner names them |
| E-23 | Pricing approval (real prices, not TEST) | Not decided | Owner | Approved price list in the commercial catalogue, two-person | P7.2 | Owner decides after observation |
| E-24 | Billing-owner designations for multi-owner gyms | Procedure ready (doc 05); none done in production | Owner + finance | `billing_owner_set` requests approved | P7.4 for affected gyms | After the restored-backup count (doc 05 §2) |

Standing reminders:
- trainer and vendor settlement is still manual, and this module does not change payouts;
- every legal text is draft pending counsel;
- every partner switch is off in production;
- AzamPay is sandbox only.
