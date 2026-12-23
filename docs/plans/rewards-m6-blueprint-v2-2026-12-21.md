# FitFlex Rewards · M6 blueprint, revision 2 (2026-12-21)

Status: **architecture approved by the owner on 2026-12-21, with the amendments below.** This revision replaces
`rewards-m6-blueprint-2026-12-20.md` (kept for history) wherever the two differ. D-R01..D-R43 stand except where this
document says otherwise. M6a is built (dormant, PR open, not merged); M6b..M6f are **not authorised**.

Backend detail of what is built: `fitflex-functions/docs/loyalty-m6a-issuance-redemption.md` (on the M6a branch).

## 1. Founder decisions (F-M6-1..F-M6-7), as recorded

| # | Decision | Where it lives |
|---|---|---|
| F-M6-1 | Expired, unredeemed stock is released only when the reward legitimately expired (protected expiry passed), every adjustment is processed, nothing is held or disputed, and nothing was handed over. Released stock is reusable only while the campaign is open; an ended campaign never reopens. | M6a expiry run + M1 inventory trigger |
| F-M6-2 | No active membership or Pass is needed to redeem. Redemption grants nothing else: no access, renewal, attendance, payment or payout. | M6a issuance/confirm never read membership |
| F-M6-3 | Staff see first name + last initial, reward name/image/description, validity, issuing gym, status. Never photo, phone, email, price, attendance or health data. | M6a validate/recent responses |
| F-M6-4 | One reference such as `FFR-7K3Q9D`, the same for member and partner. In-app confirmation and history; notification events prepared for M9; **no SMS**. | M6a `LoyaltyRedemption.reference`, `notification_prepared` events |
| F-M6-5 | **No direct partner Undo.** Owner/staff with `loyalty_redeem` may *request* a correction within a configurable 15-minute window, with a reason. FitFlex approves or rejects. Member disputes are independent. Evidence is preserved; compensating records only; no automatic reversal. | Schema in M6a; interfaces in M6b |
| F-M6-6 | A dedicated admin permission `loyalty_redemption_admin`, never granted automatically. The decider may not be linked to the issuing gym and may not be the initiator. | M6a scope + DB check `decidedBy <> requestedBy` + service check |
| F-M6-7 | Server-managed credential protection: HMAC keys in the server secret store, isolated test secrets, documented production configuration, start-up validation. No live credential created or exposed. | M6a `loyalty-redemption-config.mjs`; owner provisions production |

## 2. Blueprint amendments (D-R47..D-R51)

- **D-R47 — no permanent unique on `rewardId`.** Redemptions are immutable evidence. A correction marks the redemption
  `corrected` and adds compensating records; it never edits or deletes it. Only **one effective redemption per reward**
  (partial unique index), and `redeemed` ⇔ exactly one effective redemption (deferred constraint trigger). After an
  approved correction the same reward row (same inventory slot) can be redeemed again: no duplicate inventory.
- **D-R48 — mobile/portal parity.** The partner journey (validate → confirm → reference → recent → request correction)
  exists in both the partner app (M6d) and the partner portal (M6e), against the same endpoints and copy keys.
- **D-R49 — four independent switches, all off by default.**

  | Switch | Needs | Off means |
  |---|---|---|
  | `LOYALTY_ISSUANCE` | `LOYALTY` | completed cards wait as `pending_issuance`; nothing lost |
  | `LOYALTY_REDEEM` | `LOYALTY` | redemption routes 404; validity clocks protected |
  | `LOYALTY_REDEMPTION_CORRECTIONS` | `LOYALTY_REDEEM` | no correction/dispute interfaces (M6b) |
  | `LOYALTY_NOTIFICATIONS` | `LOYALTY` | events are prepared only; nothing delivered (M9) |

  *Issuance on, redemption off* is supported: rewards are issued, a global `redeem_switch_off` interruption is opened,
  nothing expires while it is open, and the member gets the time left — never less than 7 days — when it closes.
- **D-R50 — 7-day minimum after any interruption or review.** Global, gym, campaign and reward interruptions, reviews,
  open investigations and corrected-redemption spans all count; overlaps merge (no double counting); reruns are
  idempotent (adjustments keyed by basis); a reward already expired before a period began stays expired; a reward issued
  during an interruption keeps its full validity; nothing expires while a hold is unresolved.
- **D-R51 — validation does not consume.** Validate is read-only (logs an attempt, returns a 120-second validation).
  Confirmation is explicit and re-validates everything in one transaction (person, role, permission, gym, credential,
  reward, holds, interruptions, expiry). No duplicate fulfilment; the reference exists before handover; retries with the
  same key or validation return the same answer.

## 3. M5B amendments (D-R44..D-R46), applied and merged

- **D-R44:** welcome credits only at the member's first successful enrolment in a campaign; re-enrolment starts at zero;
  no retrospective credits when a switch or configuration changes; membership transitions keep progress; concurrent
  joins credit once. (functions#469, merged into RC as 2132095.)
- **D-R45:** a credited visit must lie inside the intersection of the history window, the campaign period, the gym's
  Rewards-enabled period, the official activation period, and the eligible categories and sources; shutdowns and pauses
  are excluded; uncertain eligibility opens an investigation item instead of crediting; at most 3 credits; credits never
  complete a card.
- **D-R46:** visit attribution is the foundation only. Partner payout exposure for pass-visitor rewards is an **open M8
  requirement**. Payments and settlement were not modified.

## 4. Revised milestones (stop for review after each)

| Milestone | Scope | Repos | Status |
|---|---|---|---|
| M6a | Issuance, credentials (QR + code), validate/confirm, references, expiry + interruption protection, migration, flags, audit, specs | functions | **PR open, not merged** |
| M6b | Correction requests (partner, within window), member disputes, admin decisions (`loyalty_redemption_admin`), evidence view, reporting; switch `LOYALTY_REDEMPTION_CORRECTIONS` | functions, portal (admin) | not authorised |
| M6c | Member app: reward ready, show QR + code (regenerate), redeemed with reference, history, dispute entry | mobile | not authorised |
| M6d | Partner app: give a reward (scan/enter code → check → confirm), reference, recent, request correction | mobile | not authorised |
| M6e | Partner portal: same journey (D-R48), rewards given, correction requests, staff `loyalty_redeem` | portal | not authorised |
| M6f | Web UAT, screenshot pack, device UAT (Firebase UAT config, HTTPS local option) | all | not authorised |

The 2026-12-20 table's "M6d partner undo" is withdrawn (F-M6-5).

## 5. M6b plan (for review; nothing built beyond the M6a schema and service)

1. **Routes.** Partner: `POST /owner/loyalty/gyms/:gymId/redemptions/:reference/correction-requests` (owner or
   `loyalty_redeem`, within `LOYALTY_CORRECTION_WINDOW_MINUTES` of confirmation, reason ≥ 3 chars). Member:
   `POST /me/loyalty/rewards/:rewardId/disputes` (any time inside a documented dispute window — **owner decision
   needed**). Admin: list/open cases, `approve`, `reject`, `apply` (approval and application may be one step — **owner
   decision needed**).
2. **Authorisation.** `loyalty_redemption_admin` only; refused when the decider requested it or is linked to the
   issuing gym (owner, staff, or `User.gymIds`); every decision records decider, time, reason; DB check already enforces
   `decidedBy <> requestedBy`.
3. **Effects.** Approved correction → existing `applyApprovedCorrection`: redemption `corrected`, reward back to
   `issued` on the same slot, validity recomputed with the redeemed span protected, adjustment `correction:<id>`.
   Rejected → nothing changes except the case record. Disputes open a `member_redemption_dispute` review, which holds
   the reward (no expiry while open) without reversing anything.
4. **Portal (admin).** Case queue, evidence (credentials without hashes, validations, attempts, events), decision form
   with reason, separation-of-duties message.
5. **Tests.** Window boundaries, separation of duties (requester, gym-linked admin, missing scope), concurrent decisions,
   one open case per redemption, re-redeem after approval, dispute hold vs expiry, financial isolation snapshot, migration.
6. **Open owner decisions before M6b:** member dispute window length; whether approval applies immediately; who first
   holds `loyalty_redemption_admin`; whether a rejected partner request may be re-filed.

## 6. Unchanged reminders

- All switches off; nothing merged to `main`; no schedule registered; production HMAC key not provisioned (owner action).
- Partner payout exposure for rewards (M8), vendor/trainer settlement still manual, legal and Rewards terms still draft
  pending Tanzanian counsel, Swahili copy pending native review, no physical-device testing yet.
