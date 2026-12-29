# 10–13. Migration, roadmap, risks and acceptance

## 1. Migration and duplicate prevention

### 1.1 Principles

Additive tables only. No existing column changes meaning. No gym is created by a migration. Every import has a preview, a run id and an undo, as the directory import already does.

### 1.2 Preventing duplicate relationships

| Layer | Rule |
|---|---|
| Database | One current link per gym, account and organisation |
| On create | Compare with open **and closed** relationships: linked gym, normalised phone, same name in the same area |
| Against the directory | Run the existing gym match, so staff pick the listing instead of retyping it |
| Closed match | Offer to reopen, which keeps the history |
| Person's answer | "Not the same" is remembered |
| Repeated send | `requestId` |
| Nightly | List likely duplicates that slipped through |

A shared phone is a warning, not proof: one owner may have several gyms, and a manager may use one number for several businesses.

### 1.3 Preventing duplicate gyms

1. Existing directory checks stay as they are.
2. Add the check to the three other doors (D10).
3. For duplicates already present: a supervisor merges the unclaimed listing into the partner gym with the existing merge. The relationship follows. If the listing was already claimed, merge refuses, and a person must resolve ownership first.

### 1.4 Loading existing prospects

Sources in order: Prospects sheet (20 gyms, 14 other leads), the prototype (**not yet seen**), website leads, existing listings, existing partners.

| Sheet column | Goes to |
|---|---|
| Gym, Area, Address | Name and area; matched to the directory |
| Priority, Fit score, Score reasons | Priority and its reason. Scores are assumptions |
| Status: New, Drafted | `identified` |
| Status: Contacted | `contacted` |
| Status: Visit booked | `meeting` |
| Status: Applied | `engaged` + link, if a registration or claim is found |
| Status: Live | Not trusted; checked against D4 |
| Status: Not now | `on_hold` with a date |
| Next step, Next date | Follow-up |
| Tier guess, published prices | Commercial items marked **assumption** |
| Public phone, Instagram, website | Contact, "may contact" unknown |
| Drafts tab | Templates in draft; Swahili pending review |
| Other leads tab | Relationships by partner type; unclear ones checked by a person first |

Procedure: export → match → preview → person resolves conflicts → import on the test database → compare counts → import live on your go-ahead → make the old source read-only. A past "send on" date is not evidence that a message was sent.

**Existing gyms:** test gyms must not be loaded as real relationships. You decide which are genuine before backfill.

### 1.5 Rolling back

Turn the flag off: all screens and routes disappear and nothing else changes, because no other module depends on it. Tables stay until you decide to remove them.

## 2. Phased roadmap

No dates or effort are given: they depend on your decisions and on the prototype. Each phase ends with a stop for approval, is built from release-candidate, and stays dormant.

| Phase | Contents | Needs first | Stop point |
|---|---|---|---|
| **P0** | This pack | None | **Now** |
| **P1 Relationship core** | Relationships, contacts, history, follow-ups, manual links, live milestones, officer and manager permissions, portal screens. Gyms only in the screens; all types in the model | D1–D6, D8; prototype seen; G7 resolved | You try it with invented data |
| **P2 Entry points and duplicates** | Website enquiries, import, create listing from a prospect, merge, templates, duplicate check at registration, basic funnel | P1; D10, D14; D7 before real contacts | Preview of the real import |
| **P3 Commercial cases** | Items with certainty levels, evidence, estimates, pilot criteria, two-person approval | P1; D8, D13 | You approve one trial case |
| **P4 Automation and terms link** | Reconciler in report-only, then live; next actions; approved-versus-live check; setup warning, then requirement | P2, P3; D9 | You review the report-only results |
| **P5 Other partner types and performance** | Trainers, vendors, corporates; hotels and insurers after D12; expected versus actual use | P4; D12 | Per type |

**If you want value sooner:** P1 plus the website enquiries part of P2 is the smallest useful release. It gives every prospect an owner, a history and a next date.

P3 can run alongside P2. The registration duplicate check can ship alone, earlier, because the risk exists today.

## 3. Risk and dependency register

### Risks

| # | Risk | Likelihood | Impact | Response |
|---|---|---|---|---|
| R1 | A second list of gyms grows outside FitFlex | High if the prototype keeps its data | High | Option C; old sources read-only after import |
| R2 | Listed gym and self-registered gym become two records | High: no check today | High | D10; nightly report; merge runbook |
| R3 | "Active" is reported as success | High | High | D4 definition; show both figures |
| R4 | An assumption is presented as an approved term | Medium | High | Certainty level on each figure; second-person approval |
| R5 | Approved and live terms differ | Medium | High | Compare and raise an exception; D9 |
| R6 | Contact details held without a proper basis | Medium | High | D7 and counsel; small data set; erasable notes |
| R7 | Unwanted or repeated outreach | Medium | Medium | Do-not-contact; record-only first |
| R8 | Personal data ends in the permanent audit log | Medium | High | Ids and field names only; tested |
| R9 | Automation makes wrong moves | Medium | Medium | Forward only; report-only first; pause switch |
| R10 | Existing directory, claim or onboarding breaks | Low if rules are kept | High | Module only reads; existing specs must stay green |
| R11 | Outreach promises unratified terms or unreviewed Swahili | Medium | High | Approved templates only; D13 |
| R12 | Staff do not record activities | Medium | High | Fast entry on a phone; follow-up list as the start page |
| R13 | Scope grows into a full CRM | High | Medium | Phase stops; no email sync, call recording or AI scoring in P1–P4 |
| R14 | Test data distorts results | High today | Medium | Genuine partners chosen before backfill |

Likelihood and impact are judgements, not measurements.

### Dependencies

| # | Dependency | Owner | Needed for |
|---|---|---|---|
| X1 | Prototype link or file | You | P1 design |
| X2 | Decisions D1–D14 | You | As listed in 00 |
| X3 | Directory, claims and activation switched on | You | M3, M6, M7, M11 for listed gyms |
| X4 | Gym demand changes brought from `main` to release-candidate | Engineering, with your go-ahead | P1 branch |
| X5 | Website intake switched on and the website sending to it (NOT CHECKED) | You, engineering | P2 leads |
| X6 | Counsel: contact basis, retention, partner agreements | Tanzanian counsel | Real contacts; signed terms |
| X7 | Native Swahili reviewer | You | Templates, screens |
| X8 | Partnership answers PE-1 to PE-8 | You, business owners | P5; one queue, not two |
| X9 | Ratified founding-partner offer | You | P3 |
| X10 | Pilot figures and success criteria | You | P3 |

## 4. Acceptance criteria for later phases

**All phases**
- A1. With the flag off, every route answers 404 and nothing appears; existing specs pass unchanged.
- A2. No write to `Gym`, claim, KYC or settlement tables except through the existing services with the person's existing permission.
- A3. Every permission is tested both ways, including direct API calls.
- A4. No contact detail or note text appears in `AuditLog`, logs or error messages.
- A5. English and marked Swahili placeholders; works at 320 px; keyboard and screen-reader checks pass.
- A6. Backend tests run only on the isolated CI database; migrations are tested up and down.

**P1**
- B1. A prospect can be created, assigned, contacted, followed up and closed without a listing.
- B2. Linking a gym shows its directory, claim, onboarding and live state without storing them; changing the gym changes the display.
- B3. A gym cannot be in two current relationships, even with two requests at once.
- B4. The same `requestId` sent twice creates one relationship.
- B5. On hold without a date, or declined without a reason, is refused.
- B6. A stage change never changes any gym, claim or commercial status.
- B7. A self-registered gym without KYC approval is not shown as activated.
- B8. An officer cannot read another officer's contacts.
- B9. All 12 milestones show the right state for each of the six entry points.

**P2**
- C1. A website enquiry converts once; a second attempt opens the same relationship.
- C2. Import preview equals the result; running it twice adds nothing; undo removes only what it added and nobody has since changed.
- C3. After a listing is merged, its relationship shows the surviving gym. If both had relationships, staff are asked, and no history is lost.
- C4. Registering a gym that matches a published listing offers the claim route, and reveals nothing about drafts or owners.
- C5. An unreviewed Swahili template cannot be marked approved.

**P3**
- D1. Every figure shows its level; an estimate with one assumed input is labelled an assumption.
- D2. "Validated" without evidence is refused.
- D3. The submitter cannot approve, in the service or directly in the database.
- D4. Approval changes no live price, rate or payout.
- D5. An approved version cannot be edited; a change creates a new version with full history.
- D6. Payout estimates match the settlement engine for the same inputs.

**P4**
- E1. Running the reconciler twice changes nothing the second time.
- E2. After a simulated outage, all missed changes are caught up without duplicates.
- E3. One failing record raises one exception, and the rest are processed.
- E4. Direct database-level changes to a gym with no audit row are still detected.
- E5. A claim rejection never closes a relationship.
- E6. A difference between approved and live terms is raised once, not on every run.
- E7. The setup requirement can be turned back to a warning without a deploy.

**P5**
- F1. Each partner type links to its real account model and needs no copy of it.
- F2. Expected and actual use appear side by side with period and source; missing data shows "No data", not zero.
- F3. Members are never identifiable in partner performance views.

## 5. What this discovery did not verify

- The prototype: not found.
- Live flag values, live data and the website's current form destination.
- Behaviour in a running app. Findings come from reading code; no tests or builds were run.
- Portal deployment switch values: the query returned nothing.
- Legal position on contacting businesses and keeping contact details.
