# Gym Directory & Ownership Claiming — 12 Commercial eligibility matrix

Phase 1B. 2026-12-13. What `src/services/gym-commerce-gate.mjs` answers. ✅ allowed · ❌ refused (code) · 🟡 allowed, logged in `shadow`, refused in `enforce`.

## By state (new transactions and visits)

| Gym state | All new purposes | Reviews | History (settlement, payout, refund, reconciliation, admin correction) |
|---|---|---|---|
| Active partner, owner linked, open | ✅ | ✅ | ✅ |
| Active partner, owner disputed / claim pending | ✅ (a dispute never interrupts) | ✅ | ✅ |
| Active partner, no owner (flagged) | 🟡 `owner_review_required` | ✅ | ✅ |
| Active, began as a listing, owner KYC not approved | ❌ `kyc_required` | ✅ | ✅ |
| Onboarding (KYC pending) | ❌ `onboarding` | ✅ | ✅ |
| Suspended / inactive | ❌ `suspended` | ✅ | ✅ |
| Temporarily closed | ❌ `temporarily_closed` | ✅ | ✅ |
| Permanently closed | ❌ `permanently_closed` | ✅ | ✅ |
| Directory listing (never commercial), any ownership | ❌ `directory_only` — every mode | ❌ | ✅ |
| Merged record | ❌ `merged` | ❌ | ✅ |
| Not found | ❌ `gym_not_found` | ❌ | ✅ |

## By purpose — where the check is made

| Purpose (T-ref) | Where | Before Phase 1 |
|---|---|---|
| Check-in: member QR, staff scan, browser `/g` (T1, T3, T4) | `check-in-service.mjs` assess | status-only, cached copy |
| Scanner preview | `operator-service.mjs` verifyQr | not checked |
| Entrance QR print, owner and admin (T2) | `operator-service.mjs` gymEntranceQr | not checked |
| Manual visit by owner | `member-management-service.mjs` checkInMember | not checked |
| Desk sale / renewal / invitation plan | `member-management-service.mjs`, `invitation-service.mjs` | not checked |
| Direct plan in app (T5) | `subscription-service.mjs` subscribeDirect | status-only |
| Custom gym pass: list + buy (T6) | `gym-pass-service.mjs` | status-only |
| Trainer application / registration request (T7) | `trainer-service.mjs` | status on apply only |
| Trainer pass / trainer member plan (T8) | `subscription-service.mjs` | **not checked** |
| Paid trainer session at the gym | `trainer-booking-service.mjs` | **not checked** |
| Corporate / insurer benefit gym list (T9) | `b2b-program-service.mjs` — listings refused (`gym_not_partner`) | not checked |
| Pass coverage / tier lists (T10) | `gym-service.listActive*` (status `active` only) | unchanged, listings never `active` |
| Payment start (AzamPay) | `mobile-money-service.mjs` attempt | not checked |
| Payment fulfilment | `admin-payment-service.mjs` (plan held as `fulfilment_held`, audit `refundDue`), `gym-pass-service.mjs` (purchase kept pending, audit) | not checked |
| Reviews (T11) | `gym-review-service.mjs` submit | history-based only |
| Promotions (T12) | `shared/promotion-rules.mjs` (`gym_not_active`) | unchanged, listings never `active` |
| Settlement, commissions, finance reports (T13) | `finance-service.mjs` — partners only (suspended partners kept) | all gyms |

## Refusal body

```json
{ "error": "gym_not_available", "status": 409,
  "gymEligibility": { "code": "directory_only", "purpose": "direct_plan" },
  "copy": { "en": "This gym is listed for discovery only. FitFlex memberships and check-ins are not yet available.",
            "sw": "Gym hii imeorodheshwa kwa ajili ya upatikanaji wa taarifa pekee. Huduma za kujiunga na kuhakiki mahudhurio kupitia FitFlex bado hazijaanza.",
            "swReview": "pending_native_review" } }
```
Check-in refusals use `failure` instead of `error`. Payment start and fulfilment skip the check when the plan's gym row no longer exists (a data problem, handled as before). No `reason`/`message` keys (older apps would show those instead of their own translation). The `unavailable` Swahili text is a `[SW-DRAFT]` placeholder pending native review.
