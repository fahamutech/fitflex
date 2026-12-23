# FitFlex Rewards — M6c closure verification and M6d partner mobile redemption

Completion report for founder review · 22 Dec 2026 · prepared by Claude (Opus 5.5)

**Status: STOPPED for founder review.**

Everything below is on pull requests into `release-candidate`. Nothing is merged, deployed or switched on.

Out of scope and not done:
- M6e
- mobile UAT workflow PR #357 (left unmerged)
- parent docs PR #216 (left unmerged)
- production flags, external resources, live data, live staff permissions

All testing used synthetic data in isolated local databases (`fitflex_ci_*` / `fitflex_e2e_*` on localhost).

Founder decisions D-R01..D-R66 were applied as written. Policy points that need a founder ruling are listed in §10 and §18.

---

## 1. M6c post-merge verification and regression

RC heads checked:
- functions `db76545`
- portal `ab2ce74`
- mobile `ac90fc6` (mobile#359 merged as `ac90fc6`; not re-created, not re-merged)

These are post-merge results. They are reported separately from the earlier PR-head runs.

| Check (on RC heads) | Result |
|---|---|
| Mobile `flutter analyze` (ac90fc6) | No issues |
| Mobile `flutter test` (ac90fc6) | 5047 passed, 1 skipped, 0 failed |
| Mobile RC CI run 50844940580 | success |
| Backend full suite (db76545, isolated `fitflex_ci_rc_m6a_post_1221`) | 5032 / 5032 |
| **Portal full e2e (ab2ce74 + functions db76545, isolated `fitflex_e2e_rc_m6c_1221`)** | **1000 passed, 20 failed, 68 skipped** (1.1 h) |
| Portal re-run of those 20 (`--last-failed --workers=1`) | **20 passed** (46.8 s) |

**Portal regression is closed.**
- The previous incomplete run was 983 passed / 2 failed / 68 skipped / 35 not run.
- The new full run completed: 1088 tests.
- All 20 failures were `page.goto` timeouts or `net::ERR_ABORTED`. I was building the Flutter web app and running browser journeys on the same machine at the same time.
- All 20 pass when re-run alone.
- Net result: **1020 passed, 0 failed, 68 skipped**.
- The 68 skipped are the suite's existing flag-gated skips. They were not changed.

## 2. Confirmation polling (A3) — [fitflex-mobile#360](https://github.com/fahamutech/fitflex-mobile/pull/360)

`member_reward_code_page.dart`:

- **Generation token.** `_gen` goes up whenever a new code is made, the page closes, or the account changes. Each answer carries the generation it was asked for, and an answer for an older generation is ignored.
  - This covers the race: code expires → last request still in flight → new code → old answer arrives. The old answer cannot change the new code.
  - This was tested with a held request.
- **One request at a time.** There is one polling chain per code (a one-shot timer re-armed after each answer). Requests never overlap, even within the 12 s client timeout. The manual "check" button is disabled while a check is in flight.
- **Stop and resume:**
  - Polling stops when the app goes to the background, on success, and on expiry.
  - On resume it checks once. An expired code shows "ended".
- **Bounded backoff.** While offline the interval doubles from 3 s up to a 15 s cap. It resets to 3 s after the next answer.
- **Network recovery.** Recovery cannot show a second confirmation: success is shown once, from the server's state.
- **Sign-out and account change** clear the code from memory.
- **No notifications.** Nothing is sent to production notifications.
- **Tests:** `test/rewards_redemption_test.dart` 49/49, including 5 new tests for:
  - a stale answer
  - a stale failure
  - a single in-flight request
  - backoff
  - expiry while in the background
- **Status:** analyze clean; CI green (the "Build Android APK" job runs Analyze Dart code and Run Flutter tests before the build). Not merged.

## 3. M5 regression on the integrated build

The existing M5 browser journey (`uat.cjs`) ran against:
- the integrated RC backend (functions `db76545`, isolated `fitflex_ci_rewards_uat_1220`, fresh synthetic seed)
- a web build of RC mobile `ac90fc6` (`LOYALTY_REWARDS`, `LOYALTY_REDEMPTION` on)

| Step | EN | SW |
|---|---|---|
| Campaign discovery (joinable campaign first) | PASS | PASS |
| Direct-membership enrolment → card with 0 stamps | PASS | PASS |
| Verified attendance (real camera scan of the gym QR via fake video) → stamp shown | PASS | PASS |
| Stamp reversal (dispute) | PASS | PASS |
| Reinstatement (given back once) | PASS | PASS |
| Withdrawal → card closed; re-enrolment offered, not automatic | PASS | PASS |
| Card completion; "being prepared" until issued | PASS | PASS |
| Profile tile, gym-page section | PASS | PASS |
| Missing-stamp report → reference, no stamp created | PASS | PASS |
| **Total** | **12/12** | **12/12** |

Calls to hosts other than the local servers: none.

The rest of the requested list was covered outside this journey:
- **Reward issuance, redemption and restoration** are covered on the integrated code by the M6d two-context journey (§14, steps 1–20). That build is RC `ac90fc6` plus M6d.
- **Pass eligibility and welcome credits are not in the M5 browser journey.** Its seed uses direct memberships only. They are covered by the backend specs that passed on RC (M5B specs in the 5032/5032 run: FitFlex Pass visitor joining, welcome credits under `LOYALTY_WELCOME_CREDITS`, attribution).
- I did not add browser steps for them in this round. This is stated as a gap.

Environment notes:
- The SW run had to be repeated twice.
- The first repeat reused the EN run's data.
- The second repeat ran on a fresh seed, but the backend process was still holding the previous seed's gym, so the gym QR said "gym not found". A backend restart fixed it.
- These were environment issues, not app defects.

## 4. UAT seed — [fitflex-functions#474](https://github.com/fahamutech/fitflex-functions/pull/474)

`scripts/uat/rewards-m6c-demo.mjs` and `README-rewards-demo.md`.

The seed refuses to run unless all of these hold:
- `FITFLEX_USE_CI_DB=1`
- `DATABASE_URL_CI` points at localhost / 127.0.0.1 / ::1
- the DB name matches `^fitflex_(ci|uat)_`
- `NODE_ENV` is not `production`
- the needed `LOYALTY_*` flags are on and HMAC keys are set

All six refusals were verified.

What it creates (synthetic data only):
- 2 gyms
- an owner of both gyms
- 5 staff: redeem, redeem 2, manage-only, ordinary, other-gym
- 13 members with rewards, including an ended-Pass member and a member who redeemed 35 days ago
- support staff and 3 independent decision-makers

Safety and cleanup:
- It writes what it created as it goes (output file mode 600).
- `--cleanup <file>` removes exactly those rows and refuses any other database.
- Two seeds and two cleanups returned the DB to 0 rows.

It supports the M6d partner journey: owner/staff sessions, the second gym, wrong-gym and permission cases. Physical-device testing stays separate (see §17).

CI green. Not merged.

## 5. M6d summary

| Repo | PR | What |
|---|---|---|
| fitflex-functions | [#475](https://github.com/fahamutech/fitflex-functions/pull/475) | Backend support the app needed (see §7) |
| fitflex-mobile | [#361](https://github.com/fahamutech/fitflex-mobile/pull/361) | Partner redemption in the app, behind `LOYALTY_PARTNER_REDEMPTION` (off) |

Owners, and staff who hold `loyalty_redeem`, can:
- open **Rewards** from the partner Home
- pick the gym
- scan the reward QR or type the 6-digit code
- see what the reward is, then **Confirm**, **Reward unavailable** or **Cancel**

They also get:
- **Recent redemptions** for that gym
- **Report a mistaken confirmation** (M6b correction request; FitFlex decides)
- **Correction requests** and **Reward cases**: information requests, outcome, a one-time appeal decided by someone independent

The browser UAT found two app defects. Both are fixed in #361:
- **033d4c2:** on the correction form, the heading, notice and reference were merged into the text field's accessibility node. That made one page-sized "textbox", so taps landed on the wrong control and a screen reader would read it badly. Each partner text field is now its own node. An extra empty text-field node on the code field was also removed.
- **9c4a9aa:** opening the same partner route for another gym kept the previous gym's screen (GoRouter reused the page). Pages are now keyed on the full location, so a new gym always starts a fresh screen (D-R64).

## 6. Screen map

Full design note: `fitflexmobile/docs/design/rewards-m6d-partner-redemption.md` (in #361).

| Route | Screen | Entry |
|---|---|---|
| `/owner/rewards?gym=` | Hub: active gym (changeable if the person has several) and 5 entries | Home quick action **Rewards** |
| `/owner/rewards/:gymId/redeem` | Scan / type → validation → confirm / unavailable / cancel → success or pending | Hub: Redeem a reward |
| `/owner/rewards/:gymId/history` | History: newest first, *Load more*, filters (All / Given / Corrected) | Hub: Recent redemptions |
| `/owner/rewards/:gymId/history?mistake=1` | Only redemptions still inside the correction window | Hub: Report a mistaken confirmation; success screen |
| `/owner/rewards/:gymId/history/:reference/correction` | Reason, explanation, "I confirm", Send to FitFlex | History row |
| `/owner/rewards/:gymId/cases?requests=1` | Cases this gym filed | Hub: Correction requests |
| `/owner/rewards/:gymId/cases` | All this gym's cases | Hub: Reward cases |
| `/owner/rewards/:gymId/cases/:caseId` | Status, timeline, FitFlex question + reply, outcome, FitFlex message, appeal | Case list |

Redeem states:
- `scan`
- `validating`
- `validated`
- `confirming`
- `pending` (outcome unknown)
- `success`
- `unavailable` → `unavailableDone`
- `ended` (cancelled / expired / superseded / gym changed)

## 7. API contract

All endpoints are under the existing partner guard: `chain(requireLoyalty, requireLoyaltyRedeem, requireAuth('gym_operator','gym_staff'), requireGymAccess('loyalty_redeem'))`. Literal `onGuard` arrays are not used.

**New endpoints (fitflex-functions#475), additive:**

| Method / path | Body | Answer |
|---|---|---|
| `POST /owner/loyalty/gyms/:gymId/redemptions/validations/:id/cancel` | — | 200 `{validation}`; 409 when already ended |
| `POST /owner/loyalty/gyms/:gymId/redemptions/validations/:id/unavailable` | `{reason, note?}` | 201 `{exception, validation}`; 200 `{alreadyReported:true}` for a repeat within 24 h; 422 for an unknown reason or "other" without a note |

**Changed answers (additive fields only):**
- `validate` adds `ttlSeconds`, `reward.issuingGymId`, `reward.conditions`. The countdown uses the server's TTL, never the phone clock.
- `confirm` adds `correctionWindowEndsAt`. It refuses a cancelled or reported validation with 409 `validation_ended`.
- `GET …/redemptions` adds keyset paging (`before=<iso>|<ref>` → `nextBefore`) and `status=effective|corrected`.
- History reads use a read-only guard without `LOYALTY_REDEEM`, so **history still works while redeeming is switched off** (M6D.10).
- The member reward view adds `fulfilmentIssue {at, reason}` for 24 h after an "unavailable" report.

**Migration** `20270418090000-loyalty-fulfilment-exceptions.cjs`:
- validation `endedAt` / `endReason` / `endedBy`, with checks
- a new append-only table `LoyaltyFulfilmentException` (trigger-guarded, one per validation)
- attempt outcomes `cancelled` and `unavailable`
- the down migration fails closed

**Not changed:** pricing constants, payout engine, check-in logic, `src/auth/*`.

**Mobile uses, unchanged, from M6a/M6b:**
- `validate`, `confirm`
- `POST …/redemptions/:reference/correction-request`
- `GET …/redemption-cases`, `GET …/redemption-cases/:id`, `POST …/information`, `POST …/appeal`

Deploy order: functions → mobile.

## 8. Permission matrix

Verified on the server in UAT with real sessions, and in widget tests for the app.

| Person | App shows Rewards | Server: validate / confirm | History / cases |
|---|---|---|---|
| Gym owner (operator of the gym) | Yes | Allowed (422 for a wrong code, i.e. reached validation) | Allowed |
| Staff with `loyalty_redeem` at that gym | Yes | Allowed | Allowed |
| Staff with `loyalty_manage` only | No ("no access") | 403 `acl_forbidden` | 403 |
| Ordinary staff (no loyalty scope) | No | 403 | 403 |
| Staff of another gym | — | 403 | 403 |
| Member | No | 403 | 403 |
| Staff whose `loyalty_redeem` is removed between validate and confirm | — | Confirm refused; not redeemed | — |

No live permissions were granted or changed. The revoked-permission case used a synthetic staff account in the isolated UAT DB and was restored afterwards.

## 9. Redemption lifecycle

1. **Code.** The member opens a code (QR `ffr1.` token + 6 digits, 5 min). Making a new code replaces the old one.
2. **Validate.** Staff scan or type it.
   - The app sends only `ffr1.` tokens.
   - Membership QR, event tickets and gym QR are refused on the device (D-R65). A membership QR sent to the server anyway gets `422 not_a_reward_code`.
   - The camera stops while checking. Repeated frames of the same QR within 3 s are checked once.
   - The typed code is cleared from the field once sent. Codes are never stored and are redacted from the debug log.
3. **Validation** (120 s, server TTL). It shows:
   - reward name, image and description
   - member first name + initial
   - issuing gym
   - valid until
   - conditions
   - a countdown (a screen-reader live region)

   It never shows phone, email or price. It is labelled "Checked — not redeemed yet", with the D-R63 pre-confirm line. Nothing is consumed.
4. **Confirm.**
   - One idempotency key per validation, reused on every retry.
   - The button disappears while sending.
   - On success it shows the D-R63 handover line, reward, reference, date/time and gym, with Done / Redeem another / View details / Report a mistaken confirmation.
5. **Pending.** If the answer is lost (network, 5xx, timeout):
   - The app shows "Confirmation pending — do not hand over yet".
   - Retry uses the **same key**. The server returns the original redemption, so member and partner see the same reference.
   - "Hand over" is never shown before the server confirms.
6. **Ended.** Cancel, expiry, a new code made by the member, or a gym change ends the validation. A fresh check is needed.
7. **Concurrent confirm.** Two staff confirming the same validation produce exactly one redemption.

Timings (browser, local backend, EN light; target ≤ 15 s):

| Step | Time |
|---|---|
| Tap **Check** → validation shown | 0.33 s |
| Tap **Confirm** → success shown | 0.33 s |
| Redeem screen ready → type code → check → confirm → success | **6.3 s** |

The same counter flow took 6.4 s and 7.3 s in earlier runs.

Not included in the measurement: the member opening the code, and the app's cold start (about 20 s in the test harness, which includes its own fixed waits). A real-phone timing is still owed (§17).

## 10. Fulfilment exceptions (D-R62)

**Reward unavailable:**
- It asks for a structured reason: out of stock, damaged, service not running, no staff to provide it, or other. "Other" requires a note of at least 3 characters.
- It records one `LoyaltyFulfilmentException` with the authorised actor and role.
- It ends the validation. It consumes nothing, redeems nothing and changes no inventory. The member keeps the reward.
- The member sees a neutral notice for 24 h.
- A repeat report for the same reward at the same gym within 24 h is not a second incident (`alreadyReported`).
- Each report is audited as `loyalty.reward_unavailable_at_counter`.
- No replacement, cash, extra membership or compensation is offered.

**Needs a founder ruling:**
1. the 24 h notice and de-duplication window
2. whether repeated unavailability at a gym should alert someone (proposed as an M8 metric, not built)
3. **whether an "unavailable" report should extend the reward's expiry.** It does **not** today: a reward reported unavailable on its last day can still expire.

## 11. Correction and appeal lifecycle

Partner side:
1. A partner reports a mistaken confirmation inside the correction window.
   - Reason: confirmed by mistake / wrong member / not handed over / confirmed twice / technical problem / other.
   - Explanation, and "I confirm this is accurate".
   - The app says "FitFlex decides; nothing changes until FitFlex approves; the member can still report themselves". Retries reuse the key.
2. A duplicate request on the same redemption is refused (`409 duplicate_submission`). Outside the window the app says so plainly.
3. If the member reports the same redemption, **both join the same case** (verified in UAT).
4. FitFlex can ask the partner for information. The partner answers in the app, and the case returns to review.
5. A FitFlex decision-maker decides.
   - Approved → the reward is restored, and the original redemption stays in partner and member history as **Corrected**.
   - Rejected → the redemption stands.
6. **Appeal:**
   - one per party, within the window
   - the original decision-maker is refused (`separation_of_duties`)
   - an independent reviewer decides
7. **Partner-safe view:** the partner never receives the member's own submissions or FitFlex's internal notes. The timeline is built from dated fields.

## 12. English and Swahili

- 158 `prewards.*` keys, each in English and Swahili, with no placeholders.
- All Swahili is a draft marked `// TODO(sw-review)` for native review. It was not reviewed by a native speaker.
- D-R63 English is word for word:
  - "Confirm only when the reward is available and ready to hand over."
  - "Redemption successful. Please hand over the reward to the member."
- Tests cover both languages:
  - 320 px wide at 2× text in EN and SW: no overflow
  - screen-reader labels
  - light and dark

## 13. Screenshot pack

`docs/plans/rewards-m6d-screenshots-2026-12-22/` and `rewards-m6d-screenshots-2026-12-22.zip`. The index is `INDEX.md`.

- Partner screens in EN + SW, light + dark, from the real web build against the synthetic backend. Member screens are included where they show the shared reference.
- Every code visible in a screenshot was consumed, ended or expired before the screenshot was saved.

## 14. Two-context UAT

Setup:
- Two browser contexts (member + partner owner/staff).
- Web build of #361 (`LOYALTY_REWARDS`, `LOYALTY_REDEMPTION`, `LOYALTY_PARTNER_REDEMPTION` on).
- Real backend: a local-only integration branch of #475 + #474, never pushed.
- Isolated `fitflex_ci_rewards_m6d_uat_1221`, fresh seed per run.
- FitFlex decisions were made through the real admin API with synthetic decision-makers (no M6e/M7 screens exist).
- The camera was replaced by typing the code.

| # | Step | EN light |
|---|---|---|
| 1 | Earn (completed card issued a reward) | PASS |
| 2 | Member opens a code | PASS |
| 3 | Staff opens Rewards (hub, gym shown) | PASS* |
| 4 | Validates in the app (reward, member initial, issuing gym, conditions, time left; no private data) | PASS |
| 5 | Reward not consumed; member app still waiting | PASS |
| 6 | Confirm → success, handover line, reference, gym | PASS |
| 7 | Member sees the same reference | PASS |
| 8 | Partner history: effective | PASS |
| 9 | Member history | PASS |
| 10 | Partner correction request from the app; duplicate refused (409) | PASS |
| 11 | Member reports a problem | PASS |
| 12 | Both linked to the same case | PASS |
| 13 | FitFlex asks the partner for information; partner sees it | PASS |
| 14 | Partner replies in the app; back in review | PASS |
| 15 | FitFlex approves (independent) | PASS |
| 16 | Reward restored | PASS |
| 17 | Original shown as corrected (partner + member) | PASS |
| 18 | New credential; old code refused | PASS |
| 19 | Partner redeems again in the app; member sees the new reference | PASS |
| 20 | Inventory consistent (1 reward row; redemptions corrected, effective) | PASS |
| | **Total** | **29/29** |

\* The Home quick action is present (widget-tested), but the browser harness could not find it by accessibility role, so the run opened the hub by URL. A real-device tap is owed.

| Extra | EN light |
|---|---|
| Reward unavailable (reason recorded, nothing redeemed, member notice, no duplicate incident) | PASS |
| Cancellation (ended on the server; confirm refused afterwards) | PASS |
| Validation expiry (120 s): confirm gone, fresh check needed | PASS |
| Member makes a new code during validation: old validation cannot redeem | PASS |
| Wrong gym: refused | PASS |
| Permission removed during confirm: refused | PASS |
| Two staff confirm at once: one redemption | PASS |
| Network lost after confirm: pending, same key, same reference | PASS |
| Gym changed during validation: validation ended, new gym shown | PASS |
| Membership QR refused (`not_a_reward_code`); redemptions made no check-ins | PASS |
| Expired Pass with a valid reward: redeemable | PASS |
| Duplicate correction request | PASS (main journey step 10) |
| Appeal; original decision-maker refused; independent reviewer decides | PASS |
| Permission matrix (server) and "no access" in the app | PASS |
| **Total** | **20/20** |

Results were identical in EN/SW × light/dark. See §15.

**Not run in the browser:**
- **Flags off** is covered by widget tests: the switch is off by default, independent, and needs Rewards; with it off there is no route and no Home action.
- **Redemption outage while history and cases still open** is covered by widget tests (404 `feature_disabled` keeps history and cases open with a message). The backend read-only guard is covered by #475 specs.

## 15. Test counts

| Suite | Result |
|---|---|
| Backend Rewards specs (#475) | 262/262. After the last change: M6a + M6b + M6d specs 63/63 |
| Backend full suite (#475 at 2463e0a, isolated DB) | 5039 / 5040. 1 unrelated random-data flake (`events-s5-fanout-isolation`, passed 3/3 alone) |
| Mobile partner tests (`test/rewards_partner_test.dart`) | 42 / 42 |
| Mobile full suite (#361 at a5fb06e, and again at final head 9c4a9aa) | 5089 passed, 1 skipped, 0 failed (both runs) |
| Mobile `flutter analyze` | No issues |
| M6c polling tests (#360) | 49 / 49 |
| Portal full e2e on RC | 1020 passed, 0 failed, 68 skipped (after re-running 20 load-related failures) |
| M5 browser journey on RC | EN 12/12, SW 12/12 |
| M6d two-context journey | see table below |

| Language / theme | Main | Extras |
|---|---|---|
| EN light | 29/29 | 20/20 |
| EN dark | 29/29 | 20/20 |
| SW light | 29/29 | 20/20 |
| SW dark | 29/29 | 20/20 |

The first SW-light run scored 27/29. Both failures were in my test script, not the app: it expected Swahili words ("Haijatolewa bado", "Imesahihishwa") that differ from the app's draft strings ("Bado haijatolewa", "Imerekebishwa"). After the script was corrected, the run gave 29/29.

Counter-flow timing (redeem screen ready → success) per run: 6.3 s, 6.3 s, 6.7 s, 6.3 s. Validate: 0.33–0.34 s. Confirm: 0.31–0.40 s.

## 16. Remote CI

| PR | Head | CI |
|---|---|---|
| functions#474 | 9c1e02e | Backend unit tests: success |
| functions#475 | 208ee5a | Backend unit tests: success |
| mobile#360 | 5c63f42 | "Build Android APK" job: Analyze Dart code, Run Flutter tests and debug APK all success. *(Corrected 22 Dec 2026: an earlier version said mobile CI does not run `flutter test`. That was wrong; the job runs both analyze and the full test suite.)* |
| mobile#361 | 9c4a9aa | "Build Android APK" job: Analyze Dart code, Run Flutter tests and debug APK all success |

## 17. Needs a real device (not verified)

- Scanning a reward QR with the phone camera, including:
  - camera permission prompts on Android and iOS
  - glare and low light
  - repeated frames
- The ≤ 15 s counter target on a real phone and network, including the member opening the code.
- TalkBack and VoiceOver reading of the redeem, validation, success and pending screens.
- Large system font on a phone; long Swahili on small Android screens.
- The Home quick action tap; background/resume mid-validation; app killed during confirm.

The browser runs above are simulations and say so.

## 18. Limitations and open items

- **Founder rulings needed (D-R62):** the 24 h windows; expiry protection after an "unavailable" report (not added); an M8 alert for repeated unavailability.
- **Swahili:** draft only, needs native review (tracker in this PR).
- **Pass eligibility and welcome credits:** not in the M5 browser journey; backend specs only.
- **Success screen repeats itself:** the heading "Redemption successful" sits above the D-R63 sentence, which starts with the same words (also in SW). I did not change the mandated wording. Proposal: drop the heading and keep the tick icon and the D-R63 sentence. Your call.
- **Swahili time of day:** the success screen showed "12:28 usiku" for 00:28 EAT. It uses the app's existing date formatter; native review should confirm it.
- **No M8 dashboard (D-R66).** The data is kept:
  - validation and confirmation timestamps
  - attempt outcomes (including `cancelled` and `unavailable`)
  - fulfilment exceptions
  - case timings and decisions

  That is enough to compute validation→confirmation time, success rate, abandoned validations, unavailability, failure reasons, correction frequency and partner dispute performance later.
- **Standing reminders:**
  - Vendor and trainer settlement payouts are still made by hand.
  - Legal and consent texts are drafts pending Tanzanian counsel.
  - All Rewards flags stay **off** in production.
- **Not touched:** #357 and #216 (not merged).

## 19. Pull requests and commits

| Repo | PR | Commits | State |
|---|---|---|---|
| fitflex-mobile | [#360](https://github.com/fahamutech/fitflex-mobile/pull/360) A3 polling | 5c63f42 | open, not merged |
| fitflex-functions | [#474](https://github.com/fahamutech/fitflex-functions/pull/474) UAT seed | 9c1e02e | open, not merged |
| fitflex-functions | [#475](https://github.com/fahamutech/fitflex-functions/pull/475) M6d backend | 2463e0a, 0545900, 208ee5a | open, not merged |
| fitflex-mobile | [#361](https://github.com/fahamutech/fitflex-mobile/pull/361) M6d app | a5fb06e, 033d4c2, 9c4a9aa | open, not merged |
| fitflex (parent) | [#216](https://github.com/fahamutech/fitflex/pull/216) docs (this report) | see PR | open, not merged |

## 20. Recommended M6e plan (not started)

M6e: partner portal redemption, mirroring the app on the web for front desks with a desktop.

1. **Portal counter page** under the partner area:
   - same gym bar and the typed 6-digit code (USB/QR scanner as keyboard input)
   - validation card, confirm / unavailable / cancel, pending recovery with the same key
2. **History, correction requests and cases** in the portal, using the same endpoints (no new backend expected).
3. **Shared rules:**
   - one idempotency key per validation
   - D-R63 wording
   - D-R64 gym bar
   - D-R65 refusal of membership QR text pasted into the code box
4. **Flag:** `NEXT_PUBLIC_LOYALTY_PARTNER_REDEMPTION`, wired in the deploy workflow only after approval (CI change needs approval).
5. **Tests:**
   - portal e2e with the partner permission matrix
   - two-context UAT (portal partner + app member)
   - screenshot pack
6. **Before M6e,** the founder decides the §10 policy points and the real-device run in §17 is done.
