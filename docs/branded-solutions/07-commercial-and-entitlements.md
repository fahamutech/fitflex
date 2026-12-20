# FBS-0 · 07 — Participation models, subscription and entitlement matrix

Deliverable 10 (and §4 of the brief). **No prices are stated or assumed anywhere in this pack.** Package contents below are *capability groupings* for discussion; whether a capability sits in a given package is a product decision (D-FBS-13).

## 1. Participation models (separate from packages)

| Effect | PRIVATE | HYBRID | NETWORK (today's default) |
|---|---|---|---|
| Listed in FitFlex discovery | No (direct link only) | Yes, if gym chooses | Yes |
| Accepts FitFlex network passes at check-in | No | Per `channelAcceptance.networkPass` | Yes |
| Accepts corporate (B2B) benefits | Only its own corporate deals | Per `channelAcceptance.corporate` | Yes |
| Accepts hotel guests (future) | No | Per setting | Per setting |
| Gym's direct members visible to other gyms / FitFlex marketing | Never | Never without member consent | Never without member consent |
| Gym can message | Its direct members | Its direct members | Its direct members (as today) |
| Trainers shown in FitFlex trainer discovery | Only if trainer opts in independently | Yes | Yes |
| Gym products in FitFlex marketplace | No | Optional | Optional |
| FitFlex settlement for network visits | n/a | Yes (existing engine) | Yes |

Rules:
- Existing gyms are backfilled as `network` → **no behaviour change**.
- Changing model is an audited, admin-approved request (members with live network passes must be handled first: D-FBS-06).
- A premium package **never** changes participation or member exposure. Exposure of a member to another business requires that member's consent, recorded per gym.
- Check-in enforcement: `check-in-rules.mjs` gains one rule "gym accepts this subscription type" read from participation; shipped in shadow first (log only), then enforced.

## 2. Package capability matrix (proposal for discussion)

| Capability (entitlement key) | Starter | Professional | Branded | Enterprise |
|---|---|---|---|---|
| Owner tools as today (members, check-in, passes, comms) | ✓ | ✓ | ✓ | ✓ |
| `branded.my_gym` (gym in My Gym with logo/colour) | — | ✓ | ✓ | ✓ |
| `branded.brand_studio` (full config, banners, ordering) | — | basic | ✓ | ✓ |
| `branded.classes` | — | ✓ | ✓ | ✓ |
| `branded.web_app` (path-based) | — | — | ✓ | ✓ |
| `branded.custom_domain` | — | — | add-on | ✓ |
| `branded.native_app` | — | — | — | add-on / ✓ |
| `branded.branches` (limit) | 1 | configurable | configurable | configurable |
| `branded.staff_seats` (limit) | configurable | configurable | configurable | configurable |
| `branded.active_members` (limit or metered) | configurable | configurable | configurable | configurable |
| Org-level roles / multi-branch reports | — | — | ✓ | ✓ |
| Support grant SLA | standard | standard | priority | agreed |

## 3. How this maps to existing monetisation infrastructure

| Requirement | Existing mechanism | Gap |
|---|---|---|
| Packages | `PartnerPlan` / `PartnerPlanVersion` with `entitlements {features, limits}` | Add `branded.*` keys to `PartnerFeature` registry |
| Monthly / annual | plan versions with period (`partner-billing`) | none known; verify annual proration in FBS-5 |
| Setup fees | add-ons `one_time` billing model (`partner-addons.mjs` `BILLING_MODELS`) | none |
| Trials | `PartnerSubscription.trialEndsAt`, status `trialing` | none |
| Promotional discounts | add-on billing model `promotional`; commercial arrangements | confirm discount semantics |
| Branch-based pricing | limit `branded.branches` + `additive_capacity` add-on | billing per unit needs FBS-5 rule |
| Active-member pricing | P4c usage metering (RC only) | needs an `active_members` meter adapter |
| Paid add-ons | P4b add-ons | none |
| Upgrades / downgrades | `pendingPlanVersionId`, add-on transitions | none |
| Grace, failed payments, suspension | statuses `past_due`, `grace`, `expired`; lifecycle jobs (`PARTNER_BILLING_JOBS`) | link expiry → tenant `suspended` |
| Manual agreements / custom enterprise pricing | `PartnerCommercialArrangement`, overrides with two-person approval | none |
| Who is billed | `PartnerBillingAccount.subjectType` `gym_owner` | add `gym_organization` (D-FBS-14) |
| Enforcement | `PARTNER_PLANS_ENFORCE` capped at shadow | FBS needs enforce for `branded.*` keys only, behind its own switch |
| Real invoices / payments | P4 documents are TEST-only; payments to FitFlex not live | go-live is an owner + counsel decision |

## 4. Money flows kept separate

```mermaid
flowchart LR
  M[Member] -- membership fee --> G[Gym]
  M -- network pass --> FF[FitFlex]
  FF -- network visit settlement --> G
  G -- FBS subscription / setup / add-ons --> FF
  M -- trainer session --> T[Trainer]
  FF -- trainer statement payout --> T
  M -- shop order --> V[Vendor]
  FF -- vendor statement, minus commission --> V
  C[Corporate sponsor] -- B2B invoice --> FF
  H[Hotel, future] -- hotel agreement --> FF
```

| Flow | Ledger today | FBS impact |
|---|---|---|
| Gym subscription fees to FitFlex | partner billing (TEST) | New FBS plans; separate invoice series |
| Member fees to gym (direct) | `direct_sub` + `PaymentRequest`; collection path per gym payout owner | Unchanged; if FitFlex collects on the gym's behalf, it is a settlement flow, not FBS revenue (D-FBS-15) |
| FitFlex network commission | settlement engine (`settlement-engine.mjs`) | Unchanged |
| Trainer payments | trainer statements | Unchanged |
| Marketplace commission | vendor statements | Unchanged |
| Corporate / hotel | B2B billing | Hotels new (FBS-8) |

Known gaps to keep in view (CLAUDE.md rule 8): payouts are manual; AzamPay is sandbox; gym settlement job runs in shadow; partner billing documents are TEST only; legal texts are drafts pending Tanzanian counsel.
