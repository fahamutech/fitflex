# FitFlex Rewards: M3/M4 closure and M5 completion report (2026-12-20)

**In one line:** M3 and M4 are merged into `release-candidate`. M5 is built and open as two pull requests, not merged. Nothing is on `main`, deployed or switched on, and no job is registered.

## 1–3. M3 and M4 closure

| | Merge commit into release-candidate | CI on the PR head | After the merge |
|---|---|---|---|
| **1. M3** (fitflex-functions#463) | `9713f73204b726ac6cf2823d4c8d63d85af6dc49` | 4923/4923 (3c26926) | **3.** Full suite on a fresh isolated database: 4923/4923. CI passed. |
| **2. M4** (fitflex-functions#464) | `c6a9e50fa0fe345cdf9f7ad5873da7c1877b0065` | 4934/4934 (f7601de) | **3.** Full suite on a fresh isolated database: **4934/4934**. CI passed. |

- Both PRs changed after your review, because D-R26 to D-R30 needed fixes (section 4). The heads you reviewed were 46a0023 and 200890b.
- M4 was rebased onto the merged M3: one commit, no M3 commits repeated.
- Checked before each merge: RC unmoved, no conflicts, no review comments, every Loyalty flag off by default, no schedule registered, migrations tested down and up.
- **Not checked:** the live server's own settings. I have no access to them. Nothing in the code, CI or config turns Loyalty on.

**Failures along the way.** One local M3 run had 5 failures. The Mac was asleep on battery (power log: 10-second wake-ups; single tests "took" 11 to 18 minutes). All 121 tests in those five files passed once it was awake, and CI was already green.

## 4. D-R26 to D-R30

| Decision | Result | What changed |
|---|---|---|
| D-R26 shutdowns | **Gap fixed** | An intentional shutdown could not be recorded while `LOYALTY` was off. It now can, through its own control (`LOYALTY_AVAILABILITY_CONTROL`, off). The first official activation is recorded and audited. Visits before it never qualify. With no activation on record, a visit goes to review. |
| D-R27 rejoining | **Gap fixed** | A member FitFlex had removed could simply rejoin. Now a removed member cannot rejoin that campaign, and a member under an open fraud investigation cannot join any. Everyone else can rejoin without limit, from 0. Joining and leaving are limited to 10 requests a minute. |
| D-R28 investigations | **Added** | Targets of 48 hours, 3, 7 and 14 days (configurable), recorded steps, and overdue counts. A missed target changes nothing by itself. |
| D-R29 reviews | Already correct | Restored stamps return; a reward under review stays there. The 7-day minimum rule exists and is tested. The route that closes a review comes with M6/M8. |
| D-R30 several campaigns | Already correct, **now tested** | Delayed visits go to the old campaign, current ones to the new one, and visits between them to neither. |

Also fixed: a card completed by a late visit *after* the member had left was recorded as completed with no reward behind it. It now goes to a person to decide.

**For M8:** investigation queue and ageing, case owner, senior-review sign-off, members who rejoin repeatedly, reward-review queue, and a way to let a cleared member back in.

## 5. Screen map

```
Profile tile · Home card* ──► My Rewards ─┬─ Rewards / Stamp cards / Completed ──► Stamp card ──► Leave
                                          ├─ Available rewards ──► Campaign ──► Join ──► Stamp card
                                          ├─ Reward history
                                          ├─ Missing stamp
                                          └─ Help
Gym page section ──► Campaign          Gym QR scan ──► checked in ──► stamp feedback
```
*Home card only for a member who has a card. No new bottom tab. Not added to the Activity tab, which treats gym visits and workouts separately.

## 6. Member journeys

```
Join     read terms ─► tick ─► Join ─┬─ joined, 0 stamps
                                     ├─ terms changed ─► new terms, tick cleared
                                     └─ full / expired / not eligible ─► reason
Visit    check-in confirmed ─► ask about this visit ─┬─ stamp earned
                                                     ├─ still processing ─► "will update shortly"
                                                     └─ no card or an error ─► nothing; check-in stands
Leave    what you keep and lose ─► confirm ─► history ─► may rejoin from 0 if places remain
Missing  my visits ─► status of each ─► ask FitFlex ─► reference number
```

## 7. API contract

Checked two ways: the contract-checker read both sides, and the app ran against the real backend. No field or route mismatch. It found 15 wording and edge-case points. I fixed the ones that could mislead a member, including:
- a paused programme blamed on the gym when FitFlex had paused it
- "collecting stamps" shown while visits couldn't count
- joining with consent wording the app had never shown

Left as is, low impact: the Home card doesn't show an expired membership, and lists are capped (100 cards, 50 visits). Full table: `docs/rewards-m5-api-contract.md` in the app PR.

## 8. Files

- **Backend, fitflex-functions#466:** `loyalty-visit-service.mjs` (new); `loyalty-enrolment-service.mjs`, `loyalty-stamp-service.mjs`, `loyalty-member.mjs`, `services.mjs` (changed); demo seed `scripts/uat/rewards-demo.mjs`; spec and doc. No migration.
- **App, fitflex-mobile#354:** `lib/shared/rewards/` and `lib/screens/member/rewards/` (new); small additions to the router, member shell, Home, Profile, gym page, scan page, API client and translations; `test/rewards_test.dart`; three docs.

## 9. Screenshots

In `rewards-m5-screenshots/`, taken from the running app with made-up people and gyms: joining, check-in and card, completion and missing stamp, and entry points, each in English and Swahili, plus the light theme.

## 10. Swahili

142 lines, drafted with your suggested terms. **None has been checked by a native speaker.** The list is in the app PR (`docs/design/rewards-m5-swahili-review.md`). Members never see a placeholder; if a gym's own Swahili text is missing, they see the English.

## 11. Flags (all off)

| Where | Flag | Effect |
|---|---|---|
| App build | `LOYALTY_REWARDS` | Shows Rewards. Not wired into any build workflow. |
| Server | `LOYALTY` + `LOYALTY_ENROLMENT` | Member routes |
| Server | `LOYALTY_STAMPS` | Stamps |
| Server | `LOYALTY_AVAILABILITY_CONTROL` (new) | Shutdown and activation records only |

The app flag can never override the server.

## 12–13. Tests

| Run | Result |
|---|---|
| New app tests | 47/47 |
| Full app suite | **4984 passed, 1 skipped, 0 failed**; also passed in CI |
| Android debug build | Built in CI, with Rewards off (the normal build). With Rewards on it was **not** built for Android: this Mac lacks the Firebase config file. The web build with Rewards on works. |
| Full backend suite with M5 support (2a0310f) | **4939/4939**, locally on a fresh isolated database and in CI |

## 14. UAT (browser, local isolated backend)

| Scenario | Expected | EN | SW |
|---|---|---|---|
| Discover | The campaign I can join is first | ✓ | ✓ |
| Join | Only after my own tick; 0 of 3 | ✓ | ✓ |
| Scan the gym's QR | Checked in, then "You earned a stamp" | ✓ | ✓ |
| Admin disputes the visit | Stamp taken back, kindly explained | ✓ | ✓ |
| Admin reinstates it | Stamp given back once | ✓ | ✓ |
| Leave, then look again | Card in history; offered again, not auto-joined | ✓ | ✓ |
| Third visit | "Card completed", reward "being prepared", never "ready" | ✓ | ✓ |
| Completion kept for M6 | Reward stays reserved; leaving is refused | ✓ | ✓ |
| Missing stamp | Reference given, no stamp created | ✓ | ✓ |
| Profile, gym page, Home | Entry points present | ✓ | ✓ |
| Server switched off | Rewards disappears; other screens work | ✓ | – |

The gym QR was read by the app's real scanner from a simulated camera. UAT found one real bug, now fixed and tested: asking about a visit at the moment its stamp was being saved answered "doesn't count".

## 15. Needs a real phone

Nothing was tested on a phone. Still to check: camera scan of a printed QR; staff scanning the member's QR and the card updating when the app is reopened; small and large phones; largest text; TalkBack and VoiceOver; slow or lost network; iPhone (the simulator can't run this app).

## 16. Backend dependencies

The app needs fitflex-functions#466. Without it, stamp feedback after a scan and the missing-stamp page don't work; the rest does. Gyms have no logo in the data members receive, so cards use the reward's picture or a gift icon.

## 17–18. Pull requests and CI

| PR | Head | CI |
|---|---|---|
| [fitflex-functions#463](https://github.com/fahamutech/fitflex-functions/pull/463) M3 | 3c26926, merged 9713f73 | passed |
| [fitflex-functions#464](https://github.com/fahamutech/fitflex-functions/pull/464) M4 | f7601de, merged c6a9e50 | passed |
| [fitflex-functions#466](https://github.com/fahamutech/fitflex-functions/pull/466) M5 support | 2a0310f | passed (4939/4939) |
| [fitflex-mobile#354](https://github.com/fahamutech/fitflex-mobile/pull/354) M5 app | 1dc257e | passed (analysis, tests, Android debug build) |

## 19. Known limitations

- When reception scans the member, the phone shows the new stamp only once the app is opened or refreshed. A push message is M9.
- Request limits are counted per server, like the others in this backend.
- An open missing-stamp request stops its campaign from closing until someone resolves it.
- Terms, consent and privacy wording are drafts pending Tanzanian counsel.
- Vendor and trainer payouts are still made by hand.
- The parent repo is not re-pointed. The M0, M3/M4 and M5 reports are not committed.

## 20. Recommended M6 plan (not started)

1. **Decide first:** how a member proves a reward at the counter (staff scan or short code), who may redeem it, and whether a redemption can be undone and for how long.
2. **Issue:** turn each completed card into exactly one reward with its validity, using the completion records already kept. Retry-safe, behind its own flag.
3. **Redeem:** single-use, short-lived codes; staff need the redeem permission; no code is ever stored in plain form; every attempt is recorded.
4. **Holds and expiry:** block redemption during commercial, admin, fraud, safety and closure holds; allow it during a voluntary pause; protect the time left (7-day minimum).
5. **Reviews:** let an admin close a review, with the remaining validity restored; audited clearance for commercial and admin holds only.
6. **App:** switch on the "reward ready" state that M5 prepared, with the code screen.
7. **Proof:** tests for double redemption, expiry during a hold, and no effect on payments, payouts or check-ins.
