# P1 closure: relationship core

30 December 2026, updated the same day after the founder's conditional technical acceptance. **Built and tested, not merged, not deployed, all switches off.** It waits for the founder's UAT on real phones: [06-p1-founder-uat.md](06-p1-founder-uat.md).

| Deliverable asked for | Where |
|---|---|
| 1. Updated architecture and data model | §1, and [04-p1-design.md](04-p1-design.md) §1–5 |
| 2. Migration inventory | §2 |
| 3. API specifications | `docs/partner-relationships.md` in the backend pull request |
| 4. Role and permission matrix | [04-p1-design.md](04-p1-design.md) §6 |
| 5. Implementation summary | §3 |
| 6. Pull requests | §4 |
| 7. Automated test and regression results | §5 |
| 8. UAT scenarios and expected results | §6 |
| 9. Screenshots | §7 |
| 10. Feature-flag inventory | §8 |
| 11. Known limitations and remaining risks | §9 |
| 12. Recommended P2 scope | §10 |

## 1. Architecture

```
Admin portal  /admin/partner-relationships
      │  (partner_relations · partner_relations_manage)
Backend  /admin/partner-relationships/*          PARTNER_RELATIONSHIPS
      ├─ relationship service ── writes ──► 5 new tables + AuditLog (ids and codes only)
      └─ lifecycle service ──── reads ───► Gym · GymClaim · PartnerKycCase · AuditLog · Checkin
                                            PaymentRequest · Refund · GymSettlement
                                            and asks the existing gym gate and partner gate
```

- Gym facts have one home, the existing tables. A relationship holds a link, never a copy.
- Nothing runs in the background. Nothing is sent.
- The mobile app is unchanged.

## 2. Migration inventory

| Migration | Adds | Changes to existing tables | Tested |
|---|---|---|---|
| `20270519090000-partner-relationships.cjs` | `PartnerRelationship`, `PartnerRelationshipLink`, `PartnerContact`, `PartnerActivity`, `PartnerFollowUp`, two trigger functions | None | Up, down, up again on a separate test database |

Going back drops the five tables **and what staff wrote in them**. To stop using the module, switch the flag off instead; the records stay.

## 3. What was built

| Authorised item | Where |
|---|---|
| 1–5. The five records | Migration, `partner-relationship-service.mjs` |
| 6. Create, edit, assign, close, reopen | Same; detail screen |
| 7. Acquisition inbox and manual link | `GET /inbox`; Inbox tab. Five groups: owner claims, registered by the owner, published listings, directory drafts, existing partners |
| 8. Read-only milestones | `partner-lifecycle-service.mjs`; twelve per gym |
| 9. List, board, detail | Portal |
| 10. Search and filters | Region, district, stage, priority, officer, and also status, kind, last answer |
| 11. My follow-ups, overdue | Follow-ups tab, the first thing staff see |
| 12. Append-only history with correction | Database trigger; "Correct" on each entry |
| 13. Officer and manager access | Two new permissions, given to nobody |
| 14. Flags, repeat-safe saves, two-people-at-once, audit | See 04 §7 |

**The functional reference.** The prototype could not be opened (unpublished), so its list of functions was used. In P1: prospect list and profiles, Kanban, outreach history, follow-up queue. Not in P1 by your scope: commercial comparison and TZS assumptions (P3), outreach templates (P2). The dashboard is counts on the inbox, board and follow-ups; charts are P2.

**Endpoint signatures:** 23 new routes, none changed. **Pricing, payouts, check-in and sign-in:** untouched.

## 4. Pull requests

All target `release-candidate`. None is merged.

| Repository | Pull request |
|---|---|
| Backend | https://github.com/fahamutech/fitflex-functions/pull/540 |
| Portal | https://github.com/fahamutech/fitflex-portal/pull/417 |
| Documentation (this pack) | https://github.com/fahamutech/fitflex/pull/232 |

Order: backend, then portal. The portal's browser tests need the backend branch, which has the same name so that CI picks it up.

## 5. Test results on the final combined code

Base: release-candidate functions `ccd29595`, portal `7d38496`, parent `818bf94`. No newer commit existed when this was run.

| Check | Result |
|---|---|
| Full backend regression, all 462 spec files, in four parts on four fresh databases | 5,791 tests: **5,790 passed, 0 failed**, 1 skipped (a load test that runs only on request, skipped before too). Every file reported |
| P1 tests within it | 26 of 26, plus 3 for the UAT set-up |
| Migration | Up, down, up: the schema is identical. Going down removes only what it added |
| Browser suite, switch on (real backend; computer and three phone sizes) | **96 passed**, 0 failed. The 4 switch-off tests are skipped here |
| Browser suite, switch off | **4 passed**, 0 failed |
| Twelve UAT journeys on the HTTPS phone stack, emulated iPhone 13 | **12 of 12** |
| Portal build, switch on and off | Both build |

After the backend regression, one line of a UAT-only script and its test changed (P-1 in file 06). The UAT tool tests were run again: 25 of 25.

**One run was thrown away.** The first regression attempt left out `KYC_ENFORCEMENT=off`, which CI sets, so 16 tests failed on verification checks. With CI's settings none fails.

**Keyboard and accessibility.** Tested with the keyboard alone: reach and open "Add", focus stays in the dialog, Escape closes it and focus returns, arrow keys move between tabs, a gym's milestones open and close. Every control has a name and each page one main heading. **Not done:** a screen reader (VoiceOver, TalkBack), a contrast tool, 200% text. Tabs and filter buttons are 36 px tall. No accessibility tool is installed and none was added.

| Criterion | Backend test | Browser test |
|---|---|---|
| P1-01 Prospect without a listing | PR-01 | A business with no listing |
| P1-02 Find and link a directory gym | PR-02 | Inbox |
| P1-03 No duplicate link, also at the same moment | PR-03 | Inbox |
| P1-04 Milestones follow the records | PR-04 | The milestones follow a listing |
| P1-05 Independent branches | PR-05 | Two branches |
| P1-06 Self-registered, unverified | PR-06 | Inbox |
| P1-07 History and suspension | PR-07 | Two branches |
| P1-08 Work, assign, close, reopen | PR-08a to d | Correcting; the manager; follow-ups |
| P1-09 Access by screen and API | PR-09a to c | Who sees what |
| P1-10 No leaks | PR-10 | n/a |
| P1-11 Flag off | PR-11 | Flag off |
| P1-12 Existing behaviour | Full regression, PR-S1 | Existing gym directory suite |
| P1-13 Phones and Swahili placeholders | n/a | Phone suite, three sizes |
| P1-14 One account, two businesses | PR-14 | n/a |
| P1-15 Source fixed | PR-15 | n/a |
| Q1 Payment, settlement and revenue kept apart | PR-V1, PR-V2 | The first transaction |
| Q2 Contact source, do-not-contact | PR-C2 | Contacts |

**What the tests caught, now fixed:** an existing safety test requires every new reader of payment records to use the shared "member payments only" rule. The first version of the transaction milestone had its own.

## 6. UAT

The checklist, accounts, made-up records, reset steps and defect register are in [06-p1-founder-uat.md](06-p1-founder-uat.md). It replaces the earlier list here.

## 7. Screenshots

In [p1-screenshots/](p1-screenshots/). Made-up businesses, test database.

| Journey | Picture |
|---|---|
| Add a business that is not on FitFlex | [01-add-business](p1-screenshots/p1-01-add-business.png) |
| Record a call and its answer | [02-record-activity](p1-screenshots/p1-02-record-activity.png) |
| A relationship with no gym linked | [03-relationship](p1-screenshots/p1-03-relationship.png) |
| Inbox: gyms nobody follows | [04-inbox](p1-screenshots/p1-04-inbox.png) |
| A self-registered gym, shown as it is | [05-self-registered-gym](p1-screenshots/p1-05-self-registered-gym.png) |
| Two branches, each with its own milestones | [06-two-branches](p1-screenshots/p1-06-two-branches.png) |
| One branch suspended: what was, and what is now | [07-suspended-branch](p1-screenshots/p1-07-suspended-branch.png) |
| List with filters | [08-list](p1-screenshots/p1-08-list.png) |
| Board | [09-board](p1-screenshots/p1-09-board.png) |
| Follow-ups, overdue | [10-follow-ups](p1-screenshots/p1-10-follow-ups.png) |
| Unassigned: no contacts until someone takes it | [11-unassigned](p1-screenshots/p1-11-unassigned.png) |
| Same name and region: asked first | [12-possible-duplicate](p1-screenshots/p1-12-possible-duplicate.png) |
| Phone (320 px): follow-ups | [20-work-small](p1-screenshots/p1-20-work-small.png) |
| Phone: inbox | [20-inbox-small](p1-screenshots/p1-20-inbox-small.png) |
| Phone: board | [20-board-small](p1-screenshots/p1-20-board-small.png) |
| Phone: record a visit | [21-record-visit-small](p1-screenshots/p1-21-record-visit-small.png) |
| Phone: a relationship | [22-relationship-small](p1-screenshots/p1-22-relationship-small.png) |
| iPhone size: a relationship | [22-relationship-iphone](p1-screenshots/p1-22-relationship-iphone.png) |
| Phone stack: an activated gym | [31-phone-activated](p1-screenshots/p1-31-phone-activated.png) |
| Phone stack: what the money records show | [32-phone-records-show](p1-screenshots/p1-32-phone-records-show.png) |
| Phone stack: "asked us to stop" | [33-phone-do-not-contact](p1-screenshots/p1-33-phone-do-not-contact.png) |
| Phone stack: follow-ups | [34-phone-follow-ups](p1-screenshots/p1-34-phone-follow-ups.png) |

## 8. Feature flags

| Flag | Where | Default | Now |
|---|---|---|---|
| `PARTNER_RELATIONSHIPS` | Backend (BFast) | Off | Not set anywhere |
| `NEXT_PUBLIC_PARTNER_RELATIONSHIPS` | Portal build | Off | In the deploy workflow in the portal pull request, defaulting to `false` (Q3). The repository variable is not set |

No existing flag was changed or switched on.

## 9. Known limitations and remaining risks

**Your decisions, 30 December 2026**

| # | Decision | Done |
|---|---|---|
| Q1 | "First qualifying commercial transaction"; payments, settlements and revenue kept apart; no new accounting | Yes. FitFlex records no earning per payment, so "monetized" always says "not recorded" |
| Q2 | Only needed business contacts, with source, access limits, do-not-contact, correction and erasure | Yes. **Still open:** privacy wording (counsel) and how long to keep records. No real contacts until both are settled |
| Q3 | One line in the deploy workflow, off by default | Yes. Nothing deployed or enabled |

**Limits**

- Nobody has used it on a real phone or in Safari yet. Phones were emulated in Chromium.
- A person is recognised as having asked us to stop by the same phone number or email. A different number is not recognised.
- No portal screen suspends a gym, so UAT journey 7 uses an operator command.
- Swahili is a marked placeholder in English. A native speaker must write it.
- Self-registration and opening through KYC write no gym history today, so some milestone dates are shown as "date not recorded" or leave out who approved the gym.
- "Bookable" repeats the platform's own answer. The existing rule lets a self-registered, unverified gym sell its own plans. P1 reports it and changes nothing (D11).
- Two relationships for one business can still be made on purpose ("It is a different business"). Merging them is P2.
- The duplicate question compares names and region. A different spelling is not found.
- Linking an owner account or organisation works through the API only; the screen links gyms.
- A gym linked to a relationship can be archived but not deleted for good, as for any gym with history.
- Notes are free text. Staff must be told what not to write; the form says so.
- No report or export. Speed was not measured with thousands of relationships.

**Risks outside P1 that remain:** duplicate gyms can still be created at registration (D10, separate scope). Trainer and vendor payouts are still paid by hand.

## 10. Recommended P2 scope

1. **Website enquiries into the inbox.** The smallest addition with the most value.
2. **Create a directory listing from a prospect**, through the existing directory, then link it.
3. **Merge two relationships**, with undo.
4. **Import of existing prospects**, checked before it writes. After Q2.
5. **Outreach templates** in English and native Swahili, to copy. Nothing is sent.
6. **Funnel report** and an audited export for managers.
7. **Member demand** ("who asked for this gym") on the inbox.

Separate approvals: the duplicate check at registration (D10), and audit rows for self-registration and KYC opening.
