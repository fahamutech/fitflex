# Gym Directory & Ownership Claiming — 06 Business rules and permissions

Phase 0. 2026-12-13. RECOMMENDATION — proposed rules for the owner to confirm. Where a rule depends on an open decision, the decision id from [07](07-open-questions-and-decisions.md) is given. No prices, caps or commission figures are set here (engineering rule 10).

## 1. States (see 02 §2)

- **Ownership**: `unclaimed` → `claim_pending` → `claimed`; `disputed` from `claim_pending` or `claimed`; back to `unclaimed` when the only open claim is rejected/withdrawn or an owner link is revoked.
- **Partner (commercial)**: `none` → `onboarding` (after claim approval) → `active` (admin activation) ⇄ `suspended`.
- **Listing**: `draft` → `published` ⇄ `unlisted`.
- **Operating**: `open` ⇄ `temporarily_closed`; `permanently_closed` (terminal unless an admin reopens).
- **Moderation** overlay (existing): `hidden`/`suspended`/`rejected`/`pending` removes from public view regardless.

## 2. What a gym may do, by state

| Capability | Unclaimed / claim pending | Claimed (not active) | Active partner | Suspended | Temp. closed | Perm. closed |
|---|---|---|---|---|---|---|
| Appear in directory search, map, nearby | ✔ if published | ✔ | ✔ | per Q-11 | ✔ with "temporarily closed" | ✔ labelled, or hidden after N days (Q-13) |
| Name, address, distance, directions | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| Public contact, hours, amenities, description | ✔ (FitFlex-sourced) | ✔ (owner-edited) | ✔ | ✔ | ✔ | — |
| Images | only authorised (Q-03) | owner's, after media review | ✔ | ✔ | ✔ | — |
| Favourite, share | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| Suggest edit / report | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| Request this gym on FitFlex | ✔ | ✔ | — | — | ✔ | — |
| Claim this business | ✔ (unclaimed); "claim pending" shown otherwise (Q-07) | dispute only | dispute only | dispute only | ✔ | ✔ |
| Membership purchase, direct plans, gym passes | ✘ | ✘ | ✔ | ✘ | ✘ new sales (Q-13) | ✘ |
| FitFlex Pass coverage, QR, check-in, visits | ✘ | ✘ | ✔ | ✘ | ✘ | ✘ |
| Payments, settlements, commission | ✘ | ✘ | ✔ | payouts held (existing rule) | existing balances only | existing balances only |
| Corporate / insurer access | ✘ | ✘ | ✔ | ✘ | ✘ | ✘ |
| Hotel guest pass (future) | ✘ | ✘ | ✔ | ✘ | ✘ | ✘ |
| Trainer applications, trainer passes, bookings at gym | ✘ | ✘ | ✔ | ✘ | ✘ | ✘ |
| Verified-visit reviews | ✘ | ✘ | ✔ | ✔ existing | ✔ existing | ✔ existing (read-only) |
| Promotions | ✘ (Q-12) | ✘ | ✔ | ✘ | ✘ | ✘ |
| Owner communications to members | ✘ | ✘ (no members) | ✔ | ✘ | ✔ | ✘ |
| "Verified" badge | never | never | from owner KYC (existing D4 rule) | existing | existing | — |

✘ is enforced by the backend gate (and DB triggers after Phase 9), not only hidden in the app.

## 3. Who may do what

| Action | Public (no sign-in) | Member | Claimant (pending) | Approved owner | Owner staff | Admin `directory` scope | Admin `gyms` scope | Super-admin |
|---|---|---|---|---|---|---|---|---|
| View published listings | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| View drafts / unlisted | | | | own gym only | own gym | ✔ | ✔ | ✔ |
| Create / edit / publish listing | | | | | | ✔ | | ✔ |
| Edit public profile fields of own gym | | | | ✔ (Q-10 which fields) | per staff ACL | ✔ | | ✔ |
| Edit prices, tier, commission, payout | | | | prices only when active (existing rule) | | | ✔ (existing) | ✔ |
| Request gym / feedback | web form (Q-14) | ✔ | ✔ | | | | | |
| Submit claim | | | ✔ (`gym_operator` account) | ✔ extra branch | | on behalf (with note) | | ✔ |
| See claim + evidence | | | own claim | own claims | | ✔ | | ✔ |
| Approve / reject / request info / dispute | | | | | | ✔ (two-person rule Q-10) | | ✔ |
| Link / unlink owner directly | | | | | | ✔ with reason + evidence | | ✔ |
| Activate partner | | | | | | | ✔ + KYC approved | ✔ |
| Merge listings | | | | | | ✔ | | ✔ |
| Import | | | | | | ✔ | | ✔ |
| Demand aggregates | | | | own gym's count (Q-15) | | ✔ | | ✔ |

## 4. Claim rules

1. A claim needs a signed-in `gym_operator` account with a verified phone or email (existing verified-contact rule).
2. One open claim per person per gym; a person may claim several gyms (branches) — each claim is reviewed on its own.
3. Evidence: at least one of (Q-05): code sent to the listing's public phone; business licence or TIN certificate naming the gym or its address; lease/utility bill; letter of authority from a registered owner; site visit. Admin may request more.
4. Approval links the gym to the claimant through the existing structures only (`User.gymIds`, `OrgMembership` owner, optional `payoutOwnerId`). **No new user is ever created by the system for a gym.**
5. Approval does **not** activate commerce. Activation needs the claimant's KYC approved (Q-08 — including KYC-exempt legacy accounts), profile complete, tier vetted, rates and commission set by FitFlex, agreements accepted.
6. Rejection needs a reason code; the claimant sees a partner-safe reason (existing `partnerReasonNote` pattern). They may claim again with new evidence (cool-off per Q-10).
7. Second claim on a pending/claimed gym: per Q-07 — either blocked with "claim pending/claimed, contact support", or accepted into `disputed`.
8. Disputes: an admin decides; while disputed, the gym stays listed; commerce for an **active** gym continues or pauses per Q-11; every step audited.
9. Revoking an owner (fraud, sale of business) unlinks, keeps history, returns the gym to `unclaimed` or to the new owner's claim.
10. All claim decisions notify the claimant in English and Swahili (Swahili draft, native review).

## 5. Listing data rules

- Every listing records `infoSource` and `infoVerifiedAt`; a listing not re-verified for N months (Q-06) is flagged for review, not auto-hidden.
- Contact details shown publicly are **business** contacts only, never a person's private number unless the business uses it publicly and the source is recorded (privacy, Q-02).
- Descriptions written by FitFlex must be factual (no prices, no claims about quality, no invented amenities — engineering rule 10).
- Images: none unless authorised (own photo taken with permission, owner-provided, or licensed). Stock people never presented as the gym (CLAUDE.md social rule applies by analogy).
- Duplicate rule (warning, never automatic): same `nameKey` within 300 m; or same public phone; or same normalised address. Final call is the admin's; merge keeps the older id unless one is an active partner (partner id always survives).
- Listings with no coordinates are searchable by name/area but never in "near me" or on the map.

## 6. Demand rules

- One active request per member per gym; interests from a fixed list (Q-14).
- Notifications only with explicit opt-in, recorded with time; sent through the existing communications consent and kill switch.
- Aggregates for admins show counts by gym/area/interest/time; individual identities only if Q-15 allows.

## 7. Display rules (all interfaces)

- Directory listings carry a visible label "Not on FitFlex yet" / Swahili placeholder `[SW: pending native review]`; partners carry the existing partner/verified badges.
- A listing never shows prices, plans, pass coverage, "check in", "subscribe" or "book".
- The same rule set is used by app, member web, owner portal, admin portal and website; all read the server's `kind` and capability flags rather than deciding locally.
