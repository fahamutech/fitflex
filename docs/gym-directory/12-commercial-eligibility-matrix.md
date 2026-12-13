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
| Corporate / insurer visit, by gym, tier or all gyms (T9) | `b2b-consumption-service.mjs` consume, wouldCoverGymVisit | not checked |
| Shop order collected at a gym (T14) | `shop-service.mjs` createOrder | **not checked** |
| Pass coverage / tier lists (T10) | `gym-service.listActive*` (status `active` only) | unchanged, listings never `active` |
| Payment start (AzamPay) | `mobile-money-service.mjs` attempt | not checked |
| Payment fulfilment | `admin-payment-service.mjs` (plan held as `fulfilment_held`, audit `refundDue`), `gym-pass-service.mjs` (purchase kept pending, audit), `trainer-booking-service.mjs` (session not confirmed, audit) | not checked |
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

## Traceability matrix T1–T14 (Phase 1 closure, 2026-12-13)

How to read it:
- **Refused states** for every "standard" row: directory listing (claimed, claim pending or unclaimed), onboarding, suspended/inactive, temporarily closed, permanently closed, merged, and a directory-origin gym whose owner has no approved KYC.
- **Flag** for every "standard" row: those refusals apply in `off`, `shadow` and `enforce` alike. Only an active gym with no owner depends on the flag (allowed in `off`, logged in `shadow`, refused in `enforce`).
- Specs are `specs/gym-directory-<file>.specs.mjs`. All results are from isolated local databases.
- Payments use mocked AzamPay events. No payment provider was called.

| T | Path | Service and route | Check | States / flag | Test | Result | Limitation |
|---|---|---|---|---|---|---|---|
| T1 | FitFlex Pass or direct member scans the gym QR | `check-in-service` assess; `POST /me/checkins/scan` | `checkin` | standard | p1a R-05; p1b S-17, S-21, S-22, S-25 | pass; real 1.0.5 member API checks pass | Camera scan on a real phone not done |
| T2 | Print the gym entrance QR | `operator-service` gymEntranceQr; `GET /admin` and `/operator/gyms/:id/entrance-qr` | `entrance_qr` | standard (409) | p1a R-05; p1b S-21 | pass | Printed codes in real gyms not tested |
| T3 | Staff scan, and scan preview | `operator-service`; `POST /operator/checkins`, `/operator/verify-qr` | `checkin` | standard | p1a R-05 | pass | Real device not done |
| T4 | Browser check-in and the public gym page | `web-checkin-service`, `web-gym-profile-service`; `POST /me/web-checkins`, `POST /public/gyms/resolve` | `checkin`; page needs status `active` | standard (404 on the page) | p1a R-05; p1f F-5 | pass; real portal `/g` page checked for a partner and a suspended gym | Real gym QR not done |
| T5 | Direct gym plan in the app | `subscription-service` subscribeDirect; `POST /me/subscribe` | `direct_plan` | standard | p1d T5; p1b S-21 | pass | — |
| T6 | Custom gym pass: list and buy | `gym-pass-service`; `GET /gyms/:id/pass-plans`, `POST /me/gym-pass-purchases` | `gym_pass` | standard (404) | p1d T6; p1e E-7 to E-9 | pass | An owner can still prepare plans at a suspended gym. They cannot be seen or bought |
| T7 | Trainer applies to a gym | `trainer-service`; `POST /trainer/gyms/:id/apply`, trainer registration | `trainer_application` | standard | p1d T7/T8 | pass | — |
| T8 | Trainer pass and trainer member plan | `subscription-service`; `POST /trainer/gyms/:id/trainer-pass`, `/member-plan` | `trainer_pass` | standard | p1d T8 | pass | — |
| T8b | Paid trainer session held at a gym | `trainer-booking-service` quote and create | `trainer_booking` | standard | p1d T7/T8; p1e E-7 to E-9 | pass | A trainer's own unpaid calendar entry may still name any gym. It sells nothing |
| T9a | Corporate or insurer benefit names gyms | `b2b-program-service` | partner record required (`gym_not_partner`) | listings refused in every mode; suspended partners may stay named | p1c C-01, C-02; p1b S-24 | pass | — |
| T9b | Corporate or insurer visit by gym, by tier, or "all gyms" | `b2b-consumption-service` consume, wouldCoverGymVisit | `corporate_access` | standard | p1c C-02 to C-07 | pass | **Was a gap**: tier and "all gyms" benefits had no check of their own. Fixed in closure |
| T10 | Pass coverage: which gyms a pass opens | `gym-service` listActive, `GET /gyms`, `/discover/gyms` | status `active` only | standard, always | p1d T10/T12; p1b S-20; p1f F-5 | pass; real 1.0.5 app shows partners only | Older apps work out coverage from this list |
| T11 | Reviews | `gym-review-service` submit | `review` | listings and merged refused in every mode; suspended and closed partners allowed | p1d T11 | pass | Needs a past visit or plan, as before |
| T12 | Promotions | `shared/promotion-rules` | status `active` only | standard, always | p1d T10/T12 | pass | A promotion already running at a gym that is then suspended follows the existing promotion rules |
| T13 | Settlement, payouts, refunds, reconciliation, admin corrections | `finance-service`, settlement services, `refund-service` | historical: never refused | every state, every mode | p1d T13; p1e E-6; p1b S-26, S-29 | pass | Listings left out of reports; suspended partners kept |
| T13b | Trainer settlement | `trainer-settlement-service` | not gym-gated: follows confirmed sessions | a held session is never confirmed, so never paid out | p1e E-9 | pass | Trainer and vendor payouts are still made by hand |

### Paths not named in Phase 0

| T | Path | Service and route | Check | States / flag | Test | Result | Limitation |
|---|---|---|---|---|---|---|---|
| N1 | Owner records a visit by hand | `member-management-service` checkInMember | `manual_visit` | standard | p1a R-05; p1b S-21 | pass | — |
| N2 | Desk sale and renewal | `member-management-service` | `desk_sale` | standard | p1a R-05 | pass | — |
| N3 | Member invitation that carries a plan | `invitation-service` | `desk_sale` | standard | p1a R-05 | pass | — |
| N4 | Payment start | `mobile-money-service` attempt | `payment_initiation` | standard (409); provider never asked | p1e E-5, E-8 | pass | **Was a gap** for custom passes and trainer sessions. Fixed in closure |
| N5 | Payment completion: gym plan | `admin-payment-service` | `payment_fulfilment` | standard: money stands, plan held, refund due recorded once | p1b S-23; p1e E-1 to E-4 | pass | AzamPay sandbox pending |
| N6 | Payment completion: custom pass | `gym-pass-service` | `payment_fulfilment` | as N5 | p1e E-7, E-9 | pass | **Was a gap**: a repeat after reactivation could start a held pass. Fixed in closure |
| N7 | Payment completion: trainer session | `trainer-booking-service` | `payment_fulfilment` | as N5 | p1e E-7, E-9 | pass | **Was a gap**: the session was confirmed at a suspended gym. Fixed in closure |
| N8 | Refund of a held custom pass or trainer session | `refund-service` adminRaise | allowed only when the hold is on record | any state; one refund per payment | p1e E-9 | pass | **Was a gap**: Finance was told to cancel instead, which was not possible. Fixed in closure |
| N9 | Last owner goes (owner, admin, account deletion) | `gym-ownership-hooks` | gym suspended and flagged | any mode | p1a R-03 (two tests) | pass | **Was a gap** for admin removal and account deletion. Fixed in closure |
| N10 | Admin gym table in the current portal | `gym-service` listAdmin; `GET /admin/gyms` | listings left out unless `?directory=include` | any mode | p1f F-3 | pass; seen in the real portal | **Was a gap**: listings showed as "Active". Fixed in closure |
| N11 (T14) | Shop order collected at a gym | `shop-service` createOrder; `POST /me/shop-orders` | `shop_pickup` | standard | p1d T14 | pass | **Was a gap**: any gym id was accepted. Fixed in closure. An id FitFlex does not know is still accepted, as before |
| N12 | FitFlex Pass purchase and upgrade, sponsored passes | `subscription-service`, `b2b-billing-service` | none needed: no gym on the sale | — | full suite | pass | Each visit is still checked (T1) |
| N13 | Adding or claiming a place on a group pass already paid for | `gym-pass-service` | not refused | any state | existing gym-pass specs | pass | By design: paid entitlements are kept. Visits are still refused while the gym is suspended |

Five kinds of rows keep working at a gym in any state because they sell nothing: favourites, sharing choices, messages to existing members, documents and KYC.
