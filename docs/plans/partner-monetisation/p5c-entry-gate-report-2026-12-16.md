# P5c entry gate report (2026-12-16)

> **Status note (2026-12-23):** this report is a snapshot from 2026-12-16. Since then the gate PRs (functions#445, portal#350) and the controls (functions#446, portal#353) were merged into release-candidate, and all of it reached `main`, dormant, through the owner-approved whole-release-candidate promotions of 2026-12-20 (functions#465, portal#363, parent fitflex#214) and 2026-12-22 (functions#479). Every partner switch is off. The current status is in `p5c-authorisation-status-2026-12-16.md`.

Instruction: "FitFlex Africa — P5b.1 Conditional Acceptance and P5c Entry Gate".

**Nothing went to `main`. No production migration, deployment, production observation, live provider call, real charge, real invoice or partner restriction took place.** Every partner switch is still off.

## 1. P5b.1 acceptance

| PR | Head verified | Checks | Result |
|---|---|---|---|
| fahamutech/fitflex-functions#443 | `aa483ca` | Backend Unit Tests **pass** | merged into RC as `d21cf33`; post-merge RC Backend Tests **pass** |
| fahamutech/fitflex-portal#346 | `d2301ef` | type-check, e2e 1/2/3, build flags, and the commercial real-backend e2e (re-run after the backend gained RC's gym-directory work) all **pass** | merged into RC as `fbbf815`; post-merge RC Portal Checks **still running when this report was written** |
| fahamutech/fitflex#196 (docs) | `27c0a34` | none configured | merged into RC as `69e507f` |

Other acceptance checks:
- **Vendor-import test change:** not a production defect; the view removal does not hide a migration dependency.
- **Migrations:** fresh migration, upgrade and rollback all pass.
- **Mobile:** regression and contract pass (277 payment tests). No mobile change was needed.
- **Merge order:** after all checks were green, release-candidate was checked for movement. The portal PR was 12 commits behind RC, with no file overlap. The merges used plain merges.

A portal RC run on `fc7c74e`, from before the P5b.1 merge, failed one P5b intelligence e2e test (`partner-intelligence.spec.ts:104`). The P5b.1 PR's own real-backend run passed that test. The post-merge run on `fbbf815` is what settles it.

## 2. Release 2 readiness (P4c only)

Detail: `docs/release/release-2-approval-pack-2026-12-16.md`.

- **functions#435 (`6182efd`):** CI passes; `main` has not moved since.
- **portal#341:** brought up to today's `main` (5 event-fix commits from another session) and is now at `e14945e`. The only overlapping file, `src/lib/i18n.ts`, merged without conflict. Type-check passes and CI passes on `e14945e`.
- **Exclusions:** P5a, P5b, P5b.1 and P5c are all excluded; a path check found no P5 files.
- **Combined commercial e2e:** 33 passed, 1 skipped, 0 failed.
- **Deploy job:** deploys only on a push to `main` or a manual run.
- **Migrations:** two additive migrations, ordered correctly.
- **Runtime:** no array `onGuard`.
- **Open owner checks (B1–B7):** backup, restore, environment, runtime image and quiet window. I cannot do these; they need production access.

## 3. Entry-gate remediation

Backend: fahamutech/fitflex-functions#445. Portal labels: fahamutech/fitflex-portal#350. Both are open into RC, with CI running when this report was written.

| Item | Done | Evidence |
|---|---|---|
| R-13 reference isolation | DB trigger: one provider transaction approves one payment across products, with an advisory lock per key. Partner references cannot block member, shop or event payments, and the reverse holds too. Provider uniqueness is not weakened; approved history is not re-checked | collision, duplicate, cross-product, cross-account and concurrent tests |
| R-15 reader regression | Aliased, raw and query-builder readers, triggers, views, materialized views and DB functions are all classified. Cross-product admin and account erasure are kept on purpose | spec mutation-checked |
| R-02 reversal | Unused credit is reversed. Consumed credit becomes an obligation, never a negative balance or a clawback. Credit-note credit is held, not removed. Two-person `reversal_reconcile` (debit adjustment made for it, repayment, or write-off). No automatic cash refund, no confiscation | 7 tests plus 2 review tests (unused, partly used, fully used, credit note, several reversals, concurrent use, failed and retried) |
| R-14 idempotency | Reservations: same request returns the original; a different one gets `idempotency_key_conflict`. Other paths assessed (financial-request duplicates noted as an owner decision) | concurrent cross-account test |
| R-11 DB safeguards | Notice and charge amounts and identity are immutable, status moves forward only, no deletes; verifier ≠ submitter and run approver ≠ creator are validated CHECKs (no existing row broke them) | direct-SQL tamper tests |
| R-12 in-transaction re-checks | Plan, add-on and meter drafts are locked against pending publications | race tests (mutation-checked) |
| R-10 tax jurisdiction | First assignment by one person; any change two-person, with reason and effective date (or on approval). Append-only history; issued invoices never re-priced; tax policy subject to accountant and counsel | test |
| BL-53 | Running total and account lock kept. Read-only snapshot reconciliation, re-confirmed under the lock. Alerts (never sent). Cap check uses `max(running, exact)` while an alert is open. Two-person repair | drift up and down, repair, concurrency without false alarms |
| CIC | `services.completed` can never be billable | test |

### Independent review (read-only, authorised)

The review found 2 high, 2 medium, 4 low and 2 info findings, with no critical ones. All are now fixed or noted:

- **F1 (high):** credit-note credit was counted twice across several reversals. Fixed.
- **F2 (high):** an obligation could be closed by an unrelated record. Fixed: records must be tied to the reversal.
- **F3 (medium):** concurrent use of one reference. Fixed with an advisory lock and a unique index.
- **F4 (medium):** an "effective now" tax change expired before approval. Fixed: it now takes effect on approval.
- **F5 (low):** a future-dated jurisdiction left the account column stale. Fixed: the lifecycle run syncs it.
- **F6 (low):** Unicode key mismatch. Fixed: the stored key is used.
- **F7 (low):** sponsor invoice numbers were treated as transactions. Fixed.
- **F8 (low):** a false alert after a concurrent repair. Fixed: the mismatch is re-confirmed under the lock.
- **F9 (info):** gaps in the reader spec. Fixed.
- **F10 (info):** the R-13 trigger is not flagged. Called out under Rule 6.

No unresolved findings remain. The fixes were not re-reviewed by the reviewer.

### Regression evidence

| Run | Result |
|---|---|
| Full backend suite, fresh DB, before the review fixes | 4654/4654 |
| Partner, payment and B2B billing regression after the review fixes, fresh DB | 563/563 |
| Migration paths | fresh migrate, rollback of all five gate migrations, re-migrate: OK |
| Portal | type-check OK |
| Mobile | no contract the app uses changed (`reference_already_used` unchanged) |

The full suite was not re-run after the review fixes. CI on #445 runs it.

## 4. Rule 6 inventory

- Endpoint behaviour:
  - the tax-jurisdiction setter now refuses changes after the first assignment;
  - new 409 codes: `reference_used_by_another_payment`, `credit_obligation_open`, `resolution_ref_*`, `tax_jurisdiction_needs_approval`, `effective_date_in_past`, `change_already_scheduled`, `no_change`, `alert_not_open`, `idempotency_key_conflict`, `plan_version_under_review`, `addon_version_under_review`, `meter_version_under_review`, `meter_never_billable`;
  - `insufficient_credit` can include `heldTzs`;
  - new request kinds `reversal_reconcile`, `tax_jurisdiction_change` and `usage_overage_use_repair`;
  - `debit_adjustment` accepts `reversalNoticeId`;
  - two new usage routes.
- Payments: the R-13 trigger runs on every `PaymentRequest` approval and is not behind a flag.
- No pricing constant, payout engine, check-in or `src/auth` change.

## 5. Assessments

These are in `p5c-gate-assessments-2026-12-16.md`:
- **R-01:** a self-approval path through second accounts exists for settlements, refunds, B2B billing, promotions, KYC and recovery. The fix is proposed; no permission was changed.
- **Observation backlog:** R-07, R-08, R-16 (capture is fail-closed today; option B proposed), BFast roles, secrets, legal holds, retention, exports and Swahili.
- **CIC traceability.**

## 6. Owner decisions needed

1. **R-01:** approve the platform-wide approach (super-admin-only checker scopes; report first, then decide account by account).
2. **R-14:** add an idempotency key or a duplicate check to financial requests?
3. **R-16:** approve option B (isolate capture failures and recover them through the adapters)?
4. **R-07 and R-08:** key storage, and the lookup rate-limit values.
5. **Release 2:** B1–B7, then go or no-go.
6. Merge functions#445 and portal#350 into RC once CI is green? The instruction allows RC merging after mandatory CI. I will merge only when every check passes and report it.

## 7. P5c readiness

The mandatory entry gate items (R-13, R-15, R-02, R-14, R-11, R-12) are remediated and tested, along with R-10 and BL-53. **Next: authorisation to execute the previously supplied P5c Instructions 1–4.** P5c has not been started.

Known gaps:
- trainer and vendor settlement are still paid by hand;
- the partner billing legal texts and the tax policy are drafts pending Tanzanian counsel and an accountant;
- every partner flag is off;
- AzamPay is sandbox;
- Swahili strings are English placeholders.
