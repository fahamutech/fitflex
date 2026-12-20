# Gym partner acquisition pipeline (doc 27): business review copy (16 December 2026)

This covers part 12 of the 16 December request. It is a **design only. Nothing is built, and nothing will be built without your approval.** The full design follows the summary, copied from doc 27 without changes.

## Summary

**What it is.** It records FitFlex's own sales work with a gym: who contacted it, what was said, follow-ups, demos, negotiation, and the outcome. Nothing in the codebase does this today. No approved phase covers it either: Phase 3 is public discovery, Phase 4 is ownership claims, Phase 5 is activation through KYC, and Phase 6 is member demand. The design suggests it as its own phase, "Phase 2b", which depends only on the directory record.

**Pipeline (12 stages).**

1. Identified
2. Owner contacted
3. Interested
4. Follow-up required
5. Demo scheduled
6. Demo completed
7. Commercial negotiations
8. Agreement pending
9. Partner onboarding
10. Active partner

There are also two side stages: **Declined** needs a reason code, and **On hold** needs a review date. "Follow-up required" needs a date. Every move records who, when, from, to and why, and going backwards is allowed but audited. "Active partner" is only ever read from the gym's real trading state. Reaching "Agreement pending" never activates anything.

**Workflow.**

- A field representative uses Quick Add to add the gym, then chooses "Start in pipeline".
- "My follow-ups" lists what is due each day.
- A demo is scheduled, then recorded as done.
- At "Agreement pending", the sales lead hands the gym over to the existing partner process: registration, KYC, agreements, and tier and rates set by an admin.

**Permissions.** There are two new scopes:

- **`pipeline`** (sales representative): works on gyms assigned to them, up to "Agreement pending".
- **`pipeline_manage`** (sales lead): works on every gym. Can assign, decline, put on hold, reopen, see reports and export, with exports audited.

The existing scopes do not change. The pipeline cannot start trading, change prices, set commission or touch payouts.

**Metrics.**

- Gyms per stage.
- Conversion between stages, by representative, region and source.
- Median days in each stage and from first contact to active.
- Follow-ups due and overdue.
- Stalled gyms (a 14-day placeholder).
- Declines by reason.
- Activity per representative.
- Coverage gaps.

These are kept apart from the directory and partner counts.

**Data.** There are three new tables, and no change to `Gym`:

- `GymPipeline`: one row per gym.
- `GymPipelineEvent`: never edited.
- `GymPipelineContact`: optional. It holds business contacts with consent to contact.

The design is behind the flag `GYM_PIPELINE`, which is off.

**Dependencies.**

1. The directory record and Quick Add (built, in `release-candidate`).
2. The existing partner activation process (live).
3. A counsel view on storing business contact people and notes (PDPA 2022).
4. Your answers to the five questions below.

It does **not** depend on Phase 3 public discovery or Phase 4 ownership claims.

**Your decisions before anything is built** (doc 27 §9):

1. Confirm the stage list and the decline reasons.
2. Separate `pipeline` scopes, or reuse the directory scopes? Separate is recommended.
3. Should contact people have their own table with consent to contact, or be kept in notes only?
4. The stall threshold, and any targets per representative.
5. Should "Start in pipeline" be offered on every Quick Add, or for supervisors only?

**Status.** Not started, as you instructed. No branch, no code and no migration exist for it.

---

# Gym partner acquisition pipeline: proposed design (not built)

15 December 2026. **Design only. Nothing here is implemented**, and building it needs your approval. It covers item 6 of your 15 December request.

## 1. Does the approved Phase 3 already cover it?

No. In the approved roadmap (04), Phase 3 is public discovery: listings shown in the app and member web. Phase 4 is ownership claims, Phase 5 activation through KYC, and Phase 6 member demand and a conversion count. None of them records FitFlex's own sales work with a gym: who contacted it, what was said, the next follow-up, a demo, negotiation, or why it declined. The codebase has no lead, prospect or CRM table (checked 15 December).

So the pipeline is a new piece of work. It fits best as its own phase after Phase 2 and before or alongside Phase 4 ("Phase 2b: partner acquisition"). It depends only on the directory record, not on discovery or claims.

## 2. Principles

1. **One gym, one record.** The pipeline hangs off the existing `Gym` row (a directory listing or a partner gym), never a copy. A gym not yet in the directory is added with Quick Add first.
2. **Its own status, independent of everything else.** Pipeline stage is separate from publication (`listingVisibility`), checking (`infoVerifiedAt`), ownership (`ownershipStatus`), trading (`commercialStatus`) and the owner's permission to be shown. Changing one never changes another. The one link is read-only: when a gym becomes an active partner through the existing Phase 5 activation, the pipeline shows "Active partner" as a fact. Reaching "Agreement pending" in the pipeline never activates anything.
3. **Nothing commercial is decided here.** Prices, tiers, commission and payouts stay in the existing partner tools and constants. The pipeline may record "terms discussed" as notes, never as figures that drive billing.
4. **Personal data kept small.** Contact people at a gym are business contacts. Store a role and a name only when needed, never ID documents. Notes are internal, visible only to pipeline users, and covered by account deletion and the counsel review (PDPA 2022).

## 3. Stages

| Stage | Meaning | Allowed next stages |
|---|---|---|
| Identified | The gym is known; nobody has spoken to the owner | Owner contacted, On hold, Declined |
| Owner contacted | First conversation held | Interested, Follow-up required, Declined, On hold |
| Interested | The owner wants to hear more | Follow-up required, Demo scheduled, Declined, On hold |
| Follow-up required | Waiting on FitFlex or the owner; needs a date | Any earlier or later open stage, Declined, On hold |
| Demo scheduled | A demo has a date | Demo completed, Follow-up required, Declined, On hold |
| Demo completed | Demo done | Commercial negotiations, Follow-up required, Declined, On hold |
| Commercial negotiations | Terms being discussed | Agreement pending, Follow-up required, Declined, On hold |
| Agreement pending | Waiting for the signed agreement and KYC | Partner onboarding, Declined, On hold |
| Partner onboarding | Onboarding in the existing partner process | Active partner (set from the gym's real state), Declined, On hold |
| Active partner | The gym is trading (read from `commercialStatus = active`) | none (closed won) |
| Declined | The owner said no; a reason is required | Identified (re-open, with a reason) |
| On hold | Paused; a review date is required | The stage it was in before, or Declined |

Rules: "Follow-up required" and "On hold" need a date. "Declined" needs a reason code (below) and may have a note. Every change records who, when, from, to and why. Going backwards is allowed but always audited.

Decline reasons (draft list for you to confirm): price or commission too high; does not want an app or online booking; already with a competitor; too small or seasonal; owner not reachable; closing or moved; trust or payment concerns; other (with a note).

## 4. Data model (proposed)

All additive, behind a flag `GYM_PIPELINE` (off).

**`GymPipeline`**, one row per gym in the pipeline:
`gymId` (key, links to `Gym`), `stage`, `stageChangedAt`, `assignedTo` (staff user), `nextFollowUpAt` (date), `holdUntil` (date), `declineReason` (code), `source` (how the gym came in: field visit, referral, inbound enquiry, event, other), `openedAt`, `openedBy`, `closedAt`, `priority` (low / normal / high), `version`.

**`GymPipelineEvent`**, never edited after it is written:
`id`, `gymId`, `at`, `by`, `kind` (stage change, call, visit, message, email, demo, note, assignment, follow-up set), `fromStage`, `toStage`, `outcome` (short text), `note` (internal), `contactRole` (owner, manager, receptionist, other), `nextFollowUpAt`.

**`GymPipelineContact`** (optional, only if you want it): `gymId`, `role`, `name`, `phone`, `email`, `consentToContact` (yes or no, and how it was obtained), `createdBy`. It is deleted or anonymised with the gym's other personal data. Without this table, contact details stay in the event notes, which is simpler and holds less data.

No column in `Gym` changes. No price, commission or payout field exists in these tables.

## 5. Permissions

Uses the existing ACL scopes, adding two:

| Scope | Can |
|---|---|
| `pipeline` (sales representative) | See the pipeline; open a gym in it; log calls, visits, demos and notes; move gyms **they are assigned** through the stages up to Agreement pending; set follow-ups |
| `pipeline_manage` (sales lead) | Everything above for every gym; assign and reassign; mark Declined and On hold for anyone; re-open; see the reports; export (audited) |
| `gyms` (existing) | Unchanged: onboarding and activation of partners. The pipeline cannot start trading. |
| `directory` / `directory_manage` (existing) | Unchanged. A directory representative does not see the pipeline unless also given `pipeline`. |
| Super-admin | All, audited |

A field representative can hold both `directory` and `pipeline`, so one person adds the gym and logs the first conversation.

## 6. User journeys

1. **Field representative at a new gym:** Quick Add the gym (directory), then "Start in pipeline" → Owner contacted, with the outcome and a follow-up date. About one minute more than Quick Add.
2. **Daily follow-ups:** "My follow-ups" lists the representative's gyms due today or overdue. Log what happened, then move the stage or set the next date.
3. **Demo:** Demo scheduled (date, place) → Demo completed (outcome) → Commercial negotiations.
4. **Handover to onboarding:** At Agreement pending the sales lead sends the gym to the existing partner process (owner registration and KYC, agreements, tier and rates set by an admin with `gyms`). The pipeline shows Partner onboarding, then Active partner once the gym actually trades.
5. **Declined or on hold:** Requires a reason, or a review date. On-hold gyms come back into "My follow-ups" on their date.
6. **Sales lead:** A board by stage, reassignment, and a weekly review of stalled gyms (no activity for 14 days, a draft threshold).

## 7. Dashboard metrics

Kept apart from the directory listing counts and the partner counts (the same rule as the directory overview).

- Gyms in each stage; opened and closed this week and month.
- Conversion between stages (e.g. Contacted → Interested → Demo → Agreement → Active), by representative, region and source.
- Median days in each stage, and from Identified to Active partner.
- Follow-ups due and overdue, per representative.
- Stalled gyms (no activity for N days).
- Declines by reason and region; On hold count and next review dates.
- Activity per representative: calls, visits, demos logged.
- Coverage: regions and districts with gyms identified but none contacted.

## 8. Acceptance criteria (for when it is built)

1. Pipeline stage changes never change publication, checking, ownership, trading or the owner's permission; and changes to those never move the pipeline (except the read-only "Active partner").
2. Agreement pending and Partner onboarding cannot start trading; activation still needs `gyms`, approved KYC and agreements.
3. Every stage change and activity is in `GymPipelineEvent` with who and when; nothing is edited or deleted, except personal data removed under the deletion rules.
4. Declined needs a reason; Follow-up and On hold need a date; an invalid move is refused with the allowed next stages.
5. A `pipeline` user can move only gyms assigned to them; `pipeline_manage` can move any; neither can see prices, commission or payouts there.
6. Reports count each gym once (a merged listing counts under the gym it was merged into).
7. Export is `pipeline_manage` only, audited, CSV, and leaves out contact details unless chosen.
8. Works on a phone at 320 px wide; English with Swahili placeholders until reviewed.
9. Flag `GYM_PIPELINE` off by default; with it off, every route answers 404 and nothing shows.
10. Tests: stage rules, permissions (including against older routes), independence from other states, reports, and a portal e2e on desktop and phone sizes.

## 9. Questions for you before building

1. Confirm the stage list and the decline reasons.
2. Separate `pipeline` scopes, or reuse `directory` / `directory_manage`? (Recommended: separate, because sales and data collection may be different people.)
3. Store contact people in their own table (with consent to contact), or only in notes?
4. The stall threshold (14 days is a placeholder) and any targets per representative.
5. Should "Start in pipeline" be offered on every new Quick Add, or only for supervisors?
