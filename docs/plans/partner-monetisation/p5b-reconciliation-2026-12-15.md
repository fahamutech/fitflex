# P5b requirements reconciliation (before implementation)

Date: 2026-12-15. Inputs: P5b instructions 1–4 (received in full, 2026-12-15), the P5a completion report, the P5b
observation plan and the P5c assessment, and the code on `release-candidate` (functions `48dffb7`, portal `40082c4`).
Everything P5b builds is test-only, switched off, and touches no production source.

## 1. Instruction 1 items already done or in progress

| Item | State |
|---|---|
| P5a post-merge CI | functions RC `48dffb7` push run: pass. Portal RC `40082c4` (my `f49c622` plus portal#332 from another workstream) push run: pass. Docs fitflex#187 merge commit `260887e` |
| Concurrent workstreams | Since P5a: portal#332 (event audit labels) on RC; functions main gained #436/#437 (owner counters, SMS link tokens). No overlap with partner monetisation files |
| Migrations | RC-only migrations sort after main's last (`20270225090000`); P5a's sort last; no duplicate file names. The duplicate timestamp *prefixes* (16) already exist on main and are unchanged |
| Test-only ceilings | P4c 14, P5a usage 3, P5a costs 8 `"isTest" = true` checks on RC; nothing removes them |
| BL-54 | Reported: fahamutech/fitflex-functions#438 (cause traced to the create path's order of replay and duplicate checks; no code changed) |
| Release 2 | Backend fahamutech/fitflex-functions#435 brought up to main `bd9b900` (head `1fb9388`, P4c only); portal fahamutech/fitflex-portal#341 opened (main + portal#305, head `dc6fad9`). Both drafts, not merged |

**Found while doing it:** the portal's e2e workflow only runs for pull requests into release-candidate. A pull request
into `main` runs only the build (its deploy step is skipped for pull requests, so nothing was deployed). Release 2 portal
e2e is therefore run locally on the exact heads and reported; changing the workflow needs your approval (rule: no CI/CD
changes without approval).

## 2. Contradictions and how I read them

| # | Between | Reading used |
|---|---|---|
| C1 | I2 §2 "approved archival" vs "no automated deletion is authorized" | Archival = an approved **manifest** (what would be archived, counts, a checksum) with no data moved or deleted. Moving or deleting data is future work after counsel sets periods. Decision P5B-D2 |
| C2 | I2 §1 "hold affected draft charges" vs the P4c database rule that an invoiced rating keeps its status and charge | The original charge leaves the draft (kept, cancelled, with its reason); a replacement charge for what remains joins the same draft; the ratings keep their history. Decision P5B-D1 |
| C3 | I3 asks for distributions, segmentation and percentiles vs I1 §4 "production observation is not authorized" | Everything is computed on synthetic or masked non-production data and labelled as such. Real figures only after the authorisation pack is approved |
| C4 | I3 §2 lists impressions, clicks and similar metrics vs the P4c source assessment | Only the five reliable sources are observed; everything else shows "unavailable — no reliable source", never an estimate |
| C5 | I3 §5 Basic / Growth / Pro vs the plan registry (P1 has free + default plans; "growth"/"premium" are plan *codes* only) | Draft simulation plans are separate, editable test records with no prices filled in (D-8). They never become real plans |
| C6 | I2 §3 "switch activation and deactivation" vs today's design (the job copies the server switch into the database) | The database switch can lag the server switch by up to one job run. P5b adds an immediate, recorded kill (one person may stop capture; resuming needs two people) and a switch history; the documented capture boundary is the database switch's recorded change time |
| C7 | I2 §5 "dedicated permission" vs Rule 6 | A new scope `partner_billing_lookup` in the portal user scope list. Called out in the PR; no existing grant is widened |

## 3. Defaults I will use (technical, configurable, not business decisions)

| # | Default |
|---|---|
| T1 | Late-review alert thresholds: none until set; test fixtures use 3 / 7 days. Alerts are records only (BL-51) |
| T2 | Outbox: lease 5 min, back-off 1/5/30/120 min, give up after 5 (P5a). Replay of a given-up row needs two people |
| T3 | Observation batch 500 rows, at most 1 connection, `statement_timeout` 5 s, `lock_timeout` 1 s, read in `READ ONLY` transactions |
| T4 | Pseudonym = keyed HMAC-SHA-256 of the account id; the key is a server secret (test key in specs); see P5B-D3 |
| T5 | Observation sampling: off (100 %) unless a rate is set per run |
| T6 | Retention categories ship with no period ("keep"); financial categories can never get a period |

## 4. Decisions needed before building (recommendations first)

| # | Decision | Options | Recommendation |
|---|---|---|---|
| **P5B-D1** | Correcting disputed usage on a **draft** invoice | (a) Replace the charge on the draft: the original charge is cancelled with reason `usage_corrected` and its line removed; a replacement charge for the remaining quantity joins the same draft; totals recalculated; a correction record links both; (b) take the disputed charge off the draft and let the rest be issued | **(a)**: one invoice, correct when issued, full history. The draft cannot be issued while a dispute on any of its charges is open |
| **P5B-D2** | What "approved archival" does in P5b | (a) Manifest only: two people approve a record of what would be archived (category, cut-off, counts, checksum); nothing moved or deleted; (b) copy to an archive table and mark originals | **(a)**: no deletion or movement until counsel sets periods |
| **P5B-D3** | Pseudonymous partner keys in observation | (a) One key per observation run (runs cannot be linked); (b) one stable key (trends across runs, more re-identification risk) | **(a)**, with partner attributes stored as coarse bands (type, plan, account-age band) |
| **P5B-D4** | Fields the finance-only lookup returns | (a) Account id, account number, business name, partner type, account status, currency, tax jurisdiction; no email, phone or address; (b) also the billing contact email | **(a)** |

**Answered by the owner on 2026-12-15:** P5B-D1 replace on the draft (as recommended); P5B-D2 manifest only (as
recommended); P5B-D3 new key per run (as recommended); **P5B-D4 business fields plus the billing contact email** (not
the recommendation). The lookup therefore returns personal data (the billing email); it is shown only to holders of the
new scope, never logged in audit payloads, and excluded from exports.

## 5. External dependencies (unchanged unless noted)

Counsel: retention periods, observation lawful basis and notice. Accountant: revenue recognition (P5A-Q2), credit notes on
drafts. Beem / Meta: statements and tariffs (P5A-Q1). AzamPay: live KYC (P5c). Native Swahili reviewer.

## 6. Order of work

1. Backend remediation: draft disputes (P5B-D1), retention (D2), outbox resilience + kill switch, BL-51, BL-50 (D4).
2. Backend observation store, controls and sources; intelligence, simulators, provider validation, accounting view; BL-53.
3. Portal Commercial Intelligence Centre sections (inside the existing centre), e2e.
4. Documents: observation authorisation pack, P5c decision register.
5. Pull requests into release-candidate, CI, merge when the criteria are met; completion report; **stop**.
