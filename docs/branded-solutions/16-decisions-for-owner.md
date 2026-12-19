# FBS-0 · 16 — Decisions requiring product owner approval

Deliverable 19. Each decision has a recommendation. The table below is the FBS-0 proposal **as written on 2026-12-17, before review**; it is kept unchanged so the owner's wording can be compared against it. The owner's rulings and the differences are in §2.

| ID | Decision | Options | Recommendation |
|---|---|---|---|
| D-FBS-01 | Approve the FBS-0 pack and the changed sequence (5a early, 6 before 4, 7 after 9) | approve / amend | Approve |
| D-FBS-02 | Tenant = gym organisation above `Gym`; branch = existing `Gym` | as proposed / reuse owner account as tenant | As proposed |
| D-FBS-03 | One brand per organisation until Enterprise | one / many from start | One |
| D-FBS-04 | Every single-site gym gets an organisation (backfill) | all gyms / only branded gyms | All gyms (one code path) |
| D-FBS-05 | Participation model at organisation level with per-branch override | org only / branch only / org + override | Org + override |
| D-FBS-06 | How a gym moving to PRIVATE treats members holding live network passes | honour until expiry / refund / immediate | Honour until expiry |
| D-FBS-07 | Tenant colours: brand slots only, FitFlex semantic colours fixed (governance rule 9) | slots only / full theme | Slots only |
| D-FBS-08 | Order of Design System v1.0 (mobile#313) vs brand-slot token work | #313 first / FBS first / merge plans | #313 first, then brand slots on top |
| D-FBS-09 | Branded web vehicle | Flutter web build / portal `/m` | Flutter web (parity), measured in pilot, `/m` fallback |
| D-FBS-10 | Turn on `IDENTITY_V2` and move `V2_ORG_AUTHZ` to shadow (then enforce) | yes / later | Yes, shadow after slice 1.0 |
| D-FBS-11 | What a gym sees about a member who requests association before confirming | masked name + contact / full name | Masked until confirmed |
| D-FBS-12 | Membership freeze rules (who sets max days, fees) | per gym / platform default | Per gym, within platform maximum |
| D-FBS-13 | Package composition (Starter/Professional/Branded/Enterprise) and pricing | — | Owner to define; no prices in code |
| D-FBS-14 | Billing subject for FBS: `gym_organization` (new) vs existing `gym_owner` | — | New subject for FBS plans; existing accounts unchanged |
| D-FBS-15 | Does FitFlex collect gym membership fees on the gym's behalf in branded channels? | yes (settlement) / gym collects | Follow current direct-sub payout owner rules; no change in FBS-1..3 |
| D-FBS-16 | Suspended tenant: can members still check in on prepaid memberships? | yes / no | Yes |
| D-FBS-17 | On gym offboarding, what happens to member links and data | end links, keep member account / transfer | End links, keep accounts and own history; gym gets export |
| D-FBS-18 | Native app store accounts owned by client or FitFlex | client / FitFlex | Client-owned (store-policy and liability reasons; verify) |
| D-FBS-19 | Controller/processor position for gym member records (send to counsel as Q-50+) | — | Send to counsel |
| D-FBS-20 | Pilot gyms and pilot duration | — | Owner selects 2–3 claimed, KYC-approved partners |
| D-FBS-21 | Hotel partnerships: in FBS scope (FBS-8) or separate initiative | — | Separate initiative, reusing B2B |
| D-FBS-22 | Approve first implementation slice FBS-1.0 (authorisation coverage) | — | Approve |

## 2. Owner rulings, 2026-12-17, reconciled with the proposal

Only the decisions below were ruled on. **Every other D-FBS item stays pending.** Where the ruling differs from the proposal above, the ruling applies, and nothing broader is read into it.

| ID | Proposal (§1) | Owner ruling | Differences and what follows | Status |
|---|---|---|---|---|
| D-FBS-01 | Approve the pack and the changed sequence: 5a early, 6 before 4, 7 after 9 | Approved **in principle**. Prioritise tenant isolation and authorisation coverage. FBS-5a before FBS-2 *where technically justified*. **Basic gym communication within the MVP**. **Basic class scheduling and booking before the branded web app**. Defer standalone native apps until commercial demand and technical feasibility are validated | **Conflicts with "6 before 4"**: the ruling moves basic communication and basic classes/booking (parts of FBS-4: 4a, 4b) ahead of FBS-6. The roadmap (`11`) must split FBS-4 into "basic" (MVP) and "advanced" before FBS-2/FBS-6 planning. "7 after 9" is consistent with deferring native apps, but the trigger is now commercial demand + feasibility, not FBS-9 completion. "5a early" holds only where technically justified | Approved as amended; roadmap update pending |
| D-FBS-02 | Tenant = gym organisation above `Gym`; branch = existing `Gym` | Approved: the tenant is an organisation above the gym. Must allow independent gyms, multi-branch gyms, chains, **multiple gym brands under one organisation**, org-level admins and branch admins/staff. Extra hierarchy optional wherever practical | Consistent with the proposal. The multi-brand requirement **conflicts with the D-FBS-03 recommendation** ("one brand per organisation"): see the next row | Approved |
| D-FBS-03 | One brand per organisation until Enterprise | Not ruled on | **Inconsistent with D-FBS-02 as approved**: the data model (`03`) must allow several brands per organisation from the start (`BrandProfile.organizationId` many-to-one; gym → brand link). Whether more than one brand is *sold* before Enterprise is still the owner's call | Pending (recommendation must be revised) |
| D-FBS-04 | Every single-site gym gets an organisation (backfill), one code path | Approved as **architectural direction only**. Prepare a migration strategy for existing gyms; **no backfill or migration now**. Preserve the status and restrictions of directory-only, unverified, pending, suspended and rejected gyms. **No automatic** ownership, admin access, commercial rights or entitlements. **Do not consolidate gyms into one organisation because they share an owner** | **Narrower than the proposal**: FBS-1.3 ("backfill") becomes "migration strategy + dry-run report" until a later approval. The proposal's one-organisation-per-gym default still fits, but grouping by shared owner (which the proposal allowed for multi-gym owners) is ruled out | Approved (direction only) |
| D-FBS-05 | Participation at organisation level with per-branch override | Approved with adjustments: organisation default with **controlled** gym/branch overrides. Participation independent of subscription packages, feature entitlements, customer consent and membership rights. Legacy gyms keep today's behaviour until explicitly migrated | Consistent. Adds two constraints to FBS-1.7: participation must not be derived from plan or entitlement keys, and legacy gyms need an explicit "not migrated" state | Approved |
| D-FBS-10 | Turn on `IDENTITY_V2` and move `V2_ORG_AUTHZ` to shadow, then enforce; "yes, shadow after slice 1.0" | Approved for **isolated development and testing only**. No shared-environment or production flag change | **Narrower than the proposal**: shadow in production is *not* approved. FBS-1.0/1.1 used the modes only inside isolated test processes | Approved (isolated only) |
| D-FBS-22 | Approve slice FBS-1.0 | Approved: FBS-1.0, then FBS-1.1 | Consistent; FBS-1.1 added | Approved |

All other decisions (D-FBS-06..09, 11..21) are **pending**.

