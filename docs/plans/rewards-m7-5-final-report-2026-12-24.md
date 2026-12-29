# FitFlex Rewards: M7-3/M7-4 closure, M7-5 mobile parity and M7-6 preparation — final report

**Date:** 2026-12-24. **Brief:** "M7-3/M7-4 closure and M7-5 mobile parity implementation authorisation". **Status:** work complete; **stopped for founder review**. Nothing merged, nothing on main, nothing deployed, no production switch touched. M7-6 is prepared, **not** accepted. M8–M10 not started.

## Executive summary

- Gym owners and managers can now do in the mobile app everything they can do for reward campaigns in the partner portal: create, hand over, review, submit, track approval, manage stock, pause, resume, close, cancel, manage staff permission and read notices. FitFlex's own review and termination screens stay portal-only, as decided.
- Members now see clear lifecycle states on their cards: closed to new members, paused, under FitFlex review, ended by FitFlex, and that their original terms are protected.
- Ten PRs are open for review (2 backend, 1 portal, 6 mobile, 1 docs). All remote CI that exists is green.
- Acceptance: API 30/30, service 14/14, portal browser 45 passed (2 skipped), app-in-browser simulation 21/21. **No iOS Simulator or real-phone run was done for M7-5.**
- No money table changed. No payment, pricing, payout, settlement or AzamPay code was touched.
- Four new observations need a decision or a small fix (section 15).

## 1. Current repository state (read 2026-12-24)

| Repo | main | release-candidate |
|---|---|---|
| fitflex-functions | 299c2f7 | a6c74c3 |
| fitflex-portal | e1e3215 | ec810ba |
| fitflex-mobile | 5e3dda5 | d3d50b3 |
| fitflex (parent) | b8e2a93 | ce60260 |

main is unchanged by this brief. The release-candidate heads moved during the day through other sessions' merges; none of the PRs below is merged.

| PR | Content | State | Remote CI |
|---|---|---|---|
| fitflex-functions#494 | D-R119 independent manage/redeem permissions | open, mergeable | pass |
| fitflex-functions#497 | D-R122 campaign-enabled UAT profile | open, mergeable | pass |
| fitflex-portal#377 | D-R120 reviewer-attribution test | open; release-candidate merged in to clear a comment-only conflict (5ecf95f) | passed before that merge; re-running |
| fitflex-mobile#375 → #380 | M7-5A → 5F (linear stack) | open, mergeable | pass (all six) |
| fitflex#223 | these documents and the evidence | open, mergeable | no checks on docs |

Still on release-candidate only (not main), from before this brief: F-1 reviewer attribution (functions#490), M7-4 admin screens (portal#374), iOS Simulator UAT (mobile#370). **F-1 and M7-4 must reach main before any campaign switch is turned on in production.**

## 2. Decision traceability D-R119..D-R128

| Decision | Outcome | Evidence |
|---|---|---|
| D-R119 | Done, PR open | functions#494; API tests 28, 29 |
| D-R120 | Done, PR open | portal#377; images `portal/r120-*` |
| D-R121 | Done (see §6); Pass-visitor and welcome-credit journeys not yet run on screen | acceptance results §3; images `mobile/E*`, `G*`, `I*` |
| D-R122 | Done, PR open | functions#497 |
| D-R123 | Done | `rewards-m7-5-acceptance-2026-12-24/INDEX.md` |
| D-R124 | Done; disk filled again once (see §12) | progress log |
| D-R125 | Done | progress log checkpoint 11 |
| D-R126 | Built, PRs open | mobile#375–#380; parity matrix |
| D-R127 | Built, PR open | mobile#380 |
| D-R128 | Standing: Simulator only, no Apple, signing or Firebase change; devices outstanding | §13, §14 |

D-R01..D-R118 are unchanged.

## 3. Permission correction evidence (D-R119)

Owner: both. `loyalty_manage` only: manages, cannot redeem (403 `acl_forbidden`). `loyalty_redeem` only: redeems, cannot manage (403). Removing a permission is refused on the very next call of the same session. In the app: redeem-only staff see "You can't manage reward campaigns" and no campaign entry; manage-only staff see campaigns and no "Give rewards" entry (but see M75-D6). No new permission was invented; the auth-area change is called out in the PR description.

## 4. Integrated reviewer attribution (D-R120)

On the integrated release-candidate backend with the portal: owner submits → Reviewer A sends back with a required change → owner corrects and resubmits → **the same Reviewer A approves** → campaign starts → Reviewer A proposes ending early and is refused approval → Reviewer B decides. 4 of 4 browser tests pass; repeated 2026-12-24.

## 5. Mobile baseline regression

Before M7-5: mobile release-candidate with mobile#371 present, full suite green. After M7-5F: analyze clean; **5,288 passed, 1 skipped, 0 failed**.

## 6. M7-5 by phase, and the D-R121 member-screen inventory

| Phase | PR | What the user gets |
|---|---|---|
| 5A | #375 | Campaign area for owner and manager: dashboard counts, current and ended lists, campaign page, plain "no permission" screen |
| 5B | #376 | Six-step wizard with examples, bilingual preview, drafts and recovery after interruption |
| 5C | #377 | Manager sends to owner; owner returns with a reason or submits; approval tracking with FitFlex's required changes |
| 5D | #378 | Stock picture, add stock with cost check (owner), pause with reason, resume, close to new members with impact preview, cancel |
| 5E | #379 | Owner grants or removes "Manage reward campaigns"; notices with personal read marks and "needs action" |
| 5F | #380 | Member card and campaign page explain closed, paused, under review, ended, and original-terms protection |

**Member screens that already existed before M7-5 (D-R121):** Rewards home, campaign page with join and consent, stamp card, qualifying-visits page, reward item, reward code with countdown, report-a-problem and cases (M5, M5B, M6c); the gym-side redeem, history, corrections and cases screens (M6d). The earlier sentence suggesting no member screens existed before M7-5 has been corrected in the M7-3/M7-4 report.

**M7 states that were missing and are added by 5F:** enrolment closed but you can continue; remaining visits and last day; gym pause; FitFlex hold; termination under review; ended by FitFlex with reward protection; "you joined under these terms"; where to get help.

**Still not exercised on screen in the app:** Pass-visitor join, expired-Pass join, insufficient-visits message, welcome credits, redeeming after closure.

## 7. Mobile parity matrix

`docs/plans/rewards-m7-5-mobile-parity-matrix-2026-12-24.md`: 33 partner capabilities, each mapped portal → app, plus the list of what is deliberately not in the app (all FitFlex admin governance) and intended differences (step picker instead of side rail, "TSh" label).

## 8. Visual review evidence (D-R123)

`docs/plans/rewards-m7-5-acceptance-2026-12-24/INDEX.md`: 88 app images (English and Swahili; 320, 390, 430 px and tablet; light and dark) and 119 portal images (M7-2, M7-3, M7-4, reviewer attribution; 320–1280 px; English and Swahili). Synthetic data only. App images are a browser simulation, not a phone.

## 9. Integrated acceptance results (Part E)

`docs/plans/rewards-m7-5-acceptance-results-2026-12-24.md`. Every one of the 33 tests has at least one passing result in a named category. Tests 11–18, 25, 27 and 29–32 have no on-screen app run; tests 23, 25 and 27 are service tests only. Categories were never substituted.

## 10. Local and remote CI

| Where | Local | Remote |
|---|---|---|
| functions#494 | 418 specs pass | pass |
| functions#497 | operator spec 12/12 | pass |
| portal#377 | 45 passed, 2 skipped (before the RC merge) | pass before the merge; re-running after it |
| mobile#375–#380 | analyze clean; #380 full suite 5,288 pass | Build Android APK pass on all six |

Not run: portal lint (the repo has none); the UAT APK workflow (forbidden by the brief).

## 11. Financial isolation

43 money tables fingerprinted before and after the API run and the service run: 0 changed. No M7-5 PR touches payments, pricing, payouts, settlement or AzamPay. Trainer and vendor payouts and settlement remain manual, unchanged by this work.

## 12. Storage readiness

Start of brief: 2.4 GB free → 11 GB after removing only regenerable build output in this workstream's own merged worktrees. During the last portal run the disk filled completely and work stopped until the founder freed space (7.7 GB free afterwards). Several sessions share this disk; **storage is a live risk for M7-6** and for any device build. Larger candidates that need the founder's say-so: Xcode DerivedData, CoreSimulator, Gradle and npm caches.

## 13. M6f remaining dependencies

- Android UAT APK: workflow exists on mobile main but needs a secret that does not exist; must not be triggered without the founder's go-ahead.
- iPhone: Simulator route only; a physical iPhone needs Apple registration and signing, which the brief forbids for now.
- Camera scanning, push notices and real-network behaviour can only be judged on real phones.
- Swahili native review; legal text for Rewards terms is still draft pending Tanzanian counsel.

## 14. M7-6 preparation

`docs/plans/rewards-m7-6-preparation-2026-12-24.md`: requirements traceability, portal/mobile parity checklist, UAT workbook U-01..U-37, device matrix, entry and exit criteria, defect register (M75-D1..D8), regression suite R-1..R-10, evidence rules, pilot readiness checklist. **M7-6 is not accepted and not started.**

## 15. Remaining defects and observations

| ID | Summary | Severity | State |
|---|---|---|---|
| M75-D1 | Portal "what needs fixing" can show a raw key for a few fields | Low | open |
| M75-D2 | "TZS" shown instead of "TSh" in first M7-5 pushes | Medium | fixed |
| M75-D3 | Portal test expected the pre-F-1 answer | Low | fixed (also fixed independently on portal RC) |
| M75-D4 | Member card can show a gym-pause note and a FitFlex-hold note together | Low | open |
| M75-D5 | A rejection with only a free-text reason is not shown to the partner | Medium | open, decision |
| M75-D6 | Manage-only staff can open the redeem screen by direct address (server refuses actions) | Low | open |
| M75-D7 | Ended-by-FitFlex campaign shows "Ending" and "Ended", sits under "Current campaigns", "1 members" | Low | open |
| M75-D8 | Owner is not told on screen while a termination is under review | Decision | open |

## 16. Founder decisions required

1. Review and merge order for the ten PRs (recommendation in §17).
2. M75-D5: must FitFlex always give a structured required change when rejecting, or should the free-text reason be shown to the partner?
3. M75-D8: should the gym see "FitFlex is reviewing this campaign" while a termination is under review?
4. When to promote F-1, M7-4 and (later) M7-5 to main. Until then every campaign switch must stay off in production.
5. Physical-device route for M6f/M7-6: Android UAT APK secret, and whether to allow Apple registration and signing for a test iPhone.
6. Swahili native reviewer for the Rewards strings; counsel for the Rewards terms.
7. Disk space on this Mac before M7-6.

## 17. Recommended merge order (into release-candidate only, each on the founder's word)

1. fitflex-functions#494 (permissions) — the app and portal rely on it.
2. fitflex-functions#497 (UAT profile).
3. fitflex-portal#377 (test only) once its re-run is green.
4. fitflex-mobile#375 → #376 → #377 → #378 → #379 → #380, in that order (each contains the previous).
5. fitflex#223 (docs), then a parent submodule re-point.

Promotion to main is a separate decision: functions → portal → mobile → parent, with all Rewards switches off.

## Standing reminders

Trainer and vendor settlement remain manual. Legal texts are draft pending Tanzanian counsel. All Rewards switches are off in production. Swahili is draft pending native review. No real phone has run any M7 screen.
