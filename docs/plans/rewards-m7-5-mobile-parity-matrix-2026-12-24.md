# FitFlex Rewards — M7-5 portal-to-mobile parity matrix (D-R126)

Date: 2026-12-24. Status: **built, in open PRs, not merged, switch off.** Portal source of truth: `fitflex-portal` release-candidate `src/components/loyalty-campaigns/*`. App: `fitflexmobile` branches `feat/loyalty-m7-5a…f-*`.

Rule applied: every authorised partner campaign-management capability in the portal is usable inside the app without opening a browser. FitFlex admin governance (approval, rejection, exposure review, emergency termination decisions) stays portal-only by decision.

**Evidence column:** "widget test" = Flutter widget test with a recorded fake API (supporting evidence, not one of the six acceptance categories). Acceptance categories are in the acceptance results document.

## 1. Partner capabilities

| # | Capability (portal) | Who | In the app | PR | Widget tests | Notes |
|---|---|---|---|---|---|---|
| 1 | Campaign area entry, role-sensitive navigation | owner, manager | Rewards hub groups: Overview / Campaigns / Redeem / Activity | mobile#375 | yes | Redeem-only staff see no campaign entry and no request is sent |
| 2 | Dashboard: totals, list, status, action-required, stock warnings | owner, manager | yes | #375 | yes | |
| 3 | Empty, loading, failed, disabled, not-enabled, no-access states | all | yes | #375 | yes | |
| 4 | Create: objective, templates, blank | owner, manager | yes (6-step wizard) | #376 | yes | |
| 5 | Name / description EN + SW | owner, manager | yes | #376 | yes | |
| 6 | Audience: direct / Pass visitors / both; thresholds and windows | owner, manager | yes | #376 | yes | Options the gym may not use are disabled with the reason |
| 7 | Welcome stamps (separate from eligibility) | owner, manager | yes | #376 | yes | |
| 8 | Stamp target, reward, conditions, validity, dates, stock | owner, manager | yes | #376 | yes | |
| 9 | Cost calculator with adjustable redemption share | owner, manager | yes | #376 | yes | Planning aid only; never stored, never a charge |
| 10 | Member preview EN + SW; "ready to send?" check | owner, manager | yes | #376 | yes | Server-computed |
| 11 | Server validation with field messages | owner, manager | yes; opens the step holding the field | #376 | yes | |
| 12 | Save and resume a draft; cross-device | owner, manager | yes | #376 | yes | |
| 13 | Unsaved-changes protection | owner, manager | yes, plus recovery after restart or interruption | #376 | yes | App goes further than the portal (phone interruptions) |
| 14 | Version conflict handling | owner, manager | yes | #376, #377, #378 | yes | |
| 15 | Manager → owner handover with note | manager | yes | #377 | yes | |
| 16 | Owner returns a handover with a reason | owner | yes | #377 | yes | |
| 17 | Owner submits to FitFlex (confirmed) | owner | yes | #377 | yes | Managers never see the control |
| 18 | Approval tracking; rejection reasons; required corrections; resubmission | owner, manager | yes | #377 | yes | |
| 19 | Withdraw a submitted change | owner | yes | #377 | yes | |
| 20 | Prepare a change to approved terms | owner, manager | yes | #376, #377 | yes | Start day and stock locked |
| 21 | Approved vs proposed comparison; member-protection explanation | owner, manager | yes | #377 | yes | "Changed" in words, not colour alone |
| 22 | Campaign detail, approved terms, history | owner, manager | yes | #375 | yes | |
| 23 | Pause with structured reason; manager emergency pause | owner, manager | yes | #378 | yes | |
| 24 | Resume own pause; FitFlex hold explained, not resumable | owner, manager | yes | #378 | yes | |
| 25 | Stock breakdown; 80 / 95 / 100 % warnings; outstanding commitments | owner, manager | yes | #375, #378 | yes | Warning level is the server's |
| 26 | Add stock with incremental cost first; commercial-review refusal | owner | yes | #378 | yes | |
| 27 | Close enrolment: impact preview, reason, irreversible confirmation, stale-preview handling | owner | yes | #378 | yes | Managers can read the impact |
| 28 | Cancel only where permitted; otherwise led to closing enrolment | owner | yes | #378 | yes | |
| 29 | Completed / cancelled / terminated campaigns read-only | owner, manager | yes | #378 | yes | |
| 30 | Staff: grant / revoke `loyalty_manage` and `loyalty_redeem` independently | owner | yes (existing staff form) | #379 | yes | Unrelated permissions preserved |
| 31 | Notices: recipient-specific read, separate action resolution, counts | owner, manager | yes | #375, #379 | yes | No external delivery |
| 32 | Permission revoked mid-operation | all | screen closes with the reason; no stale control | #375–#379 | yes | |
| 33 | Existing redemption (M6d) | owner, redeem staff | unchanged | — | existing | Layout identical with the campaign switch off |

**Gaps against the portal: none known for partner capabilities.**

## 2. Deliberately not in the app

| Capability | Where | Why |
|---|---|---|
| FitFlex approval / rejection, pass-exposure review, emergency termination proposal and decision, reviewer attribution | Admin portal only | D-R126: governance stays portal-only |
| Reports export | Portal | Not part of the M7-3 partner screens either |

## 3. Differences in wording or behaviour (intended)

| Item | Portal | App |
|---|---|---|
| "in this browser" / "Refresh the page" | as written | "on this phone" / "Open the campaign again" (generated replacement) |
| Money label | "TZS" | "TSh" (the app's standing rule; a repository test enforces it) |
| Draft recovery | browser storage | phone storage per account and gym; offered back after restart |
| Layout | tabs and tables | stacked cards; one column; works from 320 px at 200 % text |

## 4. Member side (D-R127, mobile#380)

| State (server code) | Member card page | Campaign page | Cards list |
|---|---|---|---|
| `enrolment_closed`, joined | "Closed to new members", carry on until last day, visits remaining, original terms | same | badge |
| `enrolment_closed`, not joined | — | plain statement; joining never offered | — |
| Gym pause | existing M5 note (unchanged) | existing | existing |
| `emergency_suspension` | "On hold", stamps and rewards safe, how to report a problem | same | badge |
| `termination_under_review` | "Being reviewed by FitFlex", nothing to do | same | badge |
| `terminated` | "Ended by FitFlex", earned reward protected | same | badge |
| Reward expiry protection | existing M6c reward page (unchanged) | — | — |
| Unknown future code | neutral wording, never the raw code | same | badge |

Never shown to members: who decided, internal or commercial review notes, partner costs, stock figures (tested).
