# 5–9. Target design

Everything in this file is **PROPOSED** unless marked FACT. Table and permission names are working names.

## 1. Architecture options

| | A. Standalone workspace with secured APIs | B. Native in the admin portal | C. Hybrid: shared backend, several authorised interfaces |
|---|---|---|---|
| Where data lives | Its own store, synchronised | FitFlex database | FitFlex database |
| Duplicate risk | High: two lists to reconcile | Low | Low |
| Sign-in, permissions, audit | Must be built again | Existing | Existing |
| Personal data | A second place to protect and erase | One place | One place |
| Speed to first use | Fast (a prototype exists) | Medium | Medium; same first release as B |
| Field use on a phone | Depends on the prototype | Responsive portal | Portal now, another interface later |
| Later partner types | Each needs its own sync | Straightforward | Straightforward |
| Main weakness | Data drifts apart | Tied to one interface | Needs a clean API from day one |

**Recommendation: C.** Its first release is almost the same work as B. The difference is one rule: every business rule lives in the backend service, so a second interface adds no second copy of the logic.

**Prototype:** keep it as a design reference. If it proves better for field work, it can return later as an interface that signs people in with their own FitFlex account. It must not hold data or a shared key.

## 2. Target architecture

```
 Admin portal: Partner relationships     (later) field workspace
             └──────────────┬──────────────────────┘
                            ▼  /admin/partner-relationships/*   staff sign-in + scopes
 ┌──────────────── Partner relationships module (new) ────────────────┐
 │ Relationship · Contacts · Activities · Follow-ups                   │
 │ Commercial case: items, evidence, decisions                         │
 │ Milestones: read live from the systems below, never stored as truth │
 └───────┬──────────────────────────────────────────────▲─────────────┘
         │ links by id                                   │ reads state
         ▼                                               │
  Gym · Claims · Activation · KYC · B2B organisations · Trainers · Vendors
         │                                               │
         └────────► Reconciler (job) ────────────────────┘
                    links, timestamps, tasks, exceptions
```

Four rules:

1. **The new module never writes to `Gym`, claims, KYC or settlement tables.** To create a listing or start setup it calls the existing service, as the signed-in person, with their existing permission.
2. **Other modules do not depend on it.** With its flag off, everything works as today.
3. **Milestones are read, not copied**, so they cannot go out of step.
4. **Approved terms live where they live today.** The module holds the case for them and a reference to the result.

## 3. Unified data model

### 3.1 Tables

**`PartnerRelationship`**: one business we want to work with, or already do.

| Column | Notes |
|---|---|
| `id` | |
| `partnerType` | gym, trainer, vendor, hotel, insurer, corporate. A checked text value, so new types need little change |
| `name`, `adminRegionId`, `adminDistrictId`, `areaText` | Used until something is linked; afterwards the linked record's name is shown |
| `stage`, `disposition`, `responseStatus` | See §4 |
| `priority`, `priorityReason` | |
| `officerId` | Relationship officer (staff account) |
| `source`, `sourceRef` | field_visit, referral, website_lead, listing, registration, claim, import, existing_partner, other |
| `reviewOn`, `closeReason`, `closeNote` | On hold needs a date; closed needs a reason |
| `mergedIntoId` | Merged records are kept and point to the survivor |
| `openedAt/By`, `wonAt`, `closedAt`, `version` | `version` refuses overwriting someone else's edit |

**`PartnerRelationshipLink`**: connects a relationship to real FitFlex records.
`id`, `relationshipId`, `gymId` or `userId` or `organizationId` (exactly one), `linkedAt`, `linkedBy`, `method` (manual, automatic, created_from), `endedAt`, `endReason`.
- A partial unique index allows **one current link per gym, per account and per organisation**.
- One relationship can hold several gyms, for chains (D6).
- FACT to respect: any table with a `gymId` column automatically blocks hard deletion of that gym (`fn/src/infra/gym-references-pg.mjs:7`). That suits "preserve history": the gym is archived instead.

**`PartnerContact`**: `relationshipId`, `role`, `name`, `phone`, `email`, `preferredLanguage` (en, sw), `mayContact` (yes, no, unknown), `mayContactBasis`, `erasedAt`. No identity documents.

**`PartnerActivity`**: append-only history. `kind` (call, visit, message, email, meeting, demo, note, stage_change, assignment, link, merge, system), `at`, `by`, `contactId`, `outcome`, `responseStatus`, `note`, `fromStage`, `toStage`, `templateId`, `dedupeKey` (unique, for automatic entries). A mistake is corrected by a new entry. Note text can be erased on a data request; the fact of the activity remains.

**`PartnerFollowUp`**: `relationshipId`, `dueOn`, `kind`, `assignedTo`, `status` (open, done, cancelled), `doneActivityId`, `origin` (person, rule), `dedupeKey`.

**`PartnerOutreachTemplate`**: `key`, `partnerType`, `channel`, `language`, `body`, `status` (draft, approved, retired), `reviewedBy`, `version`. A Swahili template cannot become approved without a named native reviewer.

**`PartnerCommercialCase`**: `relationshipId`, `version`, `status` (draft, submitted, approved, returned, rejected, superseded), `proposedArrangement`, pilot dates, objectives and success criteria, `submittedBy`, `decidedBy`, `decisionNote`, `appliedRef` (which live terms resulted).

**`PartnerCommercialItem`**: one row per figure or claim. `caseId`, `topic` (existing_price, proposed_term, expected_volume, payout, revenue, contribution, risk, criterion), `label`, `value`, `unit`, `period`, **`evidenceLevel`**, `basis`, `validatedBy/At`.

**`PartnerCommercialEvidence`**: `itemId`, `kind` (price list, visit note, owner statement, FitFlex data, document), `sourceDate`, `reference`. Files go in the database, following the existing rule for claim and KYC papers.

### 3.2 Three levels of certainty

| Level | Shown as | How it is reached |
|---|---|---|
| `assumption` | "Assumption" | Default for every new figure |
| `validated` | "Validated" with source and date | At least one evidence row and a named person |
| `approved` | "Approved terms" | **Only** by an approval decision on the whole case, by someone who did not submit it |

An estimate takes the weakest level of its inputs: one assumed input makes the result an assumption. Editing an approved case creates a new version; the approved one stays readable. "Approved" still does not change live terms (§6.3).

Estimates must use the existing settlement rules and versioned rates. The module must not contain a second payout formula. Which settlement function to call is to be settled in P3 planning.

### 3.3 Six statuses kept apart

| Status | Owner | Stored in the new module? |
|---|---|---|
| Acquisition | New module (`stage`, `disposition`) | Yes |
| Directory | `Gym.listingVisibility` + owner permission | No, read |
| Claim | `GymClaim.status`, `Gym.ownershipStatus` | No, read |
| Onboarding | KYC case + activation checks | No, read |
| Commercial | Case status (proposal) and `Gym.commercialStatus` (live) | Case only |
| Operational | Partner gate, `operatingStatus`, member visits | No, read |

## 4. Lifecycle

### 4.1 Acquisition stage

| Stage | Meaning | May move to |
|---|---|---|
| `identified` | Known; not contacted | contacted, engaged |
| `contacted` | At least one outreach attempt recorded | engaged |
| `engaged` | They replied and want to hear more | meeting, evaluating |
| `meeting` | Meeting or demo booked or held | evaluating, engaged |
| `evaluating` | Terms, volumes or a pilot being worked out | agreed, engaged |
| `agreed` | They accept in principle. **Not a signed agreement** | evaluating |
| `converted` | Set by the system when the definition in D4 is met | none; reopened only by a manager |

Skipping forward is allowed with a reason. Moving back is allowed and recorded. Follow-up is not a stage: it is a task with a date, which corrects doc 27.

**Disposition:** `open`, `on_hold` (needs a review date), `declined` (needs a reason), `disqualified` (needs a reason), `merged`.
**Response:** none, no_answer, replied, call_back, interested, not_now, refused. "Refused" also sets the contact to do-not-contact.
**Decline reasons (for your confirmation, from doc 27):** price or commission; does not want an app; with a competitor; too small or seasonal; not reachable; closing or moved; trust or payment concerns; other.

### 4.2 Milestones: independent, in any order

| # | Milestone | Reached when (read live) | Needs before it |
|---|---|---|---|
| M1 | Prospect identified | A relationship exists | Nothing |
| M2 | Directory draft | A linked gym exists | Nothing |
| M3 | Listing published | `listingVisibility = published` | Owner permission (existing rule) |
| M4 | Owner contacted | An outward activity exists | Nothing |
| M5 | Meeting or demo held | A completed meeting or demo exists | Nothing |
| M6 | Claim submitted | A `GymClaim` exists | M3 (existing rule) |
| M7 | Ownership verified | An approved claim, **or** a claimed gym whose owner's KYC is approved | Nothing in the new module |
| M8 | Onboarding complete | Listing route: every activation check passes. Self-registered: owner KYC approved and profile complete | Existing rules |
| M9 | Commercial case approved | A case is `approved` | A decision by a second person |
| M10 | Pilot ready | Case approved, objectives and criteria present, M8 done | M8, M9 |
| M11 | Activated | `commercialStatus = active` **and** owner KYC approved (D4) | Existing rules |
| M12 | Live use | First valid member visit | Nothing |

A milestone that does not apply shows "Not applicable", for example a claim for a gym that registered itself. A milestone that stops being true, such as a suspended gym, shows its current state and the date first reached.

Partners exempt from KYC because they joined before enforcement will not meet D4 automatically. They show as "Active, not verified" until you decide otherwise.

### 4.3 Entry points

| Entry | Starting stage | Link made | First task |
|---|---|---|---|
| Manual prospect | identified | None, or a chosen gym | Contact the owner |
| Existing listing | identified | That gym | Contact, ask for listing permission |
| Website lead | engaged (they contacted us) | None; match suggested | Reply |
| Owner registration | engaged | Gym and owner account | Help with KYC |
| Owner claim | engaged | Gym and claimant | Support the review |
| Existing active partner | converted, or agreed if D4 is not met | Gym and owner | None, or complete KYC |

### 4.4 Transition matrix: what each outside event does

| Event | Stage | Task created | Never does |
|---|---|---|---|
| Draft created | No change | None | Create a relationship by itself |
| Listing published | No change | Invite the owner to claim | Mark as converted |
| Claim submitted | Up to `engaged` if earlier | Support the claim | Decide the claim |
| Claim needs information | No change | Help the owner answer | |
| Ownership verified | No change | Prepare the commercial case | Start setup |
| Claim rejected | No change; never closes the relationship | Officer reviews | Close or decline |
| KYC approved | No change | Check terms and readiness | |
| Commercial case approved | Up to `agreed` | Start setup (person with `gyms`) | Change live terms |
| Setup started | Up to `agreed` | Clear the checklist | |
| D4 definition met | `converted`, `wonAt` set | First-month review | |
| Gym suspended or owner left | Stays converted, flagged | Officer reviews | Reopen by itself |
| Listing merged | No change | Resolve if two relationships now meet | Merge relationships silently |
| Gym closed for good | No change | Confirm closing the relationship | |

Automatic moves only go forward and never override a person's later choice.

## 5. Next-action recommendations

Simple, visible rules, not AI. Each shows why it appeared. Examples: follow-up overdue; listing published with no claim; claim waiting for information; ownership verified with no commercial case; members asking for the gym. Thresholds are settings you provide (D13).

Location filters use `AdminArea`. Outreach templates follow the EN/SW rule: Swahili shows `[SW: pending native review]` until reviewed. The Swahili already in the canon kit and the Prospects sheet counts as draft.

## 6. API requirements

Base path `/admin/partner-relationships`. Flag `PARTNER_RELATIONSHIPS` (off): every route answers 404 `feature_disabled`.

### 6.1 New routes

| Route | Purpose | Phase |
|---|---|---|
| `GET /` · `GET /:id` | List with filters; detail with live milestones | P1 |
| `POST /` | Create; `requestId` required; 409 `possible_duplicate` with matches | P1 |
| `PATCH /:id` | Edit; `version` required | P1 |
| `POST /:id/stage` · `/disposition` · `/assign` | Checked moves, each with an activity | P1 |
| `POST /:id/activities` · `/contacts` · `/follow-ups` | Work log | P1 |
| `GET /my-follow-ups` | Due and overdue | P1 |
| `POST /:id/links` · `/links/:id/end` | Link or unlink a gym, account or organisation | P1 |
| `POST /:id/merge` | Merge two relationships; undo within the manager permission | P2 |
| `POST /:id/listing` | Calls the existing directory create, then links | P2 |
| `GET /leads` · `POST /leads/:id/convert` · `/dismiss` | Website enquiries | P2 |
| `GET|POST /templates` | Outreach templates | P2 |
| `POST /:id/cases` · `/cases/:id/submit` · `/decide` | Commercial case | P3 |
| `GET /reports/*` · `POST /export` | Funnel and audited export | P2, P5 |

Every write accepts a `requestId` and is safe to repeat. `POST /:id/listing` passes the relationship's own stable key to the directory's `requestId`, so a retry finds the same gym (FACT: ids are derived from the person and request, `gym-directory-service.mjs:492`). A retry by a different person must check for an existing link first.

### 6.2 Changes to existing behaviour (each needs its own approval)

| Change | Why | Phase |
|---|---|---|
| Duplicate check on owner registration, owner "add gym" and the admin form | G1 | P2 |
| Gym setup shows whether an approved case exists; later requires it | G3 | P4 |
| Audit rows for self-registration and KYC opening | §4.1 of 01 | P2 |

For owner registration the duplicate answer must reveal only what is already public. It must not tell a stranger about draft listings or who owns a gym. It should offer "claim this gym" and still let the owner continue, with the case flagged for staff.

### 6.3 From approved case to live terms

Approval creates a task, not a change. A person with the existing permission applies the terms in the existing screen: gym setup, partner commercial, or a B2B agreement. The module records the reference and compares approved with live terms. A difference is raised as an exception.

## 7. Automation: idempotent, recoverable, no duplicates

**Recommendation: compare state on a schedule first; add event capture only if needed.** Because milestones are read live, a late job never shows a wrong status. It only delays a link, a task or a timestamp.

**Reconciler** (every 10 minutes, plus a full pass each night):
1. Read gyms, claims and KYC cases changed since the last position, with an overlap so nothing at the boundary is missed.
2. Follow `mergedIntoGymId` to the surviving gym.
3. Find the relationship through its current link. If there is none, apply the entry rule in §4.3 or suggest a match.
4. In one transaction, write the activity, task and stage move.

| Need | Mechanism |
|---|---|
| Same change seen twice | Unique `dedupeKey`, for example `gym:<id>:published:<state time>` |
| Two servers at once | Row locks that skip locked rows, and one successful `JobRun` per slot |
| One bad record | Recorded as an `OpsException`; the rest continue |
| Job stopped for hours | The next run continues from the saved position; the nightly pass repairs gaps |
| Changes out of order | Act on current state, not on the message |
| Emergency stop | `JobControl` pause, and a separate flag `PARTNER_RELATIONSHIPS_SYNC` |
| Safe start | Report-only mode first: lists what it would do |

`Gym.stateChangedAt` and audit rows supply times where they exist. Where the original time was never recorded, the module shows "first seen on", not an invented date.

**If faster reaction is needed later:** copy the `PartnerUsageOutbox` pattern, where database triggers write to a dedicated outbox. It catches every writer, including paths with no audit row. It adds triggers to `Gym`, so it is a separate decision. Do not reuse `OutboxEvent` (01 §4.2).

## 8. Roles and permissions

New scopes: `partner_relations`, `partner_relations_manage`, `partner_case_prepare`, `partner_case_approve`. The last joins the list only a super-admin can grant.

| Action | Relationship officer | Manager | Case preparer | Case approver | Directory staff | `gyms` admin |
|---|---|---|---|---|---|---|
| Scope | `partner_relations` | `partner_relations_manage` | `partner_case_prepare` | `partner_case_approve` | `directory` / `directory_manage` | `gyms` |
| See relationships | Own and unassigned | All | Linked to a case | Linked to a case | No | Milestones only |
| See contact details | Own | All | No | No | No | No |
| Create, log, follow up | Yes | Yes | No | No | No | No |
| Move stage | Own | All | No | No | No | No |
| Assign, merge, reopen, export | No | Yes | No | No | No | No |
| Create a listing | Needs `directory` too | Needs `directory` too | No | No | Yes, as today | As today |
| Decide a claim | No | No | No | No | `directory_manage`, as today | No |
| Prepare a case, see figures | No | Read | Yes | Read | No | Read approved terms |
| Approve a case | No | No | No | Yes, never their own | No | No |
| Apply live terms, activate | No | No | No | No | No | Yes, as today |

Super-admin can do all of this except approve a case they submitted. Every write is audited with ids and field names, **without** contact details or note text. Exports leave out contact details unless chosen, and are audited. The database, not only the service, refuses an approver who is also the submitter.

Permissions do not include each other: for example, moving a relationship to `agreed` never lets someone start a gym's setup.

## 9. Screens (outline for the later design stage)

Portal group "People", next to Gyms and Gym directory. Working name **Partner relationships**, to avoid confusion with "Growth & acquisition".
1. My follow-ups (default for officers). 2. List and board with partner type, region, district, officer, stage and priority. 3. Detail: summary, milestones, history, contacts, commercial case. 4. Website enquiries. 5. Templates. 6. Reports.
Existing FitFlex design system only; usable at phone width; English with marked Swahili placeholders.
