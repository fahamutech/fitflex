# 2–4. Current state, reuse matrix and gaps

## 1. System map (FACT)

```
 Website forms ──► WebsiteLead (no reader)            Mobile app (owner)      Portal (admin / owner)
                                                           │                        │
                                                           ▼                        ▼
 ┌──────────────────────────── fitflex-functions (Node, Postgres) ───────────────────────────┐
 │ Directory ─ Claims ─ Activation ─ Demand ─ Import      Owner registration   Admin gym form │
 │        └────────┴────────┴──────────┴───────┴───────────────┬──────┴───────────────┘       │
 │                                                       one "Gym" table                       │
 │        Partner KYC      Partner commercial (plans)      B2B organisations     Settlements   │
 │                                 AuditLog (append-only)                                      │
 └─────────────────────────────────────────────────────────────────────────────────────────────┘
```

The mobile app has owner registration and directory browsing for members. It has no prospect or gym-claim screens that we could find. Claims are handled in the portal (`po/src/components/gym-claims/`).

## 2. The gym record and its states (FACT)

One `Gym` table holds listings and partner gyms. The state columns come from `fn/db/migrations/20270227090000-gym-directory-m1-state.cjs`, with rules in `fn/src/shared/gym-state.mjs`.

| Column | Values |
|---|---|
| `ownershipStatus` | unclaimed, claim_pending, claimed, disputed |
| `commercialStatus` | none, onboarding, active, suspended |
| `listingVisibility` | draft, published, unlisted |
| `operatingStatus` | open, temporarily_closed, permanently_closed |
| `listingOrigin` | legacy, partner_signup, admin_partner, directory |

A database trigger derives the older `Gym.status`, and CHECK constraints refuse contradictions. A "directory-only" record is one with no commercial status and no prices.

## 3. How a gym travels today

### 3.1 Three doors, three behaviours (FACT)

| Door | Code | Starting state | Duplicate check |
|---|---|---|---|
| Directory Quick Add | `fn/src/services/gym-directory-service.mjs:487` | draft, unclaimed, not commercial | Yes (`:445`), and `requestId` makes repeats safe |
| Directory file import | `fn/src/services/gym-import-service.mjs` | drafts only | Yes, stricter |
| Owner registers or adds a gym | `fn/src/services/owner-gym-service.mjs:100`, `:220` | **active, published, claimed** | **None** |
| Admin gym form | `fn/src/services/gym-service.mjs:273` | from the form, active by default, no owner | **None** |

`newGymStatus` returns `'active'` for every self-registered gym (`owner-gym-service.mjs:63`). The comment beside it explains the intent: active at once, shown as not verified, and closed to FitFlex Pass check-ins until KYC. `fn/src/services/partner-gate.mjs` applies that gate, with an exemption for partners created before enforcement began and an off switch (`KYC_ENFORCEMENT`).

### 3.2 Directory listing to partner (FACT)

1. **Draft** created. Audit action `gym_directory_record_created` (`gym-directory-service.mjs:517`).
2. **Owner permission** recorded: granted, declined or withdrawn, with who said it and how (`:475`, audit at `:477`).
3. **Published** if eligible (`:562`). With the default setting the only accepted basis is the owner's permission (`fn/src/shared/feature-flags.mjs`, `directoryPublicationBases`; owner decision of 14 December).
4. **Claim** submitted (`fn/src/services/gym-claim-service.mjs:130`). Only possible if published, unowned and permission is `granted` (`:85`).
5. **Decision** (`:342`). Approval (`:313`) needs a site visit, or an accepted document plus a call to the listed phone. It links the owner and sets `claimed`. **It does not make the gym a partner.** Other open claims are rejected automatically.
6. **Setup started** (`fn/src/services/gym-activation-service.mjs:167`): one admin with `gyms` enters tier, commission and rates.
7. **Activated** (`:176`) only when eight checks pass: owner, open, profile, prices, site visit, tier, agreements, KYC (`:53`).

Activation covers gyms that began as listings, and suspended partners flagged for owner review (`:46`). A self-registered gym never passes through it.

### 3.3 KYC (FACT)

`fn/src/services/partner-kyc-service.mjs` holds cases for gym owner, trainer, vendor and corporate, with documents, people, payout accounts, checks and agreements. Status moves through `moveCase` (`:775`) and each move writes a `PartnerKycEvent`. Approving an owner opens their waiting gyms (`:748`), except gyms handled by the activation checklist.

## 4. Events, jobs, permissions and audit

### 4.1 What can trigger automation (FACT)

There is **no event bus for gyms**. What exists is a mix of saved state, audit rows and direct function calls.

| Moment | Best existing signal | Same transaction as the change? |
|---|---|---|
| Listing created | `gym_directory_record_created` | **No.** The gym is inserted first (`gym-directory-service.mjs:505`), the audit row follows (`:517`) |
| Listing published or unpublished | `gym_directory_published` / `_unpublished` (`:562`) | Yes |
| Published by the state route | `gym_state_changed` (`fn/src/services/gym-state-service.mjs:160`) | No, written after |
| Claim submitted | `gym_claim_submitted` (`gym-claim-service.mjs:150`) | Yes |
| Ownership verified / rejected | `gym_claim_approved` (`:331`), `gym_claim_rejected` (`:332` and in `decide`) | Yes |
| Setup started / activated | `gym_setup_started` (`gym-activation-service.mjs:173`), `gym_activated` (`:184`) | Yes |
| KYC decided | `PartnerKycEvent` `status_changed` | No, sequential writes |
| Gym opened by KYC | `commercialStatusReason = kyc_approved` | **No audit row on the gym in this path** (`partner-kyc-service.mjs:756`) |
| Self-registered gym created | A `Gym` row with origin `partner_signup` | **No audit row in `registerOwner`** |
| Last owner leaves | `gym_suspended_last_owner_left` (`fn/src/bootstrap/gym-ownership-hooks.mjs:48`) | No; a failed sync is only logged (`:57`) |

Consequence: **audit rows alone would miss real changes.** Synchronisation has to compare saved state.

### 4.2 Reusable infrastructure (FACT)

- `OutboxEvent` (`fn/db/migrations/20270110090600-integration-platform.cjs:60`, helper `fn/src/infra/event-store-pg.mjs:243`). It serves the events module: its single dispatcher marks every row published, including rows that are not about events (`fn/src/services/events-webhook-service.mjs:483`), and old rows are deleted (`:663`). **It cannot simply be shared by a second consumer.**
- `PartnerUsageOutbox` (`20270305120000-partner-usage-p5a.cjs:203`): a better pattern. Database triggers capture changes, with a unique key per source, id and state, plus attempts and retry time.
- `JobRun`, `JobControl`, `OpsException` (`20261125090000-b2b-automation.cjs`): once-per-slot runs, pausing, and one live exception per problem.

### 4.3 Permissions and audit (FACT)

Portal staff hold named scopes (`fn/src/services/portal-user-service.mjs`, `PORTAL_ACL_SCOPES`); some approver scopes can only be granted by a super-admin (`SUPER_ADMIN_GRANT_ONLY_SCOPES`). Relevant today: `directory`, `directory_manage`, `gyms`, `kyc`, `approvals`, `partner_plans`, `partner_commercial`, `partner_commercial_approve`, `b2b`, `analytics`, `growth`. **There is no prospect, sales or outreach scope.**

`AuditLog` refuses update, delete and truncate in the database (`20270202090000-audit-log-append-only.cjs`), with a narrow exception for removing personal data on account erasure. Contact details and meeting notes must therefore not be written into it.

## 5. Capability reuse matrix

| Capability needed | Exists today | Use |
|---|---|---|
| Gym identity | `Gym.id` for listings and partners | **Reuse as is** |
| Listing without partnership | Directory service, Quick Add, import, photos, map | **Reuse as is** |
| Gym duplicate matching | `duplicateReason`, `duplicateFinder` (`fn/src/shared/gym-directory-rules.mjs:230`) | **Reuse the rules**, extend to prospects |
| Merge and undo | `merge` (`gym-directory-service.mjs:658`), `mergedIntoGymId` | **Reuse**; prospects follow the pointer |
| Owner's permission to be listed | `GymPublicationPermission` | **Reuse**; not the same as consent to be contacted |
| Claims and ownership checks | Gym claims service | **Reuse as is** |
| Onboarding, KYC, agreements | Partner KYC and activation | **Reuse as is**, read status |
| Regions, districts, wards | `AdminArea` | **Reuse** for filters |
| Inbound enquiries | `WebsiteLead` | **Reuse as the inbound feed**; add a reader |
| Member demand for a gym | `GymRequest` | **Reuse** as a priority signal; see drift, §7 |
| Two-person approval | `PartnerCommercialRequest`; own request refused (`fn/src/services/partner-commercial-service.mjs:1110`) | **Reuse the pattern**, not the table: it needs an existing billing account or cohort |
| Plan, discount and exemption terms | `PartnerCommercialArrangement` | **Reuse** as a destination once a partner has an account |
| Gym payout terms | `Gym` commission and rates, `GymRateCard` (versioned, with `approvedBy`) | **Reuse** as the live terms |
| Corporate and insurer accounts | `B2BOrganization` (types include employer, insurer, bank), `B2BCommercialAgreement` | **Reuse** as the destination |
| Trainer and vendor accounts | KYC cases and their own modules | **Reuse** as the destination |
| Jobs, retries, exceptions | `JobRun`, `JobControl`, `OpsException` | **Reuse** |
| Performance | Check-ins, per-gym analytics (`fn/src/services/analytics-service.mjs:255`), settlements | **Reuse, read only** |
| Portal shell, permission menu, tables | `po/src/components/Shell.tsx`, shared components | **Reuse** |
| Outreach templates | Canon outreach kit (English, unreviewed Swahili) and the Prospects sheet drafts | **Content only**; no table found |
| "Growth" and "acquisition" module | App-install and member acquisition (`/admin/growth`) | **Do not reuse or extend.** Different subject; avoid the names |

## 6. Functionality and gaps by milestone

| # | Milestone | Status | Gap |
|---|---|---|---|
| 1 | Prospect identified | **Missing** | No record, owner, source or priority |
| 2 | Directory draft | Built, flagged | No link to a prospect |
| 3 | Listing published | Built, flagged | Needs owner permission first |
| 4 | Outreach | **Missing** | No history, response, template or follow-up |
| 5 | Meeting or demo | **Missing** | No meeting record |
| 6 | Owner claim | Built, flagged | Does not tell the relationship officer |
| 7 | Ownership verified | Built, flagged | One supervisor decides alone |
| 8 | Registration and onboarding | Built | Self-registration has no duplicate check or link to a prospect |
| 9 | Commercial validation | **Missing** | No assumptions, evidence, estimate or approval; terms typed in directly |
| 10 | Pilot readiness | **Partial** | Cohort kind `pilot` exists for plans only; no objectives or criteria |
| 11 | Activation | Built for listings | Self-registered gyms bypass it |
| 12 | Live use and performance | **Partial** | Data exists; no per-partner comparison with what was expected |

**Other partner types**

| Type | Account model today | Gap |
|---|---|---|
| Trainer | KYC type, own module, statements | No relationship record |
| Vendor | KYC type, own module, statements | No relationship record |
| Corporate | KYC type, corporate account, B2B organisation | No pre-contract record |
| Insurer | B2B organisation type `insurer` | Offer undecided (PE-5) |
| Hotel | **No dedicated type found** | May be a gym (hotel gym), an organisation, or both (PE-4) |

## 7. Problems found while reading

| # | Finding | Effect | Suggested handling |
|---|---|---|---|
| G1 | No duplicate check on owner registration or the admin form | Two records for one gym | D10 |
| G2 | Self-registered gyms are active and published at once | "Active" overstates conversion | D4, D11 |
| G3 | Gym terms are set by one person; code default commission is 12 | No evidence trail for terms | D9 |
| G4 | `WebsiteLead` has no reader | Enquiries can go unanswered in FitFlex; an alert is attempted when a form arrives | P1 or P2 |
| G5 | Two duplicate checks at the same moment can both pass; the check is not in the insert transaction (`gym-directory-service.mjs:500`) | Rare duplicate drafts | Nightly duplicate report |
| G6 | A listing can be merged away only while unclaimed | A claimed duplicate needs manual handling | Runbook |
| G7 | `main` and release-candidate differ on gym demand. `main` lets directory staff see who asked for a gym; release-candidate has not received that | Building from release-candidate would use the older rule | Bring those commits to release-candidate before P1 |
| G8 | Outreach drafts tell gyms to apply in the app | For a gym we already list, that creates a second record (G1) | Send listed gyms to the claim route once claims are live |
