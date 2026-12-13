# Gym Directory & Ownership Claiming — 08 Approved Phase 1 decisions

Phase 1. 2026-12-13. Recorded from the owner's Phase 1 authorisation (chat, 2026-12-13). Where the authorisation left a detail open, the choice made here is marked **[interpretation]** and listed again in 15 §Decisions needed.

## Approved direction

| Id | Decision | How Phase 1 applies it |
|---|---|---|
| D-01 | Extend the existing `Gym` record; no separate business table | Three additive migrations on `"Gym"` (M1–M3); no new tables |
| D-02 | Four independent dimensions | `ownershipStatus`, `commercialStatus`, `listingVisibility`, `operatingStatus` (+ `publicationBasis`, recorded separately) |
| D-03 | Discovery-only listings stay out of legacy endpoints and older app responses | A listing's legacy `status` is `listed`, never `active`; every older list and check reads `status === 'active'`, so listings never appear or sell. Done on the server, not by app filtering |
| D-04 | One central commercial eligibility service | `src/services/gym-commerce-gate.mjs`, used by check-ins, sales, payment start and fulfilment, trainer, booking paths |
| D-05 | Reuse `User.gymId` / `User.gymIds` / `OrgMembership` for owners | Unchanged; `ownershipStatus` follows them through a write hook (`src/bootstrap/gym-ownership-hooks.mjs`) |
| D-06 | Claiming is separate from activation | A claim (Phase 2) can only change `ownershipStatus`; nothing in Phase 1 lets a claim or an ownership change grant eligibility |
| D-07 | Fix R-01, R-03, R-04, R-05 first | Phase 1A, see 09 |
| D-08 | Website directory later | No public directory endpoint, page or screen in Phase 1 |

## Rulings on the Phase 0 questions

| Id | Ruling | Applied as |
|---|---|---|
| Q-09 | Do not auto-classify existing gyms as active partners; keep legitimate behaviour; assess first; flag ambiguous records, never silently activate/deactivate | Backfill maps each gym from its current status (active stays active, suspended stays suspended…). Active gyms with no owner account stay active and get `ownerReviewRequired = true`. Unknown status values are flagged, not activated. Read-only assessment script: 11 |
| Q-11 | Disputes ≠ suspensions; confirmed suspension blocks new sales and check-ins; temporarily closed: no new sales/visits; permanently closed: no transactions; history kept; paid entitlements not auto-cancelled | Gate rules in 12. `disputed` never refuses. Suspending/closing changes no plan, visit, invoice or payout. A payment that arrives after a suspension is held, not activated, and marked refund-due |
| Q-18 | Directory listings counted separately; partner/finance/corporate figures not inflated | Finance usage and period reports, B2B benefit gym lists and pass tier lists exclude never-commercial gyms (`countsAsPartner`) |

## Owner decisions at Phase 1 closure (2026-12-13)

| # | Decision | Applied as |
|---|---|---|
| 1 | Removing the last owner suspends commercial operations and keeps history | Now applied to every way an owner can go: their own removal, admin removal, admin unlinking, account deletion |
| 2 | Active ownerless gyms are reviewed one by one after a separately authorised production assessment | Flagged only; nothing changed automatically |
| 3 | Held payments are refunded manually by Finance/Operations, internal target 2 working days | Refund due recorded once; Finance can raise the refund for plans, custom passes and trainer sessions |
| 4 | Keep `GYM_COMMERCE_GATE` with off / shadow / enforce | Unchanged |
| 5 | Directory-only restrictions apply in every mode | Tested in all three modes |
| 6 | M8 implemented and tested before listings enter shared environments | Plan in 17; not built |
| 7 | Ownership transfer and refund management screens are separate future work | Not started |

## Interpretations made in Phase 1 [interpretation]

1. **Last owner leaves (R-03).** The gym is kept with all its records and its commercial state becomes `suspended` (reason `owner_removed_pending_admin_review`) until an admin decides. Before Phase 1 the same action deleted the gym and, through cascades, its visits and invoices. Members' paid plans are kept but they cannot check in there meanwhile. Alternative the owner may prefer: keep it active with `ownerReviewRequired` (members keep checking in). See 15 §Decisions.
2. **Temporarily closed** maps to legacy status `inactive` so every older check refuses it and older lists hide it.
3. **Ownerless active gyms** (flagged for review) keep trading in `off` and `shadow`; only `enforce` refuses them. Default is `off`.
4. **Reviews** are refused only at never-commercial or merged gyms; members can still review a suspended or closed gym they used.
5. **A gym that began as a directory listing** becomes commercial only with an owner whose KYC case is `approved`. The pre-2026-09-28 exemption never applies to it (Q-08 recommendation, consistent with "legacy KYC exceptions must never activate a newly claimed gym").
6. **Admin-created gyms** keep today's behaviour (active unless the form says otherwise) and are recorded as `admin_partner`, unclaimed, flagged for owner review.
