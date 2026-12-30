# P1 design: relationship core

Status: approved scope (founder, 2026-12-30), amended from file 02 as the founder asked. Where this file and file 02 differ, **this file wins** for P1.

## 1. What changed from the P0 design, and why

| # | P0 design | P1 design | Why |
|---|---|---|---|
| A1 | One current link per account | An account or organisation may be linked to several relationships. **One current link per gym** stays | An owner can have several real businesses and partner roles. The gym is the identity that must not be duplicated |
| A2 | "A linked gym exists" = directory draft | Directory milestones apply only to gyms that began as directory listings | A self-registered or existing partner gym was never a draft |
| A3 | One date per milestone | Each milestone has **now** and **reached before**, kept apart, or "does not apply" | Suspension must not erase history, and history must not hide a suspension |
| A4 | `converted` set by a job | A person records it; the server refuses unless every branch is activated | There is no job in P1. The rule is still the system's, not a person's opinion |
| A5 | One conversion per relationship | None, partial or full, counted per branch | One active branch must not mark a chain as converted |
| A6 | No view of unlinked gyms | Acquisition inbox, read-only, with manual create or link | Founder amendment. Nothing is created automatically |
| A7 | Short source list | Eleven named sources plus "other"; the source and its reference **cannot be changed later**. Outreach channel is stored on each activity | Original source and later channels are different facts |
| A8 | Name and area copied from the gym | A linked relationship may have no name of its own; the gym's live name and area are shown | No second copy of gym data |

## 2. Milestones per branch

All read live from existing records. Nothing here is stored. A date is shown only where one was recorded; otherwise "date not recorded".

| Milestone | Applies to | Now | Reached before |
|---|---|---|---|
| Directory draft | Directory gyms | Still an unpublished draft | Always (creation date) |
| Permission to publish | Directory gyms | The owner's effective answer is yes | Any yes recorded |
| Discovery listing published | Directory gyms | Visible now | A publish in the audit history |
| Owner engaged | All | Last answer is not a refusal | A reply recorded here, a claim, or a gym that has an owner |
| Claim submitted | Directory gyms | Waiting or approved | Any claim |
| Ownership verified | All | Claimed and undisputed, **and** (approved claim or owner KYC approved) | Approved claim or KYC approval in history |
| Onboarding completed | All | Directory gyms: all eight activation checks. Others: owner, profile, prices, KYC | Now complete, or opened through the activation checklist |
| Commercial approval | All | A staff decision exists and the gym is active | A staff activation in the audit history, or created by staff |
| Partner activated | All | Active **and** claimed **and** owner KYC approved (D4) | The gym was active and its owner's KYC was approved |
| Bookable | All | The platform's own gates, asked for a gym plan and for a FitFlex Pass visit separately | Bookable now, or a visit happened |
| First member visit | All | A valid check-in | Same (a voided visit does not count) |
| First qualifying commercial transaction | All | A confirmed member payment to the gym, or an approved live settlement | Same, with refunded payments left out of "now" |

**Self-registered gyms.** They are `active` from the first minute, before anyone checks them. The module shows this honestly: *active, owner not verified*; not activated; bookable for the gym's own plans; not open to FitFlex Pass members. No registration rule changes (D11).

**Decided 30 December 2026 (Q1).** The milestone is not revenue. It shows its basis (member payment or partner settlement), the kind of transaction and its date, and keeps four records apart: successful payment, monetized transaction, approved settlement, recognized revenue. FitFlex records no earning per payment and no recognized revenue today, so those two always say "not recorded". No amount is shown or calculated.

**Contacts (Q2).** Every contact says where the details came from, and that cannot be changed later. A "no" cannot be softened to "unknown". A person who asked us to stop cannot be added again elsewhere as "may contact". No call, visit or message can be planned when everyone at a business said no.

**Commercial approval** means the live terms a staff member set. The formal commercial case is P3.

## 3. Conversion of a relationship

- `total` = the larger of linked branches and the number of branches staff say the business has.
- **None:** no branch activated. **Partial:** some. **Full:** all of `total`.
- A gym closed for good or merged into another is not counted.
- `converted` can be recorded only when conversion is full. Linking another branch afterwards shows partial again; the recorded date stays.

## 4. Data model (five additive tables)

| Table | Purpose | Protected by the database |
|---|---|---|
| `PartnerRelationship` | One business | Valid type, stage, disposition, source; hold needs a date, decline a reason; source fields cannot change |
| `PartnerRelationshipLink` | Gym, account or organisation | Exactly one target; **one current link per gym**; a target once per relationship |
| `PartnerContact` | Business contact | Erased means no name, phone or email left |
| `PartnerActivity` | History | Append-only. Only the note can be erased. One correction per entry |
| `PartnerFollowUp` | Task with a date | Done or cancelled needs who and when |

No existing table, row, trigger or index changes. One effect on existing behaviour: a gym with a link cannot be hard-deleted, only archived. That is the existing rule for any gym with history.

## 5. Stages and closing

`identified → contacted → engaged → meeting → evaluating → agreed → converted`. One step forward needs no reason. A skip or a step back needs one. `converted` see §3; leaving it is for a manager.

| Status | Needs | Who |
|---|---|---|
| On hold | A future review date | Officer |
| Declined | One of the eight approved reasons | Officer |
| Disqualified | A written reason | Officer |
| Reopened after declined or disqualified | A reason | **Manager** |

Closing cancels the open follow-ups. Merging relationships is P2.

## 6. Permissions

| Action | `partner_relations` (officer) | `partner_relations_manage` (manager) | Super-admin | Any other scope |
|---|---|---|---|---|
| See relationships | Own and unassigned | All | All | No |
| See contacts and note text | Own | All | All | No |
| Create | Yes, becomes theirs | Yes | Yes | No |
| Take an unassigned one | Yes | Yes | Yes | No |
| Edit, log, follow up, move stage, close | Own | All | All | No |
| Link or unlink a gym | Own | All | All | No |
| Link an account or organisation | No | Yes | Yes | No |
| Assign, reopen, undo "converted", erase | No | Yes | Yes | No |
| Inbox | Yes | Yes | Yes | No |

Someone else's relationship answers `404`, the same as one that does not exist. These scopes open no gym, claim, KYC or money route, and those scopes do not open this module.

## 7. Safety

| Risk | Control |
|---|---|
| Double tap or retry | `requestId` on every create; the same id returns the same record |
| Two people edit at once | `version`; the second gets `409 version_conflict` |
| Two people link one gym at once | Row lock on the gym and the unique index; one wins, the other gets `409 gym_already_linked` |
| Same prospect added twice at once | Lock on the business name, then a duplicate check |
| Contact details leaking | Never in `AuditLog`, error messages or server logs; there is no export |
| Outside messages | None are sent. An activity only records what a person did |

## 8. Acceptance criteria (replace A1–A6 and B1–B9 of file 03 for P1)

| # | Criterion |
|---|---|
| P1-01 | A prospect can be created and worked with no listing |
| P1-02 | An existing directory gym is found in the inbox and linked; it then leaves the inbox |
| P1-03 | Two simultaneous links of one gym: exactly one succeeds |
| P1-04 | Milestones change on the next read after the gym, claim or KYC record changes |
| P1-05 | Branches of one relationship show independent milestones; conversion is partial until all are activated |
| P1-06 | A self-registered, unverified gym is never shown as verified, approved or activated |
| P1-07 | A suspended gym shows "reached before" with its date and "not now" |
| P1-08 | Activity, correction, assignment, follow-up, closing and reopening work and leave history |
| P1-09 | An officer cannot read or change a colleague's relationship, by screen or by direct API call |
| P1-10 | No contact detail or note text in audit rows, errors, logs or the audit export |
| P1-11 | Flag off: every route answers `404 feature_disabled`; the page and menu item do not exist |
| P1-12 | Existing directory, claim, activation, KYC, gate and registration tests still pass |
| P1-13 | Usable at 320 px with no sideways scrolling; English, with marked Swahili placeholders |
| P1-14 | One account can be linked to two businesses; one gym cannot |
| P1-15 | The original source cannot be changed |

## 9. Release-candidate and main (30 December 2026)

| Repo | Release-candidate | Main | Notes |
|---|---|---|---|
| Backend | `ea9fb498` | `ad359825` | P1 started here, then moved onto `c1db6fa3` |
| Portal | `ba2ea94` | `13b82f7` | P1 started here, then moved onto `a8e3a5e` |
| Mobile | `7489105` | in step | No P1 change |

**Gym demand differed between the two** when P1 began: main had "who asked" details that release-candidate lacked. P1 reads none of it, so **it was not a dependency** and P1 merged nothing. Another session has since merged [pull request 535](https://github.com/fahamutech/fitflex-functions/pull/535) into release-candidate; P1 now sits on top of it. P2 can use it to show member demand in the inbox.

## 10. P0 findings checked against tests

509 of 509 existing gym, claim, activation, KYC, gate and website-intake tests pass on unmodified release-candidate.

| P0 finding | Result |
|---|---|
| Self-registration makes a gym active before KYC | Confirmed |
| No duplicate check on self-registration | Confirmed. Unchanged by P1 (D10) |
| Claim approval does not start trading | Confirmed |
| A gym that began as a listing sells nothing until its owner's KYC is approved | Confirmed |
| One link per account is safe | **Wrong.** `User.gymIds` holds several gyms, and one person can have several partner accounts. Corrected (A1) |
| Milestone "directory draft" = a linked gym exists | **Wrong** for three of the four gym origins. Corrected (A2) |
| Audit history can date every milestone | **Partly.** Self-registration and opening by KYC write no gym audit row, so some dates are "not recorded" |
