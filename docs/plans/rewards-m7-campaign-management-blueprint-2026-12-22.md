# FitFlex Rewards — M7 partner campaign management: blueprint (for founder review)

Prepared 22 Dec 2026 under D-R80. **Design only; no M7 code has been written.** M7 starts after the founder approves this
blueprint. Production activation and any pilot remain blocked until M6f physical-device UAT is signed (D-R80).
D-R01..D-R80 are kept as decided. Nothing here reinterprets them, and every number below is an existing rule from code
or a founder decision.

## 1. What exists today (inspected in the code)

| Area | State | Where |
|---|---|---|
| Campaign API (partner) | **Complete (M2), dormant**. List, create draft, detail, edit draft, validate (dry run), submit, withdraw, revise, pause, resume, increase inventory, cancel (owner only), history, inventory breakdown. Optimistic `version` on every write. | `fitflex-functions/functions/loyalty-campaigns.mjs`; `docs/loyalty-m2-campaign-management.md` §4–§9 |
| Campaign API (admin) | **Complete (M2)**. Queue/search, detail with historical terms, approve (self-approval refused), reject (reason required), suspend, lift, cancel, history, commitments. | `functions/loyalty-admin.mjs` |
| Audiences (M5B) | `eligibleCategories` `direct` / `platform_pass` / both, within the gym's allowance. `passVisitsRequired` 1–10 (default 1), `passWindowDays` 7/14/30/60/90 (default 30), `welcomeCredits` 0–3 and below the target (D-R41/D-R44/D-R45). | `src/shared/loyalty-rules.mjs`; `docs/loyalty-m5b-eligibility-expansion.md` |
| Terms protection | Members keep the terms version they joined under (`LoyaltyEnrolment.termsId`). Revisions apply only to future joiners. | M2 §6 |
| Funding | Partner-funded, in-kind rewards only (D-R15). `estimatedCostTzs` is information only. Rewards has no payout or settlement effect. | M2 §12 |
| Permissions | Owner: everything, including cancel. `loyalty_manage`: everything except cancel. `loyalty_redeem`: no campaign access. Never auto-granted. | M2 §7 |
| Portal UI | **None** for partner campaigns or admin approval | — |
| Mobile UI | **None** for partner campaigns. The member side lists campaigns (`/me/loyalty/campaigns`). | — |

So M7 is mostly a **front-end milestone** on top of an existing, tested API.

## 2. Backend gaps (to confirm in M7-0; each a small focused PR if confirmed)

| # | Gap | Why the UI needs it | Proposal |
|---|---|---|---|
| G1 | List summary per campaign (status, display status, enrolled, rewards issued/redeemed, available inventory, next action) in **one** call | The overview must not make N detail calls | Add fields to `GET …/campaigns`, read-only |
| G2 | Rejection reason and reviewer note visible to the partner on the latest decided terms | Rejection and resubmission UX | Verify the detail payload; expose it if missing (no reviewer identity) |
| G3 | Partner notification on approve/reject/suspend/finalise | Approval tracking without polling | Reuse the Communications service notices (service category); text in EN+SW drafts |
| G4 | Validation messages as stable codes per field (already `422 validation_failed + fields`) | Wizard inline errors | Verify the code list; map each code to EN+SW copy |
| G5 | "Commitments if cancelled now" preview (reserved / issued / under review that survive) | Plain-language cancellation confirmation | Read-only figure from the inventory breakdown; verify that it covers this |
| G6 | Gym allowance (allowed categories, platform switch state) readable by the owner | Audience step must only offer what the gym may use | Read-only owner endpoint, or include it in list |

No gap touches payouts, settlement, pricing, check-in or AzamPay. Rewards stays financially isolated.

## 3. Scope (27 items) → screens

| # | Item | Portal | Mobile | Notes |
|---|---|---|---|---|
| 1 | Overview | Campaigns list per gym with status chips, key figures, "needs your action" | Same, compact cards | G1 |
| 2 | Creation wizard | Steps: Basics → Audience → Card → Reward & terms → Inventory & dates → Preview → Submit | Same steps, one per screen | Draft saved at each step (`PUT …/draft`) |
| 3 | Audience | Choose Direct members / FitFlex Pass visitors / both, only within the gym's allowance | Same | G6; plain-language explainer |
| 4 | Direct | Members with an active direct plan at this gym | — | — |
| 5 | Pass-historical | Pass visitors who visited `passVisitsRequired` times in the last `passWindowDays` | — | Options exactly as validated |
| 6 | Combined | Both; a visit stamps once | — | — |
| 7 | Lookbacks | `passWindowDays` 7/14/30/60/90 | — | — |
| 8 | Welcome credits | 0–3, below the target, **first enrolment only** (D-R44); shown only when the platform switch allows it | — | Explainer says credits never complete a card |
| 9 | Stamp target | `stampsRequired` | — | — |
| 10 | Reward and terms | In-kind reward name and description (EN + SW), terms, validity days, estimated cost (information only) | — | D-R15 |
| 11 | Inventory | Total; explains "reserved when a member joins" | — | Increase only |
| 12 | Dates | Start (fixed once submitted), end (extend only) | — | M2 §6 |
| 13 | EN/SW preview | Member card and reward as the member sees it, in both languages | — | Mirrors the member app components |
| 14 | Drafts | Resume any draft; discard | — | — |
| 15 | Validation and submission | Dry-run validate, then submit; field errors inline | — | G4 |
| 16 | Approval tracking | Timeline: submitted → in review → approved/rejected → scheduled → active | — | G3 |
| 17 | Rejection and resubmission | Reason shown; edit draft; resubmit | — | G2 |
| 18 | Revisions | "Propose a change", with material changes flagged; running campaign unchanged until approval | — | — |
| 19 | Pause/resume | Voluntary pause and own resume; FitFlex holds shown read-only with the reason | — | — |
| 20 | Inventory increase | Increase only; never below committed | — | — |
| 21 | Cancellation with commitments | Owner only; shows what members keep (issued and under-review rewards honoured) | Owner only | G5 |
| 22 | Existing-member terms protection | Shown on revision and detail: "Members who already joined keep the terms they joined under" | — | — |
| 23 | History and audit | Full event history (who, when, what), terms versions | — | — |
| 24 | Owner/staff permissions | Owner + `loyalty_manage`; `loyalty_redeem` sees nothing; cancel owner-only | Same | Never auto-granted |
| 25 | States | Empty, loading, error (`503 loyalty_unavailable`), disabled (flag off → hidden), version conflict ("someone else changed this, reload") | Same | — |
| 26 | Parity | Same flows and copy keys on portal and app; tablet layout for portal | — | — |
| 27 | Admin approval UX | Portal admin queue: filter/search, side-by-side current vs proposed terms, material-change markers, self-approval refusal explained, approve/reject (reason)/suspend/lift | Portal only | — |

## 4. Plain-language explanations (copy drafts; EN + SW drafts, native review pending)

- **Funding:** "Your gym provides the reward and pays for it. FitFlex does not pay for rewards and does not change your payouts."
- **Commitments:** "When a member joins, one reward is set aside for them. If you end the campaign early, members keep rewards already earned or being checked."
- **Eligibility:** "Direct members: people with an active plan at your gym. FitFlex Pass visitors: people who visited your gym with a FitFlex Pass at least N times in the last D days."
- **Welcome credits:** "New joiners can start with up to 3 visits they already made since the campaign began. Only on their first time joining. Credits never complete a card on their own."

## 5. Phases (stop after each for founder review)

| Phase | Content | Repos | Flags |
|---|---|---|---|
| M7-0 | Confirm G1–G6, design spec + screen states + EN/SW copy drafts, acceptance criteria per item | docs | — |
| M7-1 | Backend gaps G1, G2, G5, G6 (read-only additions); G3 notices dormant | functions | existing `LOYALTY_CAMPAIGNS`; new notice switch off |
| M7-2 | Portal partner: overview, wizard, drafts, preview, validate/submit, tracking, rejection/resubmission | portal | new `NEXT_PUBLIC_LOYALTY_CAMPAIGNS` (off) |
| M7-3 | Portal partner: revisions, pause/resume, inventory, cancellation, history | portal | same |
| M7-4 | Portal admin approval UX | portal | same (admin side) |
| M7-5 | Mobile partner parity (items 1–26) | mobile | new `LOYALTY_PARTNER_CAMPAIGNS` dart-define (off) |
| M7-6 | Browser UAT (simulated class) + device checks folded into an M6f/M7 device session | all | — |

## 6. Acceptance criteria (summary; full list in M7-0)

- Every operation in §3 is reachable only for the roles in M2 §7. A `loyalty_redeem`-only account sees no campaign UI, and the API answers 403.
- The wizard can only submit what the server's validate accepts. Each server field error is shown at its field in EN and SW.
- A pending revision never changes what members see. A rejected revision leaves the campaign as it was (verified against the API).
- Cancellation shows the commitments members keep before the owner confirms. Staff never see cancel.
- Inventory can only go up, and never below committed. A version conflict is explained and nothing is overwritten.
- Gym isolation: a campaign of another gym is never listed or reachable (404 behaviour preserved).
- No payout, settlement, pricing, check-in or AzamPay code is changed (diff check in each PR).
- All strings are EN + SW drafts marked for native review. The layout survives Swahili at 200% text.

## 7. Dependencies

- M2 API (exists), M5B fields (exist), Communications notices for G3, and the admin `loyalty` ACL (exists).
- M6e closure PRs merged into release-candidate first, so the partner area shell, gym picker and permission handling are shared.
- Device UAT of M7 can join the M6f session once M7-5 exists. It is not required to start M7 design.

## 8. Test strategy

- **Backend:** specs for each gap on isolated `fitflex_ci_*` databases; a full suite on a fresh DB per PR.
- **Portal:** Playwright e2e against the real backend on an isolated DB (same pattern as the M6e config), flag on and flag off; role matrix; version conflicts; Swahili layout.
- **Mobile:** widget tests with the recording API (pattern of `rewards_partner_test.dart`); flag on/off; role matrix; large text.
- **Contract check:** the portal and mobile request shapes compared with the API docs before merge.
- **Evidence classes (D-R79):** browser runs are reported as "simulated browser"; device checks are separate.

## 9. Founder decisions needed before M7-1

| ID | Question | Options |
|---|---|---|
| F-M7-1 | May `loyalty_manage` staff **submit** campaigns for approval, or only prepare drafts for the owner to submit? | a) submit (current API) · b) owner-only submit (needs a small backend change) |
| F-M7-2 | Is the partner told the **name** of the FitFlex reviewer on rejection? | a) no, "FitFlex team" (recommended) · b) yes |
| F-M7-3 | Should approval/rejection notices go by push/in-app only, or also SMS? | a) in-app + push (recommended) · b) + SMS (cost) |
| F-M7-4 | Does mobile M7 include admin approval? | a) portal only (recommended) · b) both |
| F-M7-5 | Should the estimated partner cost be shown to the partner as "for your own planning only", or hidden from the wizard? | a) show with that label · b) hide |
| F-M7-6 | Order: portal first, then mobile (recommended), or both in parallel? | a) portal first · b) parallel |

## 10. Risks

- Partners may read "estimated cost" as a FitFlex charge. Mitigation: copy (§4) and F-M7-5.
- Pass-visitor campaigns increase Pass visits and therefore FitFlex's payout exposure, the commercial risk noted at M0 for D-R01. M7 does not change payouts, but campaign approval is where FitFlex controls this. The admin UX shows the audience prominently.
- Swahili copy volume is large, and native review is still pending.
- Legal text for campaign terms remains draft pending Tanzanian counsel.
