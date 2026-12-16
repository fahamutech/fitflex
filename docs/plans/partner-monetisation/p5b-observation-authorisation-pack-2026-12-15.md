# P5b controlled observation: authorisation pack (NOT executed)

Date: 2026-12-15. Owner instruction P5b 4 of 4, §3. **Nothing in this pack has been run. Production observation is not
authorised.** It is the document the owner would approve, change or refuse before any observation outside the isolated
test databases. Every value marked *proposed* is a proposal, not a decision. Mechanism: backend migration
`20270306120100-partner-observation-p5b.cjs` and `src/services/partner-observation-service.mjs` (fitflex-functions, P5b),
API in `docs/partner-usage-api.md` "P5b".

## 1. Purpose

Measure how much partners actually use the five reliably observable meters, so that allowances, packs and plan tiers can
be designed from evidence rather than assumptions. It answers questions only: it charges, invoices, restricts and notifies
nobody, and it cannot write to any financial or entitlement table (database guard `partner_observation_guard`).

## 2. Period

*Proposed:* an initial period of **2 weeks** (the instruction allows 2–4), for example two whole EAT weeks starting on a
Monday after approval, then a review before any extension. A run is limited to 31 days by the database; a longer
observation needs a new run and a new key, approved again.

| Item | Proposed | Approved by owner |
|---|---|---|
| Start date | First Monday after written approval | ☐ |
| End date | Start + 14 days | ☐ |
| Review | Within 3 working days of the end | ☐ |
| Extension | Up to 4 weeks in total, new approval | ☐ |

## 3. Cohort

*Proposed:* all partner types, at most 200 billing accounts per run (database limit), sampling 100 % within the cohort.
Option for the owner: a named cohort of pilot partners (billing account ids recorded in the run, not in this document).
Partners are not contacted and see no change.

## 4. Sources (read-only)

`comms.sms`, `comms.whatsapp`, `comms.push_promotional`, `comms.campaign`, `vendor.bulk_import_rows`. Nothing else: no
member data, impressions or clicks, payments, check-ins, settlements or payouts. No provider (Beem, Meta, AzamPay) is called.

## 5. Data minimisation

Each record holds: an HMAC pseudonym of the billing account (a key per run, destroyed at the end), an HMAC of the source row
(for duplicate prevention), partner type, a coarse size band (small / medium / large / unknown), the day, the meter,
quantity, outcome (accepted / delivered / failed) and, for SMS, estimated segments. **Never** stored: message text, phone
numbers, names, emails, member identities, medical or training details, credentials, raw provider payloads, source row ids.
Reads use an allowlist of columns. Exports contain aggregates only.

## 6. Legal and privacy dependencies (open)

- Counsel view on observing partner usage under the partner terms and the PDPA 2022 (legal texts are drafts pending
  Tanzanian counsel; see `Legal/`). ☐
- Whether partners are told beforehand (owner decision). ☐
- Record of processing entry for the observation store. ☐

## 7. Retention

*Proposed:* observation records kept until the review ends plus 30 days, then removed by a separately approved action
(removal is **not** built or authorised in P5b; the removal preview is read-only). Aggregates kept as statistics. No
period is set until the owner approves one through `retention_policy_set` (two people, legal basis reference required).

## 8. Database permissions

- Observation writes go only to `PartnerObservation*` tables in a transaction marked `fitflex.observation = on`; the guard
  refuses any insert, update or delete on 16 financial and entitlement tables in such a transaction.
- Source reads run `READ ONLY` with `statement_timeout` (≤ 5 s) and `lock_timeout`.
- *Proposed before production:* a dedicated database role with `SELECT` on the five source tables and the observation
  tables only, and `INSERT` on the observation tables. Not created yet (needs the owner and the BFast database console).

## 9. Infrastructure impact

Bounded per call: batch ≤ 500 rows, ≤ 5,000 rows per collect call, statement timeout ≤ 5 s. *Proposed:* collection is run
by hand or by the hourly job at quiet hours only. Expected volume for 200 accounts over 2 weeks: small (thousands of rows),
to be confirmed in the dry run.

## 10. Switch dependencies

Server: `PARTNER_USAGE` and `PARTNER_USAGE_OBSERVATION` on, `PARTNER_OBSERVATION_ENVIRONMENT` set to the environment name
and listed in `PARTNER_OBSERVATION_ENVIRONMENTS`. The code refuses the name `production`; **observing production needs a
code change and a separate approval**, deliberately. Portal: `NEXT_PUBLIC_PARTNER_INTELLIGENCE`. All are off today.

## 11. Monitoring thresholds (proposed)

| Signal | Threshold | Action |
|---|---|---|
| Collect call duration | > 5 s (statement timeout) | Pause the run; investigate |
| Rows read per call | at the 5,000 cap twice in a row | Lower the batch; review volume |
| Reconciliation difference | > 1 % beyond rows without a billing owner | Pause; investigate before continuing |
| Any guard refusal | 1 | Kill the run; incident |
| Database load (BFast console) | visible rise in CPU / connections during collect | Pause |

## 12. Reconciliation targets

Per source and window: observed records vs source rows read (`GET …/reconciliation`). Target: equal, except rows without
a billing owner (reported) and rows excluded by cohort or sampling (explained in the response).

## 13. Incident response

1. Anyone with `partner_commercial` or `partner_billing` stops the run at once (`kill`, reason recorded); its key is
   destroyed and pseudonyms become unlinkable.
2. Tell the owner the same day: what happened, records affected, whether any data outside §5 was touched.
3. If personal data beyond §5 was captured: preserve the evidence, follow the counsel-reviewed breach procedure (draft).

## 14. Kill-switch procedure

Run level: **Stop now** on the run (one person, immediate, irreversible). Capture level (usage capture, not observation):
**Stop capture now** (one person; resume needs two). Server level: turn `PARTNER_USAGE_OBSERVATION` off (BFast env, needs a
restart). All three are logged.

## 15. Data removal

Removal preview only in P5b (counts; deletes nothing). Actual removal is a future, separately approved change.

## 16. Responsible personnel (to be named by the owner)

| Role | Person |
|---|---|
| Run owner (creates, collects) — `partner_commercial` | ☐ |
| Approver (different person) — `partner_commercial_approve` | ☐ |
| Stop authority — `partner_commercial` or `partner_billing` | ☐ |
| Privacy contact | ☐ |

## 17. Approvals required before anything runs

☐ Owner written approval of this pack (dates, cohort, sources). ☐ Counsel view (§6). ☐ Database role (§8). ☐ Environment
decision: a staging copy first (recommended), production only after a separate code change and approval. ☐ Release of the
P5b code to main (not requested).
