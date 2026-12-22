# FitFlex Rewards — M7-0 discovery and detailed design (campaign management)

Prepared 22 Dec 2026 under the founder brief "M6E acceptance, M6F readiness and M7-0 discovery authorisation".
**Design and discovery only. No M7 implementation code has been written.** M7-1 starts only after founder review.
D-R01..D-R91 are preserved; nothing here reinterprets them. Where code and a decision differ, the difference is listed
as a gap with a proposed change; it has not been made.

Legend used throughout:

- **VERIFIED**: existing behaviour read in the code on `release-candidate` (functions `c821071`, portal `b27c965`,
  mobile `4a7acd6`), with file references.
- **PROPOSED**: a change for M7-1..M7-6. Not built.
- **DONE**: completed in this round (M6f readiness only; see the closure report).

Swahili: CLAUDE.md engineering rule 11 says no new Swahili translations are generated. New strings therefore carry
**`[SW-PENDING]` placeholders** for native-speaker review. Existing reviewed or drafted Swahili already in the code is
reused and marked *(existing)*. This differs from the brief's "Swahili draft" wording, deliberately; see §18.

---

## 1. Verified existing implementation (what M7 builds on)

### 1.1 Partner campaign API (M2): complete, dormant

`fitflex-functions/functions/loyalty-campaigns.mjs`, service `src/services/loyalty-campaign-service.mjs`. Behind
`LOYALTY` + `LOYALTY_CAMPAIGNS` (404 `feature_disabled` before sign-in). The route guard is `chain(requireLoyalty,
requireLoyaltyCampaigns, requireAuth('gym_operator','gym_staff'), requireGymAccess('loyalty_manage'))`. A staff member
with only `loyalty_redeem` gets `403 acl_forbidden`. A campaign of another gym answers `404 campaign_not_found`, exactly
like a missing one.

| Route (prefix `/owner/loyalty/gyms/:gymId/campaigns`) | Service | Who today (VERIFIED) |
|---|---|---|
| `GET /` (?status) | `list` — newest first, ≤100, `view()` per campaign | owner, manager |
| `POST /` | `createDraft` — validates, draft + terms v1 | owner, manager |
| `GET /:id` | `detail` — every terms version + inventory | owner, manager |
| `PUT /:id/draft` | `editDraft` — new campaign: terms, dates, inventory; revision: terms + later end | owner, manager |
| `POST /:id/validate` | `check` — dry run, writes nothing → `{ valid, fields }` | owner, manager |
| `POST /:id/submit` | `submit` — new → `pending_approval`; revision stays live | **owner, manager** |
| `POST /:id/withdraw` | `withdraw` — pending → draft (fresh editable copy) | owner, manager |
| `POST /:id/revisions` | `createRevision` — draft revision of a scheduled/active/paused campaign | owner, manager |
| `POST /:id/pause` | `pause` — voluntary hold (`holdBy owner`), reason optional | owner, manager |
| `POST /:id/resume` | `resume` — own pause only; FitFlex/system holds 403 | owner, manager |
| `POST /:id/inventory` | `increaseInventory` — up only, never below committed | **owner, manager** |
| `POST /:id/cancel` | `cancel` — owner only (`campaign.cancel`), reason 3–500 | owner |
| `GET /:id/history` | `history` — `LoyaltyEvent` rows, oldest first, ≤500 | owner, manager |
| `GET /:id/inventory` | `inventory` — breakdown | owner, manager |

Every write takes the campaign `version` (optimistic lock, `409 version_conflict`), writes one `LoyaltyEvent` per entity
changed and one `AuditLog` row in the same transaction, and touches no check-in, subscription, payment, payout or
settlement record.

### 1.2 Admin governance API (M2): complete, dormant

`functions/loyalty-admin.mjs`, `/admin/loyalty/campaigns…`, `requireAuth('admin') + requireAcl('loyalty')`: queue/search
(`?queue=true`, status, gym, name in EN/SW or id, paged), detail (all terms versions), approve (reason optional; **refused
to the author or anyone connected to the gym: `403 self_approval`**), reject (reason 3–500 required), suspend (hold kinds
`commercial_restriction`, `admin_suspension`, `suspected_fraud`, `permanent_closure`, …; blocking kinds open a redemption
interruption), lift suspension, cancel, history, commitments (estimated partner cost outstanding, "never a FitFlex
liability"), and attribution (M5B, `GET /admin/loyalty/campaigns/:id/attribution`).

### 1.3 Rules (VERIFIED, `src/shared/loyalty-rules.mjs`)

- Terms limits `TERMS_LIMITS`: stamps 2–50; reward validity 1–365 days; estimated cost 0–10,000,000 TZS; inventory
  1–100,000; campaign ≤ 366 days; name ≤ 80, description ≤ 500, terms ≤ 2,000 characters, each **EN and SW required**.
- Partner-funded, in-kind only (D-R15): cash, transferable, entitlement, discount and points fields are refused; one
  reward per member; one stamp per day.
- Qualifying sources: verified QR by staff, gym QR by member (app or browser). Manual visits are refused in the pilot.
- Audience `eligibleCategories`: `direct`, `platform_pass` (never `trainer`), narrowed by the gym's FitFlex allowance and
  the platform switches (`effectiveCategories`; a gym can only narrow, never widen: D-R01).
- M5B: `passVisitsRequired` 1–10 (default 1), `passWindowDays` 7/14/30/60/90 (default 30), `welcomeCredits` 0–3 and
  below the target, only with `LOYALTY_WELCOME_CREDITS`.
- Change policy `CHANGE_POLICY`: start date, gym and reward type never change once submitted; end date may only be
  extended; inventory changes only through its own operation; every other change is a revision needing FitFlex approval.
  `materialChanges` marks what the reviewer must look at.
- Members keep the terms version they joined under (`LoyaltyEnrolment.termsId`); revisions apply to future joiners only.
- Inventory `inventoryBreakdown`: `committed = reserved + issued + under_review + redeemed`; `available = total −
  committed`; `released`, `expired`, `voided` are reported separately and are not committed. A reward row has exactly one
  status, so no category is counted twice.
- Cancellation (VERIFIED in `cancel` + `loyalty-lifecycle-service` finalise): nothing committed → cancelled at once.
  Otherwise `closing`: **qualifying attendance stops now**; visits before the cut-off still count after reconciliation;
  **issued and under-review rewards stay valid**; members part-way through a card **cannot complete it**, and their
  reservations are released (`campaign_cancelled`) when FitFlex's reconciliation finalises the campaign.

### 1.4 Permissions (VERIFIED)

- `gymLoyaltyRole`: `gym_operator` → owner; `gym_staff` with `loyalty_manage` → manager; with `loyalty_redeem` only →
  staff; otherwise none.
- Route scopes are separate: campaign routes require `loyalty_manage`, redemption routes require `loyalty_redeem`
  (`functions/loyalty-redemption.mjs`). **Neither implies the other at the route.**
- `owner-staff-service` `GYM_STAFF_ACL_SCOPES` accepts both scopes; neither is ever granted automatically.
- Portal staff screens offer only `loyalty_redeem` (behind `LOYALTY_PARTNER_REDEMPTION`); `loyalty_manage` is **offered
  nowhere** in the portal or mobile UI. Mobile's staff form (`lib/shared/widgets/staff_form_page.dart`) shows
  `kGymStaffAclScopes`, which lists neither, but keeps unknown scopes when saving, so nothing is lost.

### 1.5 Front ends (VERIFIED)

- Portal: **no** partner campaign screens and **no** admin approval screens.
- Mobile: **no** partner campaign screens. The member side lists and joins campaigns (`/me/loyalty/campaigns`).

---

## 2. Confirmed backend gap matrix (G1–G13)

Each row: verified behaviour → whether it is genuinely missing → proposal. "Milestone" is the suggested M7 phase.
No gap touches payouts, settlement, pricing, check-in logic or AzamPay.

### G1 — Campaign overview summary

- **Verified:** `list` returns `view()` per campaign: status, displayStatus, hold, dates, `inventoryTotal`,
  `committedCount`, current/open terms, `openChanges`. It does **not** return enrolled members, issued, redeemed,
  under-review or available counts, nor what the partner should do next. A dashboard would need one `detail` call per
  campaign.
- **Missing:** yes (partly).
- **Proposal:** add `summary` to each list item: `{ available, reserved, issued, underReview, redeemed, activeMembers,
  nextAction }`. These come from one grouped query over `LoyaltyReward` for the listed campaigns (same function as
  `inventoryBreakdown`). `nextAction` is one of `complete_draft | submit | awaiting_review | fix_rejection |
  submit_revision | resolve_hold | none`, derived from status and open terms, **role-aware** (`submit` only for owners;
  staff see `ask_owner_to_submit`).
- **DB:** none. **API:** additive field on `GET …/campaigns`. **Permissions:** unchanged.
- **Backward compatible:** yes (additive).
- **Tests:** counts equal `detail.inventory` per campaign; cross-gym isolation; staff vs owner `nextAction`; ≤ 3 queries
  regardless of list size.
- **Milestone:** M7-1.

### G2 — Partner-visible rejection reasons and reviewer privacy

- **Verified:** reject stores `decisionReason` on the terms version and in history. The partner's `view()`/`termsView`
  returns **`decidedBy` (the reviewer's user id)** and history returns `actorId` for admin events. There is **no** field
  for required changes, and no separation between a partner-visible reason and internal-only notes.
- **Missing:** yes, and the current payload conflicts with D-R82.
- **Proposal:**
  - Partner payloads replace the reviewer id with `decidedBySource: "fitflex_team"`.
  - Partner history shows admin and system actors as `actor: "fitflex_team"` (no `actorId`). Admin payloads are unchanged.
  - `reject` gains `requiredChanges: [{ field?, message }]` (≤ 10, each 3–300 characters; partner-visible) and
    `internalNote` (≤ 2,000; admin and audit only).
  - Approve gains an optional `internalNote`.
  - The partner sees `decidedAt`, `decisionReason`, `requiredChanges`, the campaign reference and resubmission guidance.
- **DB:** one migration adding two nullable columns to `LoyaltyCampaignTerms`: `requiredChanges jsonb`,
  `internalNote text`. Admin-only reads.
- **API:**
  - request: additive body fields on admin `reject`/`approve`;
  - response: partner `decidedBy` removed. This is a **response signature change**, called out per CONTRIBUTING; there is
    no portal or mobile consumer yet.
- **Permissions:** internal notes readable only by admin `loyalty` ACL and auditors.
- **Backward compatible:** yes for existing rows (nulls).
- **Tests:** partner detail/list/history never contain an admin user id or internal note; admin sees both; an audit row
  holds the reviewer.
- **Milestone:** M7-1.

### G3 — Approval and lifecycle notification events (D-R83)

- **Verified:** no partner notification for any campaign event. `LOYALTY_NOTIFICATIONS` exists (M9) but nothing uses it
  for campaigns. Partner notifications exist elsewhere (check-ins, statements) through the owner notification service.
- **Missing:** yes.
- **Proposal (dormant):**
  - Define the event matrix (§6) and write a `LoyaltyPartnerNotice` record per event inside the same transaction as the
    lifecycle change: `{ id, gymId, campaignId, kind, severity, actionRequired, payload, createdAt, readAt, readBy }`.
  - Add a read API: `GET /owner/loyalty/gyms/:gymId/notices` and `POST …/notices/:id/read`. This gives persistent in-app
    notices, which is what the dashboard's "action required" uses.
  - **Push delivery is not wired**: it waits for M9 under `LOYALTY_NOTIFICATIONS` (off).
  - Inventory warnings (≥ 80% committed), exhaustion (100%) and approaching expiry (7 days before `endsAt`) are written by
    the existing lifecycle processor run.
- **DB:** one table. **API:** two new owner routes (behind `LOYALTY_CAMPAIGNS`). **Permissions:** owner + `loyalty_manage`;
  owner-only kinds (submission ready, cancellation) are flagged so staff see "ask the owner".
- **Backward compatible:** yes.
- **Tests:** one notice per event per campaign (idempotent on retry); no notice for another gym; nothing sent externally
  with the switch off.
- **Milestone:** M7-1 (records + read API); delivery M9.

### G4 — Stable field-level validation codes

- **Verified:** already present. `422 validation_failed` + `fields: [{ path, code }]` with a fixed vocabulary:
  - `required`, `en_and_sw_required`, `too_long`, `out_of_range`, `invalid`, `not_allowed`, `manual_not_allowed`,
    `not_below_target`, `trainer_excluded`, `category_not_allowed`, `before_start`, `in_past`, `cannot_shorten`,
    `use_inventory_operation`, `not_changeable`;
  - plus `version: required`;
  - `gym: gym_not_enabled | gym_not_eligible` (from validate).

  Operation errors are also stable:
  - `version_conflict`, `no_draft`, `active_campaign_exists`, `revision_open`, `no_changes`, `nothing_pending`;
  - `invalid_transition`, `campaign_ended`, `admin_hold`, `system_hold`, `closure_permanent`;
  - `not_an_increase`, `below_committed`, `role_not_allowed`, `self_approval`, `window_passed`.
- **Missing:** the codes, no. What the wizard cannot read is the **limits** (ranges, allowed windows, welcome maximum).
  Today it would have to hard-code them.
- **Proposal:** expose the limits in the G6 settings call. Freeze the code list in a contract spec, so a code rename
  fails CI.
- **DB:** none. **API:** none beyond G6. **Tests:** contract spec listing every code; each code maps to an EN copy key
  and a `[SW-PENDING]` key in both front ends (i18n completeness test).
- **Milestone:** M7-1 (contract spec), M7-2/M7-5 (copy).

### G5 — Outstanding commitments preview ("if cancelled now")

- **Verified:** the inventory breakdown has the numbers (`reservedProgressing`, `issuedOutstanding`, `underReview`,
  `redeemed`). There is no single read that says what cancelling **now** would do: cancelled at once versus closing, how
  many in-progress members will not be able to finish, how many issued rewards stay valid and until when (latest
  `expiresAt`), and how many under review.
- **Missing:** yes (a read view).
- **Proposal:** `GET …/campaigns/:id/commitments` →
  `{ outcome: 'cancelled_now'|'closing', inProgressMembers, issuedValidUntil, issuedOutstanding, underReview,
  redeemed, attendanceStopsAt: 'now' }`. It uses the same rules as `cancel` (shared helper, so the preview cannot drift).
  The inventory-increase screen reuses it.
- **DB:** none. **API:** one read route (owner + manager may read; only the owner may act).
- **Tests:** preview matches the actual cancel result in the same state (property test over states).
- **Milestone:** M7-1.

### G6 — Allowed audiences and platform availability

- **Verified:** the gym's allowance (`LoyaltyGymEnablement.allowedCategories`) and the platform switches are readable
  **only by admins**. A partner learns that an audience is not allowed only from a `422 category_not_allowed` after
  submitting it. Welcome credits likewise (`not_allowed`).
- **Missing:** yes.
- **Proposal:** `GET /owner/loyalty/gyms/:gymId/campaign-settings` →
  - `{ enabled, audiences: { direct, platformPass }, welcomeCreditsAvailable, limits: { …TERMS_LIMITS, passWindows,
    passVisits: [1,10], welcomeMax }, qualifyingSources, role, can: { submit, increaseInventory, cancel, pause, resume } }`;
  - `role` and `can` come from the same capability table the routes use (G7), so the UI never guesses;
  - nothing about other gyms, prices or payouts.
- **DB:** none. **API:** one read route. **Tests:** reflects the admin allowance and switches; another gym → 403/404;
  `can` matches what the routes actually allow (generated test over every role).
- **Milestone:** M7-1.

### G7 — Owner-only commercial actions (D-R81)

- **Verified differences from D-R81:**

  | Operation | Today | D-R81 |
  |---|---|---|
  | Submit a new campaign | owner, manager | **owner only** |
  | Submit a revision | owner, manager (the revision path does not even check the role) | **owner only** |
  | Increase inventory | owner, manager (`campaign.inventory`) | **owner only** |
  | Cancel | owner only | owner only ✓ |
  | Create/edit draft, validate, prepare revision, history, inventory view | owner, manager | owner, manager ✓ |
  | Pause | owner, manager | owner, manager ("in an emergency") ✓ |
  | Resume own pause | owner, manager | owner, manager ✓ |
  | Withdraw a pending submission | owner, manager | **not named in D-R81** → F-M7-7 |

- **Bypass paths checked:**
  - `editDraft` on a new campaign can set `inventoryTotal`, but only on a draft that the owner must still submit, so the
    owner approves it. It stays open to staff, and the submit screen shows "last edited by" and the full terms.
  - `createRevision` refuses `inventoryTotal` (`use_inventory_operation`) ✓.
  - An admin `reject` creates a fresh draft; only the owner can resubmit ✓ (after G7).
- **Proposal:**
  - `CAPABILITIES`: add `campaign.submit: ['owner']`; change `campaign.inventory` to `['owner']`; keep `campaign.manage`
    for drafts.
  - `CAMPAIGN_MOVES` `draft → pending_approval: ['owner']`.
  - `submit` checks `campaign.submit` for **both** new campaigns and revisions; `increaseInventory` checks the new rule.
  - Staff get `403 owner_required` (new, distinct code) so the UI can say "Ask the gym owner to submit".
  - `pause` by a manager requires a reason ("emergency" per D-R81).
  - No change to `loyalty_redeem`.
- **DB:** none (the triggers check transitions, not roles). **API:** behaviour change on three existing routes — an
  **endpoint behaviour change**, called out in the PR.
- **Backward compatible:** no UI consumer exists, so nothing breaks. Staff who could submit before can no longer.
- **Tests:** full role × operation matrix (owner / manage-only / redeem-only / both scopes / other gym / admin) on
  every route, including revision submit and draft inventory.
- **Milestone:** M7-1 (first PR).

### G8 — Optional campaign objective metadata (D-R87)

- **Verified:** no field exists.
- **Proposal:**
  - nullable `objective` on `LoyaltyCampaignTerms`, enum `new_customers | retention | attendance | pass_conversion |
    service_discovery | member_loyalty`;
  - validated (`invalid`), stored per terms version, **not material** in `CHANGE_POLICY` and not used by any eligibility
    or financial rule;
  - shown to the admin reviewer.
- **DB:** one nullable column (same migration as G2). **API:** additive. **Tests:** no rule reads it (source check, as
  the M2 specs do for payouts).
- **Milestone:** M7-1.

### G9 — Cost planning calculator (D-R85)

- **Verified:** `estimatedCostTzs` (0–10,000,000 per reward) and `inventoryTotal` exist; `commitments` already multiplies
  them for admins.
- **Missing:** only the UI.
- **Proposal:**
  - client-side: `max = cost × inventory`; `atAssumption = round(cost × inventory × pct / 100)`;
  - redemption % from a slider 0–100 in steps of 5, default 50, **not stored** (no new data, nothing a member could see);
  - TZS formatted with thousands separators, no decimals, rounded to the nearest shilling;
  - recalculates on every input change.
- **DB/API:** none. **Privacy:** the member APIs never return `estimatedCostTzs` (verified: member campaign views do not
  include it); a spec keeps it that way.
- **Milestone:** M7-2 (portal), M7-5 (mobile).

### G10 — Partner permission administration across mobile and portal

- **Verified:** neither app lets the owner grant `loyalty_manage`. The portal grants `loyalty_redeem` (flagged); mobile
  grants neither but preserves both.
- **Proposal:**
  - Portal and mobile staff forms offer two separate, unticked checkboxes: "Give rewards to members" (`loyalty_redeem`,
    existing copy) and "Manage reward campaigns" (`loyalty_manage`, new). Each has a one-line explanation, including what
    it does **not** allow.
  - Granting either is an owner-only action (existing owner-staff rules), audited by the existing staff update.
  - Shown only while the campaign flag is on.
- **DB/API:** none (the backend already accepts both). **Tests:** neither is ticked by default; saving one never adds the
  other; mobile keeps unknown scopes (existing behaviour, keep the test).
- **Milestone:** M7-3 (portal), M7-5 (mobile).

### G11 — FitFlex Pass payout exposure review (D-R91)

- **Verified:** approval records an optional reason only; nothing distinguishes Pass-audience campaigns at approval. No
  payout code is involved anywhere in Rewards (M2 specs check the source).
- **Proposal:**
  - When the pending terms' effective audience includes `platform_pass`, `approve` requires
    `passExposureAcknowledged: true` and `passExposureNote` (3–1,000; admin-only). Both are stored on the terms (G2
    migration) and in `AuditLog`.
  - The review panel (screen 27) shows facts, not a cost model: audience, `passVisitsRequired`/`passWindowDays`, stamp
    target, campaign length, inventory, the gym's Pass visits in the last 30/90 days (count of verified Pass check-ins,
    existing data), and the gym's commercial arrangement **as recorded, by name only**.
  - Wording says payout effects depend on that arrangement (per-visit, daily, weekly, monthly or other) and that
    measurement comes in M8.
  - No payout figure is computed in M7.
- **DB:** columns in the G2 migration. **API:** additive body fields; `422 pass_exposure_ack_required` when missing.
- **Tests:** Pass-audience approve without acknowledgement refused; direct-only unaffected; no import from
  payout/settlement modules (source check).
- **Milestone:** M7-1 (API), M7-4 (screen).

### G12 — Bilingual member preview consistency (D-R89)

- **Verified:** the member app renders campaign cards from `/me/loyalty/campaigns` with its own copy keys. Eligibility
  and notice reasons come from `memberEligibility` / `membershipNoticeOf`. There is no partner-side preview, and nothing
  guarantees that a front-end mock-up matches the real rules.
- **Proposal:**
  - `POST …/campaigns/:id/preview` (read-only) returns the **member-facing view model** the member API would return for
    the open draft: name, reward, gym, audience sentence keys, stamp target, welcome-credit sentence, inventory sentence,
    period, validity. It is built by the same functions as the member endpoint, in EN and SW from the stored bilingual
    fields.
  - Each front end renders it with the **member card component** it already has (mobile) or a port of it (portal).
- **DB:** none. **Tests:** the preview equals the member endpoint's view for the same terms once approved (snapshot per
  audience combination).
- **Milestone:** M7-1 (route), M7-2/M7-5 (render).

### G13 — Template compatibility (D-R88)

- **Verified:** templates do not exist. Every field they would set already exists and is validated.
- **Proposal:**
  - Four client-side templates that only **pre-fill** existing fields; text is `[SW-PENDING]` until reviewed.
  - Every template value is inside `TERMS_LIMITS`, uses verified sources only, `maxStampsPerDay` 1, no welcome credits
    unless available, and **no daily-streak framing**.
  - A unit test runs each template through the real `validateTerms` with the strictest gym settings.

  | Template | Pre-fill (all editable) |
  |---|---|
  | Welcome back | direct; target 5; validity 30 days; period 60 days |
  | Consistent member | direct; target 10; validity 30; period 90 |
  | Discover our classes | direct (+ Pass if allowed); target 4; validity 30; period 60; reward text suggests a class |
  | Reward regular visitors | Pass if allowed, `passVisitsRequired` 2, window 30; target 8; validity 30; period 90 |
- **DB/API:** none. **Milestone:** M7-2 / M7-5.

---

## 3. Permission matrix (D-R81; ✓ = allowed, ✗ = refused by the API, — = not applicable)

| Operation | Owner | Staff `loyalty_manage` | Staff `loyalty_redeem` only | Staff with both | Other gym's owner/staff | FitFlex admin (`loyalty`) | Member |
|---|---|---|---|---|---|---|---|
| View campaigns, detail, inventory, history | ✓ | ✓ | ✗ 403 | ✓ | ✗ 404 | ✓ (admin API) | ✗ |
| Create / edit draft, validate, preview, calculator | ✓ | ✓ | ✗ | ✓ | ✗ | — | ✗ |
| Prepare revised terms | ✓ | ✓ | ✗ | ✓ | ✗ | — | ✗ |
| **Submit** new campaign | ✓ | ✗ `owner_required` *(today ✓ — G7)* | ✗ | ✗ | ✗ | — | ✗ |
| **Submit** revision | ✓ | ✗ `owner_required` *(today ✓ — G7)* | ✗ | ✗ | ✗ | — | ✗ |
| Withdraw pending | ✓ | F-M7-7 *(today ✓)* | ✗ | F-M7-7 | ✗ | — | ✗ |
| Pause (voluntary) | ✓ | ✓ (reason required — proposed) | ✗ | ✓ | ✗ | ✓ (suspend) | ✗ |
| Resume own pause | ✓ | ✓ | ✗ | ✓ | ✗ | ✓ (lift) | ✗ |
| Resume a FitFlex/system hold | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ | ✗ |
| **Increase inventory** | ✓ | ✗ `owner_required` *(today ✓ — G7)* | ✗ | ✗ | ✗ | — | ✗ |
| **Cancel** | ✓ | ✗ | ✗ | ✗ | ✗ | ✓ | ✗ |
| Read notices (G3) | ✓ | ✓ (owner-only kinds say "ask the owner") | ✗ | ✓ | ✗ | — | ✗ |
| Grant `loyalty_manage` / `loyalty_redeem` | ✓ | ✗ | ✗ | ✗ | ✗ | — | ✗ |
| Redeem rewards at the counter | ✓ | ✗ (needs `loyalty_redeem`) | ✓ | ✓ | ✗ | — | ✗ |
| Approve / reject / suspend / lift | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ (not if connected to the gym or author: `self_approval`) | ✗ |
| See reviewer identity / internal notes | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ + auditors | ✗ |
| See estimated partner cost | ✓ | ✓ | ✗ | ✓ | ✗ | ✓ | ✗ never |

Rules kept: `loyalty_manage` and `loyalty_redeem` are separate; neither implies the other; neither is ever granted
automatically; all checks are on the server, and the UI only hides what the server would refuse.

---

## 4. FitFlex Pass eligibility in the wizard (preserving M5B)

Three audience choices, offered only within the gym's allowance (G6). If the gym is direct-only, only option 1 shows,
with "FitFlex has not enabled FitFlex Pass visitors for your gym".

1. **Direct gym members:** an active direct membership at this gym when joining.
2. **FitFlex Pass visitors:** at least *N* verified FitFlex Pass visits at this gym in the last *D* days (N 1–10,
   default 1; D 7/14/30/60/90, default 30).
3. **Both:** either route lets a member join; one card per member.

Eligibility (who may **join**) is explained separately from welcome credits (a head start **after** joining).
Welcome-credit rules (D-R41/D-R44/D-R45):
- 0–3 credits and always below the target, so they never complete a card;
- first enrolment only;
- worked out once at joining, from the member's own verified visits since the campaign started, newest first;
- never retrospective, and never twice for the same visit.

Worked examples (campaign: target 8, window 30 days, N = 2, welcome credits 2, audience "both" unless stated). All
follow the code in `memberEligibility`, `stampDecision` and the M5B docs.

| # | Situation | Outcome |
|---|---|---|
| E1 | Pass visitor, no direct membership, 2 verified Pass visits here in the last 30 days | Can join (Pass route). Gets up to 2 welcome credits from those visits if they fall after the campaign start. Future Pass visits stamp while the Pass is active. |
| E2 | 2 qualifying visits made with a Pass that has since expired, inside the window | Can join: the visits still count, eligibility looks at visits, not at the Pass now. Once joined, new visits stamp only if made with an active Pass or a direct membership the campaign takes. The card says "Your FitFlex Pass has ended…" (`pass_ended`). |
| E3 | Direct subscriber at this gym | Can join (direct route). Visits with that membership stamp. |
| E4 | Both a direct member and a Pass visitor | One enrolment, one card, one reservation. Each visit stamps once, whichever route it used (D-R40). |
| E5 | Pass visitor whose 2 visits were 45 days ago (outside 30) | Cannot join: "visits required". **Corrected (D-R102):** the old visits no longer count, so one new visit is **not** enough — they need **two** qualifying visits inside the 30-day window (this example's N = 2 = `passVisitsRequired`; the code default is 1, in which case one new visit would be enough). Not shown as eligible until then. |
| E6 | First-time enrolment, 3 visits since the campaign started | Joins with 2 welcome credits (capped at the campaign's 2, below the target of 8). The card shows 2/8 with "2 welcome stamps". |
| E7 | Leaves and rejoins the same campaign | Keeps history; **no welcome credits again** (first enrolment only, D-R44). |
| E8 | Pass visitor who becomes a direct member mid-card | Progress kept; later visits stamp through the direct route; nothing is re-credited. |
| E9 | Two check-ins on one day (or one visit recorded twice) | At most one stamp per day (`maxStampsPerDay` 1). One qualifying visit never gives more than one stamp. |

The audience step must never offer `trainer`, manual sources or a category outside the allowance, and never imply that a
membership counts where only Pass visits do (A3 wording, 2026-12-21).

---

## 5. Campaign wizard journey

```
Dashboard ─ "New campaign" ─▶ [Objective (optional)] ─▶ [Template (optional) or Blank]
  ─▶ 1 Basics (name, description EN+SW)
  ─▶ 2 Audience (direct / Pass / both, within allowance) ─▶ 2a Pass history (N, D) when Pass chosen
  ─▶ 3 Card (stamp target) ─▶ 3a Welcome credits (only if available)
  ─▶ 4 Reward & conditions (name, description, terms EN+SW; validity days)
  ─▶ 5 Inventory & dates (inventory, start, end) ─▶ 5a Planning calculator (optional; cost per reward)
  ─▶ 6 Member preview (EN | SW tabs, from the server preview)
  ─▶ 7 Check (dry-run validate: every problem listed and linked to its step)
  ─▶ 8a Owner: Submit for approval (confirm sheet)   8b Staff: "Ready for the owner" (owner notified in-app)
  ─▶ Approval tracking (timeline) ─▶ approved → scheduled → active | rejected → fix → resubmit (owner)
```

- **Draft:** created at the end of step 1. Every later "Next" saves with `PUT …/draft` and the current `version`. Leaving
  keeps the draft; the dashboard shows "Continue draft".
- **Version conflicts:** "Someone else changed this campaign. Reload to see their changes." Nothing is overwritten.
- **Back navigation:** never loses saved fields. Unsaved edits on a step prompt "Save changes?" before leaving.
- **Mobile:** one step per screen with a progress label ("Step 3 of 8"). **Portal:** steps in a side rail with a live
  preview pane at ≥1024 px; below that, as mobile.

---

## 6. Partner notification event matrix (D-R83; dormant records in M7, delivery in M9)

| Event | Trigger (existing code path) | In-app notice | Push (M9) | Action required | Audience |
|---|---|---|---|---|---|
| Draft ready for submission | staff marks "ready for owner" (new, UI-only note) | ✓ | ✓ | owner: submit | owner |
| Submitted | `submit` | ✓ | — | — | owner + managers |
| Approved | admin `approve` (new campaign) | ✓ | ✓ | — | owner + managers |
| Rejected | admin `reject` | ✓ | ✓ | owner: fix and resubmit | owner + managers |
| Revision approved / rejected | admin `approve`/`reject` (revision) | ✓ | ✓ | on reject: review | owner + managers |
| Activated | lifecycle `scheduled → active` | ✓ | ✓ | — | owner + managers |
| Suspended / restricted by FitFlex | admin `suspend`, lifecycle restrict | ✓ | ✓ | read reason; contact FitFlex | owner + managers |
| Hold lifted | admin `lift`, lifecycle unrestrict | ✓ | ✓ | — | owner + managers |
| Inventory warning (≥ 80% committed) | lifecycle run | ✓ | ✓ | owner: consider increase | owner + managers |
| Inventory exhausted (100%) | lifecycle run / enrolment `campaign_full` | ✓ | ✓ | owner: increase or let it fill | owner + managers |
| Approaching end (7 days) | lifecycle run | ✓ | ✓ | optional: extend (revision) | owner + managers |
| Ended / closing | lifecycle `→ closing` | ✓ | ✓ | honour issued rewards | owner + managers |
| Completed / cancelled (finalised) | lifecycle finalise | ✓ | ✓ | — | owner + managers |
| Outstanding commitments reminder | lifecycle run while closing with issued rewards | ✓ (weekly) | — | honour rewards until they expire | owner + managers |

SMS and WhatsApp are deferred (D-R83). Notices never include member names or partner cost.

---

## 7. Screen-by-screen specifications

Common to every screen unless stated:

- **Design system:** FitFlex design system V2 tokens, existing components, primary green `#1F7A3A`, no new colours or
  patterns. Status chips reuse existing status colours.
- **Feature switches:** portal `NEXT_PUBLIC_LOYALTY_CAMPAIGNS`, mobile `LOYALTY_PARTNER_CAMPAIGNS`. With the switch off,
  no entry point exists and the route renders the existing "not available" page.
- **Loading:** skeletons with the same layout (no spinners over content); `aria-busy`.
- **Errors:**
  - `503 loyalty_unavailable` → "Rewards are unavailable right now. Try again." with **Retry**;
  - `409 version_conflict` → the conflict message with **Reload**;
  - network loss → offline banner; writes are not queued (a deliberate retry is needed).
- **Permission denied:** a 403 from the server shows "You don't have permission for this. Ask the gym owner." *(new)*
  and the action is hidden on the next render. Role-based hiding comes from G6 `can`.
- **Accessibility:**
  - every control is labelled, focus order follows reading order, and errors use `role="alert"` linked to their fields;
  - contrast ≥ 4.5:1; touch targets ≥ 44 px; works at 200% text and in Swahili without clipping;
  - charts or figures also have text.
- **Mobile vs desktop:** mobile is single column with sticky primary action. Desktop/tablet portal is ≥ 768 px two
  columns where noted.
- **Copy:** EN given; SW `[SW-PENDING]` unless marked *(existing)*. Keys are prefixed `rc.` (portal) / `rewardsCampaign.`
  (mobile) and are added to both i18n files.

Format per screen: **Purpose · Roles · Entry · Data/API · Actions · Validation · States (Empty/Error/Disabled/Denied
beyond common) · Copy · Behaviour · Acceptance criteria.**

### S1 Campaign dashboard
- **Purpose:** see every campaign of the selected gym and what needs doing.
- **Roles:** owner, manager. **Entry:** partner nav "Reward campaigns" (owner home on mobile).
- **Data/API:** `GET …/campaigns` with G1 `summary`; G3 notices; G6 `can`.
- **Actions:** primary "New campaign"; secondary: open campaign, continue draft, filter by status.
- **Validation:** —.
- **Empty:** S2.
- **Disabled:** gym not enabled by FitFlex → "FitFlex has not turned on reward campaigns for this gym yet." and no
  "New campaign".
- **Copy:** "Reward campaigns" / "Needs your action" / "Ask the owner to submit" (staff).
- **Behaviour:**
  - cards show name, status chip, dates, `available / total`, members taking part, issued, redeemed and the next-action
    badge;
  - one live campaign per gym (`active_campaign_exists`), explained on "New campaign" when one is live.
- **Acceptance:**
  1. one request for the list (no per-campaign detail calls);
  2. figures equal the detail view;
  3. another gym's campaigns never appear;
  4. a redeem-only account has no entry and the route shows "no permission".

### S2 Empty state and first-campaign onboarding
- **Purpose:** explain campaigns before the first one.
- **Roles:** owner, manager.
- **Data:** G6 settings.
- **Actions:** "Create your first campaign"; "How rewards work" (expands).
- **Copy:**
  - "Reward members who keep coming back. You choose the reward and provide it. FitFlex reviews every campaign before
    members see it.";
  - "FitFlex does not pay for rewards and does not change your payouts." *(blueprint copy)*.
- **Acceptance:** shown only when the list is empty. The funding statement is always visible, never in a tooltip only.

### S3 Campaign objective selection (D-R87)
- **Purpose:** an optional label for later analysis.
- **Roles:** owner, manager. **Entry:** step 0 of the wizard; skippable.
- **Data/API:** G8 `objective`.
- **Actions:** choose one of six or "Skip".
- **Validation:** enum only.
- **Copy:**
  - "What is this campaign mainly for? (optional)";
  - choices: "Bring in new customers", "Keep members coming", "More regular visits", "Turn FitFlex Pass visitors into
    members" *(shown only if Pass is allowed)*, "Help members discover a service", "Thank loyal members";
  - footnote: "This helps you and FitFlex review results later. It doesn't change who can join or any payment."
- **Acceptance:** skipping stores null; the choice never changes eligibility or any amount (source check); the Pass
  option is hidden when the gym has no Pass allowance.

### S4 Starter template selection (D-R88)
- **Purpose:** a faster start.
- **Roles:** owner, manager.
- **Data:** client templates (G13) filtered by G6.
- **Actions:** pick a template or "Start blank".
- **Copy:** "Start from an idea. You can change everything." Template names as in G13.
- **Acceptance:**
  1. every template passes `validateTerms` for the gym;
  2. no template mentions daily streaks or visiting every day;
  3. all fields stay editable;
  4. a template sets nothing the gym is not allowed (for example, no Pass when not allowed).

### S5 Campaign basics
- **Purpose:** the name and description members see.
- **Fields:** name EN/SW (≤ 80), description EN/SW (≤ 500).
- **API:** `POST …/campaigns` (first save) then `PUT …/draft`.
- **Validation:** `en_and_sw_required`, `too_long`.
- **Copy:**
  - "Campaign name (English)" / "Campaign name (Swahili)";
  - "Both languages are needed: members choose their language.";
  - Swahili fields carry the note "Ask a Swahili speaker to check this text."
- **Acceptance:** cannot go on without both languages; character counters are announced; the draft exists after
  "Next".

### S6 Audience selection
- **Purpose:** who may join (§4).
- **Data:** G6 audiences.
- **Fields:** radio Direct / Pass / Both.
- **Validation:** `category_not_allowed`, `trainer_excluded` (never offered).
- **Copy:**
  - "Direct gym members — people with an active membership at your gym.";
  - "FitFlex Pass visitors — people who visit your gym with a FitFlex Pass.";
  - "Both — either way in. Each person gets one card."
- **Acceptance:** only allowed options render; choosing Pass shows S7; switching back to Direct clears the Pass fields
  to defaults.

### S7 Historical attendance eligibility (Pass)
- **Fields:** "At least [N] visits" (1–10, stepper) "in the last [D] days" (7/14/30/60/90 select).
- **Validation:** `out_of_range`, `invalid`.
- **Copy:** "Only verified FitFlex Pass visits at this gym count. Joining doesn't give anyone access to your gym." plus
  examples E1, E2 and E5 in plain words.
- **Acceptance:** values outside the lists are impossible in the UI and refused by the server; the sentence updates with
  N and D.

### S8 Welcome-credit configuration
- **Shown:** only if `welcomeCreditsAvailable`.
- **Fields:** 0–3, always < stamp target.
- **Validation:** `not_below_target`, `not_allowed`, `out_of_range`.
- **Copy:** "New joiners can start with up to [X] stamps for visits they already made since the campaign began. Only the
  first time they join. Welcome stamps never complete a card on their own."
- **Acceptance:** the maximum offered is min(3, target − 1); hidden when not available; changing the target re-checks
  the value.

### S9 Stamp target
- **Fields:** 2–50.
- **Copy:** "Visits needed for the reward: [n]. One stamp per day at most."
- **Validation:** `out_of_range`.
- **Acceptance:** the preview updates; welcome credits are re-validated.

### S10 Reward configuration and conditions
- **Fields:** reward name EN/SW, reward description EN/SW, terms EN/SW (≤ 2,000), validity days 1–365, optional image
  (https).
- **Validation:** bilingual and length codes, `invalid` image.
- **Copy:** "Describe exactly what the member gets. Rewards are things or services your gym provides — not cash,
  discounts or points." "After the card is complete the member has [n] days to collect it."
- **Acceptance:** cash, discount or points wording is not detected automatically (that is a reviewer job), but the
  fields for them don't exist; the server refuses them.

### S11 Inventory and validity
- **Fields:** inventory 1–100,000; start (not in the past); end (after start, ≤ 366 days).
- **Validation:** `out_of_range`, `in_past`, `before_start`, `too_long`.
- **Copy:**
  - "How many rewards can you give in total? One is set aside for each member who joins. When all are set aside, new
    members can't join. The total doesn't reset monthly.";
  - "The start date can't change after you submit. The end date can only be moved later."
- **Acceptance:** dates are picked as EAT days; the explanation of reservation is always visible.

### S12 Campaign planning calculator (D-R85)
- **Fields:** "Your cost per reward (TZS)" (0–10,000,000; saved as `estimatedCostTzs`), inventory (read from S11),
  "Assume [p]% of rewards are redeemed" (slider 0–100 step 5, default 50, not saved).
- **Output:** "Most it could cost you: TZS 1,500,000"; "At 50%: TZS 750,000".
- **Copy:** "For your own planning only. These are your estimates. They are not FitFlex charges, invoices or payments,
  and not a forecast or promise of results. Members never see them."
- **Acceptance:**
  1. TZS formatted with separators and no decimals;
  2. recalculates on every change;
  3. the percentage is not sent to the server;
  4. member APIs never include the cost (spec).

### S13 English and Swahili member preview (D-R89)
- **Data/API:** G12 `POST …/preview`.
- **Shows:** EN | SW tabs; member card, reward, gym, who can join, stamp target, welcome credits sentence, "Limited
  rewards: when all are taken, new members can't join", conditions, period, collection deadline.
- **Empty:** fields missing → the preview lists what is missing, linked to the steps.
- **Acceptance:** the text and sentences come from the server preview (same functions as the member API); no
  partner-only data appears (cost, objective, internal ids).

### S14 Draft saving and recovery
- **Behaviour:**
  - auto-save on "Next";
  - the dashboard shows drafts with "Last saved [time] by [name or 'you']";
  - "Discard draft" (owner, or manager for drafts never submitted) cancels the draft (`draft → cancelled`, owner today;
    see F-M7-8);
  - on a version conflict, the reload shows the other person's changes.
- **Acceptance:** closing the app or tab and reopening resumes at the last saved step; no data is stored locally beyond
  the step index.

### S15 Owner submission
- **Roles:** owner (staff see "Ready for the owner" instead).
- **Data/API:** `POST …/validate` then `POST …/submit`.
- **Shows:** the full terms summary, "Last edited by", material items highlighted, the funding statement, and "FitFlex
  will review this. Members can't see it until it's approved."
- **Actions:** "Submit for approval" (confirm sheet); "Back to edit".
- **Validation:** dry-run problems listed, each linked to its step.
- **Denied:** staff → `owner_required` message.
- **Acceptance:** submit is disabled until validate is clean; one submit per click (button locks until the answer);
  `active_campaign_exists` is explained.

### S16 Approval tracking
- **Shows:** a timeline (Draft → Submitted [time] → In review → Approved/Rejected [time] by **FitFlex Team** → Scheduled
  → Active) and the campaign reference (`lcp_…`, copyable).
- **Data:** detail + history (G2 partner view).
- **Actions:** owner: "Withdraw" (pending; F-M7-7).
- **Acceptance:** no reviewer name or id ever shows; times are shown in EAT.

### S17 Rejection and resubmission
- **Shows:** "Not approved by FitFlex Team on [date]"; the reason; the required changes list (each linked to its field
  where `field` is set); guidance "Make the changes, then the owner submits again."; the reference.
- **Actions:** "Edit draft" (owner/manager); "Submit again" (owner).
- **Acceptance:** internal notes are never shown; the edited draft keeps the previous version read-only for comparison.

### S18 Campaign revisions
- **Purpose:** change a running campaign.
- **Shows:** "Propose a change"; editable fields per `CHANGE_POLICY`; locked fields with the reason; "What changes for
  members", with members who already joined keeping their terms; material changes flagged.
- **Actions:** staff prepare; the owner submits; "Discard proposal".
- **Validation:** `cannot_shorten`, `not_changeable`, `use_inventory_operation`, `no_changes`, `revision_open`.
- **Acceptance:** the running campaign is unchanged until approval; a rejected revision leaves it unchanged (API
  verified).

### S19 Pause and resume
- **Pause** (owner/manager): reason required for managers *(proposed)*. Copy: "New visits won't earn stamps while
  paused. Members keep their progress and can still collect rewards they've earned."
- **Resume:** own pause only. A FitFlex hold shows the reason read-only with "Contact FitFlex".
- **Acceptance:** `admin_hold`/`system_hold` are explained; resume is disabled after the end date (`campaign_ended`).

### S20 Inventory increase
- **Roles:** owner.
- **Shows:** current total, committed, available; new total (> current).
- **Copy:** "Adding rewards lets more members join. It can't be undone: rewards can only be added, never removed."
- **Validation:** `not_an_increase`, `below_committed`.
- **Acceptance:** staff see the figures but not the action (and the server refuses: G7).

### S21 Outstanding commitments
- **Data/API:** G5.
- **Shows:** the D-R90 categories with definitions:
  - "Available — not yet set aside";
  - "Reserved — set aside for members working on their card";
  - "Issued — earned, waiting to be collected";
  - "Under review — FitFlex is checking";
  - "Redeemed — handed over";
  - "Outstanding — reserved + issued + under review".
  - Plus a note: "Each reward is in exactly one group."
- **Acceptance:** the numbers add up to the total minus released/expired/voided (shown separately); they equal the
  backend breakdown.

### S22 Cancellation confirmation
- **Roles:** owner.
- **Data/API:** G5 preview, then `POST …/cancel` (reason 3–500).
- **Shows, before confirming:**
  - "Stops now: new visits won't earn stamps.";
  - "[n] members working on their card won't be able to finish it.";
  - "[i] rewards already earned stay valid until [date]: please honour them.";
  - "[u] under review will be decided by FitFlex.";
  - "This can't be undone."
- **Actions:** type the campaign name to confirm, then "Cancel campaign".
- **Acceptance:** the preview equals the outcome; staff never see the action; the reason is required.

### S23 Campaign history
- **Shows:** an event list (time EAT, what, by — staff name, "You", or "FitFlex Team"/"FitFlex system"), terms versions
  side by side.
- **Acceptance:** no admin identity; filter by type; reachable by owner and manager.

### S24 Partner permission administration (G10)
- **Where:** existing staff form (portal and mobile).
- **Shows:** two separate unticked checkboxes:
  - "Give rewards to members" — hint: "Check and confirm member rewards at the counter. It does not let them create or
    change reward programmes." *(existing EN; SW existing: "Kuwapa wanachama zawadi" / "Kukagua na kuthibitisha zawadi za
    wanachama mapokezi…")*;
  - "Manage reward campaigns" — hint: "Create and edit campaigns and pause them in an emergency. Only you can submit,
    add rewards or cancel. It does not let them give rewards at the counter."
- **Roles:** owner only.
- **Acceptance:** neither is preselected; saving one never adds the other; mobile and portal offer the same.

### S25 Admin approval queue (portal only)
- **Roles:** admin with `loyalty`.
- **Data/API:** `GET /admin/loyalty/campaigns?queue=true`.
- **Shows:** gym, campaign, new or revision, audience badges ("Pass" prominent), submitted time, waiting time.
- **Actions:** open review; filter (status, gym, Pass audience); search by name or reference.
- **Acceptance:** paged; queue count matches; a campaign the admin is connected to is marked "You can't decide this"
  (self-approval).

### S26 Admin campaign review
- **Shows:** current versus proposed terms side by side with material changes marked; member preview (EN/SW); objective;
  partner cost estimate; inventory and commitments; history; attribution (M5B) for revisions.
- **Actions:**
  - Approve (optional public reason, optional internal note);
  - Reject (reason required, required changes, internal note);
  - Suspend / Lift / Cancel (existing).
- **Acceptance:** `self_approval` explained; a Pass audience forces S27 before Approve enables; internal notes are
  labelled "Not shown to the gym".

### S27 FitFlex Pass exposure review (D-R91)
- **Shown when:** the effective audience includes Pass.
- **Shows:** audience, N/D, target, campaign length, inventory, the gym's verified Pass visits (last 30/90 days), the
  gym's recorded commercial arrangement (name only).
- **Copy:** "This campaign can encourage more FitFlex Pass visits. What that means for payouts depends on this gym's
  arrangement (for example per visit, daily, weekly or monthly). Rewards does not change any payout. Measurement comes
  later (M8)."
- **Actions:** checkbox "I have reviewed the possible payout exposure"; note (required).
- **Acceptance:** Approve is disabled until both are given; the server refuses without them; no payout figure is
  computed or shown as a promise.

### S28 Administrative decision and suspension
- **Shows:** confirmation sheets for approve/reject/suspend/lift/cancel, each stating the member effect:
  - suspend with a blocking kind → "members can't redeem while held";
  - voluntary-type holds → redemption continues.
- **Acceptance:** reasons enforced as today; hold kinds as `ADMIN_HOLD_KINDS`; `closure_permanent` cannot be lifted
  (explained).

### S29 Partner notifications and action-required states
- **Where:** a dashboard banner + a notices list (G3 read API); the badge on the partner nav.
- **Shows:** the §6 matrix; "Mark as read".
- **Acceptance:** persistent until read; per gym; owner-only actions say "Ask the owner" for managers; no member data in
  notices.

---

## 8. English copy and Swahili placeholders (key list for M7-2/M7-5)

All new keys get `sw: "[SW-PENDING] <English>"` and a `// TODO(sw-review)` marker in code (the existing Rewards
convention). Existing Swahili is reused as is.

| Key | English | Swahili |
|---|---|---|
| `rc.nav` | Reward campaigns | [SW-PENDING] |
| `rc.funding` | FitFlex does not pay for rewards and does not change your payouts. | [SW-PENDING] |
| `rc.new` | New campaign | [SW-PENDING] |
| `rc.needsAction` | Needs your action | [SW-PENDING] |
| `rc.askOwner` | Ask the gym owner to submit | [SW-PENDING] |
| `rc.ownerRequired` | Only the gym owner can do this. | [SW-PENDING] |
| `rc.reviewedBy` | FitFlex Team | [SW-PENDING] |
| `rc.notApproved` | Not approved by FitFlex Team on {date} | [SW-PENDING] |
| `rc.versionConflict` | Someone else changed this campaign. Reload to see their changes. | [SW-PENDING] |
| `rc.unavailable` | Rewards are unavailable right now. Try again. | [SW-PENDING] |
| `rc.audience.direct` | Direct gym members | [SW-PENDING] |
| `rc.audience.pass` | FitFlex Pass visitors | [SW-PENDING] |
| `rc.audience.both` | Both | [SW-PENDING] |
| `rc.welcome.explain` | Welcome stamps never complete a card on their own. Only the first time a member joins. | [SW-PENDING] |
| `rc.inventory.explain` | One reward is set aside for each member who joins. The total doesn't reset monthly. | [SW-PENDING] |
| `rc.calc.disclaimer` | For your own planning only. Not FitFlex charges, invoices or payments, and not a forecast. Members never see it. | [SW-PENDING] |
| `rc.cancel.stopsNow` | Stops now: new visits won't earn stamps. | [SW-PENDING] |
| `rc.cancel.inProgress` | {n} members working on their card won't be able to finish it. | [SW-PENDING] |
| `rc.cancel.issued` | {n} rewards already earned stay valid until {date}. Please honour them. | [SW-PENDING] |
| `rc.err.<code>` | one message per G4 code (34 codes) | [SW-PENDING] each |
| `om.staff.scope.loyalty_redeem` | Give rewards to members | Kuwapa wanachama zawadi *(existing)* |
| `om.staff.scope.loyalty_manage` | Manage reward campaigns | [SW-PENDING] |

The full per-screen copy is in §7. The i18n completeness tests (existing in both apps) will fail if a key lacks a
Swahili entry, so placeholders are mandatory, not optional.

---

## 9. User stories and acceptance criteria

| ID | Story | Acceptance (beyond §7) |
|---|---|---|
| US1 | As an owner I create a campaign from a template, preview it in both languages and submit it. | Draft at step 1; preview equals the member view; submit only after a clean validate; status `pending_approval`. |
| US2 | As a manager I prepare a campaign and hand it to the owner. | All steps work; submit hidden; server refuses submit with `owner_required`; the owner sees "Ready for you". |
| US3 | As an owner I see why FitFlex rejected my campaign and resubmit. | Reason + required changes shown; no reviewer identity; edit → resubmit → pending. |
| US4 | As an owner I change a running campaign without affecting members who joined. | Running terms unchanged until approval; members keep their version (API check). |
| US5 | As a manager I pause a campaign in an emergency; the owner or I resume it. | Reason required for the manager; FitFlex holds not resumable by the partner. |
| US6 | As an owner I add rewards when the campaign is nearly full. | Warning notice at 80%; staff can't add; total only goes up. |
| US7 | As an owner I cancel and understand what members keep. | Preview equals outcome; confirmation names numbers and dates. |
| US8 | As an owner I let a staff member manage campaigns without giving rewards at the counter. | Scopes separate; never auto-granted; parity mobile/portal. |
| US9 | As a FitFlex reviewer I approve a Pass-audience campaign only after the exposure review. | Ack + note required; recorded in audit; no payout change. |
| US10 | As a member I never see a campaign before approval, or partner costs. | Member API excludes drafts, pending and cost (spec). |
| US11 | As an owner on the mobile app only, I can do everything in US1–US8. | D-R86 parity checklist passes on Android and iOS. |

---

## 10. API and database impact assessment

| Change | Kind | Signature change? | Migration |
|---|---|---|---|
| G1 `summary` on list | additive response | no | none |
| G2 partner `decidedBy` → `decidedBySource`; history actor masking; reject/approve body fields | response + request | **yes** (partner response field removed; no consumer yet) | `LoyaltyCampaignTerms` + `requiredChanges jsonb`, `internalNote text` |
| G3 notices table + 2 read routes | new | new routes | `LoyaltyPartnerNotice` (one table) |
| G5 commitments preview | new read route | new route | none |
| G6 campaign settings | new read route | new route | none |
| G7 owner-only submit/inventory; manager pause reason | behaviour | **yes** (who may call) | none |
| G8 objective | additive field | no | `objective text` (nullable, enum check) |
| G11 Pass exposure ack | additive request; new 422 | approve body | `passExposureAck boolean`, `passExposureNote text` |
| G12 preview | new read route | new route | none |

Total: **one** migration for the terms columns (G2/G8/G11 together) and **one** for the notices table. Both are
additive, nullable or new, and roll back cleanly while unused (rollback refuses if a value is in use, like M5B). No
table, column or code path of payments, payouts, settlement, pricing, check-in or AzamPay changes.

---

## 11. Implementation roadmap (stop for founder review after each phase)

| Phase | Scope | Depends on | PR boundaries | Flags (all off by default) | Migration | Rollback | Acceptance | Automated tests | Browser UAT | Device scenarios | Complexity | Founder decisions |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **M7-1 Backend amendments** | G7 first; then G2+G8+G11 (one migration); G1, G5, G6, G12; G3 records + read API; G4 contract spec | M7-0 approval | functions PR A: G7 permissions. PR B: terms columns (G2/G8/G11). PR C: reads (G1/G5/G6/G12). PR D: notices (G3) | existing `LOYALTY_CAMPAIGNS`; new `LOYALTY_PARTNER_NOTICES` (records only) | 2 additive | revert PR; down-migrations refuse while values exist | role matrix green; partner payloads never expose reviewer id or internal notes; previews equal real outcomes | full suite on fresh `fitflex_ci_*` DB per PR + new specs | — | — | Medium | F-M7-7, F-M7-8 |
| **M7-2 Portal wizard** | S1–S15, S29 (partner) | M7-1 A, C | portal PR: shell + dashboard + wizard + preview + submit; e2e config `playwright.loyalty-campaigns.config.ts` | `NEXT_PUBLIC_LOYALTY_CAMPAIGNS` | — | flag off; revert | §7 S1–S15 acceptance | Playwright flag on/off, role matrix, Swahili layout, a11y checks | simulated browser class (desktop + tablet widths) | — | High | — |
| **M7-3 Portal lifecycle** | S16–S24 (incl. G10 staff scope) | M7-2 | portal PR | same | — | same | §7 S16–S24 | e2e incl. cancel preview = outcome; version conflicts | as above | — | Medium | — |
| **M7-4 Admin governance** | S25–S28 | M7-1 B | portal PR (admin) | same (admin side) | — | same | self-approval, Pass ack enforced | e2e admin role matrix | as above | — | Medium | — |
| **M7-5 Mobile parity** | S1–S24, S29 on mobile; G10 | M7-1; copy keys from M7-2 | mobile PR(s): wizard; lifecycle; staff scope | `LOYALTY_PARTNER_CAMPAIGNS` dart-define | — | flag off | D-R86 parity checklist (every partner operation reachable in-app) | widget tests with recording API; large text; flag on/off | Flutter web (simulated class) | Android + iPhone: create, submit, pause, cancel, notices | High | — |
| **M7-6 Integrated acceptance** | End-to-end across backend, portal, mobile, admin | M7-1..M7-5; M6f device setup | no feature code; test plan + evidence | all on in UAT only | — | — | US1–US11 pass; zero cross-gym, zero member-visible cost, zero payout code diff | full suites + contract check | full journey in browsers (simulated) | native Android (UAT app) + native iOS (when available) + Safari; D-R79 evidence classes | Medium | go/no-go |

The UAT build (#357) gains `LOYALTY_PARTNER_CAMPAIGNS` only at M7-6, and only with founder approval.

---

## 12. Testing strategy (M7)

- **Backend:**
  - one spec file per gap;
  - a generated role × route matrix (G7);
  - preview-equals-outcome property tests (G5, G12);
  - source checks that no payout, settlement or pricing module is imported (existing M2 pattern);
  - a full suite on a fresh isolated DB per PR.
- **Portal:**
  - Playwright against a real backend on an isolated DB (M6e pattern), flag on and off;
  - owner, manager, redeem-only, both-scope and admin accounts;
  - version-conflict and network-loss cases; Swahili and 200% layout; keyboard-only journey.
- **Mobile:**
  - widget tests with the recording API (pattern of `rewards_partner_test.dart`);
  - golden-free layout checks at large text; flag on/off; parity checklist test listing every operation.
- **Contract:** front-end request shapes checked against the route docs before merge; the error-code list is frozen in a
  spec.
- **UAT:**
  - browser runs are labelled "simulated browser" (D-R79);
  - device runs use the M6f UAT app and isolated backend;
  - nothing is "device-verified" without device evidence.

---

## 13. Remaining risks and founder decisions

**Risks**

- Pass-audience campaigns can raise FitFlex Pass payout exposure. M7 only adds a review gate (D-R91); measurement is
  M8.
- Partners may read the calculator as a charge. Mitigated by copy and by never storing the redemption percentage.
- The volume of Swahili copy is large, and every new string is a placeholder until native review.
- Legal campaign terms remain draft pending Tanzanian counsel.
- G2 removes a field from a partner response; safe now (no consumer), noted for the contract check.
- Vendor and trainer settlement remain manual. Rewards changes no payout. All Rewards flags are off in production.

**Decisions needed before M7-1**

| ID | Question | Recommendation |
|---|---|---|
| F-M7-7 | May `loyalty_manage` staff **withdraw** a submission the owner made? (D-R81 does not say) | Owner only: withdrawal undoes an owner decision |
| F-M7-8 | May managers **discard** a never-submitted draft (today owner only, via cancel)? | Yes for drafts never submitted; owner only after any submission |
| F-M7-9 | Should a manager's emergency pause require a reason? | Yes (3–500 characters) |
| F-M7-10 | Inventory warning threshold for notices | 80% committed (adjustable later) |
| F-M7-11 | May partners see which staff member made each change in history (names), or only "Staff"? | Names, within the gym only |
| F-M7-12 | Swahili: keep `[SW-PENDING]` placeholders (rule 11) or commission native drafts before M7-2? | Placeholders now; native review before any pilot |
