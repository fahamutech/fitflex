# P7.0 — OD-1, security follow-ups and financial support escalation

Owner authorisation: "P6.1 Acceptance and P7.0 Commercial Readiness Authorization", 24 Dec 2026, §3–§5.
Code: `fitflex-functions` branch `feat/partner-p7-0-1224` (commit `a5634a3`); portal and mobile wording only. Everything is dormant behind the existing partner switches, which are all off in production.

## 1. OD-1 — multi-location purchasing authority (§3)

### 1.1 What the model allows (inspected before changing anything)

| Record | Scope | Consequence |
|---|---|---|
| `PartnerBillingAccount` | one per (subjectType, subjectId); a gym owner has one account | — |
| Subscription, plan, entitlement add-on (features / limits), arrangement, override | the **account** | A plan bought by an owner applies to that owner at every gym they act at. No column says "this gym only". |
| `gym.locations` limit | "how many gyms one owner account manages" | Confirms plans are account-wide |
| Usage event | carries `contextType` / `contextId` (the gym) | Usage **is** gym-scoped |
| Prepaid pack (`consumption_pack`, grants `{ meters }`) and overage authorisation | fund usage only | Can be limited to the gyms the account is billed for |
| `PartnerGymBillingOwner` | gym → owner, two-person | The only authority source for gyms |

### 1.2 Decision applied

- **Plans and add-ons that grant features or limits: unchanged (conservative).** They cannot be bought or changed while any open gym of that owner has no billing owner decided. To scope them to some gyms, accounts or entitlements would need a location dimension. That is a second subscription architecture, which §3 forbids. **Blocker, reported:** no location scope on accounts or entitlements.
- **Usage products: scoped purchasing allowed.** Suppose an owner is designated at gym A and gym B is still undecided. That owner may now:
  - order a prepaid usage pack that grants no feature or limit;
  - request overage cover (still a two-person request).
  `commercialAuthorityOf` answers `authorised: false, scope: { usageOnly: true, gymIds: [A] }`.
- **Usage funding follows designation.** A gym's usage is funded by an owner account only while that gym is designated to that account. Usage at gym B (attributed by the payout-owner or oldest-owner fallback) is still recorded for visibility. It is held as an `exception` allocation with reason `billing_owner_not_designated` and an `unfunded_usage` exception with `obligation: none`. It has no rating, no allowance draw and no charge. After gym B is designated, new usage is funded and the held event stays held, for finance to resolve.

How this meets each §3 condition:

| §3 condition | Met by |
|---|---|
| Billing account explicitly authorised | Designation is the only authority |
| Affected gyms unambiguous | `scope.gymIds` lists the designated gyms only |
| No undesignated gym benefits | Packs and overage fund only designated gyms' usage |
| No other account incurs an obligation | Fallback attribution never funds anything |
| Protected benefits preserved | Nothing touches subscriptions, grants or protected terms |
| No transfer of records | Nothing moves; nothing is re-attributed retroactively |

### 1.3 Tests (all pass, `specs/partner-usage-p5a.specs.mjs` "OD-1 / P7.0 §4")

| # | Check | Result |
|---|---|---|
| 1 | Owner of g1 and g2, designated at g1 only | `scope { usageOnly, gymIds:[g1] }`; g2 attribution `[o, oldest_owner]` |
| 2 | g1 usage | funded |
| 3 | g2 usage | `[['exception',3]]`, reason `billing_owner_not_designated`, no rating, exception `obligation: none, attribution: oldest_owner, gymId: g2` |
| 4 | Overage request (partner route) | 201 |
| 5 | Usage pack order | passes authority (then the catalogue's own rule applies) |
| 6 | Capacity add-on (limit `gym.staff_seats`) | 409 `billing_owner_not_designated` |
| 7 | After g2 designated | `authorised: true`; new g2 usage funded; old event still held |
| 8 | g3 designated to another owner | o's account does not fund it; attribution `designated_to_another_owner` |

### 1.4 Not done (owner decision)

The portal and the app still hide add-on ordering from a partly-designated owner. The server exposes `viewer.usagePurchasingOnly` and `sections.usagePackOrdering`. Showing pack ordering to those owners is a small UI slice (both apps, Swahili placeholders). It is **not built**: OD-1 needs no UI to be safe, and the conservative screen is correct today.

## 2. Security findings (§4)

### 2.1 L-1, L-2, L-3

| ID | Description | Risk | Treatment (recommended) | Gate |
|---|---|---|---|---|
| **L-1** | Billing setup and enquiries check `ownerOnly`, not designation (`partner-centre-service.mjs` setup and enquiry handlers). An undesignated co-owner can submit billing details and get them approved; finance's approval then files a tax-configuration (jurisdiction) request for an account that cannot buy. | Low. No money moves and no purchase is possible. The effect is wasted finance review, plus a tax configuration on an account that may never be billed. Enquiries from co-owners are useful and should stay. | Accept for UAT. Before P7.4 (voluntary paid pilot), require `billedHere` for billing-setup **submission** (not enquiries), or have finance check designation in the review checklist. | P7.4 |
| **L-2** | Purchase authority is checked before the purchase transaction (in `act`, add-on `own()` and the overage route), not re-checked under the account lock. A designation ended between the check and the commit would let one purchase through. | Low. Ending a designation is itself a two-person request, so the window is small and needs two people to act at the same moment. | Fix before P7.4: re-check `commercialAuthorityOf` inside the transaction, after the account lock. A small change with a test. | P7.4 (blocking) |
| **L-3** | Billing-setup approval and filing of the jurisdiction request are not atomic. If `createRequest` fails, the setup stays approved with `jurisdiction.filed = false`, and the API offers no retry. | Low. Nothing is charged; the partner's tax configuration is simply missing until filed. | Accept, with the manual re-file procedure (§2.4). Optional later: an admin "file now" action. | P7.4 (procedure in place) |

### 2.2 Partner response contract (allow-list review)

Method:
- The UAT checker (`scripts/uat/partner-commercial-uat-check.mjs --key-inventory=<file>`) called every partner GET route as all 18 personas and wrote key names only (mode 600, outside any repo). That gave 271 distinct keys.
- Values were inspected for the keys that could carry internal identifiers.

| Finding | Status |
|---|---|
| `includedBy[].id` / `sources[].id` on `/partner/addons` eligibility exposed the **internal arrangement / override / cohort record id** (`{source:'arrangement', id}`, `{source:'override', overrideId}`) | **Fixed.** `partnerContract` drops `id` when `source` is `arrangement`, `override` or `cohort`; `overrideId` and `cohortId` are deny-listed. Add-on sources keep the partner's own instance ids. Test: `partner-centre.specs.mjs` "P7.0 §4". |
| `appliedBy` (`fitflex_finance`), `author` (`partner`/`fitflex`), `financeRecordsChangedBy` (`fitflex_only`), `reference` (`ENQ-…`), `relatedId` (own invoice) | Safe: roles, not people; the partner's own records |
| All other keys | No staff ids, provider references, payloads, phone numbers, fingerprints or decision notes (checker forbidden-key scan, 50/50) |

**Residual risk.** Apart from add-ons, partner answers still pass through a **deny-list** plus route-built shapes. A new internal field added later would be removed only if its name is on the deny-list. Recommended treatment:
- explicit allow-list projections per partner route (centre, plans, invoices, payments, usage, enquiries, terms);
- the key-inventory run as a CI check against a committed allow-list.

This is **not built** in P7.0, to keep §4's "no unrelated refactoring". It is a gate before **P7.3** (read-only pilot: first real partners see these answers).

### 2.3 `billingOwnerOfGym` fallback cannot create an obligation (verified)

Every consumer, read in the code:

| Consumer | Effect | Can it charge or oblige? |
|---|---|---|
| `partner-usage-service` (gym usage capture: communication messages and campaigns, `contextType = gym`) | records usage against the attributed account | **Was the only path.** Now held unless the gym is designated to that account (§1.2). |
| `partner-observation-service` | shadow observation figures | No (read-only) |
| `partner-shadow-service` | shadow measurement | No |
| `partner-commercial-service` admin views | shows attribution to admins | No |
| `subjectOf` for gym staff | which plan staff read | No; staff `self = false` and cannot buy |

Conclusion: with the hold, a fallback attribution (payout owner, oldest owner, or a gym designated to someone else) **keeps visibility and holds billing**, as §4 requires.

### 2.4 L-3 manual re-file procedure

1. In the admin portal, Billing details shows the setup as approved with no jurisdiction request (`jurisdiction.filed = false`).
2. Someone with `partner_commercial` files the tax-configuration request for that account, with the same jurisdiction, through Admin → Commercial (two-person, as usual).
3. A different checker approves it.
4. Record the setup id and the request id in the enquiry or finance log.

## 3. Financial support escalation (§5)

### 3.1 Route built

- Ordinary enquiries: limit 5 open (configurable).
- Payment and invoice enquiries (`unrecognised_payment`, `payment_not_confirmed`, `invoice_discrepancy`): their own limit, 10 open (configurable). They are never blocked by the ordinary limit.
- **New (P7.0).** At the financial limit, a discrepancy that **names one of the partner's own records** (invoice, payment attempt, payment notice, add-on, subscription, usage event) with no open case is accepted as an **escalation**:
  - 201 with `escalated: true`, in the finance queue (shown first);
  - the event is marked `escalatedOverLimit`.
  The partner's own records bound it, since there is one open case per record.
- At the limit, a payment question naming **no** record is refused with `openFinancialEnquiries` (reference and id of each open case) and `escalation: 'name_the_invoice_or_payment'`. Portal and app wording now says how to report: from the invoice or payment concerned, or by adding to an open question.
- **History is preserved.** All enquiries, including closed ones, stay listed (`myEnquiries`, up to 100) and readable. Follow-ups are allowed on open cases (3 partner messages in a row, 50 per case).
- Spec: `partner-centre.specs.mjs` "P7.0 §5" (passes): the cap refusal lists cases; a named record escalates; a duplicate is still pointed to its case; another partner's record gives 404; history is readable; a follow-up is accepted.

### 3.2 Escalation procedure (FitFlex support and finance)

1. The finance queue shows escalations first, marked "escalated over limit" in the event history.
2. **Within one working day**, the finance maker (persona 16 role) reads the named record. The target is an owner decision; no service level is promised to partners yet.
3. If the escalation duplicates an open case, finance replies with the existing reference and closes the new one. The reply changes no money.
4. If it is genuine, finance acts through the usual two-person requests: record or verify payment, credit, activation retry or adjustment. Never from the enquiry itself.
5. If a partner keeps reaching the limit, support reviews the account's open cases with the partner. Closing cases is FitFlex's action, never automatic.
6. Limits are changed only by environment (`PARTNER_ENQUIRY_MAX_OPEN_FINANCIAL`, `PARTNER_ENQUIRY_MAX_OPEN`, …), recorded in the change log.

Staffing for this queue is an external dependency (register E-19).
