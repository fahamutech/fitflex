# Partner Monetisation · P6.1 closure record (23 Dec 2026)

Owner instruction: "P6 Conditional Acceptance, P6.1 Closure and UAT Authorization" (23 Dec 2026). Everything here is TEST, dormant, on `release-candidate` only. Nothing is on `main`, deployed or switched on anywhere. API detail is in `fitflex-functions/docs/partner-centre-api.md` (§2a, §2b, §6a, §6b, §7). The UAT pack is in `p6-1-uat/`.

## 1. Explicit billing ownership (§3)

### 1.1 Model

| Concept | Rule |
|---|---|
| Billing authority | Given only by an explicit designation: `PartnerGymBillingOwner`, set through the two-person commercial request `billing_owner_set` (maker `partner_commercial`, checker `partner_commercial_approve`; `commitmentsReviewed: true` required). A designation counts only while that person is still an open owner of the gym. |
| Payout authority | Unchanged and independent. The payout owner gets **no** billing authority. Payout routing and settlement code are untouched. |
| Attribution | `billingOwnerOfGym` (designated → payout owner → oldest owner) is unchanged. It only says whose existing plan a gym's staff read and whose account usage is recorded against. It never authorises a purchase. |
| Trainer, vendor | Their own billing account, as before. |
| Gym owner, designated | May use plan self-service, add-on order/cancel/resume/renew and overage requests. |
| Gym owner, not designated (co-owner, payout owner, oldest owner, nobody designated yet) | Refused with 409 `billed_to_another_owner` or `billing_owner_not_designated`. Keeps read-only views of their own account (invoices, payments of their own issued invoices, enquiries, usage disputes, billing details) and all operational access. |
| Gym staff, vendor staff | Never any commercial authority (403), from employment, affiliation, gym ownership or payout relationships. |
| Multi-location owner | Authorised when designated at their gyms; see open decision OD-1 below about a gym with no designation. |

Nothing is moved when a designation is set, changed or ends: subscriptions, invoices, credits, add-ons, usage obligations, arrangements and history stay on the account that holds them. Resolution is the admin workflow: Admin → Commercial → gym billing owner → maker/checker request.

### 1.2 Consumers of `billingOwnerOfGym` (inspected)

| Consumer | Use after P6.1 |
|---|---|
| `partner-plan-service.subjectOf` (staff of a gym) | Attribution only: which account's plan staff see. Unchanged. |
| `partner-plan-service.resolve` / observation (shadow) | Attribution only. Unchanged; enforcement stays off. |
| `partner-usage-service` recording | Attribution only: whose account a usage event is recorded against. Unchanged. |
| Commercial admin view of a gym's billing owner | Shows the basis (`designated`, `payout_owner`, `oldest_owner`, `no_owner_account`) so finance sees which gyms still need a decision. |
| Partner purchases (centre, add-ons, overage) | No longer use it. They use `commercialAuthorityOf` (explicit designation only). |

### 1.3 Read-only impact assessment for a future production migration

`fitflex-functions/scripts/partner-billing-ownership-impact.mjs` runs in one READ ONLY transaction and refuses any database that is not a test database unless the owner adds `--i-have-approval`. **It was not run against production; no production data was accessed.** It prints counts and gym ids only, never names, phones or e-mails:
- gyms, multi-owner gyms, gyms with and without a current designation;
- gyms where the payout owner differs from the designated owner;
- owners who would lose purchase ability, and what they still hold (subscriptions, invoices, credit entries, add-ons that are active, payment-pending or in grace, pending financial requests);
- organisation-membership owners (for `ORG_AUTHZ` enforce);
- `gymIdsNeedingDecision`.

Recommended sequence before any production enablement (owner gate): run the script with approval on a restored backup, have finance designate each gym in `gymIdsNeedingDecision` by two people, then re-run until the list is empty.

### 1.4 Tests

`specs/partner-centre.specs.mjs` (P6.1 §3 ×2: multi-owner, billing ≠ payout owner, ownership change ends authority, missing designation, staff, cross-account, operational access kept), `specs/partner-addons.specs.mjs` (gym owner designated before buying), the impact-script test, and the portal e2e (the run's gym owner is designated by two people first).

## 2. Partner response privacy (§4, O-5)

`src/shared/partner-response-contract.mjs`:
- a deny-list removes, at any depth, staff and approver ids, request, decision, arrangement, case, charge and price ids, tax policy references, evidence, review, verification, fulfilment, internal, finance and decision notes, billing-account and subject ids, provider references and transaction ids, raw payloads, callbacks, signatures, phone numbers and fingerprints;
- add-on answers are built from allow-lists (`partnerAddOnOffers`, `partnerAddOnHeld`, `partnerAddOnPreview`).

Every partner JSON route of the centre, plans, billing, add-ons, usage and provider payments passes it (`answerP` / `own(…)`). Admin routes are unchanged and keep their audit detail. The invoice PDF prints invoice, line and credit-note fields only.

Evidence: the deep-walk test reads 15 partner answers plus the preview and fails on any forbidden key at any depth. Cross-account reads are 404. Older specs that relied on `billingAccountId` in partner answers now check the database rows instead.

## 3. Standard invoice issuance (§5)

**Why issuance was manual.** In P4 only the scheduled renewal run issued invoices automatically (`issueIn` under `PARTNER_BILLING_INVOICING`). A first request from the centre and an add-on order made a **draft** that waited for finance's issue action. That was the P6 design ("draft invoice until finance issues it"): no rule yet said which charges were safe to issue without a person.

**Dormant path.** `PARTNER_BILLING_STANDARD_AUTO_ISSUE` (off; needs `PARTNER_BILLING_INVOICING`) issues the draft of a partner's own request at once only when every charge on it is standard:
- the approved price;
- outcome `charge`, reason `standard`;
- no discount, no request reference, not a replacement, pending.

It reuses the same `issueIn` controls (numbering series, tax, due date, event, audit, notice).

**What stays with a person (maker-checker unchanged).** Discounts, exemptions, commitments, held charges, negotiated arrangements, adjustments and admin-made subscriptions. Renewals already issue under `PARTNER_BILLING_INVOICING`; approved packs follow the add-on order path.

**Security re-review fix (H-1).** Auto-issue applies only to a draft this request created by itself: never a draft it joined, and only plan or add-on charges made by the same actor. See §8.

**Blockers to production use (owner gates):**
- counsel-approved invoice wording;
- the fiscal device / EFD (TRA VFD) answer, Q-37..Q-49;
- a real tax configuration;
- `PARTNER_BILLING_INVOICING` in production.

No real invoice was issued; every invoice is TEST.

## 4. Billing details journey (§6)

| State | Meaning |
|---|---|
| `not_started` | Nothing sent. |
| `pending_review` | Sent. |
| `correction_required` | Finance asked for a correction; the reason is shown to the partner. |
| `approved` | Finance accepted. |

Rules:
- A resubmission supersedes the earlier row; history is kept.
- The tax configuration offered is only from approved `PartnerTaxPolicyVersion` rows, plus "not sure". Nothing is inferred from location or GPS, and no rate is introduced.
- The reviewer must differ from the submitter.
- Approval only **files** the existing two-person `tax_jurisdiction_change` request. The first-jurisdiction and later-change controls are unchanged.
- Partners without setup keep the operational Free plan and every operational capability.

The UI is the Billing tab card on portal and mobile, plus Revenue → Billing details for finance.

## 5. Support limits and escalation (§7)

Approved TEST defaults (configurable, 1–1000; an invalid value uses the default):

| Limit | Default |
|---|---|
| Consecutive partner messages | 3 |
| Messages per enquiry | 50 |
| Open ordinary enquiries | 5 |
| Plan-change requests per day | 10 |

Escalation and abuse controls:
- Payment and invoice problems (`unrecognised_payment`, `payment_not_confirmed`, `invoice_discrepancy`) are never stopped by the ordinary limit. They have their own higher safeguard (10 open), are queued as `finance`, and lead the admin list.
- The same category about the same record while one is open answers `duplicate_enquiry` with the existing reference. Nothing is hidden or deleted.

## 6. Promotions classification (§8, AC-27 partial accepted)

| Type | Where it lives | Partner management |
|---|---|---|
| Purchased promotion | Not sold. Add-ons with billing model `promotional` are refused for sale (`addon_not_for_sale`). | None (no approved rule). |
| FitFlex-funded promotion | Commercial arrangement `discount` / `fee_exemption` by two people; the charge engine applies it. | None: FitFlex decides. The partner sees the effect on the preview and invoice. |
| Complimentary | Add-on model `complimentary`, or arrangement `plan_grant` / `feature_grant`, granted by approval. | Sees it with its end date. |
| Negotiated | Arrangement with `agreementRef`, maker-checker, `protected` when agreed. | Sees protected terms (owner only). |

**Commercial backlog (not built, needs owner rules first):**
- B-1: partner-created promotions for their own members (needs a rule and a working delivery channel; external notification delivery is off);
- B-2: paid promotion placements (needs a price, an inventory rule and counsel);
- B-3: promotion performance reporting to partners;
- B-4: promotion stacking rules (discount plus grant);
- B-5: a time-limited promotion expiry notice to partners (needs notification delivery authorisation).

## 7. P5c.1 follow-up evidence (§9)

| Item | Implementation | Test (fitflex-functions `specs/partner-provider-payments.specs.mjs`) |
|---|---|---|
| Concurrent checkout vs late case | A late callback takes the invoice lock before opening a case | `P6 F-1: a late callback that opens a case takes the invoice lock first…` (line 1112); `timeout is not a failure (P5c.1 §5)…` (464); `review H1…` (797) |
| Emergency suspension | `PARTNER_BILLING_PROVIDER_ALLOCATION_PAUSED` (feature-flags line 914): verification continues, automated allocation stops | `P6 F-2/F-4: the emergency pause stops automated allocation but keeps every verification…` (1146) |
| Fingerprint rotation and rate-limit continuity | `src/shared/partner-payment-fingerprint.mjs` (keyed HMAC, versioned keys `PARTNER_PAYMENT_FINGERPRINT_KEYS`) | `P5c.1 §7: the request fingerprint is a keyed HMAC…; rotation` (817); `P6 F-3: rotating the fingerprint key keeps the destination limit window` (1174) |
| Verified-not-allocated reconciliation | Reconciliation reports `verifiedNotAllocated {count, tzs, stale, paused}` (payment service around line 477) and the admin summary | F-2/F-4 test (1146); `reconciliation: one instance at a time…` (615) |
| Held coverage across categories | Held for: underpayment (394), no funds (436), late success after failure (449), second success (562), R-13 member-payment transaction (573), one transaction for two accounts (667), unreadable amount or id (851), amount not attested (929) | Lines as listed |
| Latest mobile payment regression | `fitflex-mobile test/partner_centre_test.dart` ("an unknown outcome is never failed", payment states, pay sheet) | Full mobile suite on this branch with mobile#371: 5164 pass, 11 skipped, 0 fail (23 Dec) |
| Compatible parent references | Parent RC fitflex#219 (`103f169`) points at functions `41ae563` / portal `7977863`. The P6/P6.1 parent PR fitflex#221 re-points after the merges. | Post-merge CI on RC |

`PARTNER_BILLING_PROVIDER_AMOUNT_ATTESTED` stays off (default). Tests that turn it on do so in the spec process only.

## 8. Independent security re-review (§10) and resolution

A read-only security-and-privacy reviewer was given the commit and the owner's requirements (not my conclusions). It found no Critical issues.

| # | Finding | Resolution |
|---|---|---|
| H-1 | Auto-issue could issue a draft the partner's charge joined (an admin draft waiting for finance) | Fixed: only a draft created by this request, with plan or add-on charges made by the same actor; joined drafts are never auto-issued. Test added. |
| H-2 | Overage request: a body field could replace the caller's account (existed since P4c; switch off) | Fixed: only the named fields are passed; the account is always the caller's. Test added. |
| M-1 | A `partner_billing` reviewer could file a jurisdiction request that normally needs `partner_commercial` | Fixed: approval files it only when the reviewer holds `partner_commercial`; otherwise it reports `commercial_maker_required` and a commercial maker files it the usual way. |
| M-2 | A second approval for the same account failed on the table constraint | Fixed: superseded rows keep their review history and the constraint allows it. Test covers a second approval. |
| M-3 | A designation at one gym authorised purchases while another of the owner's gyms has no designation | Fixed conservatively: an owner with any open gym that has no designation is refused `billing_owner_not_designated` until finance designates it (OD-1). |
| L-1 | An undesignated co-owner may submit billing details | Kept: details are information, not a purchase. Approval files nothing beyond a two-person request. Recorded for owner review. |
| L-2 | Authority checked before the purchase transaction | Accepted: ending a designation is itself two-person; recorded. |
| L-3 | Setup approval and jurisdiction filing are not atomic | Accepted: the answer says `filed:false` with the reason; a commercial maker files it the usual way. |
| L-4 | The preview says invoices are issued by finance even when auto-issue is on | Fixed: the preview says who issues it from the switch. |

**Open decision OD-1 (owner).** Should a multi-location owner designated at some gyms but not others be able to buy? P6.1 refuses (the conservative reading of "missing designation blocks"). A per-gym billing account would be a larger change.

## 9. What was not done (said plainly)

- No physical-device acceptance. The Android UAT APK workflow (`uat-rewards-apk.yml`) would need a CI change to add the partner switch: that needs owner approval (engineering rule 8). The iOS Simulator script gained an opt-in switch, but needs the owner's UAT Firebase plist to run.
- No real provider, no live AzamPay, no real invoices, no notifications sent.
- Swahili is placeholders only (`[SW-PENDING…]`); the review workbook lists every key for a native reviewer.
- Legal texts stay drafts pending Tanzanian counsel.
