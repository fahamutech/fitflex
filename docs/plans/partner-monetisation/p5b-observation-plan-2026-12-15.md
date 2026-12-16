# P5b proposal: controlled usage observation (plan only)

Date: 2026-12-15. Owner instruction P5a 4 of 4, §4. **This is a proposal. Nothing in it has been run.** P5b is not
authorised; it starts only after the owner approves it in writing. No real production source is read, and no test-only
restriction is removed, until then.

## 1. What P5b would answer

How much each partner actually uses of the twelve assessed meters (P4c meter assessment), what that use costs FitFlex at
the provider, and what the draft prices and allowances would mean commercially. It answers questions; it charges nobody,
restricts nothing and sends nothing.

## 2. Environments

| Environment | Purpose | Data |
|---|---|---|
| Local / CI (`fitflex_ci_*`, `fitflex_e2e_*`) | Build and test the observer | Fixtures only (as today) |
| Staging observer (new, isolated) | Dry runs against a **copy** of production operational tables, restored from a backup | Copy, masked (see §5) |
| Production observer (read-only) | The observation itself | Read-only reads of production operational tables; writes only to the observation store (§6) |

The production billing tables keep their database `isTest = true` ceiling. The observer never writes to them.

## 3. Data sources (read-only)

Only the sources the P4c assessment found reliable: `CommunicationMessage` (SMS, WhatsApp, marketing push), `CommunicationCampaign`
(marketing sent), `VendorImportRow` (applied), add-on service fulfilment (`delivered`). Impressions and clicks
(client-reported) and the four synthetic meters stay out. Beem delivery reports and AzamPay are **not** called; provider
cost comes from statements the owner supplies (§9).

## 4. Test and real data boundary

| Item | Rule |
|---|---|
| Real operational rows | Read, never changed. Counted into the observation store only |
| Billing, invoices, charges, credit | Not touched. No real invoice, no partner charge |
| Partner notifications | Off. Templates exist (BL-42) but nothing is sent |
| Enforcement | Stays at shadow. No restriction |
| Test fixtures | Never mixed with real counts: every observation row carries `source = production_observation` |

## 5. Privacy assessment (to be confirmed by counsel)

- Stored per event: ids, meter, quantity, provider units, timestamps, delivery status. **Never** message text, phone
  numbers, names or provider payloads (the P4c ledger rule, already enforced in code and tests).
- Partner-level figures are business data of the partner; individual members are not identified.
- Purpose limitation: commercial planning only. Lawful basis and the notice to partners need Tanzanian counsel
  (Personal Data Protection Act 2022). Legal texts remain drafts pending counsel.
- Staging copies are masked: phone numbers and message bodies are replaced before the copy is used.

## 6. Isolated observation storage

A separate schema (proposal: `observation`) or a separate database, with its own role: **SELECT** on the listed
operational tables, **INSERT** on the observation tables, nothing else. No foreign keys into billing. Dropped in one
step (§13).

## 7. Retention

Configurable. Proposal: keep raw observation rows for the observation window plus 30 days, then keep monthly aggregates
only. The actual periods need legal approval (backlog BL-19).

## 8. Expected volumes

Not assumed. Step 1 of P5b counts rows per source per day on the staging copy and reports them before anything runs in
production. The P5a load test (isolated database, one Apple M5 laptop) sustained 469 to 1,170 events per second across
50 accounts with four application instances. That is harness capacity, **not** a production figure.

## 9. Reconciliation and provider cost measurement

- Reuse the P5a cost registry: providers, services and rates entered as `quote` or `contract` only when the owner
  supplies the documents; until then `fixture`.
- Provider statements (Beem SMS first) entered by finance as files the owner provides. The P5a reconciliation lists each
  difference (missing cost, unexpected charge, duplicate, quantity mismatch, failed-but-billed, accepted-undelivered,
  cost difference, unverified tariff).
- SMS stays non-billable until segment counts are confirmed against a provider statement (P5a guard).

## 10. Commercial reporting

Monthly per partner type and meter: use, the share inside today's allowances (none decided yet), the cost at provider
rates, and the simulator applied to the owner's draft prices. Figures are labelled estimates. No revenue is recognised.

## 11. Switch dependencies

| Switch | P5b |
|---|---|
| `PARTNER_USAGE`, `PARTNER_USAGE_ADAPTERS` | Not used in production. The observer is a separate read-only job, so the billing ledger stays empty |
| `PARTNER_USAGE_COSTS` | On in the staging observer only |
| New `PARTNER_USAGE_OBSERVE` (proposed) | Off by default; the only switch the production observer reads |
| `PARTNER_BILLING_NOTIFICATIONS`, enforcement | Stay off / shadow |

## 12. Performance safeguards

Batched reads by primary key ranges (no table scans at peak), at most one connection, a statement timeout, run outside
peak hours (East Africa Time), stop automatically if replication lag or database load passes a threshold the owner sets.
A dry run on the staging copy first, with timings reported.

## 13. Rollback and data removal

Switch off `PARTNER_USAGE_OBSERVE`, then drop the observation schema (one statement). Nothing else changes, because
nothing else was written. A removal log records who dropped what and when.

## 14. Decisions the owner would need to make

P5B-1 observation window (proposal: 30 days). P5B-2 staging copy and masking approach. P5B-3 which provider statements
can be shared. P5B-4 counsel sign-off on notice and retention. P5B-5 load thresholds for the automatic stop.

## 15. Estimate

About 6 to 8 working days after approval: observer and schema 2, staging dry run 1, statements and reconciliation 1 to 2,
reports 1, review and documentation 1 to 2. Excludes waiting time for counsel and provider documents.
