# FitFlex Rewards · M6 blueprint: issuing and redeeming rewards (incl. M5B eligibility)

**Status: for founder review. Nothing here is built.** Implementation starts only after this is reviewed (owner instruction, 2026-12-20).

- **Decisions applied:** D-R31 to D-R36 (M6) and D-R37 to D-R43 (M5B).
- **Out of scope:** payments, payouts, settlement and gym-access entitlements. M6 changes none of them.

## 1. What already exists (assessed in the code, not assumed)

| Built in | Object | What M6 reuses |
|---|---|---|
| M1 | `LoyaltyReward` | The entitlement. Statuses: reserved, issued, under_review, redeemed, released, expired, voided. Has `issuedAt`/`expiresAt`/`redeemedAt`/`redeemedBy`, `rewardSnapshot` (what was promised), `codeKeyId` (reserved for code-key rotation) and `version`. Database checks tie `issuedAt` to status, `expiresAt > issuedAt`, and `redeemed` ⇔ `redeemedAt` + `redeemedBy`. One reward per enrolment period |
| M2/M4 | `LoyaltyCompletion` | pending_issuance → issued / revoked. **Completed cards waiting for M6 are exactly these rows** (D-R35) |
| M1 | `LoyaltyRewardReview` | Holds and disputes; kinds: stamp reversed before/after redemption, admin-opened |
| M1 | `LoyaltyRedemptionAttempt` | Per-attempt log (reward, gym, staff, outcome, idempotency key) |
| M3 | `LoyaltyRedemptionInterruption` | Global/gym redemption outages (e.g. switch off, commercial restriction) |
| M3 | `LoyaltyRewardExpiryAdjustment` | Append-only expiry extensions with a unique basis key |
| M1 | `LOYALTY_REDEEM` | Switch, off. Its off→on and on→off already open and close a global interruption |
| M3 | `loyalty_redeem` | Already one of the partner staff scopes (`GYM_STAFF_ACL_SCOPES`), separate from `loyalty_manage` (D-R33) |
| M4 | Reconciliation | Daily job; holds finalisation while items are open |

**Conclusion.** M6 needs three new tables and one extra review kind. It does not need a second reward or inventory model.

## 2. Life of a reward

```
completion (pending_issuance)
   └─ issue ──> reward issued (validity starts now, D-R35)
                 ├─ member shows QR / 6-digit code (credential, 5 min)
                 │    └─ staff validate (no change)  ──> staff confirm ──> redeemed + reference
                 │                                              └─ partner correction ≤15 min (reason) ──> issued again
                 ├─ hold (fraud item / stamp reversed / dispute) ──> under_review ──> admin: release | void | reinstate
                 ├─ interruption (switch off, gym restriction) ──> expiry extended, never lost
                 └─ expiresAt passes, no hold ──> expired
```

### 2.1 Issuance (D-R35)
- **The issuer** is a system step inside the existing completion processor, run by the reconciliation job and on completion. It takes `LoyaltyCompletion.pending_issuance`, moves the reserved reward to `issued`, and sets `issuedAt = now` and `expiresAt = issuedAt + rewardValidityDays` (from the terms snapshot).
- **Cards completed before M6 goes live** are issued when it goes live; their validity starts then, not at completion.
- **Not issued while:**
  - `LOYALTY_REDEEM` is off
  - an open item or review touches the enrolment (stays reserved, and shows to the member as "being checked")
  - the campaign is suspended (commercial restriction)
- **Idempotent:** keyed on the completion and protected by the reward's version.
- **M5B:** identical for members who joined on FitFlex Pass visits. Welcome credits never complete a card (already enforced), so they never issue a reward by themselves.

### 2.2 Credentials (D-R31, D-R32)
- One credential = one **dynamic QR token** plus one **6-digit code** for the **same** reward. It is never the membership/check-in QR, which uses a different payload type and endpoint.
- **New table `LoyaltyRedemptionCredential`:**
  - columns: `rewardId`, `tokenHash`, `codeHash`, `codeKeyId`, `issuedAt`, `expiresAt`, `status` (active | consumed | superseded | expired | locked), `failedAttempts`
  - at most one active credential per reward (partial unique index)
- **Storage:** only HMAC hashes are stored, keyed by a server secret chosen by `codeKeyId` (rotation). Plain values are returned once, to the member.
- **Validity and limits:** 5 minutes by default. Validity and attempt limits are platform settings (`LOYALTY_CODE_TTL_MINUTES`, `LOYALTY_CODE_MAX_ATTEMPTS`), not partner-editable.
- **Regenerating** supersedes the previous credential at once.
- **Code uniqueness:** a 6-digit code is only looked up within the issuing gym's active credentials, and a collision there is regenerated.
- **No offline redemption.** The app never derives a code locally.
- **Member app storage:** the token is held in memory only, never in logs or shared preferences. The screen is marked secure (no screenshots on Android).

### 2.3 Validation, then confirmation (D-R36)
1. **Validate:** `POST /operator/gyms/:gymId/loyalty/redemptions/validate {token | code}`.
   - Checks:
     - the actor is the gym's owner, or staff with `loyalty_redeem` at this gym
     - the reward was issued **by this gym**
     - the reward is `issued`, not expired, with no hold and no interruption
     - the credential is active and unexpired
   - Returns what staff must see: reward name and description, member's first name and last initial, campaign, expiry, plus a short-lived `validationId`.
   - **Consumes nothing.** Each failure is logged in `LoyaltyRedemptionAttempt` and counts towards the per-credential limit and a per-staff/per-gym rate limit (e.g. 10 invalid tries per 10 minutes → 15-minute block). Answers never reveal whether a code exists at another gym.
2. **Confirm:** `POST …/redemptions/confirm {validationId, idempotencyKey}`, after an explicit "Give reward" tap.
   - **One transaction:** lock reward and credential `FOR UPDATE`, re-check everything, then write:
     - a `LoyaltyRedemption` row
     - reward → `redeemed` (`redeemedAt`, `redeemedBy`)
     - credential → `consumed`
     - event + audit
   - Returns a **confirmation reference** (e.g. `FFR-7K3Q9D`), shown to staff and to the member (screen + notification).
   - A repeat with the same idempotency key returns the same result. A second confirm by anyone else fails with `already_redeemed`.
- **New table `LoyaltyRedemption`:** `rewardId` (unique), `credentialId`, `gymId`, `confirmedBy`, `confirmedRole`, `reference` (unique), `confirmedAt`, `correctionWindowEndsAt`, `status` (completed | corrected).

### 2.4 Corrections and disputes (D-R34)
- **Partner correction.**
  - Within 15 minutes (`LOYALTY_CORRECTION_WINDOW_MINUTES`), the confirming gym's owner, or staff with `loyalty_redeem`, can undo a mistaken confirmation with a reason.
  - Writes an append-only `LoyaltyRedemptionCorrection`. The redemption becomes `corrected` and the reward goes back to `issued`; time lost is restored through an expiry adjustment.
  - Nothing is deleted and inventory is untouched (the reward never stopped being committed).
- **Member dispute** ("I didn't receive it", "wrong item"), independent of the window. Opens `LoyaltyRewardReview` with the new kind `member_redemption_dispute`. FitFlex admin decides:
  - uphold: nothing changes
  - reinstate: compensating record; reward back to `issued`, new expiry
  - void: with reason
- **Never:** an automatic reversal of something physically handed over, or a second reward or inventory slot.
- **FitFlex admin corrections** need a separate admin permission (`loyalty_redemption_admin`, proposed); the general `loyalty` admin permission is not enough (D-R33).

### 2.5 Holds and expiry protection
- **Holds:** a stamp reversed before redemption, or an open fraud/reconciliation item, moves the reward to `under_review` (M4 already opens these items). A reversal after redemption opens a review only. Fulfilment is never reversed automatically.
- **Expiry protection:** while a global/gym interruption or a hold is open, expiry is extended by the overlap using the existing expiry adjustments (basis key `interruption:<id>` / `review:<id>`, so never twice).
- **Expiry job:** expires only `issued` rewards past `expiresAt` with no hold.
- **Inventory:** whether an expired reward frees its slot is **founder decision F-M6-1**. Today `COMMITTED_REWARD_STATUSES` excludes expired, so it would free the slot.

## 3. Screens

| Surface | Screens (EN + SW, light/dark, 320 dp, large text, screen reader) |
|---|---|
| Member app | **Reward ready** on the card, Home and My Rewards; **Show reward**: QR + 6-digit code, countdown, "New code", screen brightened, works with large text; **Redeemed**: reference, time, gym; **Report a problem** (dispute); "being checked" and "paused" states; expiry reminders (`LOYALTY_NOTIFICATIONS`, off) |
| Partner app (owner/staff) | **Give a reward**: scanner + code keypad; **Check** sheet (reward, member first name + initial, expiry); explicit **Give reward**; **Done** with reference; **Recent rewards given** with **Undo** (≤15 min, reason); clear refusal messages (wrong gym, expired, already given, paused, not allowed) |
| Partner portal | Rewards given (filter, CSV), corrections, staff permission toggle `loyalty_redeem` (scope exists; UI to be checked), campaign stock |
| Admin portal | Review queue gains redemption disputes; corrections log; redemption interruption view |

## 4. Permissions (D-R33)
| Action | Owner | Staff `loyalty_redeem` | Staff `loyalty_manage` only | FitFlex admin |
|---|---|---|---|---|
| Validate / confirm at own gym | ✓ | ✓ | ✗ | ✗ (no partner-side action) |
| Undo ≤15 min | ✓ | ✓ | ✗ | — |
| Decide disputes, reinstate, void | ✗ | ✗ | ✗ | ✓ with `loyalty_redemption_admin` |

Tenant checks run on every route; route guards use `chain()`/`routeGuard()`, never literal arrays.

## 5. Data changes (one migration, additive, rollback fails closed when used)
- New tables:
  - `LoyaltyRedemptionCredential`
  - `LoyaltyRedemption`
  - `LoyaltyRedemptionCorrection` (append-only trigger)
- Additions to existing checks:
  - `LoyaltyRewardReview.kind`: `member_redemption_dispute`
  - `LoyaltyRedemptionAttempt.outcome`: validated, confirmed, invalid_code, expired_code, wrong_gym, not_issued, held, paused, rate_limited, locked
- **Settings:** `LOYALTY_CODE_TTL_MINUTES` (5), `LOYALTY_CODE_MAX_ATTEMPTS` (5), `LOYALTY_CORRECTION_WINDOW_MINUTES` (15).
- **Secret:** `LOYALTY_CODE_HMAC_KEYS`, needed before go-live. Owner action in the BFast secret store; never in code.
- **M5B reporting:** redemptions by `joinedVia` added to the attribution report (counts only).

## 6. Flags
- **Server:** `LOYALTY_REDEEM` (exists, off). When it is off: nothing is issued, credentials can't be made, validation is refused, and the global interruption protects expiry.
- **Member app:** behind the existing `LOYALTY_REWARDS`, and shown only when the server says redemption is on.
- **Partner app:** a new dart-define `LOYALTY_REDEEM_UI` (off).
- **Portal:** `NEXT_PUBLIC_LOYALTY_REDEEM` (off).
- **Welcome credits** (`LOYALTY_WELCOME_CREDITS`) and **pass visitors** (`LOYALTY_PLATFORM_MEMBERS`) stay independent.

## 7. Tests (each milestone; real database, isolated CI DB)
- **Issuance:**
  - once only
  - validity from issuance
  - pre-M6 completions issued at go-live
  - held completions not issued
  - pass-visitor (M5B) completions issued the same way
- **Credentials:**
  - hashes only
  - one active
  - regenerate supersedes
  - expiry
  - attempt limit locks
  - membership QR refused
  - code unique per gym
- **Validation:**
  - no state change
  - wrong gym, expired, held, paused, already redeemed
  - staff without `loyalty_redeem` refused
  - staff with `loyalty_manage` only refused
  - rate limit
- **Confirmation:**
  - atomic
  - concurrent double confirm (two staff, same code) → exactly one redemption
  - idempotent retry
  - reference unique
  - member notified
- **Corrections:**
  - inside/outside window
  - reason required
  - expiry restored
  - no inventory change
  - append-only
- **Disputes:**
  - independent of window
  - admin permission required
  - reinstate compensates
  - never auto-reverses
- **Expiry:**
  - interruptions and holds extend once
  - expired rewards not redeemable
- **Financial isolation:** no payment, payout, settlement, subscription or check-in row changes (snapshot test, as in M5B).
- **Regression:** full backend suite, all mobile tests, portal e2e; M1–M5B specs unchanged.

## 8. Milestones (stop for review after each)
| | Scope | Repos |
|---|---|---|
| M6a | Issuer, credentials, validate/confirm, expiry job, migration, specs | functions |
| M6b | Corrections, disputes, admin decisions, reporting | functions, portal (admin) |
| M6c | Member app: reward ready / show code / redeemed / dispute | mobile |
| M6d | Partner app: give a reward, recent, undo | mobile |
| M6e | Partner portal: rewards given, corrections, staff permission | portal |
| M6f | Web UAT + screenshot pack + device UAT (needs D-UAT-1/2) | all |

## 9. Founder decisions needed before M6a
- **F-M6-1:** Does an **expired** unredeemed reward free its stock slot? (Today's rules: yes.)
- **F-M6-2:** Must the member still hold an active membership or FitFlex Pass to **redeem**, or is completing enough? This matters for M5B pass visitors whose pass has ended. Recommended: completing is enough; redeeming grants no gym access.
- **F-M6-3:** What staff see on validation: first name + last initial only (recommended), or also the profile photo?
- **F-M6-4:** Reference format and whether the member gets an SMS as well as the in-app notice.
- **F-M6-5:** Partner undo puts the reward back to "ready" (recommended) or only flags it for FitFlex.
- **F-M6-6:** Name and holders of the FitFlex admin permission for redemption decisions.
- **F-M6-7:** Creating the code-hashing secret in the BFast secret store (owner action).
