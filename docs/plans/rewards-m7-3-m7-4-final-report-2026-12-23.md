# FitFlex Rewards — final report: M7-1E/M7-2 acceptance, M7-3, M7-4, integrated acceptance, M6f readiness

Brief: "M7-1E and M7-2 conditional acceptance, M7-3 and M7-4 implementation authorisation, and M6f UAT readiness"
(Parts A–I). Date 2026-12-23. **Stopped for founder review.**

- Nothing reached `main`, production, live data, AzamPay, payments or payouts.
- No Firebase, Apple or GitHub secret or variable was created or changed. Nothing went to a store, and `uat/rewards-apk`
  was not triggered.
- Every Rewards flag is still off in production.

---

## 1. Exact merge commits (all into `release-candidate`)

All are ordinary merge commits, pinned with `--match-head-commit` to the verified full head, with no auto-merge.

| Repo | PR | Verified head | Merge commit | Post-merge check |
|---|---|---|---|---|
| functions | #486 flaky web-gym-profile test | 49433ae | 38e767b | CI green |
| functions | #487 M7-1E-1 enrolment closure | caed50c | 9e8b4da | CI green; closure 13/13; loyalty 342/342 |
| functions | #488 M7-1E-2 emergency termination | d073640 | 586a928 | CI green; termination 8/8; backend 5150/5150 on the identical tree |
| portal | #369 M7-2 builder + D-R113 CI + D-R114 phone wizard | — | 4b5922cf6012d253435cf121745d0a24c1387dbc | CI green; campaign e2e in the CI real-backend job |
| functions | #480 UAT health declaration | — | 21d8d9897f2af6cc708768a91aeac8d7a126f2b5 | CI green; UAT/health 17/17 |
| functions | #489 M6f second UAT instance (retargeted to RC after #480) | 17a6a89e099bef671d913defb1ae49b82b83c982 | f60b9b146dfc4cf7cb5c8863809ee7e26a8f8c02 | CI run 51363377314 green (14m15s); RC tree identical to the tested head; 34/34 specs; second-instance gateway 18/18 |
| mobile | #357 device UAT build (refreshed, verified) | 7147492edbf395dd80bee5de2556077d074e886e | aac9c258dcc1be2c8f662c61c908ecd0eb9468bd | APK build green; RC tree identical to the head; full suite +5142 −2 (both failures pre-existing on RC, §12) |

The mobile#357 merge did **not** run the UAT APK workflow. The only runs it started were the normal RC "Build Flutter
APK" and the RC web preview.

### Addendum 2026-12-23 (later): M7-3 and M7-4 merged on the founder's instruction "Merge the M7-3 and M7-4 stack when green"

Each was merged only after all six portal checks were green, as an ordinary merge commit pinned to the verified head.
The stacked PRs were retargeted to `release-candidate` first so that CI ran on them.

| PR | Verified head | Merge commit |
|---|---|---|
| portal#372 M7-3a | c5f505e35026aa82b9ffa86212c2e68ba66ff6bc | d93b444f022be963e43931ee885a8511b4eb6be8 |
| portal#371 M7-3c | a4b25d01d12a15270263b4d2fb5f544ddd3494d4 | fd0bd0d858f402d85afb0154ee7d43abe69b6b8d |
| portal#373 M7-3b | d36ab4a019144758a30c12c2b9f161d0ae17d86e | 67e1c2375d3ee75d5d846895412bd5fc9de315d4 |
| portal#374 M7-4 + Part F acceptance | 23e7f7ff5801e6d41634b30c48fba803bac4c17a | b36572bbfa34bbc72bbcc049a29813d9a0e504e7 |

Post-merge regression on the exact release-candidate tree (b36572b, which also holds another session's portal#370):
type-check clean; campaign suite on the real isolated backend, flag on **41 passed, 2 skipped**, flag off **2 passed,
41 skipped**. Flags stay off; nothing was deployed; `main` is untouched. The rows for these four PRs in §2 below are
therefore closed; functions#490, mobile#370 and parent#216 remain open.

## 2. Remaining open PRs (founder review; none to be merged automatically)

| Repo | PR | Content | Base |
|---|---|---|---|
| functions | #490 (bdeaa24) | F-1 reviewer attribution (D-R112) | RC |
| portal | #372 (c5f505e) | M7-3a status, approved vs proposed terms, withdraw, prepare a change | RC |
| portal | #373 (d36ab4a) | M7-3b operations: pause/resume, closure, inventory, notices | #372 |
| portal | #371 (a4b25d0) | M7-3c owner grants/removes "Manage reward campaigns" | RC |
| portal | #374 (23e7f7f) | M7-4 FitFlex admin governance + Part F acceptance spec and driver | #373 |
| mobile | #370 (cec2620) | D-R118 isolated iOS Simulator UAT build | RC |
| parent | #216 | Docs: decisions, registers, guide, this report | RC |

Other sessions' PRs were left alone: portal#368, mobile#369, mobile#313.

## 3. D-R110..D-R118 traceability

| Decision | Where | Status |
|---|---|---|
| D-R110 closure categories | functions#487 (9e8b4da); portal closure categories #373 | Backend merged; portal open |
| D-R111 no extra switch | functions#487; Part F J28 proves switch-off on the real routes | Done |
| D-R112 reviewer attribution | functions#490 | Implemented, awaiting review |
| D-R113 portal CI runs campaign e2e | portal#369 (4b5922c) | Done; ran green on #371/#372 |
| D-R114 phone-width wizard | portal#369 | Done |
| D-R115 combined lifecycle regression | functions#487/#488 specs | Done |
| D-R116 original vs proposed comparison | portal#372 (partner), #374 (admin) | Implemented, open |
| D-R117 inventory breakdown | portal#373 (partner), #374 (admin); same server figures | Implemented, open |
| D-R118 native iOS UAT | mobile#370 (Simulator route) | Implemented, open; a physical device needs separate approval |

These statuses are also in `docs/decisions/rewards-decision-register.md`.

## 4. Reviewer attribution correction (F-1, functions#490)

- A reviewer who rejects or asks for changes never becomes the commercial author of the editable terms.
- Attribution is kept separately for:
  - the creator;
  - the actual commercial editor;
  - the submitting owner;
  - the rejecting reviewer;
  - the required-change author;
  - the approving reviewer.
- An otherwise independent reviewer may approve a corrected submission they rejected.
- Still refused:
  - self-approval;
  - approval by a reviewer affiliated with the gym;
  - approval of terms the reviewer authored or submitted.
- Two-person termination is unchanged.
- Tests: 7 regression tests, including termination after a reject → correct → same-reviewer-approves cycle; loyalty
  357/357.
- Audit logs are not rewritten.
- **Not merged.**

## 5. M7-3 (partner lifecycle, portal)

**#372 (M7-3a):**
- a status line with the reason and who acted;
- approved terms and proposed terms side by side, each change highlighted, with which members keep the original terms
  (D-R116);
- withdraw from review;
- prepare a change to a live campaign.

**#373 (M7-3b):**
- owner pause and resume;
- manager emergency pause (the owner is told);
- FitFlex holds cannot be lifted by the gym;
- controlled enrolment closure with D-R110 categories, recommending pause for temporary constraints;
- inventory breakdown (D-R117): approved, available, reserved, issued and outstanding, under review, redeemed;
- threshold warnings;
- increases that need commercial review;
- notices.

**#371 (M7-3c):**
- the owner grants or removes `loyalty_manage` per staff member;
- it is separate from giving rewards (`loyalty_redeem`).

**Scope limits:**
- No backend change and no admin permission expansion.
- 72 + 135 + 3 strings, English and draft Swahili.

## 6. M7-4 (FitFlex admin governance, portal#374)

The page is `/admin/loyalty-campaigns`, behind `NEXT_PUBLIC_LOYALTY_CAMPAIGNS`, for admins with the existing `loyalty`
scope. It has:

- a queue dashboard: waiting, active, paused, rewards owed;
- search and a status filter;
- a table on desktop and cards on phones;
- a detail page with:
  - the original vs proposed comparison and the members affected;
  - English and Swahili previews;
  - stock;
  - the Pass-exposure ceiling review;
- approve, or reject with required changes (field + message) and a FitFlex-only internal note;
- hold, suspend and lift (FitFlex holds only);
- termination:
  - an impact view (members, rewards owed);
  - a proposal with a category;
  - a second-admin approval with "I understand";
  - a refusal when the impact is stale;
  - withdraw or reject.

**Self-interest:**
- The page warns when the admin wrote or submitted the item.
- Gym affiliation is known only to the server, which refuses it in words.

**Scope limits:**
- 233 `ac.*` strings in English and draft Swahili.
- No backend change. **No new admin permission**: the existing `loyalty` ACL scope is reused.

## 7. Permission matrix

The backend `CAPABILITIES` (`src/shared/loyalty-rules.mjs`) is the source of truth. The portal only hides what the
server refuses anyway.

| Action | Owner | Manager (`loyalty_manage`) | Redeem staff (`loyalty_redeem`) | Ordinary staff | Other gym's owner | FitFlex admin (`loyalty`) | Affiliated / self-interested admin |
|---|---|---|---|---|---|---|---|
| View campaigns | ✓ | ✓ | ✗ | ✗ | ✗ (403) | ✓ | ✓ (view) |
| Prepare/edit draft, discard | ✓ | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ |
| Hand over to owner / return | return ✓ | hand over ✓ | ✗ | ✗ | ✗ | ✗ | ✗ |
| Submit to FitFlex, withdraw | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| Pause / resume (gym holds) | ✓ | ✓ (owner told) | ✗ | ✗ | ✗ | — | — |
| Resume a FitFlex hold | ✗ | ✗ | ✗ | ✗ | ✗ | lift ✓ | ✗ |
| Close enrolment, add stock, cancel | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| Redeem a reward at the counter | ✓ | ✓ | ✓ | ✗ | ✗ | ✗ | ✗ |
| Approve / reject | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ | ✗ (server refuses) |
| Suspend (emergency) | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ | ✓ |
| Terminate | ✗ | ✗ | ✗ | ✗ | ✗ | propose ✓; approve only a **different** admin | ✗ approve |
| Admin page without `loyalty` scope | — | — | — | — | — | redirected away | — |

## 8. Lifecycle transitions exercised

1. draft → handed over → returned → handed over → submitted;
2. rejected (required changes) → corrected → resubmitted → approved;
3. scheduled → active (lifecycle run);
4. active → paused (owner / manager) → active;
5. active → FitFlex hold / suspended → lifted;
6. active → enrolment closed → existing cards complete → rewards issued and redeemed;
7. active → termination proposed → (stale impact refused) → approved by a second admin → ended, with earned rewards
   protected;
8. live revision approved → existing members keep the old target, new joiners get the new one.

## 9. Integrated acceptance results (Part F)

**Integrated run:**
- Where: an integration worktree with #371 merged locally into #374 (#372 and #373 are included by stacking).
- Backend: the real isolated backend at functions RC (`fitflex_e2e_*` databases).
- Flag on: **41 passed, 2 skipped**. Flag off: **2 passed, 41 skipped**. Both after one test fix (§12).
- Results file: `acceptance-results.json` (18 records, all ok).

| # | Journey | How verified |
|---|---|---|
| 1–4 | Manager prepares, owner returns, manager corrects and hands over, owner submits | **UI** (loyalty-campaigns.spec, owner and manager) |
| 5–7 | Reviewer rejects with required changes, owner corrects, eligible reviewer approves | **UI** (M7-2 approval tracking + M7-4 reject/approve) |
| 8 | Campaign becomes active on its start | **Service** (lifecycle run) |
| 9 | Direct member joins | **Service** (run at service level in that round; the member join screens have existed in the app since M5 — corrected 2026-12-24, D-R121) |
| 10 | Pass-history member joins; 1-visit member refused (`visits_required`) | **Service** |
| 11 | Welcome credits applied, capped (2 of target 4) | **Service** |
| 12 | Revision protects existing members (4 vs 5) | **Service** + **UI** comparison (#372/#374) |
| 13, 14 | Inventory thresholds; increase needs commercial review | **UI** (operations items 16–18, D-R101; M7-4 Pass ceiling) |
| 15, 16 | Owner pauses/resumes; manager emergency pause | **UI** |
| 17 | Controlled enrolment closure | **UI** |
| 18 | Existing member completes the card after closure | **Service** |
| 19 | New join and rejoin refused (`enrolment_closed`) | **Service** |
| 20 | Emergency suspension | **UI** (M7-4) |
| 21 | Independent termination (proposer refused `second_approver_required`) | **UI** (M7-4) + **service** |
| 22 | Stale termination impact refused | **UI** (M7-4) |
| 23 | Earned reward protected after termination; late visit earns 0 | **Service** |
| 24 | Redemption after closure; retried confirm gives the same answer, one redemption | **Service** |
| 25 | Staff permission revoked mid-operation: next action refused in words, then 403 | **UI** + **HTTP** |
| 26 | Owner reading a notice does not mark it read for the manager | **Service** |
| 27 | Stale version refused, network loss explained, retry succeeds; duplicate join → one enrolment | **UI** + **service** |
| 28 | Switches off: campaigns, enrolment and master switch answer `404 feature_disabled` on the real routes; stamping off earns 0; flag-off portal | **HTTP** (real routes in-process) + **UI** |
| 29 | Other gym's owner refused on list, detail, pause and admin routes; nothing shown in UI | **HTTP** + **UI** |
| 30 | Financial isolation: 42 money tables, fingerprint unchanged across the whole run | **Database fingerprint** |

**Synthetic accounts** (all made up, in throw-away databases):
- gym owner;
- campaign manager;
- redeem-only staff;
- staff with both permissions;
- ordinary staff;
- another gym's owner;
- FitFlex reviewers 1, 2 and 3;
- an affiliated admin;
- an admin without the loyalty scope;
- a direct member;
- a Pass visitor;
- a previously enrolled member.

**API-only simulation is labelled.** "Service" and "HTTP" rows have no member screen yet (M7-5). They run the
backend's own services, or its real routes mounted in-process, against the isolated database.

## 10. Screenshots and visual review pack

- **M7-4** (reviewed visually):
  - desktop 1280: queue, detail, compare, decision, termination, loading, empty, failure;
  - tablet 768 and phone 360: queue, compare, termination;
  - Swahili 360 and 768.
- **Part F** (UI states):
  - J25: refused after the permission was removed (permission denied);
  - J27: stale version and network failure, then success;
  - J29: the other gym sees nothing.
- **M7-3**: the screenshots in the #372/#373 PRs.
- **M7-2**: `rewards-m7-2-visual-review-pack-2026-12-23/` and `rewards-m7-2-mobile-wizard-screenshots-2026-12-23/`.
- **iOS**: Simulator stop screen in fitflex-mobile `docs/uat/evidence/`.

The local screenshot sets are in the session scratchpad, not committed. They can be attached to #374 on request.

## 11. Local and remote CI evidence

| Item | Local | Remote |
|---|---|---|
| functions #486–#489 | specs as in §1 | Backend Unit Tests green on each |
| portal#369 | campaign config green | green incl. real-backend campaign job |
| portal#371, #372 | integrated run 41/41 | Type-check, real-backend job (with campaign e2e) and shards 2/3, 3/3 green; shard 1/3 and build flags still running at the time of writing |
| portal#373, #374 | integrated run 41/41; tsc clean | no CI: a stacked PR does not target RC, so CI runs once it is retargeted |
| mobile#357 | +5142 −2 (pre-existing) | APK build green |
| mobile#370 | uat_build_test 28/28; analyze clean; Simulator run | Build Flutter APK on the PR |

## 12. Remaining defects and known limitations

- **Pre-existing on mobile RC** (not Rewards; reproduced on clean RC 4a7acd6): `test/member_activity_test.dart`
  "a plain gym visit opens to log what was done" and "a visit with a logged session lists it once, inside". These are
  likely date-dependent fixtures around the 48-hour window. Reported, not fixed.
- **Pre-existing:** the Swahili environment strip shows "[SW pending review]" twice.
- **Test fix:** the M7-4 "retry" test assumed an empty global queue. Once #371's data shared the database, it was not
  empty, so the test now accepts rows or the empty message (23e7f7f).
- **Gym affiliation:** it is known only to the server, so the admin page cannot warn before the refusal.
- **UAT portal build** does not include the campaign screens (`NEXT_PUBLIC_LOYALTY_CAMPAIGNS`). M6f covers the member
  and redemption journeys.
- **Disk:** the Mac's disk is about 99% full (about 5 GB free). I deleted regenerable build folders.

## 13. Financial isolation

- No payment, payout, settlement, invoice, refund, commission, wallet or AzamPay code was changed.
- Part F checked 42 money tables before and after every journey, by row count + md5: **no change**.
- Rewards creates no charge. Cost figures in the builder are labelled planning-only (D-R85).
- Vendor and trainer settlement remain manual.

## 14. M6f readiness

**Ready locally:**
- second UAT instance (functions#489 on RC);
- health proof (#480);
- Android UAT build (#357 on RC);
- iOS Simulator build (mobile#370, open);
- founder action guide `rewards-m6f-founder-action-guide-2026-12-23.md`.

**Blocked on the founder:** Firebase UAT project and apps, the GitHub secret and variables, triggering
`uat/rewards-apk`, devices.

**No physical-device verification has happened.**

## 15. Native iOS status

- Simulator route: built and run on the iPhone 18 Pro Simulator (iOS 27) as `com.fitflexafrica.app.uat`, beside the App
  Store app. It correctly stopped with `backend` when no isolated backend was present.
- Not yet run against a real UAT backend with a real UAT Firebase iOS app.
- A physical iPhone needs a signed build, which would create an App ID, a profile and a device registration. That needs
  a separate founder decision (options A, B, C in the guide §6).

## 16. Founder actions

1. Review and decide on functions#490, portal#372 → #373 → #374 and #371, mobile#370, parent#216.
2. Firebase UAT project: Android app `com.fitflexafrica.mobile.uat`, and (for native iOS) iOS app
   `com.fitflexafrica.app.uat`.
3. GitHub: `GOOGLE_SERVICES_JSON_UAT`, `UAT_FIREBASE_PROJECT_ID`, `UAT_API_ALLOWED_HOSTS`, `UAT_API_BASE`.
4. OK to start the m6f instance on the LAN; then trigger `uat/rewards-apk` (or authorise me to push it).
5. The iPhone route decision (Safari now; Simulator; device approval).
6. Devices and kit; run the sequence; sign off.
7. Native Swahili review of the M7 strings (register updated); counsel on legal text.

## 17. M7-5 mobile parity readiness

- **Backend:** every member and partner route M7-5 needs is on RC and was exercised in Part F (J8–J12, J18, J19, J23,
  J24, J26–J28).
- **Labels:** the server returns codes, so the wording lives in the clients. The keys are listed in the localisation
  register.
- **Patterns to reuse:**
  - the stop and ribbon pattern;
  - status, comparison and inventory semantics, defined by #372/#373 and verified against the server.
- **Gaps before M7-5:** the merge decisions above, and the pre-existing member_activity test failures on mobile RC
  (better fixed first so the suite is green).
- **M7-5 has not been started** (Part I).

---

Reminders:
- Every Rewards flag is off in production.
- Swahili is draft pending native review.
- Legal text is draft pending Tanzanian counsel.
- Vendor and trainer settlement are manual.
- No device has been tested.
- No `main` promotion is authorised.
