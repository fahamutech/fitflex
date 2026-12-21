# FitFlex Rewards M6c: member redemption screenshots (2026-12-21)

**Simulated, not a physical device.**
- Flutter web release build of fitflex-mobile#359 (`0bb6a6f`), with build flags `LOYALTY_REWARDS` and `LOYALTY_REDEMPTION` on **for this local build only**.
- Run in Chromium (Playwright) at 390×844 @2x, and at 320 px for x3.
- Talks to the real RC backend (`db76545`) on an isolated throw-away database (`fitflex_ci_rewards_m6c_uat_1221`).
- **All data is synthetic.** "Demo …" members, "Zanzibar Fitness Centre" is a demo gym, and the staff, support and decision-makers are local test accounts.
- Partner validation and confirmation, and FitFlex case decisions, were made through the real API with synthetic sessions. The M6d/M6e screens do not exist yet.

**Credentials.**
- Every code in these pictures is dead: it was consumed, replaced, or past its 5-minute life.
- Live codes in the database when this pack was made: **0**.
- The database is local and is dropped after review.

Swahili text is a draft pending native review.

| # | Screen | Variants | Note |
|---|---|---|---|
| 01 | Home: reward ready | [en light](01-en-light.png) · [sw light](01-sw-light.png) · [en dark](01-en-dark.png) · [sw dark](01-sw-dark.png) |  |
| 02 | My Rewards | [en light](02-en-light.png) · [sw light](02-sw-light.png) · [en dark](02-en-dark.png) · [sw dark](02-sw-dark.png) |  |
| 03 | Reward details | [en light](03-en-light.png) · [sw light](03-sw-light.png) · [en dark](03-en-dark.png) · [sw dark](03-sw-dark.png) |  |
| 04 | QR and 6-digit code | [en light](04-en-light.png) · [sw light](04-sw-light.png) · [en dark](04-en-dark.png) · [sw dark](04-sw-dark.png) | Code consumed in step 6, then invalid after the correction (step 15). |
| 05 | Expired code | [en light](05-en-light.png) · [sw light](05-sw-light.png) · [en dark](05-en-dark.png) · [sw dark](05-sw-dark.png) | Code past its 5-minute life; the backend refuses it. |
| 06 | Success (server-confirmed) | [en light](06-en-light.png) · [sw light](06-sw-light.png) · [en dark](06-en-dark.png) · [sw dark](06-sw-dark.png) |  |
| 07 | History (stands / corrected) | [en light](07-en-light.png) · [sw light](07-sw-light.png) · [en dark](07-en-dark.png) · [sw dark](07-sw-dark.png) |  |
| 08 | Report a problem | [en light](08-en-light.png) · [sw light](08-sw-light.png) · [en dark](08-en-dark.png) · [sw dark](08-sw-dark.png) |  |
| 09 | Acknowledgement (case number) | [en light](09-en-light.png) · [sw light](09-sw-light.png) · [en dark](09-en-dark.png) · [sw dark](09-sw-dark.png) |  |
| 10 | Case timeline | [en light](10-en-light.png) · [sw light](10-sw-light.png) · [en dark](10-en-dark.png) · [sw dark](10-sw-dark.png) |  |
| 11 | Information request | [en light](11-en-light.png) · [sw light](11-sw-light.png) · [en dark](11-en-dark.png) · [sw dark](11-sw-dark.png) |  |
| 12 | Rejected decision with appeal offer | [en light](12-en-light.png) · [sw light](12-sw-light.png) · [en dark](12-en-dark.png) · [sw dark](12-sw-dark.png) |  |
| 13 | Appeal form | [en light](13-en-light.png) · [sw light](13-sw-light.png) · [en dark](13-en-dark.png) · [sw dark](13-sw-dark.png) |  |
| 14 | Restored reward | [en light](14-en-light.png) · [sw light](14-sw-light.png) · [en dark](14-en-dark.png) · [sw dark](14-sw-dark.png) |  |
| 15 | Interruption: app in background (code hidden) | [en light](15-en-light.png) · [sw light](15-sw-light.png) · [en dark](15-en-dark.png) · [sw dark](15-sw-dark.png) |  |
| 15b | Interruption: connection lost | [en light](15b-en-light.png) · [sw light](15b-sw-light.png) · [en dark](15b-en-dark.png) · [sw dark](15b-sw-dark.png) | Code expired unused after 5 minutes. |
| x1 | Extra: appeal case, reward given back | [en light](x1-en-light.png) · [sw light](x1-sw-light.png) · [en dark](x1-en-dark.png) · [sw dark](x1-sw-dark.png) |  |
| x2 | Extra: ended membership, earned reward still usable | [en light](x2-en-light.png) · [sw light](x2-sw-light.png) · [en dark](x2-en-dark.png) · [sw dark](x2-sw-dark.png) |  |
| x3 | Extra: 320 px screen | [en light](x3-en-light.png) · [sw light](x3-sw-light.png) · [en dark](x3-en-dark.png) · [sw dark](x3-sw-dark.png) |  |
