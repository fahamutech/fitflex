# 1. Executive assessment

## The answer

Build this as **one new module inside the existing FitFlex backend, with its main screens in the admin portal**, and let any other workspace read and write only through that backend's APIs (option C, hybrid). Do not keep the prototype's own storage, and do not create a second gym list.

Most of the second half of the journey already exists: directory drafts, publication, claims, ownership checks, KYC, setup and activation. What is missing is the first half (who we are talking to and what happens next), the commercial evidence and approval step, and the link between the two.

## What we found

1. **The gym journey after first contact is largely built.** On release-candidate the directory, claims, activation, member demand and file import all exist behind flags. A gym already carries four separate statuses (ownership, commercial, listing, operating), enforced by the database. The new module should read these, never copy them.
2. **There is no partner relationship record.** No code stores a contact history, relationship officer, follow-up or meeting note. A design for gyms only was written on 15 December (`pa/docs/gym-directory/27-partner-acquisition-pipeline-design.md`) but never approved or built. This pack extends and replaces it.
3. **Website leads already have a table that nobody can see.** `WebsiteLead` stores gym, trainer, vendor and business enquiries with a status, an assignee and notes. No admin route or portal page reads it. It is the natural inbound feed.
4. **"Active" does not mean "activated".** A gym whose owner registers directly is saved as `active` and published at once, before KYC (`fn/src/services/owner-gym-service.mjs:63`). KYC only controls whether FitFlex Pass members can check in. Any report that counts `active` as "converted partner" would be wrong. The module needs a stricter definition (decision D4).
5. **Self-registration can duplicate a listed gym.** Directory Quick Add and import check for duplicates. Owner registration, owner "add gym" and the admin gym form do not. A gym we listed, whose owner then registers in the app, becomes two records.
6. **Commission is set by one person, with no link to an approval.** Gym setup takes tier, commission and rates from one admin with the `gyms` permission. A self-registered gym gets a commission of 12 from a code default (`fn/src/services/gym-service.mjs:115`). Two-person approval exists only for partner subscription plans, not for gym terms.
7. **Listing cannot come before outreach under today's rule.** Your 14 December decision allows a non-partner gym to be published only with the owner's recorded permission, and a gym can be claimed only when that permission exists. So the real order is draft → outreach → permission → publish → claim. The model must allow this and other orders.

## The prototype

**The standalone interactive workspace was not found**, in the repositories, your artifacts, Downloads, Desktop, Documents or past sessions. Its fields and data are therefore **not assessed**. Please share its link or file before P1.

The closest thing found is a Claude Sheet, "FitFlex Gym Prospects": 20 gym prospects and 14 other leads (vendors, trainers, corporate wellness, a sports venue). All 20 gyms are still marked New or Drafted. Eight have a first-message date between 14 and 17 December that has passed with no contact recorded. That may only mean the sheet was not updated. Its columns are mapped in 03 §1.4. No personal details were copied into this pack.

## Decisions needed from you

| # | Decision | Recommendation | Blocks |
|---|---|---|---|
| D1 | Architecture: standalone, native, or hybrid | **Hybrid**: shared backend, portal first, other interfaces later through the same APIs | P1 |
| D2 | Replace the unapproved "Phase 2b" gym pipeline design (doc 27) with this module | Yes; one pipeline for all partner types | P1 |
| D3 | Allow a prospect that has no directory listing | Yes. Doc 27 required a listing first; your new brief needs prospects without one | P1 |
| D4 | What counts as an activated gym | Commercial status active **and** the owner's KYC approved. "Live use" is separate: at least one valid member visit | P1 |
| D5 | Stage list, response statuses, decline reasons | The lists in 02 §4 | P1 |
| D6 | One relationship may cover several gyms (chains and branches) | Yes, with each gym in at most one open relationship | P1 |
| D7 | Contact people: what we store, on what basis, for how long | Business contacts only; retention period and wording from counsel | P1 going live |
| D8 | Who may see prospects, and who approves commercial terms | New permissions in 02 §8; the approver is a different person and only a super-admin grants that permission | P1, P3 |
| D9 | Must gym terms have an approved commercial case before setup starts? | Yes for new gyms once P3 is proven; warn first, block later | P4 |
| D10 | Add a duplicate check to owner registration and the admin gym form | Yes, as its own small change. It touches existing onboarding | P2 |
| D11 | Should self-registered gyms stay active immediately | No recommendation here: this is a business choice you made earlier. It must be reported honestly either way | None |
| D12 | Hotels and insurers: is there an offer, and which journey do they use | Open. Already asked as PE-4 and PE-5 in the Flexi partnership design; answer once for both | P5 |
| D13 | Pilot objectives, success criteria, targets, stall threshold | You supply the figures. None are proposed here | P3 |
| D14 | Sending outreach from FitFlex, or only recording it | Record only at first; staff send from their own phone. Sending needs consent rules and channel cost | P2 |

**Minimum to start P1:** D1 to D6, and D8 for viewing permissions.

## Reminders that affect this work

- Partner agreements and legal texts are still **drafts pending Tanzanian counsel**. The pipeline can record "agreed", but that is not a signed, counsel-reviewed agreement.
- `canon/05-sales-partnerships/founding-partner-offer.md` contains offer terms that are **recommendations, not ratified**. Outreach must not quote them as FitFlex terms.
- Trainer and vendor weekly statements exist, but payouts are recorded by hand; there is no automatic payout.
- Live data is test data (project notes, not re-checked). There is no real utilisation baseline, so any volume or revenue figure today is an assumption.
- All Swahili outreach text needs a native reviewer before use.
- The module's flags would be off by default, and directory, claims and activation must be on for the later milestones to work. Their live state was NOT CHECKED.

## Status

P0 ends here. **Implementation waits for your approval.**
