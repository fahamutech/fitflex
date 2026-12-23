# FitFlex Rewards — M6d closure and M6e partner portal redemption

Completion report for founder review · 22 Dec 2026 · prepared by Claude (Opus 5.5)

**Status: STOPPED for founder review.**

- M6d: functions#474, functions#475, mobile#360 and mobile#361 are **merged into `release-candidate`** (not `main`).
- M6e: open as a pull request into `release-candidate`, **not merged**.
- Nothing is deployed, and no production flag is switched on.

Not done, by instruction:
- M7
- merging docs PR #216 (this report is on it)
- merging mobile UAT workflow PR #357
- production flags, external resources, live data, live staff permissions

All testing used synthetic data in isolated local databases (`fitflex_ci_*` / `fitflex_e2e_*` on localhost). Founder decisions D-R01..D-R66 are kept. D-R67..D-R71 were added and applied as written; the points that need a founder ruling are in §17.

---

## 1. M6d amendments

| Item | Where | What changed |
|---|---|---|
| D-R67 protected expiry | functions#475 | `protectedExpiry = max(currentEffectiveExpiry, confirmedIncidentTime + 7 days)`, computed through the existing hold/protection path, so overlapping holds are respected.<br>Only valid, issued rewards qualify: never shortened, an expired reward is never revived, a redeemed one is never touched.<br>The original expiry is kept (`originalExpiresAt`). The basis is audited. One adjustment per incident.<br>No extra reward, payment, refund or payout. |
| D-R68 incident lifecycle | functions#475 | One distinct incident per reward and gym per rolling 24 h. Later reports are stored and audited as duplicates (`duplicateOf`), with no second adjustment and no second notice.<br>The member notice shows for 24 h. The incident stays open past 24 h and closes on redemption or by admin resolution (`LoyaltyFulfilmentResolution`). |
| D-R69 monitoring | functions#475 | Configurable thresholds (env, defaults as decided): 3 at a gym in 7 d → operations review; 2 on one reward → prioritised investigation; 5 at a gym in 30 d → partner performance review; >10% unavailable with ≥ 20 attempts → campaign investigation.<br>Signals are records only (`LoyaltyFulfilmentSignal`); no penalties.<br>Read/resolve admin routes only. No dashboard (M8), no notification delivery (M9), no schedule. |
| D-R70 timestamps | mobile#361 | Every transactional Rewards time is 24-hour EAT in both languages: "22 Dec 2026, 00:28 EAT" / "22 Des 2026, 00:28 EAT". |
| D-R71 success screen | mobile#361 | The duplicate heading is removed. Kept: accessible success icon ("Success" / "Imefanikiwa"), the single line "Redemption successful. Please hand over the reward to the member." / "Utoaji wa zawadi umefanikiwa. Tafadhali mkabidhi mwanachama zawadi yake.", reward, gym, reference, time, next actions, and one screen-reader announcement. |
| Member notice (B1) | functions#475 + mobile#361 | `POST /me/loyalty/rewards/:rewardId/fulfilment-report` (new; the member can say it is still unavailable, once). The member reward page shows the notice, protected date, guidance, history and resolution. |
| UAT seed for M5B journeys | functions#474 | `rewards-m5b-demo.mjs` plus the shared `rewards-demo-common.mjs`: Pass-only, direct-only and combined campaigns, welcome credits, rejoin, transition and out-of-window personas. It refuses production, non-local hosts and non-`fitflex_(ci\|uat)_` databases. |

New endpoints (called out in functions#475):
- `POST /me/loyalty/rewards/:rewardId/fulfilment-report`
- `GET /admin/loyalty/fulfilment/incidents`
- `POST /admin/loyalty/fulfilment/incidents/:id/resolve`
- `GET /admin/loyalty/fulfilment/signals`
- `POST /admin/loyalty/fulfilment/signals/:id/close`
- `GET /admin/loyalty/fulfilment/indicators`

Changed responses: the partner "unavailable" call also returns `alreadyReported`, `protectedExpiry` and `signals`. The member reward view gains the notice.

## 2. D-R67..D-R71 evidence

| Decision | Automated evidence | Browser evidence |
|---|---|---|
| D-R67 protected expiry | `specs/loyalty-m6d-fulfilment.specs.mjs` (13 tests), part of the 267/267 Rewards specs on #475. Covers: max(current, incident + 7 d); never shortened; expired reward not revived; redeemed reward untouched; original kept; holds respected; one adjustment per incident. | Portal: "The reward is protected until at least 16 Feb 2027, 10:00 EAT." (`portal-17`). Member app: protected date with the original kept (`member-03`). |
| D-R68 incident lifecycle | The same spec covers: duplicate within 24 h linked with `duplicateOf` and no second adjustment; notice for 24 h; resolution on redemption or by admin. | A second report shows "already reported"; the DB has 1 incident + 1 duplicate (X5, EN+SW). One notice in the member app. |
| D-R69 monitoring | The same spec covers: the four thresholds, configurable, signals only, admin read and close. | API only; no UI by design (dashboards are M8, notifications M9). |
| D-R70 timestamps | Mobile `rewardStamp`/`rewardClock` tests on #361. Portal `eatStamp` is used on every transactional time. | Portal success "22 Dec 2026, 03:24 EAT" / "22 Des 2026, 03:33 EAT"; member notice "22 Des 2026, 03:34 EAT" (E5, `portal-04`, `member-03`). |
| D-R71 success screen | Mobile D-R71 widget tests on #361. Portal e2e asserts a single heading carrying the handover line. | Exactly one heading equal to the handover line, with icon, reward, member, gym, reference, time and next actions (E5, `portal-04`, EN+SW). |

## 3. Merge commits

| PR | Final head | Remote CI on final head | Merged → commit |
|---|---|---|---|
| [functions#475](https://github.com/fahamutech/fitflex-functions/pull/475) | 42a749b | Run Backend Unit Tests: success | **76788bd** |
| [functions#474](https://github.com/fahamutech/fitflex-functions/pull/474) | 806e56e | Run Backend Unit Tests: success | **d343282** (functions RC head) |
| [mobile#360](https://github.com/fahamutech/fitflex-mobile/pull/360) | 5c63f42 | "Build Android APK" job: Analyze Dart code ✓, Run Flutter tests ✓, debug APK ✓ | **d9f0fda** |
| [mobile#361](https://github.com/fahamutech/fitflex-mobile/pull/361) | 6afa353 | "Build Android APK" job: Analyze Dart code ✓, Run Flutter tests ✓, debug APK ✓ | **03bcb9e** (mobile RC head) |

**Order and reason:**
- #475 went before #474, because #474's cleanup deletes from #475's new tables.
- #360 went before #361. They share two files; RC + #360 + #361 had already merged without conflicts on a local integration branch.

**Checks before each merge:**
- RC fetched and its head confirmed (functions db76545 → 76788bd; mobile ac90fc6 → d9f0fda).
- Mergeable and CLEAN; plain merge commit (no auto-merge), pinned to the expected head.
- No reviews or inline comments. The one comment on #361 was my own earlier status note.
- No file overlap between #474 and #475.
- Flags: no new backend flag; mobile `LOYALTY_PARTNER_REDEMPTION` is off by default.
- Migration `20270418090000-loyalty-fulfilment-exceptions` only adds tables and nullable columns, and is dated after RC's latest migration.

**Correction to the previous report:** it said mobile CI only builds an APK and does not run `flutter test`. That was wrong. The job is named "Build Android APK", but it runs "Analyze Dart code" and "Run Flutter tests" before building. Both passed on #360 and #361's final heads. The previous report has been corrected in place.

## 4. Post-merge regression

All run on release-candidate after the four merges. Each item was run once.

**Backend, functions RC d343282:**
- full `npm test` on isolated `fitflex_ci_rc_m6d_post_1222`: **5045 tests, 5045 passed, 0 failed, 0 skipped**, 697 s.
- The same count passed before the merge on the integration branch (5045/5045).

**Mobile, mobile RC 03bcb9e:**
- `flutter analyze`: **No issues found**.
- full `flutter test`: **5100 passed, 1 skipped, 0 failed** (306 s).

**Portal:**
- RC portal is unchanged by M6d, because no Rewards PR touched portal code.
- The clean RC baseline run is in §13.

**Not run after the merge:** a fresh Flutter web two-context M6d run. The B1–B3 results (§5) come from the integration builds: RC + the same four heads, identical code. The M6e run (§12) used the member web build of RC + #360 + #361.

## 5. M5B browser regression and M6d integrated results (Part B)

**Setup:**
- Backend: a local-only integration branch (RC db76545 + #475 + #474), never pushed.
- Member app: Flutter web built from RC ac90fc6 + #360 + #361, with `LOYALTY_REWARDS`, `LOYALTY_REDEMPTION` and `LOYALTY_PARTNER_REDEMPTION` on.
- Database: fresh isolated `fitflex_ci_rewards_b3_uat_1222`, reseeded per phase.
- Outside hosts reached: **none**.

| Set | EN | SW |
|---|---|---|
| B1 notice + B2 live + B3 phase 1 (journeys 1–5, 7–11, 14) | 24/24 | 24/24 |
| B3 welcome credits off (journey 6) | 1/1 | 1/1 |
| B3 redemption outage (journey 12) | 4/4 | 4/4 |
| B3 all Rewards off (journey 13) | 2/2 | 2/2 |
| B2 partner suite (main) | 29/29 | 29/29 |
| B2 partner suite (extras) | 21/21 | 21/21 |
| **Total** | **81/81** | **81/81** |

B2 scenarios covered:
- regeneration while a poll is held
- member online while the partner confirms (the member screen flipped in about 2.9 s)
- background and resume
- network loss after confirm (same key, same reference)
- duplicate retry; expired validation; concurrent confirm
- cancel; unavailable (with the D-R68 duplicate check)
- matching references on both sides
- corrected redemption, then a new redemption

Counter timings on the local backend: validate about 332 ms, confirm about 330 ms.

## 6. Member notice evidence (B1)

The notice was proven through the real member app in the browser, in EN and SW, not by an API assertion alone:
- the partner records "unavailable"
- the member's reward page shows "{gym} couldn't hand over this reward on {when}." with the reason, the protected date with the original kept, no staff note, and guidance
- "Report it's still unavailable" works once
- a second report within 24 h shows one notice
- after a successful redemption the notice clears and the history keeps the incident

Screenshots: `b3_shots/` (B1 set) in the screenshot pack (§15).

## 7. M6e summary

[fitflex-portal#365](https://github.com/fahamutech/fitflex-portal/pull/365) → `release-candidate`, branch `feat/loyalty-m6e-partner-portal-redemption-1222`, from RC ab2ce74. **Flag `NEXT_PUBLIC_LOYALTY_PARTNER_REDEMPTION`, off by default.**
- No backend change was needed; the portal uses the existing M6a, M6b and M6d partner APIs.
- No new dependency. The camera uses the portal's existing `QrScanner` (jsqr).

**Navigation (M6E.1)** — a "Rewards" menu entry for owners, and for gym staff with `loyalty_redeem`. Sections: Redeem · Recent redemptions · Report a mistaken confirmation · Correction requests · Reward cases. **Reception mode** shows Redeem only, with a larger code box and buttons; after each member the cursor goes back to the box. The preference is kept in this browser. Nothing else in the portal was redesigned.

**Input (M6E.2)**
- One box takes a typed 6-digit code or a USB/keyboard-wedge scanner (QR text + Enter). The camera is optional. The active gym is shown.
- Membership QRs, event tickets and anything else are refused **in the browser, before any request**. Duplicate scans within 3 s are ignored.
- **Never auto-confirms**: the scanner's trailing Enter lands on the result heading, not on Confirm.
- The box is cleared as soon as the code is sent. The credential is never stored or put in a URL or log, and the portal has no analytics.

**Validation card (M6E.3)**
- Shows reward, member first name + initial, where it was earned, valid until, conditions, and a 120 s countdown (with a spoken version for screen readers).
- Actions: Confirm / Reward unavailable / Cancel.
- A gym change, account change or leaving the page ends an open check at the old gym. After expiry, a new check is needed.

**Confirm (M6E.4)**
- One idempotency key per validation.
- States: pending (answer lost → retry with the same key), success, already confirmed, expired, permission changed, unavailable/outage.
- **Refresh recovery** keeps only gym, validation id, key and time in `sessionStorage` for 10 minutes. On reload the page asks first ("Check what happened" / "Nothing was handed over — start again"), and the retry goes to the gym it was for.

**Exceptions (M6E.5)** — "Reward unavailable" with the five reasons and an optional note (required for "other"). Shows "already reported in the last 24 hours" (D-R68) and the protected date (D-R67).

**History (M6E.6)**
- Reference search, status filter, from/to dates in EAT (the "to" date uses the server's cursor), "Load more" keyset paging.
- Effective/corrected badges and a detail view with correction eligibility and window.
- Works during a redemption outage. Member data is first name + initial only.

**Corrections and cases (M6E.7)** — the M6b partner APIs:
- request a correction (reason, explanation, "I confirm")
- case list, filtered to "Correction requests" exactly as mobile does (cases with a gym correction request)
- case detail with timeline, FitFlex message and outcome
- reply to an information request; one appeal before the deadline
- **No decision controls.**

**Permissions (M6E.8)**
- The owner staff dialog offers "Give rewards to members" (`loyalty_redeem`) when the flag is on.
- **An existing bug was fixed:** saving that dialog used to drop permissions it did not list, so editing a staff member removed `loyalty_manage` or `loyalty_redeem` silently. It now keeps them.
- Invitations are unchanged; there is no automatic grant and no FitFlex scope.

**Quality (M6E.9)**
- Desktop tables; tablet and phone cards; keyboard only; labelled controls and live regions.
- Design-system tokens only, light and dark.
- EN + complete SW drafts. D-R70 times. No raw keys on screen.

**Flag (M6E.10)** — off by default. With it off there is no menu entry and no permission choice; the page is the not-found page and makes no request. The backend still decides everything.

## 8. Parity matrix (mobile M6d ↔ portal M6e)

| Capability | Mobile partner app (M6d) | Portal (M6e) |
|---|---|---|
| Who sees it | owner; staff with `loyalty_redeem` | same |
| Gym shown / switch | yes / yes, clears open check | yes / yes, clears and cancels open check |
| Camera QR | yes | yes (webcam) |
| Typed 6-digit code | yes | yes |
| USB / keyboard-wedge scanner | n/a | yes |
| Refuses membership QR / event ticket before sending | yes | yes |
| Validation card + 120 s countdown | yes | yes |
| Confirm / Unavailable / Cancel | yes | yes |
| Idempotent confirm, pending + retry same key | yes | yes |
| Recovery after app kill / page reload | in-memory only | sessionStorage, minimal non-sensitive context |
| One success message (D-R71), EAT time (D-R70) | yes | yes |
| Unavailable reasons, 24 h duplicate, protected date | yes | yes |
| Recent redemptions | list + load more | list + search, status, dates, load more, detail |
| Report a mistaken confirmation | yes | yes |
| Correction requests / Reward cases, reply, appeal | yes | yes |
| Decision controls | none | none |
| Reception mode | n/a | yes |
| Owner grants `loyalty_redeem` | n/a (portal only) | yes |
| Swahili | drafts, TODO(sw-review) | drafts, awaiting native review |

## 9. API contract used by M6e (no change)

| Call | Used for |
|---|---|
| `POST /owner/loyalty/gyms/:g/redemptions/validate` `{token}` or `{code}` → `{validation}` | check |
| `POST …/redemptions/confirm` `{validationId, idempotencyKey}` → `{redemption, idempotent?}` | confirm / retry |
| `POST …/redemptions/validations/:id/cancel` | cancel, gym change, leave page |
| `POST …/redemptions/validations/:id/unavailable` `{reason, note?}` → `{alreadyReported?, protectedExpiry:{expiresAt}}` | D-R62/67/68 |
| `GET …/redemptions?limit&before&status` → `{redemptions, nextBefore}` | history (keyset) |
| `POST …/redemptions/:reference/correction-request` | mistake report |
| `GET …/redemption-cases`, `GET …/redemption-cases/:id` | cases |
| `POST …/redemption-cases/:id/information`, `…/appeal` | reply, appeal |
| `GET /owner/gyms` | gyms for the picker (owners and staff) |
| `PUT /owner/staff/:id` `{aclPermissions}` | owner grants `loyalty_redeem` |

Error mapping is the same as mobile's `partnerErrorKey`. The search and "from" date filters work on loaded pages, because the history endpoint has no search parameter (see §17).

## 10. Permission matrix

| Person | Menu entry | `/owner/rewards` | Validate / confirm | History / cases | Grant `loyalty_redeem` |
|---|---|---|---|---|---|
| Gym owner (`gym_operator`) | yes | yes | own gyms only (server) | own gyms | yes, to own staff |
| Gym staff with `loyalty_redeem` | yes | yes | assigned gyms only (server) | assigned gyms | no |
| Gym staff without it (e.g. `loyalty_manage` only) | no | "You can't give rewards here" | 403 (server) | 403 (server) | no |
| Permission removed mid-check | — | — | confirm refused → "You can no longer give rewards at this gym" | — | — |
| FitFlex admin | no (uses admin reward cases) | n/a | no | admin screens | no |
| Flag off | no | not found | — | — | choice hidden |

Evidence:
- portal e2e (owner, desk, desk2, plain staff)
- UAT E16 (owner grants; other scopes kept) and X11 (removed mid-check)
- the server permission matrix from M6d (owner and staff reach validation; manage-only, ordinary, other-gym staff and members are refused)

All accounts are synthetic, on isolated databases. No live staff permission was touched.

## 11. Fulfilment exceptions (D-R62, D-R67–D-R69)

| Rule | Behaviour verified |
|---|---|
| Unavailable ends the validation | nothing redeemed, code not consumed, inventory untouched, no substitute or compensation |
| One incident per reward + gym per 24 h | a second report stores a duplicate linked to the first; the partner sees "already reported"; one member notice; one expiry adjustment |
| Protected expiry | `max(current, incident + 7 d)`; never shortens; original kept; holds respected |
| Member notice | 24 h on the reward page; the incident stays in history; resolved on redemption or by admin |
| Monitoring | thresholds create signals for review only; no penalty, dashboard, notification or schedule |

## 12. Integrated results (Part E, two contexts)

Two browser contexts on the real backend (`src` matches functions RC d343282), on isolated `fitflex_ci_rewards_m6e_uat_1222`, freshly seeded per language:
- the member mobile web app (Flutter web build of mobile RC 03bcb9e)
- the receptionist portal (M6e branch, flag on)

FitFlex decisions go through the real admin API with synthetic decision-makers; there is no admin decision UI in scope. **No outside host was contacted in any phase.**

| Phase | EN | SW |
|---|---|---|
| Full journey (E1–E16) | 24/24 | 24/24 |
| Extras (X1–X16) | 21/21 | 21/21 |
| Redemption off: `LOYALTY_REDEEM=false` (X17) | 3/3 | 3/3 |
| All Rewards off: `LOYALTY=false` (X18) | 1/1 | 1/1 |
| Member dark theme | 1/1 | 1/1 |
| **Total** | **50/50** | **50/50** |

**Full journey:**
1. The member sees the reward and opens a code.
2. The owner opens Rewards: menu entry, active gym, five sections.
3. The 6-digit code is typed with the keyboard only, then the validation card shows: first name + initial, 120 s timer, no phone/email/price. The reward is not consumed.
4. Confirm gives one success message, and the EAT time.
5. The member app shows **the same reference**.
6. Portal history finds it by reference; the member history shows it.
7. The partner reports the mistake in the portal, and the member disputes it in the app. Both land on **the same case**.
8. FitFlex asks for information, and the partner replies in the portal.
9. An independent decision-maker approves, and the **reward is restored**. The original shows as corrected in history.
10. **The old code is refused.** The member gets a new code, which is redeemed with a new reference.
11. **Inventory:** 1 reward row; redemptions "corrected, effective".
12. The owner grants `loyalty_redeem` and other permissions are kept. Staff without it get no menu entry and the no-access page.

**Extras:**
- **Scanner:** QR text + Enter validates. A second Enter does not confirm. No credential in the URL or storage.
- **Cancel** ends the check on the server.
- **Membership QR** is refused with no request sent.
- **Unavailable:** protected date shown. A second report in 24 h is "already reported", and the member notice appears in the app.
- **Expiry:** after a real 120 s wait, expired.
- **Lost answer:** pending, then a retry with the same key gives one redemption.
- **Reload during confirm:** the page asks first, then one redemption.
- **Two receptionists:** one redemption.
- **Permission removed mid-check:** refused.
- **Wrong gym:** refused. **Gym change:** the open check is cancelled.
- **Reception mode** works.
- **Camera:** a real QR decoded through Chromium's fake camera, then confirmed.
- **Appeal:** a rejected correction is appealed once from the portal; there are no decision controls.
- **Redemption off:** a plain message; history and cases still work.
- **All off:** a plain message; history and cases show "unavailable for now, try again".

**Simulated, not devices:**
- The camera is Chromium's fake video device, playing a QR made from a real credential.
- The USB scanner is fast typing + Enter.
- Phone and tablet are browser viewports.

## 13. Automated regression

**M6e portal (branch head f409e9d):**
- `tsc --noEmit` clean.
- `next build` succeeds with the flag on and with it off.
- M6e e2e, real backend functions RC d343282, isolated `fitflex_e2e_loyalty_partner_1222b`: flag on **12 passed**, flag off **1 passed**.
- The first run had 5 failures. Four were test-isolation and setup issues. The fifth was a real bug: re-trying the same code within 3 s after an error was refused as a duplicate scan. The 3 s guard now applies only to camera frames (f409e9d).

**Portal regression, reported separately as instructed:**
1. **Initial run (earlier, with competing jobs):** RC portal + M6d integration backend, 1000 passed / 20 failed / 68 skipped (1.1 h). The 20 failures passed in isolated re-runs. **This is not a clean full-suite run.**
2. **Clean RC baseline (no competing jobs):** portal RC ab2ce74 + functions RC db76545, isolated `fitflex_e2e_rc_clean_1222`. Result: **983 passed, 2 failed, 68 skipped, 35 did not run** (29.8 min).
   - `vendor-barcodes.spec.ts:149` timed out waiting for a product row.
   - `vendor-import.spec.ts:108` failed with `ECONNRESET` right after `[WebServer] ⚠ Server is approaching the used memory threshold, restarting...`. The dev server restarted, so the 35 remaining vendor-import tests did not run.
   - Re-run of those two spec files alone: **60 passed**.
   - Not Rewards-related.
3. **Full regression on the M6e branch (no competing jobs):** portal f409e9d + functions RC d343282, isolated `fitflex_e2e_m6e_full_1222`. Result: **1019 passed, 1 failed, 68 skipped** (29.0 min).
   - The failure was `reviews.spec.ts:90` (admin staff nav), right after the same dev-server memory restart.
   - `reviews.spec.ts` alone: **4 passed**.

**Assessment:** the remaining full-suite failures come from the local Next dev server restarting on memory around 70–80% of the run. They are not test logic. The local runner's memory limit could be looked at separately; it was not changed here.

Backend and mobile: see §4.

## 14. Remote CI

| Repo / PR | Head | Checks |
|---|---|---|
| functions#475 | 42a749b | Run Backend Unit Tests ✓ |
| functions#474 | 806e56e | Run Backend Unit Tests ✓ |
| mobile#360 | 5c63f42 | Build Android APK job (Analyze Dart code ✓, Run Flutter tests ✓, APK ✓) |
| mobile#361 | 6afa353 | Build Android APK job (Analyze Dart code ✓, Run Flutter tests ✓, APK ✓) |
| **portal#365 (M6e)** | f409e9d | Type-check and build ✓ · Playwright e2e 1/3 ✓ 2/3 ✓ 3/3 ✓ · build flags ✓ · real backend ✓ (partner redemption flag on **12 passed**, flag off **1 passed**) |

**Approved CI change:** portal#365 adds two steps to `portal-checks.yml` (partner redemption flag on/off, isolated DB `fitflex_e2e_loyalty_partner`). This is the focused M6e test configuration the founder approved. No deployment workflow or production flag changed.

## 15. Screenshot pack

[`rewards-m6e-screenshot-pack-2026-12-22.zip`](rewards-m6e-screenshot-pack-2026-12-22.zip) (folder `rewards-m6e-screenshot-pack-2026-12-22/`): 86 PNGs (43 EN + 43 SW) plus `INDEX.md`, which maps every Part G screen to its files.
- Portal at desktop, tablet and mobile widths; the member app in light and dark.
- Synthetic data only.
- Every visible credential was used, replaced or expired when the pack was built; checked in the DB: 0 active, unexpired codes.
- The portal has no dark theme, so there is no portal dark set.

## 16. Device readiness (not verified in this round)

Needs a real device, and planned in M6f (§19):
- physical QR from a phone screen into the portal webcam and the partner phone camera
- a USB scanner (simulated in the browser by fast typing + Enter)
- Android/iPhone background and kill during confirm
- small phones at large text sizes
- TalkBack/VoiceOver; counter timing at a real desk

## 17. Limitations and founder decisions

**Limitations**
- **No server-side search or "from" date for partner history.** Reference search and the "from" date filter the loaded pages; "Load more" fetches older ones. The "to" date uses the server cursor. A server `reference`/`from` parameter would make search exact on long histories. **Founder decision:** add it in a later backend slice, or accept as is.
- **Refresh recovery keeps a minimal record in `sessionStorage`** for 10 minutes: gym, validation id, idempotency key and time. No code, QR, member or reward data. **Founder decision:** accept, or drop recovery and rely on "Check what happened" via history.
- **Reception mode** is a per-browser preference, not a role or a kiosk lock.
- **The portal has no dark theme.** M6e follows the existing portal, so there is no dark set.
- **Existing portal Swahili gaps (not M6e):**
  - the sidebar's "Members"
  - the header's "Find a page"
  - a repeated "[SW pending review]" marker in the dev banner
- **Local full-suite runs** hit a Next dev-server memory restart (§13). CI shards the suite and was green.
- **Not real devices:** camera, USB scanner, phones, background/kill, TalkBack/VoiceOver (M6f).

**Founder decisions requested**
1. Merge M6e (portal#365) into release-candidate.
2. The two limitations above that need a decision: server history search, and refresh recovery.
3. M6f go-ahead and the owner actions it needs (Firebase UAT project, `GOOGLE_SERVICES_JSON_UAT`).
4. Merge timing for docs #216 and mobile UAT workflow #357 (both still unmerged, as instructed).

## 18. M6e pull requests

- **M6e:** [fitflex-portal#365](https://github.com/fahamutech/fitflex-portal/pull/365), `feat/loyalty-m6e-partner-portal-redemption-1222` → `release-candidate`. Open, CI green, **not merged**.
- No backend PR was needed for M6e.

## 19. M6f plan

[rewards-m6f-device-uat-plan-2026-12-22.md](rewards-m6f-device-uat-plan-2026-12-22.md). It reuses the mobile#357 UAT APK workflow and device guide (not merged), the #474 seeds and a local M6e portal. Owner actions are needed first: a separate Firebase UAT project and the `GOOGLE_SERVICES_JSON_UAT` secret. Not started.

---

**Reminders**
- Vendor and trainer settlement still runs by hand.
- Legal text, including Rewards terms, is a draft pending Tanzanian counsel.
- All Rewards flags are off in production.
- Swahili for M6d/M6e is a draft awaiting native review.
- Camera, scanner and phone behaviour still need real devices (M6f).
