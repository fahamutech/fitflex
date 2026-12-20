# FitFlex Rewards — M0 Solution Assessment and Implementation Blueprint

Date: 2026-12-16 · Status: **draft for owner review. Nothing has been built.** · Scope: M0 only (read-only assessment)

Repositories read (no changes made to any of them):

| Repo | Ref read | Head |
|---|---|---|
| `fitflex-functions` | `origin/release-candidate` | `2464ebf` (functions#433) |
| `fitflex-portal` | `origin/release-candidate` | `03ebc5e` (portal#337) |
| `fitflexmobile` | `origin/release-candidate` | `32857ac` (mobile#346) |
| `fitflex` (parent) | `origin/release-candidate` | `8d8e002` (fitflex#191) |

A fresh `git fetch` finished after the assessment. Functions, mobile and parent RC were unchanged. Portal RC moved on to `fc7c74e` (portal#347, an e2e fix for leftover PIN checks), which does not touch anything assessed here. Every file path below is on `release-candidate` unless it says otherwise.

Status legend used throughout: **IMPL** already implemented · **PART** partially implemented · **MISS** missing · **REUSE~** reusable with modification · **NEW** requires new implementation · **BIZ** requires business clarification.

---

## 1. Executive summary

1. **Most of what Rewards needs already exists, so this is mostly integration work.** Verified check-ins have a lifecycle (`valid → disputed/flagged → valid | voided`), an East Africa Time `businessDate`, a recorded `source`, the subscription type that funded them, and a database rule allowing one live visit per member, gym and day. There is already a hook that tells other modules about a recorded visit (`onCheckin`) and about a voided one (`onVoided`). Programmes uses both today. Rewards can listen to the same hooks and does not need its own check-in process.
2. **Direct gym members are already supported.** Owners add members with a `direct_sub` subscription, check them in by QR or by hand, and those visits are **never** counted in gym settlement. Settlement pays only `platform_pass` and `b2b_benefit` visits. Gym-funded stamps for direct members therefore cannot create a FitFlex payout through the existing engine.
3. **Walk-in customers with no plan are the one real gap.** Today a person cannot be checked in without a subscription that covers the gym. I recommend **not** creating a new "rewards visit" type. The smallest extension is to treat a walk-in as a short direct plan sold at the desk, which the owner's existing *Add member* flow already does. This is a founder decision (D-R03).
4. **There is already a dormant reward ledger: the events reward tables (`RewardDefinition`, `RewardLedgerEntry`, `RewardRedemption`). I do not recommend storing gym loyalty in those tables.** The events award engine reads *every* active `RewardDefinition`, and events analytics counts *every* reserved `RewardRedemption`, so partner campaigns written there would leak into marathon logic and figures. The service layer also hard-refuses any issuer other than FitFlex. Rewards should copy the proven patterns instead: the append-only trigger, idempotency keys, per-person advisory locks, and code hashing with only the hash stored.
5. **Name clash:** `/admin/rewards` in the portal is already the *challenge* reward fulfilment queue. Internally the new module should be called **Loyalty** (tables `Loyalty*`, routes `/loyalty/*`, flag `LOYALTY_*`). Members would still see it as **FitFlex Rewards / Zawadi**.
6. **The main commercial risk is not the reward cost itself, which partners fund.** The risk is that a partner-funded stamp card **encourages more visits by FitFlex pass holders, and FitFlex pays gyms for those visits**. Rewards has no way to change payouts, but it can still increase FitFlex's payout exposure indirectly. Whether platform-pass holders may earn stamps at all is the most important founder decision (D-R01).
7. **Recommended pilot:** 1–3 gyms. Each gym runs one campaign on one site. Stamps come only from verified QR and browser check-ins. Rewards are in-kind (for example a smoothie or a towel) and handed over by the gym. Redemption uses a short-lived code entered by staff. Notifications are in-app and push only. Guest-pass rewards are **excluded** because they would create gym access.
8. **Recommended next task:** M1, backend only and dormant: the schema, the flags and a pure-rules module with specs. Details are in §27.

---

## 2. Current system architecture (verified)

| Layer | What it is | Evidence |
|---|---|---|
| Backend | Node ESM services with dependency injection, on BFast (`bfast.json`), PostgreSQL through Knex migrations | `fitflex-functions/src/services/*.mjs` (≈170 files), `src/shared/*.mjs` (pure rules), `src/bootstrap/services.mjs` (wiring), `db/migrations/` (189 files) |
| Identity | Firebase proves identity only. Roles and business state live in Postgres (`User.userType`, Identity V2 tables) | `src/auth/*`, `src/shared/feature-flags.mjs` `IDENTITY_V2_FLAGS` |
| Flags | Environment variables read through `on(NAME)` with `true/1/on/yes` accepted. Everything is **off unless set**. Disabled routes answer `404 feature_disabled` *before* the sign-in check | `src/shared/feature-flags.mjs` (938 lines, ~90 flag functions, e.g. `programmesCatalogueOn`, `partnerPlansOn`) |
| Audit | `AuditLog` rows `{actor, action, target, before, after}`. Append-only ledgers use a trigger that refuses UPDATE, DELETE and TRUNCATE | `db/migrations/20270110090500-events-rewards.cjs` (`reward_ledger_entry_immutable`) |
| Portal | Next.js static export on Firebase Hosting. Separate `admin`, `owner`, `scan`, `trainer`, `vendor`, `org`, `hr`, `m` (member) trees. Per-area i18n files | `fitflex-portal/app/*`, `src/lib/i18n-*.ts` |
| Mobile | Flutter. `lib/screens/{member,owner,…}`, shared components and design tokens, a single i18n module | `fitflexmobile/lib/shared/i18n.dart`, `lib/shared/design_tokens.dart` |
| Payments | AzamPay only (still sandbox in production) | memory note *AzamPay payments*; `src/integrations/payments` |

---

## 3. Existing functionality relevant to Rewards

| Capability | Status | Evidence | Relevance |
|---|---|---|---|
| Verified gym check-in with lifecycle | **IMPL** | `src/services/check-in-service.mjs` `perform()`; `src/shared/checkin-status.mjs` (`CHECKIN_STATUS`, `TRANSITIONS`) | The only stamp source in the MVP |
| One live visit per member, gym and EAT day (database) | **IMPL** | `db/migrations/20261114090000-checkin-one-visit-per-day.cjs` partial unique index `checkin_one_visit_per_day_uq` | FR-03 "one stamp per member per gym per day" comes from this almost for free |
| Check-in source recorded | **IMPL** | `Checkin.source` ∈ `member_qr_by_staff`, `gym_qr_by_member`, `owner_manual`, `admin_backfill`, `web_gym_qr_by_member` | Lets campaigns decide which sources qualify |
| Visit hooks | **IMPL** | `src/bootstrap/services.mjs:847` `onCheckin` (QR/web/B2B paths), `:900` `onManualVisit` (owner by hand), `:861` `onVoided` | Integration point; Programmes already uses all three |
| Direct gym memberships | **IMPL** | `member-management-service.mjs` `activateDirectMembership()` creates `type:'direct_sub'`; `subscription-service.mjs:118` member self-subscribe | Category B is supported today |
| Custom gym passes (individual, couple, group) | **IMPL** (main, flag on) | `src/infra/gym-pass-store-pg.mjs:88` child `direct_sub` per beneficiary; `Checkin.passPurchaseId/beneficiaryId` | Members on custom passes count as direct members |
| B2B sponsor-funded visits (employers and insurers) | **IMPL** | `check-in-service.mjs` `performWithBenefit()` → `subscriptionType:'b2b_benefit'`; insurer org type `src/shared/b2b.mjs:9`, `corporate-constants.mjs` `DASHBOARD_MODES ['employer','insurer']` | Categories D and E are already distinguishable |
| Settlement pays only FitFlex-funded visits | **IMPL** | `src/shared/settlement-engine.mjs:32` `SETTLEABLE_SUBSCRIPTION_TYPES = ['platform_pass','b2b_benefit']` | Financial isolation for direct members is already true |
| Events reward ledger, perk codes and wallet | **IMPL** (dormant pieces on main) | `events-reward-service.mjs`, `shared/events-reward-code.mjs`, mobile `member_reward_wallet_page.dart`, portal `admin/event-rewards` | Pattern and UI to reuse; **tables not to reuse** (see §9) |
| Challenge rewards (earned → approved → issued) | **IMPL** | `challenge-reward-service.mjs`, `ChallengeReward` table, portal `admin/rewards` (`RewardQueue`) | Manual fulfilment only; different model (§8) |
| Promotions with a campaign status machine | **IMPL** | `promotion-service.mjs`; served states `approved, scheduled, active, paused, expired, completed, cancelled` (`promotion-events-service.mjs`) | Reuse the status vocabulary and the admin approval pattern |
| Notifications (inbox + push, bilingual texts, preferences) | **IMPL** | `notification-service.mjs`, `shared/notification-texts.mjs`, `communication-preference-service.mjs` | FR-08 reuses it |
| Gym staff with a per-feature ACL | **IMPL** | `owner-staff-service.mjs` `GYM_STAFF_ACL_SCOPES = ['members','checkins','payments','trainers','gyms','shop','communications']` | Add a `rewards` scope |
| Partner plan entitlements (features and limits) | **PART** (P1–P4b on main, dormant) | `shared/partner-plans.mjs` `normaliseEntitlements`, `mergeEntitlements`; `partnerPlansEnforceMode()` | The future FREE/PRO gate (§12), not used in the MVP |
| Staff QR scanning | **IMPL** | portal `app/scan/page.tsx` (check-ins plus event tickets); mobile `owner/owner_qr_scanner_page.dart` | Redemption entry points |
| Loyalty, stamp cards and partner-funded rewards | **MISS** | `git grep -i "loyalt\|stamp card"` finds nothing in any repo or in `docs/` | NEW |

---

## 4. Reusable components and services

| Reuse | How | Status |
|---|---|---|
| `onCheckin` / `onManualVisit` / `onVoided` hooks | Add `loyaltyCheckins.recordCheckin` and `.reverseCheckin` alongside `programmeCheckins` | REUSE~ (wiring only) |
| `programme-checkin-service.mjs` | Template for a reaction service that never throws, checks its flag first, and absorbs a unique-index clash | REUSE~ (copy the pattern) |
| `localDay()` (`shared/member-progress.mjs`), `Checkin.businessDate` | EAT day for the daily cap and the campaign window | IMPL |
| Append-only trigger pattern | `reward_ledger_entry_immutable()` → a new `loyalty_stamp_entry_immutable()` | REUSE~ |
| Code derivation and hashing | `shared/events-reward-code.mjs` (HMAC, Crockford base32, `normaliseCode`, `hashCode`) → a time-windowed variant (§13) | REUSE~ |
| Advisory lock per (user, definition) | `events-reward-service.mjs` header: "Two parallel claims of one unit are serialised by an advisory lock" | REUSE~ |
| `createCounterWindow` rate limiter | `shared/events-rate-limits.mjs`, used for code lookups (10 failures per hour) | IMPL |
| `notification-service` + `notification-texts` (en/sw) | New `loyalty_*` text keys | REUSE~ |
| `communication-preference-service` | Rewards notifications count as *service* messages (enrolment, earned, redeemed) or as *offers* (nudges): see D-R09 | REUSE~ |
| Gym staff ACL | New scope `rewards` | REUSE~ (one-line list change plus UI) |
| `gymGate` (`shared/gym-eligibility.mjs`, `GYM_PURPOSES`) | A campaign may only run at a gym the gate allows (active, not suspended, directory state) | REUSE~ |
| Portal `/scan`, mobile `owner_qr_scanner_page` | Recognise a `FFL-` loyalty payload next to check-in and event-ticket payloads | REUSE~ |
| Mobile `member_reward_wallet_page.dart` | Visual and structural base for *My Rewards* | REUSE~ |
| Promotion admin approval queue | Pattern for campaign approval and suspension | REUSE~ |
| `AuditLog` | Every admin and partner mutation | IMPL |

---

## 5. Attendance and check-in event lifecycle (as built)

```
Member QR scanned by staff ─┐
Member scans gym QR (app) ──┼─► checkInService.perform()            Owner checks in direct member by hand
Member scans gym QR (web) ──┘     │                                    memberManagement.checkInMember()
                                  │ assess(): suspended account? gymGate? subscription covers gym?   │ direct_sub only, not expired/suspended
                                  │ B2B benefit first (performWithBenefit) else validateOwn()        │ one manual visit per EAT day
                                  ▼                                                                  ▼
                        INSERT Checkin {status:'valid', businessDate, source, subscriptionType,      INSERT Checkin {source:'owner_manual', …}
                                        subscriptionId, passPurchaseId?, intentId?}
                          (unique live (memberId,gymId,businessDate) → a lost race returns the first visit)
                                  │ fire-and-forget                                                  │ fire-and-forget
                                  ▼                                                                  ▼
                 onCheckin → partnerNotifier · securityEvents · programmeCheckins       onManualVisit → programmeCheckins
                                                                                                     
Later: checkinStatusService  valid ─► disputed/flagged ─► valid | voided (final; trigger checkin_void_is_final)
                             onVoided (void only) → programmeCheckins.reverseCheckin · b2b release · settlement clawback sweep
```

Findings that matter for Rewards:

* **The hooks are fire-and-forget.** `recorded = row => Promise.resolve().then(() => onCheckin(row)).catch(() => {})` (`check-in-service.mjs:19`). A process restart between the insert and the reaction loses the reaction. Programmes accepts that. **Rewards should not:** a missing stamp is a trust problem for members. Rewards needs a **reconciliation sweep** that rebuilds stamps from `Checkin` rows (idempotent, §13).
* **Only `void` has a hook.** Moving to `disputed` or `flagged` has none. The sweep must therefore read `Checkin.status` and *hold* stamps for disputed or flagged visits rather than rely on hooks.
* The owner's manual check-in uses its own "one per day across the owner's gyms" check (`member-management-service.mjs` ≈ line 560) in addition to the database index.
* Time zone: `businessDate` is EAT (UTC+3, no daylight saving) everywhere. `todayBoundsUTC()` and `isGymOpen()` hard-code +3. Rewards should use `businessDate` and never recompute the day.
* Trainers who train free at their home gym are recorded as `subscriptionType:'trainer_home'`. These are not member visits and should not earn stamps (D-R02).

---

## 6. Membership and direct-customer support (mapping the six categories)

| Prompt category | How it shows on a check-in today | Supported? | Recommendation |
|---|---|---|---|
| A. FitFlex subscription member | `subscriptionType` ∈ `platform_pass`, `roaming_topup` | **IMPL** | Eligible only if founder approves (D-R01: payout exposure) |
| B. Pays gym directly | `direct_sub` (incl. custom-pass child subs with `passPurchaseId`) | **IMPL** | Eligible by default: the core use case |
| C. Verified walk-in | Not representable: no subscription means no check-in (`direct_membership_required`, `subscription_inactive`) | **MISS** | Smallest change: sell a short direct plan at the desk with the existing *Add member* / *Renew* flow. **No new visit type.** (D-R03) |
| D. Corporate-sponsored | `b2b_benefit` (org type `employer`/`company`) | **IMPL** | Eligible if founder approves; same payout question as A |
| E. Insurance-sponsored | `b2b_benefit` (org type `insurer`) | **IMPL** | As D. Insurer/employer sees **nothing** from Rewards (A-02) |
| F. Other FitFlex users | Trainer pass (`trainer_pass`), trainer home entry (`trainer_home`) | **IMPL** | Exclude `trainer_home`; `trainer_pass` per D-R02 |

The **category is derived from the check-in that earned the stamp** (`Checkin.subscriptionType`), not stored on the member. That avoids a second classification that could disagree (prompt risk "inconsistent direct-member and subscription-member classification"). A member with both a direct plan and a pass is classified per visit, exactly as settlement already does.

Enrolment eligibility (who may *join*) is a looser test: the member has, or recently had, any subscription that covers that gym, or the campaign is "open to all FitFlex users". Holding a paid FitFlex subscription is **not** required (FR-02). Joining never creates a subscription, grants access, or changes entitlements.

---

## 7. Payment and partner payout dependencies

| Item | Finding | Evidence |
|---|---|---|
| Which visits pay gyms | `platform_pass` and `b2b_benefit` only; `direct_sub` never | `settlement-engine.mjs:25–32` |
| Payout flow | Settlement → statements → manual payout; KYC plus verified account gate | `payout-eligibility.mjs`, `settlement-service.mjs`, `settlement-workflow-service.mjs` |
| Clawback on void | `onVoided` → `settlementClawbackService.sweepQuietly` | `bootstrap/services.mjs` ≈ line 870 |
| Payment provider | AzamPay only, sandbox | memory note |

**Rewards' isolation contract (to be enforced by code review and a spec):** the Loyalty module never writes `Checkin`, `Subscription`, `Payment`, `Settlement*`, `B2b*Consumption` or any partner-billing table. Its only inputs are reads of `Checkin` and `Gym`. Its money-like value is `estimatedCostTzs`, a partner-entered **estimate**, used for reporting and never turned into a payable. MVP rewards need no payment, so **no AzamPay dependency**.

---

## 8. Existing challenges and reward-related functionality

| Module | What it does | Overlap with Loyalty | Verdict |
|---|---|---|---|
| Challenges + `ChallengeReward` | Activity-based challenges; earned → pending → approved → issued by FitFlex admin or HR; **nothing provisioned automatically** | "Reward for doing X N times". But it is progress-by-activity (steps, workouts, minutes). Fulfilment is an admin queue, there is no member-presented code, and partner self-service is missing | Do not extend. Fulfilment is centralised; loyalty needs partner-side redemption. Check-in-count challenges could later read the same stamp ledger |
| Events rewards (S6) | FitFlex-issued certificates and perks for event results; append-only ledger; staff-verified codes `FFR-XXXXXXXX` | Ledger, redemption and code mechanics are close to what Loyalty needs | **Reuse patterns, not tables** (§9): the award engine iterates all active `RewardDefinition`s (`events-award-service.mjs` ≈ line 109); analytics counts all reserved `RewardRedemption`s (`events-analytics-service.mjs:225`); the service refuses `issuerType ≠ fitflex` and any `valueTzs`. This is a "RULE 6 AREA" with its own decisions (D44 no points currency, D45 no money) |
| Promotions | Partner and admin promotions, approval, analytics | Campaign status machine, admin approval and limits | Reuse vocabulary and approval UX only |
| Communication campaigns and automations | Owner messages to own members (`direct_sub` audience) | "Campaign" word clash in UI | Use "Loyalty programme" or "Stamp card" in partner UI, not "Campaign" alone |
| Activity tracking | Self-logged workouts, runs, visits (48h manual visit log) | **Must not qualify** (FR-03) | Excluded by design: only `Checkin` rows count; manual "logged visits" live elsewhere |

---

## 9. Potential duplication and how to avoid it

1. **A second reward ledger.** Accepting a second set of tables is deliberate. Sharing the events tables would couple a dormant pilot to the live events award engine, and correcting that later would mean rewriting append-only rows. Mitigation: build Loyalty tables now and design a **read-only "My Rewards" aggregator** that lists both event perks and loyalty rewards in one member wallet (M5). One wallet for members, two ledgers underneath.
2. **A second check-in path.** Avoided (§5, §6-C).
3. **A second membership model for walk-ins.** Avoided (D-R03).
4. **A second staff permission system.** Avoided: add an ACL scope.
5. **A second "rewards" admin page.** Portal `/admin/rewards` already exists for challenges. New pages go under `/admin/loyalty`, and the sidebar label is "Loyalty (stamp cards)".

---

## 10. Functional gap analysis

| Req | Need | Status | Notes |
|---|---|---|---|
| FR-01 | Campaign creation by owner or authorised staff | **NEW** | Statuses per §13. **One active campaign per gym** enforced with a partial unique index |
| FR-01 | Branch sharing | **BIZ** | There is no brand/branch entity: each `Gym` row is a site and an owner holds `gymIds`. MVP: **one gym per campaign**. Multi-gym campaigns are PRO and later (D-R07) |
| FR-02 | Discover, join, leave, terms | **NEW** | Explicit opt-in (consent to share progress with the gym) |
| FR-03 | Auto stamp from verified visits, idempotent, reversals | **NEW** on **IMPL** foundations | Hook plus sweep; unique (campaign, checkin); unique live (enrolment, businessDate) |
| FR-04 | Digital stamp card | **NEW** (mobile), REUSE~ wallet UI | No streaks and no "don't lose your streak" copy (rest days) |
| FR-05 | Issuance, inventory, limits | **NEW** | Atomic counter under a row lock; an earned reward is never removed by pause or expiry |
| FR-06 | Redemption with short-lived code | **NEW**, REUSE~ code helpers | Code expiry is separate from entitlement expiry |
| FR-07 | History | **NEW** | Read model over the ledger |
| FR-08 | Notifications | REUSE~ | Inbox and push; no SMS or WhatsApp |
| FR-09 | Partner dashboard | **NEW** | Measured vs estimated labelled; "baseline" only where ≥ 8 weeks of pre-campaign visits exist |
| FR-10 | FitFlex admin controls | **NEW** on IMPL auth/audit | Enable per gym, approve, suspend, adjust stamps with reason |
| §8 | Contribution-margin reporting | **PART** data / **MISS** report | Revenue and settlement data exist; FitFlex-funded reward cost is 0 in the MVP → defer the report to after the pilot (D-R12) |
| §11 | Flags: global, per partner, pilot members | **NEW** (pattern IMPL) | §20 |
| §12 | FREE/PRO/ENTERPRISE | Future, via **PART** partner-plan entitlements | Keys reserved now, nothing enforced |

---

## 11. Recommended solution architecture

```
                 ┌───────────────────────── fitflex-functions ─────────────────────────┐
 check-in paths ─┤ onCheckin / onManualVisit ─► loyalty-stamp-service.recordCheckin()   │
 void path ──────┤ onVoided ──────────────────► loyalty-stamp-service.reverseCheckin()  │
 cron (15 min) ──┤ loyalty-reconcile-job ─────► rebuild from Checkin (idempotent)       │
                 │                                                                      │
                 │ loyalty-campaign-service   (owner/staff CRUD, admin approve/suspend) │
                 │ loyalty-enrolment-service  (join/leave/eligibility)                  │
                 │ loyalty-reward-service     (issue on threshold, expire, redeem code) │
                 │ loyalty-report-service     (partner + admin aggregates)              │
                 │ shared/loyalty-rules.mjs   (pure: transitions, eligibility, limits)  │
                 │ shared/loyalty-code.mjs    (time-windowed HMAC codes)                │
                 │ READS: Checkin, Gym, Subscription, User · WRITES: Loyalty* + AuditLog│
                 │ NEVER WRITES: Checkin, Subscription, Payment, Settlement*, B2B*      │
                 └──────────────────────────────────────────────────────────────────────┘
   portal: /owner/loyalty/*  /admin/loyalty/*  /scan (redeem)   mobile: member My Rewards · owner Loyalty · owner scanner
```

Design principles:

* **The ledger is the truth; cards are views.** Progress = Σ live stamp entries for the enrolment's current cycle. Any cached counter can be rebuilt.
* **Each stamp entry points back to one check-in.** Unique `(campaignId, checkinId)` means replaying a hook or rerunning the sweep can never double-stamp.
* **Reactions never fail a check-in.** Same rule as Programmes.
* **Fail closed.** If a flag is off, or a gym isn't enabled, nothing is written and the routes return 404 `feature_disabled`.

---

## 12. Proposed data model

Names follow the existing PascalCase tables, camelCase columns, `text` ids with prefixes, and `timestamp(3)`.

```
Gym 1───* LoyaltyCampaign 1───* LoyaltyEnrolment *───1 User
                │                    │
                │                    ├──* LoyaltyStampEntry ──(checkinId)──► Checkin
                │                    │        (append-only; earn | reverse | adjust)
                │                    └──* LoyaltyReward 1───* LoyaltyRedemptionAttempt
                │                              (entitlement)     (code checks, success/fail)
                └──* LoyaltyCampaignEvent   (status history, append-only)
LoyaltyGymEnablement (admin: which gyms may run Loyalty; pilot list)
```

### Data dictionary (MVP)

**LoyaltyGymEnablement**: `gymId` PK→Gym · `enabled` bool · `enabledBy`, `enabledAt`, `reason` · `limits` jsonb (`maxStampsRequired`, `maxInventory`…).

**LoyaltyCampaign**: `id` `lcp_…` · `gymId` →Gym (RESTRICT) · `name`, `description`, `rewardName`, `rewardDescription`, `terms` jsonb `{en, sw}` · `rewardImageUrl` (reuses partner-media rules) · `qualifyingActivity` text CHECK `('gym_visit')` · `qualifyingSources` text[] (default the three QR/web sources) · `eligibleCategories` text[] ⊆ `direct, platform_pass, b2b, trainer_pass` · `stampsRequired` int 2–50 · `maxStampsPerDay` int = 1 (fixed in MVP) · `repeatable` bool · `maxRewardsPerMember` int ≥1 · `inventoryTotal` int null = no cap · `monthlyRewardLimit` int null · `rewardValidityDays` int 1–365 · `estimatedCostTzs` int ≥0 (**estimate**) · `fundedBy` CHECK `('partner')` (others reserved) · `visibility` CHECK `('public','members_only')` · `startsAt`, `endsAt` · `status` (§13) · `issuedCount` int (counter, rebuildable) · `createdBy`, `approvedBy`, `approvedAt` · `version` int (optimistic lock) · timestamps.
Indexes: partial unique `(gymId) WHERE status IN ('pending_approval','scheduled','active','paused')` (one live campaign per gym); `(status, startsAt)`.

**LoyaltyEnrolment**: `id` `len_…` · `campaignId`, `userId` · `status` `active | left | removed` · `joinedAt`, `leftAt` · `consentVersion` text (terms accepted) · `currentCycle` int. Unique `(campaignId, userId)`; re-joining reactivates the row.

**LoyaltyStampEntry** (append-only, trigger): `id` · `enrolmentId`, `campaignId`, `userId`, `gymId` · `cycle` int · `entryType` `earn | reverse | adjust` · `delta` int (+1, −1, ±n for admin adjust) · `checkinId` →Checkin (nullable for adjust) · `businessDate` · `category` (derived) · `reversesEntryId` · `reason` · `actorId` (system/admin) · `idempotencyKey` unique · `createdAt`.
Constraints: unique `(campaignId, checkinId) WHERE entryType='earn'`; unique `(enrolmentId, cycle, businessDate) WHERE entryType='earn'` (daily cap); unique `reversesEntryId`; `adjust` requires `reason` and `actorId`.

**LoyaltyReward** (entitlement): `id` `lrw_…` · `enrolmentId`, `campaignId`, `userId`, `gymId` · `cycle` (unique `(enrolmentId, cycle)`: one reward per filled card) · `status` `issued | redeemed | expired | voided` · `issuedAt`, `expiresAt` (= issuedAt + campaign validity, **frozen at issue**) · `rewardSnapshot` jsonb (name, description, terms, estimatedCostTzs at issue) · `redeemedAt`, `redeemedBy`, `redeemedAtGymId` · `voidReason`, `voidedBy` · `codeKeyId` (key-ring version). Indexes `(userId, status)`, `(gymId, status)`.

**LoyaltyRedemptionAttempt**: `id`, `rewardId` null, `gymId`, `staffId`, `outcome` (`redeemed | wrong_gym | expired_code | expired_reward | already_redeemed | not_found | rate_limited`), `at`. This is the evidence for collusion review.

**LoyaltyCampaignEvent** (append-only): `campaignId`, `from`, `to`, `actorId`, `reason`, `at`.

Retention: ledger, reward and attempt rows are kept while the account exists. On account deletion, `userId` is anonymised following the events pattern (FK `SET NULL`, the one update the trigger allows). The retention period for attempt rows is a counsel question (D-R14).

Backward compatibility: purely additive tables and one CHECK-list change (staff ACL scope, which lives in app code, not the database). No change to `Checkin`. Down migrations refuse while ledger rows exist (fail closed, the events pattern).

---

## 13. Backend functions, events and state machines

### Campaign status

```
draft ──submit──► pending_approval ──approve(admin)──► scheduled ──startsAt──► active ──endsAt──► completed
  │                    │ reject(admin)→draft                        │   ▲ pause/resume (owner or admin)
  └─delete (no rows)   │                                            ▼   │
                       └────────────── cancel (owner, before active) ◄─ paused
active|paused ──suspend(admin)──► paused(admin hold; owner cannot resume)
active|paused ──inventory exhausted──► completed
any live ──cancel(owner/admin, reason)──► cancelled
scheduled|active ──gym gate fails (suspended gym, directory state)──► paused(system)
```
`expired` from the prompt maps to `completed` with `endReason:'ended'`. Only pre-approval edits are free. After approval, edits that worsen terms for members (more stamps required, shorter validity) are refused. Text edits create a new terms version.

### Stamp allocation (recordCheckin)

1. Flags on and gym enabled, else skip.
2. Check-in qualifies: `status='valid'`, `source ∈ campaign.qualifyingSources`, category ∈ `eligibleCategories`, `subscriptionType ≠ 'trainer_home'`.
3. The campaign is `active` **at `checkin.timestamp`** (not at processing time, so the sweep stays correct after a delay).
4. An active enrolment exists with `joinedAt ≤ checkin.timestamp` (no retroactive stamps; D-R05).
5. INSERT the earn entry with idempotency key `stamp:{campaignId}:{checkinId}`. A unique clash means already stamped, which is treated as success.
6. If the cycle reaches `stampsRequired` → `issueReward()` in the same transaction (below).

### Reversal (reverseCheckin, plus the sweep for disputed/flagged)

* Voided → append `reverse` entry (key `unstamp:{earnId}`).
* If that earn completed a cycle whose reward is still `issued`, the reward is **kept** (D-R06 default: do not silently remove earned rewards). The case goes to admin review. Alternatively the policy is "void if unredeemed" (decision).
* Disputed or flagged → the sweep excludes the stamp from progress (`held`) without writing a reversal; it becomes a reversal only if voided.

### Issuance (atomic)

`SELECT … FROM LoyaltyCampaign WHERE id=? FOR UPDATE` → check `inventoryTotal`, the month's issues against `monthlyRewardLimit` (EAT calendar month), and the member's `maxRewardsPerMember` → INSERT `LoyaltyReward` (unique `(enrolmentId, cycle)` stops double issue) → `issuedCount += 1` → bump `enrolment.currentCycle` if `repeatable`.
**Inventory exhausted policy (recommended):** when `issuedCount` reaches the cap, the campaign moves to `completed`, new joins stop, and members part-way through keep their cards visible as "programme ended — X of Y". They are told in advance by a *campaign ending* notice once remaining inventory falls below the number of members within 2 stamps of a reward. They do **not** get a reward. The alternative (honour everyone already enrolled) is D-R08.

### Redemption

* The member opens a reward; the app calls `POST /me/loyalty/rewards/:id/code` → `{ code: "FFL-XXXX-XXXX", qr, expiresAt: now+5 min }`. The code is `HMAC(key, rewardId|window)` and is **never stored**. A new code can be generated at any time, and older windows stop verifying (the server accepts the current window plus one previous window).
* Staff enter or scan the code at `/scan` (portal) or the owner scanner (mobile) → `POST /owner/loyalty/redeem/preview` shows the reward name, the member's first name and last initial, the expiry, and "valid at this gym". Then `POST /owner/loyalty/redeem` with `Idempotency-Key` → a conditional `UPDATE … SET status='redeemed' WHERE id=? AND status='issued' AND expiresAt>now()` scoped to `gymId ∈ staff gyms` → audit, attempt row and member notification.
* The lookup is rate-limited per staff member and per gym (reuses `createCounterWindow`). No member phone, email or visit history is shown.

### Jobs

* `loyalty-reconcile` (every 15 min, plus on demand by admin): for enabled gyms, read `Checkin` rows since the last watermark minus 48 h, apply record and reverse idempotently, and flip held states.
* `loyalty-lifecycle` (hourly): scheduled→active, active→completed at `endsAt`, issued→expired at `expiresAt`, plus *expiring soon* notices (7 days and 1 day).

### Endpoints (draft; contract-checker review at M1)

Member: `GET /me/loyalty` (overview) · `GET /loyalty/gyms/:gymId/campaign` · `POST /me/loyalty/enrolments` · `DELETE /me/loyalty/enrolments/:id` · `GET /me/loyalty/history` · `POST /me/loyalty/rewards/:id/code`.
Owner/staff: `GET|POST|PATCH /owner/loyalty/campaigns` · `POST …/:id/{submit,pause,resume,cancel}` · `GET …/:id/participants` · `POST /owner/loyalty/redeem/preview` · `POST /owner/loyalty/redeem` · `GET /owner/loyalty/redemptions` · `GET /owner/loyalty/report`.
Admin: `GET /admin/loyalty/campaigns` · `POST …/:id/{approve,reject,suspend,resume}` · `PUT /admin/loyalty/gyms/:gymId/enablement` · `POST /admin/loyalty/stamps/adjust` (reason required) · `POST /admin/loyalty/rewards/:id/void` · `GET /admin/loyalty/report` · `GET /admin/loyalty/anomalies` · `POST /admin/loyalty/reconcile`.

Rule-6 callout (CLAUDE.md): this touches **check-in logic** (new hook consumers) and **adds endpoints**. The PR must say so. No change to `src/auth/*`, pricing, the payout engine, or existing endpoint signatures.

---

## 14. Member app screens (mobile)

Placement, after reviewing `member_home_tab.dart`, `home_cards.dart`, `member_scan_gym_page.dart` and `member_reward_wallet_page.dart`:

| Where | What | Notes |
|---|---|---|
| Home (`home_cards.dart`) | "Zawadi Zangu / My Rewards" summary card: active cards, ready to redeem, expiring soon | Shown only when the member has ≥1 enrolment or a joinable programme at a gym they hold a plan for |
| Check-in success (`member_scan_gym_page.dart` success state; owner `checkin_success_sheet.dart`) | "You've earned a stamp · 8/10" | Stamp is computed server-side; the check-in response gains an optional `loyalty` block (additive) |
| Gym details | "Loyalty programme" section: reward, rule, Join | Uses `GET /loyalty/gyms/:gymId/campaign` |
| **My Rewards** (new, under Profile → and Home card) | Tabs: Overview · Stamp cards · Ready to redeem · Explore · History | Event perks listed alongside (read-only aggregator, §9) |
| Stamp card detail | Gym logo and name, reward, progress ring/grid, remaining, last qualifying visit, campaign end, conditions, terms, Leave | Copy avoids pressure ("Rest days count too — come back when you're ready") |
| Reward detail | Reward, expiry, "Show code" → full-screen QR plus `FFL-` code with countdown, regenerate | Brightness boost like the member QR tab |
| Notifications | Deep links to card or reward | Existing router |

All strings use `lib/shared/i18n.dart` keys with **Swahili marked as placeholders pending native review** (governance rule 11). The suggested terms in the prompt (Zawadi, Kadi za Mihuri, Umepata muhuri…) go to the glossary review in `docs/localization/` and are not treated as final.

---

## 15. Partner portal screens (owner/staff)

`/owner/loyalty` (sidebar "Loyalty"; staff need the `rewards` scope):
* **Dashboard**: the §FR-09 figures with "Measured" and "Estimated" badges.
* **Programme**: create (wizard: reward → rules → limits → terms → preview with the member card mock), details, status actions, edit (draft only).
* **Participants**: first name and last initial, joined date, stamps, rewards. For platform-pass visitors, the name rule follows `CHECKIN_VISITOR_NAMES` (D-R10).
* **Redeem**: code entry plus camera (shared component with `/scan`); `/scan` also recognises `FFL-` payloads.
* **Redemptions**: history with staff name.
* **Settings**: which staff may redeem (links to the staff ACL page).

## 16. Admin portal screens

`/admin/loyalty`: Campaigns (filter by status and gym; approve/reject/suspend) · Gym enablement (pilot list) · Disputes and adjustments (stamp ledger per member with an adjust form that requires a reason) · Anomalies (stamps per staff, redemptions per staff, owner_manual share, same-device patterns from web check-in `clientMeta`) · Exposure (pass-holder visits at loyalty gyms vs before, §18) · Audit (filtered AuditLog).

---

## 17. Capability matrix (mapped to real roles)

There are **no manager or receptionist roles** in the code. Gym staff are `gym_staff` users with a per-feature ACL (`owner-staff-service.mjs`). The mapping is below. ✓ = allowed, — = no, (p) = portal and mobile both.

| Capability | Owner `gym_operator` | Staff + `rewards` | Staff + `checkins` only | FitFlex admin | Member |
|---|---|---|---|---|---|
| View loyalty dashboard and report | ✓ (p) | ✓ (p) | — | ✓ all gyms | — |
| Create, edit, submit campaign | ✓ (p) | — (D-R11: optional `rewards_manage`) | — | ✓ (on behalf, audited) | — |
| Pause or resume own campaign | ✓ (p) | — | — | ✓ incl. admin hold | — |
| Cancel campaign | ✓ (p) | — | — | ✓ | — |
| Approve or reject campaign | — | — | — | ✓ | — |
| See participants | ✓ (p) | ✓ (p) | — | ✓ | — |
| Redeem reward (scan or enter code) | ✓ (p) | ✓ (p) | — | — (support only via void) | — |
| Adjust stamps | — | — | — | ✓ reason required | — |
| Void reward | — | — | — | ✓ reason required | — |
| Enable gym for Loyalty | — | — | — | ✓ | — |
| Join, leave, view card, show code | — | — | — | — | ✓ (mobile; `/m` web later) |

Parity: every partner capability ships on **both** portal and mobile owner screens in M7. The parity register `docs/parity/partner-portal-parity-register-2026-11-30.md` gets a "Loyalty" section.

---

## 18. Financial isolation and commercial risk

| Risk | Assessment | Control |
|---|---|---|
| Stamp or redemption triggers a payout | Cannot happen through the current engine; Loyalty writes none of the financial tables | Code-review rule plus a spec asserting no writes outside `Loyalty*`/`AuditLog`; settlement regression specs run unchanged |
| Direct-member visit creates a FitFlex payout | Already impossible (`SETTLEABLE_SUBSCRIPTION_TYPES`) | Regression spec |
| **More pass-holder visits → higher gym payouts** | Real, indirect. Settlement pays per payable visit with bracketing (`calculatePreliminaryGymPayout`); I did not quantify the brackets here | D-R01. If allowed: admin exposure report (pass-holder visit rate at loyalty gyms vs their 8-week baseline and vs non-loyalty gyms); per-gym kill switch |
| Guest-pass rewards create access and payout | A guest pass is an entitlement; FR-05 examples include one | **Excluded from MVP.** Rewards are in-kind and fulfilled off-platform by the gym. Guest passes need their own entitlement and payout rules later |
| Partner liability | `estimatedCostTzs × issued` is reported as partner-funded and is never a FitFlex debt | Label "Estimated, funded by the gym" |
| Unredeemed rewards at a gym that churns or is suspended | Members hold rewards the gym may not honour | Gym gate pauses the campaign; admin can extend or void with notice; counsel on T&C (D-R14) |
| Contribution margin (§8 of brief) | Data partly exists (payments, settlement); FitFlex-funded reward cost = 0 in the MVP | Report deferred; 25% threshold **not** coded (configurable later, D-R12) |

---

## 19. Security, privacy and fraud controls

| Threat | Control |
|---|---|
| Duplicate stamps | Unique `(campaignId, checkinId)` and `(enrolmentId, cycle, businessDate)`; idempotency keys; the underlying one-visit-per-day index |
| Invalid attendance | Only `Checkin.status='valid'` with allowed sources; held while disputed or flagged; reversed on void |
| Staff-member collusion (fake check-ins) | Exclude `owner_manual` by default (D-R04); anomaly report (stamps and redemptions per staff, redemptions within minutes of issue, repeated redemptions by one staff member for the same members); `LoyaltyRedemptionAttempt` evidence; web check-in security events already exist |
| Cross-partner redemption or data | Every owner query scoped by `ownerGymIds`; redeem requires `reward.gymId ∈ staff gyms`; specs for cross-gym refusal |
| Unauthorised campaign changes | Owner only (plus admin); version check; AuditLog; admin approval before go-live |
| Duplicate redemption | Conditional UPDATE `WHERE status='issued'`; Idempotency-Key; code bound to reward and time window |
| Code theft or replay | 5-minute window, HMAC, never stored, rate-limited lookup; a code is not a credential and never opens money or access |
| Inventory races | Campaign row `FOR UPDATE` plus unique `(enrolmentId, cycle)` |
| Over-disclosure to partners | Partner sees display first name and initial, progress and rewards only, for members **who joined their programme** (consent). No health or activity data |
| Employer or insurer visibility | None from Loyalty (A-02 stays as decided for B2B analytics; Loyalty adds nothing) |
| Admin abuse | Adjustments need a reason and are audited; no bulk adjust in the MVP; voiding a reward notifies the member |

Needs counsel or business confirmation before launch (rule 8 reminder: legal texts are still draft pending Tanzanian counsel): programme T&C template; consent text for sharing progress with a gym; data retention for loyalty records; consumer-protection position on expiring rewards; whether stamp cards count as a promotion or lottery under Tanzanian rules (they do not look like one, but counsel should confirm).

---

## 20. Feature flags and rollout

Following `feature-flags.mjs` conventions (env vars, off unless set, `404 feature_disabled` before sign-in):

| Flag | Gates | Off means |
|---|---|---|
| `LOYALTY` (umbrella) | Every `/loyalty`, `/me/loyalty`, `/owner/loyalty`, `/admin/loyalty` route; hook consumers; jobs | Nothing visible, nothing written |
| `LOYALTY_STAMPS` | Hook consumers plus reconcile | No new stamps. Visits during "off" **are not** backfilled (sweep watermark starts when turned on) |
| `LOYALTY_REDEEM` | Code generation and redeem | Rewards still listed, "Redemption temporarily unavailable"; validity is **not** shortened (admin may extend) |
| `LOYALTY_NOTIFICATIONS` | All loyalty notices | Silent; the inbox still shows card changes in-app |
| `LOYALTY_PLATFORM_MEMBERS` | Whether `platform_pass`/`roaming_topup` and `b2b_benefit` categories may be selected | Direct members only |
| Per gym | `LoyaltyGymEnablement` row set by admin (pilot list, audited) | Gym cannot create a campaign; existing earned rewards stay redeemable |
| Pilot members (optional) | `LOYALTY_PILOT_USER_IDS` allow-list for the member UI during internal testing | — |
| Portal/mobile | `NEXT_PUBLIC_LOYALTY`, `--dart-define=LOYALTY=true` / tester build, following existing photo-hero and gym-pass patterns | Menu items hidden; backend still enforces |

Issuance and partner analytics are not separate flags. They live and die with `LOYALTY_STAMPS` and the umbrella; fewer switches means fewer half-on states. Rule: **turning any flag off never deletes or invalidates an earned reward.**

Rollout: CI DB → local UAT (Flutter web, seed accounts) → RC → owner go-ahead → main with all flags off → enable 1 pilot gym (staff trained) → 4-week pilot review → expand.

---

## 21. Development milestone plan (re-sequenced)

The prompt's M0–M10 is kept, with two changes and the reasons for them:
* **M3 + M4 merged** (enrolment and stamping), because stamping is meaningless without enrolment and the eligibility rules are shared. Splitting them would mean writing the eligibility code twice.
* **Notifications move into each milestone** (texts and triggers ship with the feature). M9 becomes the localisation, review and UX-polish pass. A feature without its notification cannot be UAT-tested properly.

| M | Scope | Repos | Depends on | Exit (acceptance) |
|---|---|---|---|---|
| M1 | Migrations (§12), `shared/loyalty-rules.mjs`, flags, `rewards` staff scope, admin gym enablement endpoint | functions | — | Specs: transitions, eligibility matrix, unique and append-only constraints, down refuses with rows; flags off → 404 |
| M2 | Campaign CRUD, submit, admin approve/reject/suspend, lifecycle job; portal owner and admin screens | functions, portal | M1 | Owner creates, admin approves, schedule activates; cross-gym refusal specs; portal e2e (flag spec in `testIgnore` list per CI note) |
| M3/4 | Enrolment, eligibility, hook consumers, reconcile job, reversal and holds | functions | M2 | Spec list §14 of brief: duplicate events, same-day, concurrency, void, dispute, paused campaign, no retroactive stamps; **check-in regression suite green** |
| M5 | Member My Rewards, stamp card, gym-details section, check-in success stamp, home card | mobile (+ functions read endpoints) | M3/4 | Flutter tests; web UAT on isolated backend; Swahili placeholders |
| M6 | Issuance, inventory, expiry, code, redeem (backend, portal `/scan`, owner scanner) | all three | M3/4, M5 | Concurrency specs (parallel issue, double redeem), expired code vs expired reward, cross-partner redeem refused |
| M7 | Owner mobile parity: dashboard, programme, participants, redeem | mobile | M6 | Parity register updated; same API |
| M8 | Admin anomalies, adjustments, exposure report, partner report numbers | functions, portal | M6 | Report figures checked against hand-computed fixtures |
| M9 | i18n audit, Swahili native review request, copy polish, a11y, dark theme | all | M8 | `i18n-swahili-auditor` checklist clean |
| M10 | End-to-end UAT, settlement/check-in/membership regression, pilot runbook | all | M9 | UAT go/no-go; owner promotes |

Each milestone ends with a completion report (changes, files, tests, limits, risks, next) and stops for approval.

---

## 22. Dependencies on other ongoing initiatives

| Initiative | Interaction | Action |
|---|---|---|
| Gym directory and claiming (RC, flags off) | Unclaimed or unlisted gyms must not run campaigns; `gymGate` purposes | Use the gate; no edits to directory code |
| Partner monetisation plans (P1–P5b) | Future FREE/PRO limits (`features['loyalty.campaigns']`, `limits['loyalty.active_campaigns']`) | Reserve keys in docs only; no enforcement |
| Programmes P1 (same hooks) | Both consumers in `Promise.allSettled` | Additive wiring; each isolated |
| Events rewards | Separate ledger; future wallet aggregator | No change to events code |
| Access-integration design (pending approval) | Would add `access_device` source | Campaign `qualifyingSources` decides later |
| Web check-in security (S1–S4 live) | Anomaly input (`clientMeta`, security events) | Read-only use |
| Release 2 / RC promotion queue | Lots of RC work awaiting owner gates | Loyalty PRs target RC with flags off; no promotion asked |
| Swahili review, counsel | Texts and T&C | Placeholders; counsel list in §19 |

---

## 23. Risks and mitigations

| # | Risk | L/I | Mitigation |
|---|---|---|---|
| R1 | Pass-holder visit inflation raises payouts | M/H | D-R01; exposure report; per-gym kill switch |
| R2 | Lost hook reactions → missing stamps | M/M | Reconcile sweep; idempotent |
| R3 | Staff collusion via manual check-ins | M/M | Exclude `owner_manual` by default; anomaly report |
| R4 | Gyms don't honour rewards | L/H (trust) | Admin approval; T&C; redemption evidence; suspend gym |
| R5 | Coupling with events ledger | — | Separate tables (§9) |
| R6 | Scope creep (guest passes, multi-branch, points) | H/M | §13-brief out-of-scope list enforced; decisions logged |
| R7 | Notification fatigue | M/L | Max 1 loyalty push per member per day; "approaching" only at N−2 once |
| R8 | Untranslated or unnatural Swahili | H/L | Placeholders; native review before pilot |
| R9 | RC congestion and merge conflicts in `bootstrap/services.mjs` | M/L | Small additive diffs; rebase at each milestone |

---

## 24. Estimated complexity

| M | Size | Rough effort (one engineer-session-days) | Why |
|---|---|---|---|
| M1 | M | 2–3 | Schema with constraints and trigger, flags, pure rules, specs |
| M2 | M | 3–4 | Backend plus two portal areas plus approval |
| M3/4 | L | 4–5 | Concurrency, reversal, sweep; highest correctness bar |
| M5 | M | 3–4 | Several screens, existing components |
| M6 | L | 4–5 | Atomic issue, codes, two scanners, concurrency specs |
| M7 | M | 2–3 | Parity screens on mobile |
| M8 | M | 3 | Reports and anomaly queries |
| M9 | S | 1–2 | Audit and polish |
| M10 | M | 2–3 | UAT and regression |

These are planning estimates, not commitments.

---

## 25. Business decisions needed from the founder

| ID | Decision | My recommendation |
|---|---|---|
| D-R01 | May FitFlex pass holders (`platform_pass`) and B2B-sponsored visitors earn partner stamps, given they can raise FitFlex payouts? | Pilot with **direct members only**, then decide using the exposure report |
| D-R02 | Do trainer-pass holders count? (Trainer home entries never do.) | No in the MVP |
| D-R03 | Walk-ins: accept "sell a short direct plan at the desk" instead of a new visit type? | Yes |
| D-R04 | Do owner manual check-ins earn stamps? | No by default; per-campaign opt-in later |
| D-R05 | Stamps only for visits after joining (no retroactive)? | Yes |
| D-R06 | A voided visit that completed a card: keep the issued reward or void it if unredeemed? | Keep and flag for admin review |
| D-R07 | One gym per campaign in the MVP (no multi-branch)? | Yes |
| D-R08 | Inventory exhausted: stop (members part-way get nothing) or honour everyone already enrolled? | Stop, with early warning; owner may top up inventory |
| D-R09 | Are "stamp earned" and "approaching reward" service messages or offers (which respect the marketing opt-out)? | Earned and redeemed = service; approaching and ending = offers |
| D-R10 | Partner sees platform-pass participants by name? | Only members who joined (joining = consent), first name and initial |
| D-R11 | Can staff create or edit campaigns, or only redeem? | Redeem and view only in the MVP |
| D-R12 | Contribution-margin report and the 25% threshold | Defer; never hard-code |
| D-R13 | FitFlex approval of every campaign before go-live? | Yes for the pilot |
| D-R14 | Counsel items (§19) | Request before pilot |
| D-R15 | Reward types in the MVP: in-kind only (no guest passes, discounts on FitFlex products or money)? | Yes |
| D-R16 | Pilot gyms (1–3) | Owner to name |

---

## 26. Recommended minimum viable pilot

* 1–3 owner-named gyms, enabled by an admin; one campaign each, one site, approved by FitFlex.
* Qualifying: verified QR and browser check-ins, one stamp per EAT day, direct members (plus platform members only if D-R01 says so).
* Card of 6–12 stamps, in-kind reward fulfilled by the gym, 30–60 day validity, inventory cap set.
* Member: join, card, check-in stamp toast, reward code, history. Owner: create, report, redeem (portal and mobile). Admin: enable, approve, suspend, adjust, anomalies.
* Notifications: in-app and push only; English plus Swahili placeholders reviewed by a native speaker before go-live.
* Success measures (measured, not promised): enrolment rate among active direct members, redemption rate, repeat-visit rate vs the gym's own 8-week baseline, zero duplicate stamps or redemptions, zero settlement changes.

---

## 27. Exact recommended next task

**M1 · Loyalty foundation (backend only, dormant)**: branch `feat/loyalty-m1-foundation-<date>` from `origin/release-candidate` in `fitflex-functions`, in a new worktree and on its own CI database (schema change, per the local-CI-database note).

1. Migration `2027…-loyalty-foundation.cjs`: the six tables in §12 with constraints, partial unique indexes, the append-only trigger on `LoyaltyStampEntry` and `LoyaltyCampaignEvent`, and a down that refuses while rows exist.
2. `src/shared/loyalty-rules.mjs` (pure): campaign transitions, category derivation from a check-in, stamp eligibility, limits validation, EAT month boundaries.
3. Flags in `feature-flags.mjs`: `loyaltyOn`, `loyaltyStampsOn`, `loyaltyRedeemOn`, `loyaltyNotificationsOn`, `loyaltyPlatformMembersOn`; `requireLoyalty` middleware.
4. `rewards` added to `GYM_STAFF_ACL_SCOPES` (unused until M2/M6).
5. Admin `PUT/GET /admin/loyalty/gyms/:gymId/enablement` with audit (the only route in M1).
6. Specs: rules matrix, migration up/down/refuse, append-only trigger, unique-constraint behaviour, flags-off 404, `GYM_STAFF_ACL_SCOPES` back-compat. Full backend suite on `FITFLEX_USE_CI_DB=1` with the DB name verified.
7. PR into `release-candidate` that names the rule-6 areas touched (new endpoint; none of pricing, payout, check-in logic or auth in M1). Stop for review.

Before M1 starts I need answers to at least **D-R01, D-R03, D-R04, D-R07 and D-R13**, because they shape the schema defaults.

---

### Known gaps reminder (CLAUDE.md rule 8)

Vendor and trainer settlement: weekly statements exist, payouts are still made by hand, and the latest fixes are on RC only. Legal texts are still drafts pending Tanzanian counsel. Most recent modules (partner plans, gym directory, programmes) are on with their flags **off**. AzamPay is still sandbox.
