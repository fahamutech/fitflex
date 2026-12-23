# FitFlex Rewards: M6b closure and M6c member redemption — completion report

**Date:** 2026-12-21. Submitted for founder review.

**Not done:**
- Nothing went to `main`, nothing was deployed, and no flag is on anywhere.
- No production job is registered, and no live staff permission was changed.
- M6c (fitflex-mobile#359) is **open and not merged**.
- M6d and later were not started.

**Reminders:**
- Trainer and vendor settlement is still manual.
- The legal and terms text is still a draft pending Tanzanian counsel.
- All Swahili in this work is a draft awaiting native review.

---

## 1. M6b fixes and merge commits

All merges went into `release-candidate`, in dependency order. For each one, the branch was refreshed onto the latest RC first, CI was green on the exact head commit, it was a plain merge (never auto-merge), and the RC head was re-checked just before merging.

| Order | PR | What | Head merged | CI run | RC merge commit |
|---|---|---|---|---|---|
| 1 | functions#473 | A1: decision-scope governance | — | green | `134926a` |
| 2 | functions#471 | M6b, plus A4, A5, D-R59, D-R60, D-R61 | `90d7675` | 50797036370 | `8bd52ad` |
| 3 | functions#472 | O-1 ended-Pass notice, plus A3 | `3a12021` | 50800613956 | `db76545` |
| 4 | portal#364 | M6b Reward cases screen, plus A2/A3/A4/A5/D-R59 | `ddfb1d5` | 50792981357 | `ab2ce74` |
| 5 | mobile#358 | O-1 card notice, plus A3 | `b530270` | 50791041761 | `221efb7` |

**A4: escalation keeps information requests.**
- `infoRequestedFrom`, `infoRequestedAt` and `infoRequestedBy` survive manual escalation, SLA escalation and senior review.
- Only one party is asked at a time (`409 information_request_open`).
- A decision closes an unanswered request and records it.
- The browser run confirms the SLA run leaves the request open (§8).

**A5: appeals.**
- Each party that filed may appeal once, within 7 days.
- A second party's appeal joins the open one, so there is one investigation with each party's evidence kept separate.
- Appeals need an independent reviewer: the original decision-maker is refused (`separation_of_duties / independent_reviewer`).
- No second restoration: once restored, nothing more can be appealed.

**D-R59:** the admin list shows `deciders { count, required, ready }`, with at least 2 independent active decision-makers required. The portal warns when there are fewer.

**D-R60:**
- `sla-run` accepts `{ checks }` covering escalation, senior review and information follow-up. Each check is idempotent.
- Job definitions exist in `src/jobs/`, switched off and **not registered**.

**D-R61:**
- Customer-safe case messages in `src/shared/loyalty-case-messages.mjs`: English plus a Swahili draft, 11 messages.
- Nothing is delivered (that is M9).

## 2. Governance and CI evidence

**A1:**
- `loyalty_redemption_admin` can be granted **and revoked** only by a super-admin. Deleting a holder also needs a super-admin.
- Holding the scope does not allow delegating it.
- Super-admin status alone gives no decision power.
- The M6b spec covers revocation: a revoked holder is refused at once with `missing_scope`.
- **No live staff permission was granted or revoked.** The decision-makers in UAT exist only in a throw-away local database.

**A2:**
- `portal-checks.yml` now runs the Reward cases e2e with the flag on and with it off.
- It runs against the real backend on its own throw-away CI database, with synthetic data and a reward-code key generated for the run.
- It uses no production host or secret, and provisions and deploys nothing.
- Evidence: run 50792981357, "Run e2e (reward cases, flag on)" 5 passed / 1 skipped and "flag off" 1 passed / 5 skipped.
- English/Swahili and mobile-width cases are inside those specs.

## 3. Integrated regression (A6)

| Suite | Code | Result |
|---|---|---|
| Backend, full, pre-merge (integrated) | RC 339dec3 + #473 + #471 + #472, DB `fitflex_ci_int_m6b_1221` | **5032 / 5032** (819 s) |
| Backend, full, post-merge | RC `db76545`, DB `fitflex_ci_rc_m6b_post_1221` | **5032 / 5032** (700 s) |
| Portal e2e, default suite, **full run** | #364 + integrated backend, DB `fitflex_e2e_pdef_1221` | 983 passed, **2 failed**, 68 skipped, 35 not run |
| Portal e2e, **rerun** of the 2 failing files only | fresh DB `fitflex_e2e_pdef2_1221` | 37 / 37 |
| Mobile, full, post-merge | RC `221efb7` | analyze clean; 5003 passed, 1 skipped |

**The two full-run failures:**
- `vendor-import.spec.ts:108`: `read ECONNRESET` while warming `/vendor/import/new/`.
- `vendor-management.spec.ts:5`: 30 s test timeout.

Both are in vendor screens that Rewards does not touch, and both pass on rerun. **They are reported as full-run failures**: the rerun is listed separately and does not replace the full-run result.

## 4. O-1 closure and translations (A3)

`membershipNotice` now names the situation:

| Value | Situation | Mobile wording |
|---|---|---|
| `pass_ended_pass_only` | Pass-only campaign | own EN + SW |
| `pass_ended` | Combined campaign; neither a Pass nor a membership here is active | own EN + SW |
| `pass_ended_membership_counts` | Combined campaign; the active membership here still counts | own EN + SW |
| `pass_ended_reward_kept` | A completed card whose issued reward stays valid | own EN + SW |

- Plus "rewards you've already earned stay valid" when `heldRewards > 0`.
- All new Rewards strings in portal and mobile have complete Swahili drafts. Placeholders are gone.
- Guards fail on a placeholder, a missing key or English fallback. The portal checks this at compile time and in e2e; mobile checks it in the copy test.
- Native review is tracked in `docs/i18n/rewards-swahili-native-review.md`, now including the M6c keys.

## 5. M6c summary

fitflex-mobile#359, branch `feat/loyalty-m6c-member-redemption-1221`, cut from RC `221efb7`. It sits behind build flag **`LOYALTY_REDEMPTION` (off)**. With the flag off, the app behaves exactly as M5.

| Part | Delivered |
|---|---|
| M6C.1 reward states | Ready, ends soon, given back, not available right now, being checked, used, ended, cancelled ("being prepared" stays on the card). Shows name, picture, gym, description, earned, use by (EAT), extra-time note, terms, availability and support. The code button appears only when the server allows it. An ended Pass does not block an earned reward. |
| M6C.2 reward code | Server QR + 6-digit code with a server-timed countdown and "get a new code". Code end ≠ reward end. Nothing is generated locally and the check-in QR is not reused. The code is never kept: it is hidden in the background and cleared on leaving, sign-out or account change. Duplicate taps are ignored and offline is handled. |
| M6C.3 confirmation | Polls every 3 s while the code is live. Success shows only when the server says `redeemed` with a reference, then shows the reference, reward, gym, time, a "collect from staff" note, the history link and "Report a problem". Every refusal has its own wording. History separates the use that stands from corrected ones. |
| M6C.4 disputes and appeals | Report a problem: 6 reasons, text, case number. My reward cases → case: status, next step, information request and reply, decision and FitFlex message, link to the restored reward, appeal (7 days, once) or why not, timeline, and what the member sent. 30-day window with a late pathway. No uploads. Text kept on failure, duplicates refused. |
| M6C.5 quality | Light and dark themes, 320 px width, 2× text with no overflow in Swahili, screen-reader labels (the digits are read one by one), and a polite live countdown. No success is ever inferred. |

There is no backend change and no new endpoint. Design note: `fitflexmobile/docs/design/rewards-m6c-member-redemption.md`.

## 6. Mobile screen map

```
My Rewards ─ ready card → Your reward /member/rewards/items/:id
   │                         ├─ [Show my reward code] → Your reward code …/code
   │                         │      code → waiting → Reward confirmed | Code ended | Refused | Offline
   │                         ├─ When it was used (stands / corrected) → [Report a problem] …/problem/:reference
   │                         └─ My reward cases
   └─ My reward cases /member/rewards/cases → Case /member/rewards/cases/:id
          information request → reply · decision · appeal → appeal case · restored reward link
```

## 7. API contract verification

Every call was made against the merged RC backend (`db76545`) in the browser run. No field was assumed beyond what the backend returns.

| Mobile call | Endpoint | Checked |
|---|---|---|
| `memberRewards` / `memberReward` | `GET /me/loyalty/rewards[/:id]` | `state`, `redemption.available/unavailableReason`, `history[].status`, `reference` |
| `makeRewardCode` | `POST /me/loyalty/rewards/:id/code` | `credential{token, code, ttlSeconds, expiresAt}`; 409/429/503 codes |
| `reportRewardProblem` | `POST /me/loyalty/redemptions/:ref/dispute` | 6 reasons, 3–2000 characters, `duplicate_submission` |
| `rewardCases` / `rewardCase` | `GET /me/loyalty/redemption-cases[/:id]` | member view incl. `informationRequest`, `message`, `appeal{allowed, deadline, reason, appealCaseIds}`, `late` |
| `answerRewardCase` | `POST …/:id/information` | moves the case back to `in_review` and clears the request |
| `appealRewardCase` | `POST …/:id/appeal` | ≥ 10 characters; `appeal_exists` on a second try |

## 8. Redemption journey and state transitions

**How it was run (simulated, not a device).**
- The Flutter web release build of #359, with `LOYALTY_REWARDS` and `LOYALTY_REDEMPTION` on **for that local build only**, in Chromium (Playwright).
- Against the merged RC backend (`db76545`) on the isolated database `fitflex_ci_rewards_m6c_uat_1221`, with server flags `LOYALTY`, `LOYALTY_ISSUANCE`, `LOYALTY_REDEEM` and `LOYALTY_REDEMPTION_CORRECTIONS` on **locally only**, and a reward-code key generated for the run.
- **Synthetic data only.** The seed is `scripts/uat/rewards-m6c-demo.mjs`, which builds:
  - 1 demo gym and 1 campaign with an inventory of 20
  - members who earn their cards through real check-ins and stamps, with rewards issued by the real issuance run
  - one staff account with `loyalty_redeem`, one support admin, and three decision-makers
- The scope those decision-makers hold exists only in that throw-away database.
- Staff validate/confirm and FitFlex decisions are real API calls made with synthetic sessions, because the partner screens (M6d/M6e) are not built yet.
- The browser could reach only `localhost` and the Firebase JS library; **no other host was contacted**.

**Result: 172 / 172 checks passed** (43 checks × 4 runs: EN light, SW light, EN dark, SW dark). Each run seeded its own gym and people.

Steps 1–2 (completing the card and issuing the reward) happen in the seed through the real services: check-ins → stamps → `issuePending`. Steps 3–18 and every extra case run in the browser and the API.

| Check | en light | sw light | en dark | sw dark |
|---|---|---|---|---|
| Home shows the ready reward | ✅ | ✅ | ✅ | ✅ |
| 3. My Rewards shows the ready reward | ✅ | ✅ | ✅ | ✅ |
| M6C.1 details: gym, use-by date and show-code button | ✅ | ✅ | ✅ | ✅ |
| 4. member opens a reward code (QR + 6 digits) | ✅ | ✅ | ✅ | ✅ |
| 5. staff validate does not consume | ✅ | ✅ | ✅ | ✅ |
|    after validation the app still waits (no success inferred) | ✅ | ✅ | ✅ | ✅ |
| 6. staff confirm | ✅ | ✅ | ✅ | ✅ |
| 7. app shows the same reference, code gone | ✅ | ✅ | ✅ | ✅ |
| 8. history shows the redemption | ✅ | ✅ | ✅ | ✅ |
| 9. member reports a problem → case acknowledged | ✅ | ✅ | ✅ | ✅ |
| 10. FitFlex asks the member for information | ✅ | ✅ | ✅ | ✅ |
| 11a. case shows the information request | ✅ | ✅ | ✅ | ✅ |
| A4. SLA run keeps the outstanding request | ✅ | ✅ | ✅ | ✅ |
| 11b. member responds; case back in review | ✅ | ✅ | ✅ | ✅ |
| 12. correction approved by an independent decision-maker | ✅ | ✅ | ✅ | ✅ |
| 13. original redemption stays in history as corrected | ✅ | ✅ | ✅ | ✅ |
| 14. reward restored (same reward, can be used again) | ✅ | ✅ | ✅ | ✅ |
| 15. the old code is invalid | ✅ | ✅ | ✅ | ✅ |
| 16. a new code validates | ✅ | ✅ | ✅ | ✅ |
| 17. second redemption succeeds and is shown | ✅ | ✅ | ✅ | ✅ |
| 18. inventory consistent (1 reward row; redemptions corrected,effective; campaign issued 5) | ✅ | ✅ | ✅ | ✅ |
| ended membership: earned reward still shows the code button | ✅ | ✅ | ✅ | ✅ |
| regeneration: only the newest code works | ✅ | ✅ | ✅ | ✅ |
| concurrent confirm → exactly one redemption | ✅ | ✅ | ✅ | ✅ |
|    app shows the one confirmed reference | ✅ | ✅ | ✅ | ✅ |
| late pathway: report still possible, reviewed as an exception | ✅ | ✅ | ✅ | ✅ |
|    late case is marked late | ✅ | ✅ | ✅ | ✅ |
| no duplicate report | ✅ | ✅ | ✅ | ✅ |
| rejected dispute decided | ✅ | ✅ | ✅ | ✅ |
| rejected: decision, message and appeal offer shown | ✅ | ✅ | ✅ | ✅ |
| standard appeal opened (one per party) | ✅ | ✅ | ✅ | ✅ |
|    a second appeal is refused | ✅ | ✅ | ✅ | ✅ |
| appeal cannot be decided by the original decision-maker | ✅ | ✅ | ✅ | ✅ |
| appeal approved by an independent reviewer → reward restored once | ✅ | ✅ | ✅ | ✅ |
|    appeal case shows the restored outcome | ✅ | ✅ | ✅ | ✅ |
| cross-member: another member cannot see my reward, case or make my code | ✅ | ✅ | ✅ | ✅ |
| exceptional appeal opened by FitFlex | ✅ | ✅ | ✅ | ✅ |
|    exceptional appeal decided by a third person | ✅ | ✅ | ✅ | ✅ |
| restored reward: a new code is issued | ✅ | ✅ | ✅ | ✅ |
| background: code hidden | ✅ | ✅ | ✅ | ✅ |
| resume: code back | ✅ | ✅ | ✅ | ✅ |
| connection lost: offline note, no success | ✅ | ✅ | ✅ | ✅ |
| code expiry ≠ reward expiry: code ended, reward still usable, no success | ✅ | ✅ | ✅ | ✅ |

**State transitions seen:**
- Reward: `issued` → code → validation (still `issued`) → `redeemed`.
- Dispute → information needed → in review → correction approved → reward `issued` again (same row) with the redemption marked `corrected`.
- New code → `redeemed`, with history showing one use corrected and one standing.
- Inventory stayed at 1 reward row, and the campaign issued count did not move on the restore.

**Not covered in the browser:**
- 2× text size. Browsers have no OS text scale, so this is covered by widget tests at 2×.
- The server flags off. This is covered by the backend specs (404 `feature_disabled`); the build flag off is covered by widget tests.
- A server outage beyond lost connection. 503 `redemption_not_configured` and 429 are covered by widget tests and M6a specs.

**Earlier attempts, for the record:**
- Two runs before these had failures in **my test script**, not the app:
  - a fixed wait ran before the page had loaded
  - the expired-code check fired about 10 s before the code's 5-minute end, and the backend correctly still accepted the code
  - one pair of dark runs could not load the Firebase JS library from gstatic, an external network fetch
- After fixing the script, all four runs above passed from fresh seeds.

## 9. Dispute and appeal journeys

The same runs also covered:
- **Rejected dispute:** a late report (redemption 35 days old) is accepted, marked late, and rejected by decision-maker A with a member message.
- **Standard appeal:** made by the member in the app and decided by B. A is refused as the original decision-maker. The appeal is approved and the reward restored once. A second appeal is refused (`appeal_exists`).
- **Exceptional appeal:** opened by FitFlex on a rejected case the member had not appealed, and decided by a third decision-maker (C).
- **Duplicate report** on the same redemption is refused (`duplicate_submission`).

## 10. English / Swahili evidence

- Every new M6c string exists in English and Swahili.
- The copy guard in `test/rewards_test.dart` fails on a missing key, a placeholder, English fallback in a line of more than 3 words, or mismatched `{placeholders}`. It passes: 66/66.
- Widget tests render the reward, code and case screens in Swahili at 320 px and 2× text with no overflow.
- Two full browser runs were in Swahili (light and dark), checking Swahili labels on every step.
- **Limitation:** the free-text "message from FitFlex" is shown as the decision-maker typed it. In UAT that was English, so it appears in English on Swahili screens. The fixed system messages (D-R61) have Swahili drafts.
- All Swahili is a draft marked `// TODO(sw-review)` and listed in the native-review tracker.

## 11. Screenshot pack

- Folder: `docs/plans/rewards-m6c-screenshots-2026-12-21/`, with `index.md` and the ZIP `docs/plans/rewards-m6c-screenshots-2026-12-21.zip` (≈ 12 MB).
- 76 images: the 15 required screens plus 4 extras, each in EN light, SW light, EN dark and SW dark.
- The extras are the appeal case with the reward given back, an ended membership whose reward is still usable, and a 320 px screen.
- **Labelled simulated:** Flutter web in Chromium, not a physical device.
- **Credentials:** every code in the pictures was consumed, replaced or expired. A database check when the pack was made found **0 live codes**. The database is local and throw-away.

## 12. Test counts

| Suite | Result |
|---|---|
| M6c new widget/unit tests (`test/rewards_redemption_test.dart`) | **44 / 44** |
| Rewards copy and M5 tests (`test/rewards_test.dart`) | 66 / 66 |
| Mobile full suite on the M6c branch (local) | **5047 passed, 1 skipped**, analyze clean (RC base 5003 + 44) |
| Browser journey (real backend), 4 runs | **172 / 172** |
| Backend full, post-merge RC `db76545` | 5032 / 5032 |

## 13. Integrated backend + mobile results

- Mobile #359 build ↔ backend RC `db76545` (functions #471/#472/#473 merged) on an isolated database: 172/172 (§8).
- Every member endpoint the app calls answered with the fields the app reads. No contract drift was found, and no backend change was needed.
- The M5 member journeys (join, stamps, missing-stamp request, leave) are covered by the M5 widget tests, which pass in the 5047 run. **The M5 browser journey was not rerun against this build.** The M6c run covers My Rewards, the card → reward link and the M5 home card.

## 14. Remote CI

- fitflex-mobile#359, head `0bb6a6f`, run 50834227072 "Build Flutter APK": **success**.
- That run covers analyze, the full Flutter tests and the debug APK.
- Not merged.

## 15. Still needs a physical device (M6f)

- Camera scan of the member QR by a partner device at a real counter. M6d does not exist yet; UAT used the API.
- Background and lock-screen behaviour on Android and iOS. The browser run simulates hidden/visible.
- Real network loss on a phone. The browser run used Playwright offline mode.
- TalkBack and VoiceOver reading the code, countdown and case timeline.
- Screen brightness and readability of the QR at the counter, and the size of the 6 digits on small phones.

## 16. Risks

- **Members may close the page before confirmation.** Success is only shown from the server. If the member leaves, the confirmation still appears in history and My Rewards, but there is no push notice until M9.
- **Polling every 3 s while a code is open.** This is bounded by the code's lifetime (5 min by default), so at most about 100 requests per code, and it stops on background.
- **The restored reward's use-by date** comes from the server (≥ 7 days after restoring). The app shows the extra-time note but cannot explain the exact rule.
- **Swahili wording** is a draft. Code-ended and countdown lines are read at the counter and need native review first.
- **No partner screens yet (M6d/M6e).** Real staff behaviour, such as confirming before handing over, is untested.
- **Settlement:** redemption does not touch payouts. Trainer and vendor settlement is still manual.

## 17. PR URLs and commits

| Repo | PR | State | Commits |
|---|---|---|---|
| fitflex-functions | #473, #471, #472 | merged into RC | `134926a`, `8bd52ad`, `db76545` |
| fitflex-portal | #364 | merged into RC | `ab2ce74` |
| fitflex-mobile | #358 | merged into RC | `221efb7` |
| fitflex-mobile | **#359 M6c** | **open, do not merge** | `c098a27` (feature), `0bb6a6f` (design note) |
| fitflex (parent) | #216 docs | open, do not merge | this report, Swahili tracker |
| fitflex-mobile | #357 UAT workflow | open, not merged (as instructed) | — |

The UAT seed script `scripts/uat/rewards-m6c-demo.mjs` is local to my RC worktree and not committed. It refuses any database that is not `fitflex_ci_*` or `fitflex_uat_*`.

## 18. Recommended M6d plan (partner mobile redemption) — not started

1. **Design (docs/design):**
   - staff "Give a reward" entry from the owner/staff home
   - scan the member QR (camera) or type the 6 digits
   - a validation card with the reward, member first name + initial, valid until and gym
   - an explicit **Give reward** step, then the reference
   - every refusal: expired, used, held, paused, locked, rate-limited, wrong gym
   - EN/SW, dark, small screens
2. **Mobile:** use the existing M6a partner endpoints (`/owner/loyalty/gyms/:gymId/redemptions/validate|confirm`, list) with no backend change expected.
   - one idempotency key per validation, so a retry gives the same answer
   - the "Give reward" button is disabled while confirming
   - no member data is kept after the screen
3. **Permissions:** `loyalty_redeem` on staff (already in M6a). Owners see their gyms only. Add tests for cross-gym refusal.
4. **Partner corrections** (M6b partner endpoints): "report a mistaken confirmation" within the partner window.
5. **Tests:** widget tests per state, plus a browser journey where staff and member are two browser contexts, and physical-device checks carried into M6f.
6. **Stop points:** design review → build → PR into RC, do not merge.
