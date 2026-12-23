# FitFlex Rewards: M6a closure and M6b completion report (2026-12-21)

**For founder review.**
- Nothing here is on main.
- Nothing was deployed.
- No production flag, schedule, job, credential, staff permission or live data was touched.
- Every Rewards switch stays **off**.
- Standing reminders: vendor and trainer settlement is still manual, and the programme's legal text is still a draft pending Tanzanian counsel.

## 1. M6a: final verification and merge

| Check | Result |
|---|---|
| Latest RC fetched before merge | `2132095` (M5B), already in the branch; no drift |
| PR head reviewed | `8429326` (A1–A4 + two clock-skew fixes, see §2) |
| Loyalty specs + full backend suite on head (isolated CI DB) | **4994 / 4994** |
| Migration `20270404090000` | additive; `down` fails closed while data exists; down/up tested inside a rolled-back transaction |
| Remote CI on the final commit | run 50747505722 on `8429326`: **success** |
| Production touched | none (no `src/auth`, payout, check-in, pricing or CI files in the diff) |
| **Merged into release-candidate** | fahamutech/fitflex-functions#470 → **`35f6b60`** (plain merge, 2026-12-21 07:25 UTC) |

## 2. Batch, interruption and clock findings

- **A1: batches never starve.**
  - `issuePending()` and `runExpiry()` walk by keyset with a durable cursor (`LoyaltyProcessorCursor`).
  - Each run reports examined, issued, expired, protected, held, skipped, failed and complete.
  - Tests cover:
    - more than 500 pending rows with the oldest 500 held;
    - more than 500 expiry candidates with the older ones protected;
    - repeated runs, concurrent runs, and recovery after an interrupted run.
- **A2: an outage between runs is recorded.**
  - The redemption switch is recorded when the server starts and by every run.
  - In the Monday-off, Thursday-on example, a reward due on Wednesday is not expired on Thursday. It gets at least 7 days after redemption returns.
  - FitFlex can also record a past interruption directly (backdated) through `/admin/loyalty/redemption-interruptions`.
- **A3:** `LOYALTY_REDEMPTION_CORRECTIONS` depends on `LOYALTY` only. A restore never bypasses a redemption restriction.
- **A4:** members' reward history stays readable while redemption is off, and each reward says why redemption is unavailable. Codes, validation and confirmation stay refused.
- **New finding, fixed before merge (clock skew).**
  - **What the e2e found:** running the new portal e2e against the real backend showed a problem. A server whose clock is slightly behind the server that opened a redemption outage broke the period check when it closed the outage. That failed the **whole** issuance or lifecycle run.
  - **The fix:** all three automatic closes (issuance, the lifecycle run, lifting a campaign hold) now end the period at `GREATEST(now, startedAt)`.
  - **Proof:** a regression test fails without the fix (shown for issuance and for the lifecycle run) and passes with it.
  - **What is unchanged:** the admin "close interruption" route still refuses an end time before the start, with 422.

## 3. Post-merge regression

| Run | Result |
|---|---|
| Full backend suite on RC `35f6b60` (fresh worktree, fresh isolated DB) | 4992 / 4994 |
| The two failures | timeouts, not assertions: `loyalty-m5-member-support` claim race (DB pool full) and `partner-media` hero upload (no answer in 30 s) |
| Those two spec files re-run alone | **50 / 50** |

The tree is identical to `8429326`, which had passed 4994/4994. These are load-related flakes and not caused by M6a. Both specs are older than M6a.

## 4. M6b summary

M6b adds **redemption cases**. All of it is behind `LOYALTY` + `LOYALTY_REDEMPTION_CORRECTIONS`, off by default.
- **Partner correction request (M6B.1):**
  - Who: the owner, or staff with `loyalty_redeem`.
  - When: within 15 minutes of confirming (configurable).
  - What it holds: a structured reason, an explanation, a reference, the original confirmation details, the actor, timestamps, a status and evidence references.
  - A party cannot file a duplicate.
  - It never reverses anything and never grants an extra reward.
- **Member dispute (M6B.2):**
  - Window: 30 days, configurable (D-R52).
  - Reasons: reward not received, incorrect reward, partial fulfilment, unrecognised redemption, partner refusal after confirmation, other.
  - A late dispute is accepted on the escalation path (late + escalated). It is never refused and never restores anything automatically.
  - Members see their own cases, outcomes and appeal progress, and never internal notes.
- **FitFlex administration (M6B.3):**
  - Backend: queue, search, filters, detail, evidence, both parties' submissions, assignment, history, escalation, approval, rejection, appeals, and overdue cases.
  - Portal: an admin screen ("Reward cases") with all of the above.
  - Credentials, hashes and secrets are never shown.
- **Outcomes (M6B.4):**
  - Approval restores the entitlement on the **same reward row**: same inventory slot, protected expiry of at least 7 days.
  - A fulfilled physical reward is never taken back.
  - There are no refunds, payment reversals, payout adjustments or gym access, and FitFlex assumes no liability.
- **Audit (M6B.5):** immutable case history, AuditLog entries and events. Evidence is text references only; there is no external file storage.

Decisions applied: D-R52 to D-R58 (§8, §9).

## 5. Files and repositories changed

| Repository | PR | Head | Files |
|---|---|---|---|
| fitflex-functions | M6b: fahamutech/fitflex-functions#471 | `75dc9f8` | migration `20270411090000-loyalty-redemption-cases.cjs`; `src/shared/loyalty-case-rules.mjs`; `src/services/loyalty-redemption-case-service.mjs`; `functions/loyalty-redemption-cases.mjs`; `restoreInTx` export in `loyalty-redemption-service.mjs`; guard in `feature-flags.mjs`; wiring in `bootstrap/services.mjs`; `docs/loyalty-m6b-redemption-cases.md`; specs (new M6b spec; M6a, schema and authz-coverage specs updated) |
| fitflex-portal | M6b case screens (see §15) | — | `app/admin/loyalty-cases/page.tsx`; `src/components/loyalty-cases/{index,detail,parts}.tsx`; `src/lib/loyalty-cases.ts`; `src/lib/i18n-loyalty-cases.ts` (+ spread into `i18n.ts`); flag in `flags.ts`; nav item in `Shell.tsx`; two scopes on the Users page; e2e `playwright.loyalty-cases.config.ts`, `tests/e2e/loyalty-cases.spec.ts`, `tests/e2e/fixtures/loyalty-cases-seed.mjs`; `testIgnore` line in `playwright.config.ts` |
| fitflex-functions | O-1: fahamutech/fitflex-functions#472 | `1969d2b` | `membershipNoticeOf` rule, card field, M5B spec, doc |
| fitflex-mobile | O-1: fahamutech/fitflex-mobile#358 | `7cd642f` | card state `passEnded`, note, i18n (Swahili placeholders), tests |
| fitflex (parent) | this report: fahamutech/fitflex#216 | — | this file + screenshots |

## 6. Database changes and rollback

Migration `20270411090000-loyalty-redemption-cases.cjs`:
- **New tables:**
  - `LoyaltyRedemptionCase`
  - `LoyaltyRedemptionCaseSubmission`
  - `LoyaltyRedemptionCaseNote`
  - `LoyaltyRedemptionCaseAction`
- **Changed:** new column `LoyaltyRedemptionCorrection.caseId`; `LoyaltyEvent` gains the entity `case`.
- **Enforced in the database:**
  - one active case per redemption (partial unique index);
  - one request, dispute or appeal per party per case;
  - one appeal per case;
  - a unique decision key.
- **Guard trigger:**
  - a resolved case is final;
  - identity fields never change;
  - `version` moves by exactly 1 on each change;
  - no delete or truncate.
- **CHECKs:** outcome ↔ resolved ↔ decider, and a restoring outcome ↔ `correctionId`.
- **Rollback:** `down` fails closed while any case data exists. On empty tables it reverses cleanly. Tested inside a rolled-back transaction, and the M1 and M6a round-trip tests now roll M6b back first.

## 7. API endpoint inventory (21 routes, all 404 `feature_disabled` unless both switches are on)

| Party | Method and path |
|---|---|
| Partner | `POST /owner/loyalty/gyms/:gymId/redemptions/:reference/correction-request` |
| Partner | `GET /owner/loyalty/gyms/:gymId/redemption-cases`, `GET …/redemption-cases/:caseId` |
| Partner | `POST …/redemption-cases/:caseId/information`, `POST …/redemption-cases/:caseId/appeal` |
| Member | `POST /me/loyalty/redemptions/:reference/dispute` |
| Member | `GET /me/loyalty/redemption-cases`, `GET /me/loyalty/redemption-cases/:caseId` |
| Member | `POST /me/loyalty/redemption-cases/:caseId/information`, `POST …/:caseId/appeal` |
| FitFlex | `GET /admin/loyalty/redemption-cases`, `POST /admin/loyalty/redemption-cases` (log a case for a party) |
| FitFlex | `GET /admin/loyalty/redemption-cases/:caseId` |
| FitFlex | `POST …/:caseId/assign`, `…/notes`, `…/request-information`, `…/escalate`, `…/decide`, `…/appeal` |
| FitFlex | `POST /admin/loyalty/redemption-cases/sla-run` (on demand; no schedule registered) |
| FitFlex | `GET /admin/loyalty/redemption-case-summary` (partner fulfilment data for M8; no penalties) |

- Guards are built with `chain()` / `routeGuard()`; there are no literal onGuard arrays.
- Submissions are limited to 10 per minute per actor.

## 8. Case lifecycle and decision

```mermaid
stateDiagram-v2
  [*] --> open: partner request / member dispute / FitFlex logs
  open --> in_review: assigned
  open --> escalated: late (D-R52) or SLA (D-R57)
  in_review --> awaiting_information: ask one party
  awaiting_information --> in_review: that party answers
  in_review --> escalated: escalate
  escalated --> in_review: assigned
  in_review --> resolved: decide (approve / reject)
  escalated --> resolved: decide
  resolved --> [*]
  resolved --> appeal: one appeal ≤ 7 days, new reasons (D-R55)\nor exceptional FitFlex appeal
```

A second party's submission joins the active case. A party cannot submit twice, and a submission after the decision is refused (`already_decided`).

**Decision (D-R53), one transaction, all or nothing:**
1. Lock and re-read the case and the redemption; check `version`, so a concurrent update gets 409 `version_conflict`.
2. Check that the outcome fits the case kind (standard or appeal).
3. Check separation of duties against the database (§9).
4. For a restoring outcome:
   - write the M6a correction row (`caseId`);
   - restore the same reward row to `issued`;
   - mark the redemption `corrected`; the old code stays `consumed`;
   - give a protected expiry of at least 7 days, keeping the original as evidence.
5. Mark the case resolved and write the `decided` action, with inventory before and after (equal), the outcome, fault and party messages.
6. Write the AuditLog entry `loyalty.redemption_case_decided` and the event.
7. Prepare the notices for both parties; they never contain codes.

Replaying the same key returns the same answer. A forced failure just before commit leaves no decision, correction, restore, adjustment or audit row. Two reviewers deciding at once produce exactly one decision.

## 9. Permissions and separation of duties (D-R54)

| Action | Member | Partner owner | Partner staff (`loyalty_redeem`) | FitFlex `loyalty` | FitFlex `loyalty_redemption_admin` | Super-admin without the scope |
|---|---|---|---|---|---|---|
| Dispute own redemption | ✓ | — | — | logs for member | logs for member | logs for member |
| Correction request (window) | — | ✓ | ✓ | logs for partner | logs for partner | logs for partner |
| Own cases, answer, appeal | own | own gym | own gym | — | — | — |
| Queue, evidence, assign, notes, ask, escalate, SLA run, exceptional appeal | — | — | — | ✓ | ✓ | ✓ |
| **Decide** | — | — | — | ✗ | ✓ unless blocked | ✗ |

The decider's record is read **at decision time**; the scope in a token is not enough. A decision is refused when the decider:
- submitted on the case (`requester`);
- has the gym in `gymIds` or is its payout owner (`gym_linked`);
- holds any gym or vendor link (`partner_role`);
- confirmed or validated the redemption (`fulfilment`);
- for an appeal, decided the original case (`independent_reviewer`).

**M6b grants nobody this scope, and no real staff permission was assigned.**

## 10. Inventory evidence

From spec "D-R53: approval is one transaction":
- `committedCount` is unchanged after approval: no second inventory unit.
- The restored reward has the same `id` as before: the same slot.
- The `decided` action records `inventory.before === inventory.after`.

## 11. Financial isolation evidence

Spec "financial isolation" takes a row count and content hash of every table whose name matches `subscription | payment | payout | settlement | invoice | benefitconsumption | passpurchase | wallet | clawback | statement | checkin`. It does this before and after requests, disputes, approvals, rejections and appeals. **The two snapshots are identical.**

## 12. Expiry adjustment evidence

In the spec, the reward is restored 26 days into a 30-day validity.
- After restore: `expiresAt ≥ now + 7 days`.
- `originalExpiresAt` is unchanged.
- There is exactly one `LoyaltyRewardExpiryAdjustment`.
- Replaying the decision adds none.

## 13. Portal screenshots

These are synthetic data in an isolated e2e database (`rewards-m6b-screenshots-2026-12-21/`):

| File | Shows |
|---|---|
| `01-queue-search.png` | queue, searched by reference |
| `02-case-viewer.png` | case detail for a `loyalty`-only viewer: decide disabled, reason shown; credential shown only as a status |
| `03-case-waiting.png` | assigned, internal note, waiting for the member's information |
| `04-decide-dialog.png` | approval dialog: outcome, fault, internal reason, party messages |
| `05-case-decided.png` | approved: reward available to use again; no further decision possible |
| `06-appeal-decided.png` | exceptional appeal decided by an independent reviewer |
| `07-queue-sw-phone.png` | Swahili locale (placeholders pending review) at 390 px, no sideways scroll |

## 14. Test counts

| Suite | Result |
|---|---|
| M6b backend spec (16 tests) | 16 / 16 |
| M6a + authz coverage | 39 / 39 |
| Schema + M6a + M6b after the migration-order fix | 68 / 68 |
| Full backend suite on M6b (`c3d9b81`, before the migration-order fix) | 5009 / 5010 (the one failure is the fixed M1 round-trip test) |
| Remote CI, functions#471 | **pass** (run 50774710446) |
| Portal e2e, M6b, real backend, flag on | 5 / 5 (role navigation, viewer vs decider, gym-linked admin told why, filters, search, assign, note, ask info, approve via dialog, concurrent-update conflict, appeal with independent reviewer, Swahili, phone width) |
| Portal e2e, flag off | 1 / 1 (page not found, no menu entry, no requests) |
| Portal type check; build flag on / off | clean; pass / pass |
| Portal existing e2e regression (default suite, real backend) | 1019 passed, 68 skipped (flag-gated specs), 1 failed out of 1088 (31.8 min). The failure was `vendor-barcodes.spec.ts:149`: a product row not visible in time. It is unrelated to Rewards, and the file passes 24/24 on re-run. |
| O-1 backend (loyalty M3, M5, M5B, M6a specs) | 84 / 84; remote CI functions#472 **pass** (run 50775366660) |
| O-1 mobile `test/rewards_test.dart`; `flutter analyze` | 59 / 59; clean; remote CI fitflex-mobile#358 **pass** (run 50778988549: analyze clean, 4996 passed, 1 skipped) |

## 15. PR URLs and commits

- M6a: fahamutech/fitflex-functions#470, merged into RC as `35f6b60`.
- M6b backend: fahamutech/fitflex-functions#471, head `75dc9f8`. **Open, not merged.**
- M6b portal: fahamutech/fitflex-portal#364, head `cd70613`. **Open, not merged.**
- O-1: fahamutech/fitflex-functions#472 (`1969d2b`) and fahamutech/fitflex-mobile#358 (`7cd642f`). **Open, not merged.**
- UAT workflow: fahamutech/fitflex-mobile#357, unchanged.
  - Still manual-only: no push, PR, tag or schedule trigger; never deploys or distributes; only uploads a build artifact.
  - Refuses the live server and the repository's `API_BASE`.
  - Refuses a Firebase config that names the production project.
  - **Owner action still needed:** create a separate Firebase UAT project and store its `google-services.json` as the secret `GOOGLE_SERVICES_JSON_UAT`. The UAT backend uses fake e-mail verification and PIN-seeded accounts.
- Docs: fahamutech/fitflex#216 (this file). Open, not merged.

## 16. Remote CI

- functions#470 run 50747505722: success, on the merged head.
- functions#471 run 50774710446: success.
- functions#472 run 50775366660: success.
- portal#364 run 50779324525: **all 6 jobs success** (type-check and build, e2e shards 1–3, build flags, real-backend commercial and gym directory). mobile#358 run 50778988549: **success**.

**Not wired into CI:** the new portal e2e needs the Rewards backend switches and a test code key. Like the gym-directory suite, it needs its own step in `portal-checks.yml`. That is a CI/CD change, so it is **proposed, not made**, pending your approval. Until then it runs locally with `playwright.loyalty-cases.config.ts`.

## 17. Risks and limitations

- **`loyalty_redemption_admin` grantability:** any admin who already holds the scope can grant it to others; it is not limited to super-admins. This is existing `PORTAL_ACL_SCOPES` behaviour. Recommendation: add it to `SUPER_ADMIN_GRANT_ONLY_SCOPES` (it touches `src/auth`-adjacent ACL code, so it needs your approval).
- **Swahili:** all new portal strings and the two O-1 mobile strings are placeholders (`[SW pending review]`), pending native review. The mobile rewards copy guard allow-lists exactly those two keys.
- **No member or partner screens for cases yet (M6c).** Notices are prepared events only; there is no delivery (M9).
- **SLA checks run on demand only.** No schedule is registered.
- **Evidence:** text references only; no uploads.
- **M6a:** production `LOYALTY_CODE_HMAC_KEYS` provisioning is still your action. Rewards flags are all off.
- **Legal:** programme and case wording is a draft pending Tanzanian counsel.
- **Settlement:** vendor and trainer settlement remains manual.
- **Test flakes:** two older backend specs time out under load (see §3).

## 18. Recommended M6c plan

1. **M6c.1 Member case screens (mobile):**
   - dispute from a redeemed reward;
   - My cases list and detail;
   - answering an information request;
   - appeal within 7 days;
   - outcome with the party message.
   - EN plus Swahili placeholders, and an offline and error state on every step.
2. **M6c.2 Partner case screens (mobile staff and portal owner):**
   - correction request inside the 15-minute window, from the confirmation screen;
   - partner case list, information answers and appeal.
3. **M6c.3 Wire the portal e2e into CI** (needs your CI approval), and make the grant-only scope change if you agree.
4. **Founder decisions to collect before M6c:**
   - who receives `loyalty_redemption_admin` first (by name, outside code);
   - whether SLA runs get a schedule after launch;
   - exact party-facing wording (with counsel).
