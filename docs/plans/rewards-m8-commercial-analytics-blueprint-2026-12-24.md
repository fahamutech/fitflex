# FitFlex Rewards — M8 commercial analytics: discovery and design blueprint

Date: 2026-12-24 · Decision: D-R140 · Status: **design only. No M8 code exists and none is authorised.**

This document answers one question for the founder: *when a gym runs a reward campaign, can FitFlex and the gym each see, honestly, what it did and what it cost?* It is written from the code and schema on `fitflex-functions` release-candidate `5016d7b` (read on an isolated test database; no live data was read).

Things a reader must keep in mind throughout:

- Rewards are **partner-funded**. FitFlex does not pay for a reward. FitFlex's exposure is indirect: a campaign that reaches FitFlex Pass visitors can raise the number of Pass visits at that gym, and Pass visits are what FitFlex pays gyms for.
- Every figure here is **read-only**. M8 must never compute, change or duplicate a payout, payment, subscription or settlement figure. Where a money figure is shown it is copied from the settlement engine's stored result.
- Vendor and trainer settlement are still done by hand, legal texts are still draft pending Tanzanian counsel, all Rewards switches are off in production, and Swahili wording is draft pending native review. None of that changes here.

---

## 0. What the code actually does today (discovery)

### 0.1 How FitFlex pays a gym for Pass visits — it is not a flat fee per visit

Source: `src/shared/settlement-engine.mjs` (`settlement-engine/1`), `src/services/settlement-service.mjs`, tables `MemberCycleSettlement`, `GymSettlementLine`, `GymSettlement`, `SettlementVisit`, `GymRateCard`, `SettlementRule`, `PassTierVersion`.

1. Settlement is per **member pass cycle**, and inside it per **gym**. A visit is one gym on one East Africa Time day; a second check-in at the same gym the same day is not paid.
2. Each gym has a rate card with three retail prices (daily, weekly, monthly). The wholesale rate FitFlex pays is the retail price less a discount, limited by a ceiling, each set per rule in force at the cycle start.
3. The amount for one member at one gym in one cycle goes by **bracket**, not by multiplication:

   | Payable visit-days at that gym in the cycle | FitFlex owes the gym (before the cap) |
   |---|---|
   | 1–3 | visits × wholesale daily |
   | 4–7 | one wholesale weekly |
   | 8–14 | two wholesale weekly |
   | 15 or more | one wholesale monthly |

   A guard keeps the amount from going down when the count goes up.
4. A **network cap** then applies per member cycle: the total owed to all gyms for that member cannot exceed a set share (`networkPayoutBps`) of what was actually collected and approved for that cycle. If the cap bites, every gym's amount is scaled down in proportion.
5. Company-funded (B2B) visits use the same brackets, per beneficiary per calendar month, capped against what was charged for those visits.
6. A cycle is final only after it ends, plus the 24-hour grace, plus a 7-day dispute window. Runs are monthly. The settlement job is still in **shadow** mode in production (results stored, never payable).

**What this means for Rewards analytics.** The extra cost to FitFlex of one more Pass visit is not a constant:

- the 2nd or 3rd visit in a cycle costs one more daily rate;
- the 4th visit moves the member to the weekly amount (a jump that can be smaller or larger than a daily rate);
- visits 5, 6 and 7 cost **nothing more**; visit 8 costs a second weekly; visits 9–14 nothing more; visit 15 moves to monthly; anything after is free;
- if the member's network cap is already reached, an extra visit at gym A costs FitFlex **nothing in total** but moves money from the member's other gyms to gym A.

So "visits × a rate" would be wrong in both directions. M8 must read the stored bracket result and, for "what would it have been without the campaign", re-run the *pure* engine function on a counterfactual visit list (section 2.4) — never invent a per-visit price.

### 0.2 Direct membership (the gym's own passes)

Tables `GymPassPlan` (name, category, duration value and unit, price), `GymPassPurchase` (plan, gym, purchaser, payment request, status, snapshot, start, expiry), `Subscription` rows of type `direct_sub` with `homeGymId`, `PaymentRequest` (amount, status, provider, `passPurchaseId`). The member pays through AzamPay or a recorded manual payment. The commission range constant exists (`DIRECT_SUB_COMMISSION_PCT` 10–15) but the amount actually kept is a commercial setting, not something this document may assume (founder decision M8-D3 below).

### 0.3 Attendance

`Checkin`: member, gym, time, method, `subscriptionType` (`platform_pass`, `direct_sub`, `b2b_benefit`, gym pass), pass tier, `visitConsumed`, `status` (valid, disputed, flagged, voided), `businessDate`, source. This is the single source of attendance for both settlement and Rewards.

### 0.4 Rewards

- `LoyaltyCampaign` (gym, status, dates, stock, committed count, closure and termination fields) and `LoyaltyCampaignTerms` (versioned: stamps required, audience, historical Pass requirement and window, welcome credits, validity, **the gym's own estimated cost per reward**, objective).
- `LoyaltyEnrolment` with `joinedVia` (`direct_membership` or `pass_visits`) and `joinEvidence`; `LoyaltyEnrolmentAttempt` (every refused or successful attempt with a reason).
- `LoyaltyStampEntry` (append-only ledger: earn, welcome credit, reversal, restore; each earn points at its `Checkin`) and `LoyaltyStampDayClaim`.
- `LoyaltyCompletion`, `LoyaltyReward` (reserved → issued → redeemed / expired / released / voided / under review), `LoyaltyRedemption`, cases and corrections.
- `LoyaltyEvent` (append-only history), inventory warnings, reconcile runs.
- An attribution service already exists (`loyalty-attribution-service.mjs`, M5B): participants by how they joined, visits before and after joining, Pass-visitor-to-direct-member conversion, completions, the gym's estimated reward cost, and a count of the participants' visits that the settlement engine recorded. It is aggregate-only and read-only. M8 extends this service; it does not start again.

### 0.5 Gaps found

| Gap | Why it matters |
|---|---|
| No stored "view" or "impression" of a campaign | A funnel cannot start at "saw it"; it starts at "tried to join" (`LoyaltyEnrolmentAttempt`). |
| Estimated reward cost is the gym's own figure, per reward, in the terms | Partner cost is an *estimate declared by the gym*, never an audited cost. It must be labelled that way everywhere. |
| Settlement is monthly and lags (cycle end + grace + 7 days) and is shadow-only in production | FitFlex payout impact for a running campaign is a **projection** until the cycle settles; in production today there is no payable figure at all. |
| No comparison groups defined | "Incremental" needs a baseline; none is stored. |
| A member can hold a Pass and a direct membership in sequence | Conversion must be dated from the first join, and progress is preserved (journey proven in the M7-5 acceptance run). |

---

## 1. Metric dictionary

Each metric has an id, a plain meaning, and who may see it (G = gym owner and campaign managers; A = FitFlex admin). "Gross" always means *what happened*; "incremental" always means *what happened beyond what we estimate would have happened anyway* and is always shown with its method and a confidence label.

### Participation

| Id | Name | Meaning | G | A |
|---|---|---|---|---|
| P1 | Join attempts | People who tried to join | ✔ | ✔ |
| P2 | Joined | Enrolments created (members, de-duplicated) | ✔ | ✔ |
| P3 | Joined as direct member / as Pass visitor | P2 split by `joinedVia` | ✔ | ✔ |
| P4 | Refused, by reason | Attempts refused (not enough past visits, closed, full, and so on) | ✔ (reasons in plain words) | ✔ |
| P5 | Active participants | Enrolments still active | ✔ | ✔ |
| P6 | Left or removed | Ended enrolments by reason | ✔ | ✔ |

### Progress and rewards

| Id | Name | Meaning | G | A |
|---|---|---|---|---|
| R1 | Progress distribution | Members at 0, welcome-credit only, partial, one visit left, complete | ✔ | ✔ |
| R2 | Completion rate | Completions ÷ joined, for members observed long enough | ✔ | ✔ |
| R3 | Median days to complete | From join to completion | ✔ | ✔ |
| R4 | Rewards issued / redeemed / expired / outstanding | From `LoyaltyReward` | ✔ | ✔ |
| R5 | Redemption rate and median days to redeem | Redeemed ÷ issued | ✔ | ✔ |
| R6 | Stock used | Committed ÷ total, with the 80 / 95 / 100 % levels already in the product | ✔ | ✔ |
| R7 | Disputes and corrections | Open and closed cases, corrections, "not available" reports | ✔ (own gym) | ✔ |

### Attendance

| Id | Name | Meaning | G | A |
|---|---|---|---|---|
| V1 | Gross visits by participants | Valid visit-days at the gym by participants after joining | ✔ | ✔ |
| V2 | Visits per participant per week | V1 normalised | ✔ | ✔ |
| V3 | Baseline visits | The same members' visit-days at this gym in the 30 days before joining (section 2.2) | ✔ | ✔ |
| V4 | Estimated incremental visits | V1 less the expected visits (method and confidence shown) | ✔ (as "estimated extra visits") | ✔ |
| V5 | Visit mix | Participants' visits by `subscriptionType` | split shown as direct / Pass only | ✔ full |

### Membership and conversion

| Id | Name | Meaning | G | A |
|---|---|---|---|---|
| C1 | Pass visitors who became direct members | Of members who joined as Pass visitors, those who later bought the gym's own pass | ✔ | ✔ |
| C2 | Median days to convert | From join to first direct membership | ✔ | ✔ |
| C3 | Still direct members | Of C1, those with an active direct membership now | ✔ | ✔ |
| C4 | Renewal after reward | Direct members whose next renewal fell after a completion and who renewed | ✔ | ✔ |
| C5 | Direct membership revenue from converted members | Sum of approved payments for those purchases | ✔ (their own revenue) | ✔ |

### Cost and commercial result

| Id | Name | Meaning | G | A |
|---|---|---|---|---|
| K1 | Gym's estimated reward cost | Issued-or-redeemed rewards × the gym's declared cost per reward | ✔ | ✔ |
| K2 | Outstanding reward commitment | Reserved + issued-not-redeemed × declared cost | ✔ | ✔ |
| K3 | Gym's Pass income from participants (settled) | Sum of `GymSettlementLine.finalTzs` for participant cycles at this gym | ✔ **only once the founder approves showing it** (M8-D2) | ✔ |
| K4 | FitFlex Pass payout for participants (settled) | Same figure from FitFlex's side, plus cap effects | ✖ | ✔ |
| K5 | Projected Pass payout, running cycles | Engine run on visits so far (not final) | ✖ | ✔ |
| K6 | Estimated incremental FitFlex payout | K4 (or K5) less the engine run on the counterfactual visit list (section 2.4) | ✖ | ✔ |
| K7 | Network-cap redistribution | Money moved between gyms because a capped member visited this gym more | ✖ | ✔ |
| K8 | FitFlex margin on participant cycles | Collected and approved amount less total payout for those cycles | ✖ | ✔ |
| K9 | Estimated cost per extra visit (gym view) | K1 ÷ V4 | ✔ | ✔ |
| K10 | Estimated cost per converted member (gym view) | K1 ÷ C1 | ✔ | ✔ |

Never shown to a gym: another gym's figures, FitFlex's margin, the network cap rate, another gym's rate card, any member's name beyond what the gym's member list already shows, anything from an admin review.

---

## 2. Calculation definitions and methodology

### 2.1 Common rules

- A **visit** is one member, one gym, one EAT business date, `Checkin.status = 'valid'`. Voided, disputed and flagged check-ins are excluded and counted separately.
- A member is counted in a rate only after being **observed for the full window** (the existing M5B rule). Members who joined 5 days ago do not dilute a 30-day figure.
- Figures below a **minimum group size** (proposed 5 members, founder decision M8-D6) are shown as "too few members to show" so that no individual can be read from an aggregate.
- Every money figure names its **source and state**: *settled*, *projected (cycle not final)*, *shadow (not payable)*, or *gym's own estimate*.

### 2.2 Baseline: the 30 days before joining

Expected visits for a participant = that member's valid visit-days at this gym in the 30 days immediately before joining, scaled to the length of the observed window after joining. Members with no history at the gym have a baseline of zero and are reported separately as **new to the gym** rather than mixed in — otherwise every new visitor looks like 100 % uplift.

Known weakness, stated on the screen: people who join a visit-based campaign are, almost by definition, people who were about to visit more. A before/after comparison alone overstates the effect.

### 2.3 Comparison groups (to correct for that weakness)

Three comparisons, each shown when it has enough members, most trustworthy first:

1. **Eligible non-participants at the same gym.** Members who met the campaign's audience rules during the same weeks but did not join. Same gym, same season, same local events. Their change in visits over the same before/after windows is the "would have happened anyway" trend.
   *Estimated incremental visits = (participants' after − before) − (non-participants' after − before), per member, × participants.* (difference in differences).
2. **Comparable gyms without a campaign.** Same gym tier, same region, similar size band, no live campaign in the window. Used for gym-level totals (footfall, direct membership sales) when the campaign covered most of a gym's members so there is no inside comparison group.
3. **The gym's own previous year / previous period**, only as a seasonality check (January and Ramadan behave differently from other months) and only when the gym has that history.

Confidence label on every incremental figure: **High** (comparison 1 available, both groups ≥ 30 members), **Medium** (comparison 1 with 5–29 members, or comparison 2), **Low** (baseline only). A Low figure is shown greyed with the sentence "based only on members' own earlier visits; likely too high".

Things the method cannot separate and says so: a campaign launched together with a price change, a new class timetable, or a gym reopening.

### 2.4 FitFlex payout impact (K4–K7) — using the real engine, not a rate

For each participant who visited this gym on a Pass during the campaign, per pass cycle:

1. **Actual** = the stored result for that cycle (`MemberCycleSettlement`, `GymSettlementLine`). If the cycle is not final, run the *pure* function `calculateMemberSettlement` on the visits so far with the configuration in force at the cycle start and label it *projected*.
2. **Counterfactual** = the same pure function on the same cycle with this gym's visit list reduced to the expected number (section 2.2/2.3). Which visits to remove: the latest ones first (a campaign adds visits at the margin). Other gyms' visits are untouched.
3. **Incremental payout to this gym** = actual − counterfactual for this gym's line.
4. **Incremental payout by FitFlex in total** = actual total − counterfactual total for the cycle. When the network cap applies in both, this is **zero** even though this gym's line went up; the difference is K7, money moved from the member's other gyms.

This respects the brackets (visit 5 costs nothing more, visit 8 does), the monotonic guard, ceilings and the cap, because it *is* the engine. It is a read-only call to a side-effect-free function with stored inputs. It writes nothing and it is not a second payout calculation: it is never stored as a payable figure and never shown as "what FitFlex owes".

B2B-funded visits are reported in a separate line and never mixed into Pass exposure.

### 2.5 Conversion (C1–C5)

A conversion is a member whose first enrolment in the campaign was as a Pass visitor and who has a `direct_sub` at this gym starting on or after that join. Attribution window: 60 days after the campaign ends for that member (founder decision M8-D5). Revenue is the sum of approved `PaymentRequest` amounts tied to those purchases. Members who already had a direct membership at another time before joining are reported as **returning**, not converted.

### 2.6 Gym's return (gym view)

Shown as a small plain statement, not a single ROI number:

- Extra visits (estimated, with confidence).
- New direct members and their membership payments.
- Rewards given and still owed, at the gym's own declared cost.
- (If approved, M8-D2) Pass income recorded for participants.

A single "ROI %" is deliberately **not** proposed for the first release: with a declared cost and an estimated uplift it would look more exact than it is.

---

## 3. Data source mapping

| Metric | Tables / functions | Notes |
|---|---|---|
| P1, P4 | `LoyaltyEnrolmentAttempt` (outcome, reason) | reasons mapped to the member-facing wording already in the product |
| P2, P3, P5, P6 | `LoyaltyEnrolment` (`joinedVia`, status, `endReason`, `periodNo`) | de-duplicate by `userId`; rejoin shares `previousEnrolmentId` |
| R1 | `LoyaltyStampEntry` summed per enrolment against `LoyaltyCampaignTerms.stampsRequired` of the member's own terms version | welcome credits are `entryType` welcome |
| R2, R3 | `LoyaltyCompletion` (`completedAt`, status ≠ revoked) | |
| R4, R5, R6 | `LoyaltyReward`, `LoyaltyRedemption`, the existing inventory view (D-R117) | reuse the one inventory function; do not count again |
| R7 | `LoyaltyRedemptionCase*`, `LoyaltyRedemptionCorrection`, `LoyaltyFulfilmentException` | |
| V1–V5 | `Checkin` (`status`, `businessDate`, `subscriptionType`, `gymId`) | index on (`gymId`, `businessDate`) to be confirmed before building |
| C1–C4 | `Subscription` (`type = direct_sub`, `homeGymId`), `GymPassPurchase` | |
| C5 | `PaymentRequest` (approved, `passPurchaseId`) | read-only |
| K1, K2 | `LoyaltyCampaignTerms.estimatedCostTzs` × `LoyaltyReward` counts | "gym's estimate" label |
| K3, K4, K8 | `MemberCycleSettlement`, `GymSettlementLine`, `GymSettlement` (`mode`, `status`) | never recomputed; show `mode` (live / shadow) |
| K5, K6, K7 | pure `calculateMemberSettlement` + `resolveMemberCycleTerms`, `resolveGymRateSnapshot`, `resolveNetworkPayoutBps` | read-only; result never stored as payable |
| Comparison groups | `Checkin`, `Subscription`, gym tier and region from the gym record, `LoyaltyGymEnablement`, `LoyaltyCampaign` | |

Storage proposal: a small set of **daily roll-up tables** owned by Rewards (campaign × day × join-type counters; campaign × member-cycle payout snapshot for admin only), filled by a nightly job with a cursor, rebuildable from the source tables at any time. Dashboards read roll-ups, never the ledgers directly. No change to any settlement, payment or check-in table.

---

## 4. Gym partner dashboard specification

Audience: owner and staff with "Manage reward campaigns". Redeem-only staff do not see it. Mobile app and portal show the same figures from one endpoint.

1. **Header**: campaign name, one primary status (the D-R131 badge), dates, "figures up to yesterday".
2. **Four tiles**: Joined · Active now · Rewards earned · Rewards collected. Each with the change over the last 7 days in words ("12 more than last week").
3. **Who joined**: direct members vs Pass visitors; refused attempts by reason in plain words, with the requirement ("needs 2 visits in the last 30 days").
4. **Progress**: a five-step bar (no progress, welcome stamps only, part-way, one visit left, complete).
5. **Visits**: visits per participant per week before and after joining; "estimated extra visits" with the confidence label and the one-sentence caveat.
6. **Pass visitors who became your members**: count, median days, still members, their membership payments.
7. **Rewards and stock**: the existing stock picture (unchanged), rewards still owed, your estimated cost so far and still to come — labelled "your own estimate from the campaign terms".
8. **Problems**: open cases, corrections, "not available" reports.
9. **Export**: CSV of the aggregates only. No member-level export in the first release.

States: not enough data yet (under 7 days or under the minimum group size) → plain explanation, no empty charts; ended campaign → final figures with the date they were frozen; terminated → figures remain, with the neutral wording already agreed. Every string English and Swahili (Swahili marked draft). Charts follow the design system; every chart has a text equivalent for screen readers.

What the gym dashboard never shows: FitFlex margin, FitFlex payout totals, cap rates, other gyms, admin review notes, member names beyond the gym's existing member list permissions.

---

## 5. FitFlex admin dashboard specification

Audience: admins with a new read-only scope (proposed `loyalty_analytics`; founder decision M8-D7). No write actions on this screen.

1. **Portfolio**: live campaigns, participants, Pass-reaching campaigns, total outstanding gym commitments (gyms' estimates), alerts open.
2. **Campaign table**: gym, tier, region, audience, participants, completion rate, estimated incremental visits (with confidence), Pass exposure (settled / projected), cap redistribution, margin on participant cycles, alert flags. Sort and filter; CSV export.
3. **Campaign detail**: everything the gym sees, plus:
   - Pass exposure panel: settled payout, projected payout for running cycles, counterfactual, incremental, how many participant cycles sit in each bracket and how many are **one visit below a bracket jump** (3, 7, 14).
   - Cap panel: cycles where the cap applied; money moved to this gym from which gym tiers (never shown to gyms).
   - Reviewed-stock check: stock reviewed at approval (`passExposureReviewedInventory`) against stock now.
   - Integrity panel: stamps reversed, voided check-ins among participants, visits clustered near closing time, share of visits by one staff device (signals only; no accusation wording).
4. **Comparisons**: campaign gyms vs comparable gyms without a campaign, by tier and region.
5. **Method page**: the definitions in section 2, in plain words, linked from every "estimated" label.

---

## 6. Commercial risk alerts

Alerts go to the admin dashboard (and optionally the existing operations alert email, off until configured). None of them acts on a campaign; a person decides. Thresholds are proposals for the founder (M8-D4).

| Alert | Fires when | Why |
|---|---|---|
| Pass exposure above reviewed level | Projected incremental FitFlex payout for a Pass-reaching campaign exceeds the figure noted at approval by more than 20 % | The approval was given on an expectation |
| Bracket-edge clustering | More than 30 % of participant cycles end exactly on 4, 8 or 15 visits at the gym | Visits may be shaped to the payout steps |
| Cap redistribution | More than a set amount moved from other gyms to this gym in a month | Other partners are paying for this campaign |
| Negative margin cycles | Share of participant cycles where payout reached the cap rises above the network norm | FitFlex earns least on these |
| Same-day concentration | Unusual share of stamps earned in the last hour of the day or from one device | Possible desk misuse |
| Outstanding commitment vs gym capacity | Rewards owed exceed remaining stock or the gym is paused or suspended | Members may be left unpaid |
| Redemption problems | "Not available" reports or cases above a rate | Members are being turned away |
| Conversion reversal | Converted members cancel direct membership within 30 days at a high rate | Conversion was not real |
| Shadow / live divergence | Shadow settlement and live settlement disagree for participant cycles | Guard before settlement goes live |

---

## 7. Pilot measurement strategy

1. **Before any pilot campaign starts**: freeze a baseline per pilot gym (30 and 90 days of visits, direct membership sales, Pass visits and settled or shadow payout). Name 2–3 comparable gyms per pilot gym that will not run a campaign in the window.
2. **Pilot shape**: 3–5 gyms across at least two tiers; at least one direct-only campaign and one that reaches Pass visitors; 8 weeks running, 4 weeks follow-up.
3. **Staggered start** (gyms start two weeks apart) so a seasonal week does not hit every pilot the same way.
4. **Weekly read-out**: participation, progress, problems. **No incremental claims before week 4** (not enough observed members).
5. **End of pilot**: the difference-in-differences result with its confidence label, conversion with the 60-day window still open (reported as "so far"), FitFlex exposure settled vs projected, and a plain list of what could not be measured.
6. **Decision rules agreed in advance** (founder decision M8-D8): what result means "extend", "change the rules", "stop offering Pass-reaching campaigns".
7. All pilot data is test or consented pilot data; no live member data is used for design or testing.

---

## 8. Acceptance criteria (for the future implementation)

1. Every figure on both dashboards can be traced to the source rows by a documented query; a test recomputes each from fixtures.
2. Settlement figures shown equal the stored settlement rows to the shilling; a fingerprint of all settlement, payout, payment and subscription tables is identical before and after any M8 job or request (the 43-table check used in M7).
3. The counterfactual uses the engine's own pure function; a test proves visits 5–7 add nothing, visit 8 adds one weekly, and a capped cycle shows zero total increment with a non-zero redistribution.
4. A gym user can never obtain another gym's figures, FitFlex margin, cap rates or admin notes (API tests for owner, manager, redeem-only, other gym, former staff).
5. Groups under the minimum size are suppressed in API responses, not just hidden on screen.
6. Members observed for less than the window are excluded from rates; a test shows the figure does not move when a new member joins.
7. Roll-ups can be dropped and rebuilt and give identical results.
8. Every string exists in English and Swahili (draft marked); no raw codes; charts have text equivalents; phone widths from 320 px; 200 % text.
9. Feature switch `LOYALTY_ANALYTICS` (proposed) off by default; with it off, no route, no menu entry, no job.
10. Performance: dashboard reads use roll-ups only; a campaign with 5,000 participants loads in under 2 seconds on the test server.

---

## 9. Implementation phases (proposed; none authorised)

| Phase | Content | Depends on |
|---|---|---|
| M8-1 | Roll-up tables, nightly job, rebuild command; participation, progress, reward and stock metrics; API for gym and admin; switch off | — |
| M8-2 | Attendance: baseline, eligible non-participant comparison, confidence labels | M8-1 |
| M8-3 | Conversion and direct membership revenue | M8-1; founder decisions M8-D3, M8-D5 |
| M8-4 | Admin Pass exposure: settled, projected, counterfactual, cap redistribution (read-only engine calls) | M8-2; settlement job state |
| M8-5 | Gym dashboard (portal, then app) | M8-1..3; M8-D1, M8-D2 |
| M8-6 | Admin dashboard and alerts | M8-4 |
| M8-7 | Pilot instrumentation and read-out pack | M8-5, M8-6 |

Each phase stops for review. No phase touches the payout engine, pricing, payments or check-in logic.

---

## 10. Remaining founder decisions

| Id | Decision needed | Recommendation |
|---|---|---|
| M8-D1 | May gyms see an "estimated extra visits" figure at all, given it is an estimate? | Yes, with the confidence label and caveat; never as a promise |
| M8-D2 | May a gym see the Pass income recorded for participants (K3)? It is their own income, but showing it invites per-visit arithmetic that the bracket model does not support | Not in the first release; show visits and membership payments only |
| M8-D3 | What FitFlex keeps on direct membership sales, for the admin margin view (the code holds a 10–15 % range, not a rate) | Founder to confirm the rate or exclude the line |
| M8-D4 | Alert thresholds in section 6 | Start with the proposed values in the pilot and tune |
| M8-D5 | Conversion attribution window (proposed 60 days after the member's campaign ends) | 60 days |
| M8-D6 | Minimum group size for showing a figure (proposed 5; 30 for "High" confidence) | As proposed |
| M8-D7 | New read-only admin scope for analytics, and which admin roles get it | New scope `loyalty_analytics` |
| M8-D8 | Pilot decision rules agreed before the pilot starts | Agree in writing with the pilot gyms |
| M8-D9 | Should the gym-facing wording say "estimated" figures come from FitFlex's method, and does that wording need counsel's review (it could be read as a performance claim) | Send to counsel with the other draft texts |
| M8-D10 | Settlement is shadow-only in production: may the admin view show shadow figures labelled as such before settlement goes live? | Yes, clearly labelled "not payable" |
| M8-D11 | Privacy (PDPA 2022): comparison groups use members who did not join a campaign. Aggregates only, but confirm this use is covered by the current privacy notice | Confirm with counsel before M8-2 |

**Stopped at design. No M8 code, table, job, switch or screen has been created.**
