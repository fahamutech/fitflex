# Accepted implementation baseline

Recorded 30 December 2026. Later work must keep the accepted journey F-01 to F-11 working.

## 1. Versions on main

| Part | Commit | Deployed |
|---|---|---|
| Backend `fitflex-functions` | `ad359825` | Tests run 52613049823 green, 29 Dec; live on BFast |
| Portal `fitflex-portal` | `13b82f7d` | Hosting run 52613378018 green, 29 Dec |
| App `fitflex-mobile` | `6e402616` (version 1.0.5+2) | TestFlight 52248962229 and web 52248962183 green, 28 Dec |
| Parent `fitflex` | `b8e2a938` | n/a |

Rewards reached main on 28 December: functions#513 `cc11cfdb`, portal#391 `50eec4f5`, mobile#387 `6e402616`.

**The live web app is newer than the app's main:** it was last deployed from two web fixes (`f29704f5`, `6c6fefc1`), run 52617349583. The mobile release includes both, so they are not lost.

## 2. The build the founder tested

Not stated. The most recent Android tester build before the sign-off was distribution run 52616329740, from release-candidate `7a187ef8`, 29 December. **Inferred, not confirmed.** Google Play's 1.0.5 (7 December) has no Rewards, so it cannot have been that one.

## 3. Settings

| Where | Setting | Value |
|---|---|---|
| Portal | `NEXT_PUBLIC_LOYALTY_CAMPAIGNS`, `NEXT_PUBLIC_LOYALTY_PARTNER_REDEMPTION`, `NEXT_PUBLIC_LOYALTY_REDEMPTION_CASES` | true since 28 Dec |
| App, tester builds | `TESTERS_LOYALTY_REWARDS`, `_REDEMPTION`, `_PARTNER_REDEMPTION`, `_PARTNER_CAMPAIGNS` | true since 28 Dec |
| App, store and web builds | `LOYALTY_REWARDS`, `_REDEMPTION`, `_PARTNER_REDEMPTION`, `_PARTNER_CAMPAIGNS` | not set (off) |
| Server | `LOYALTY`, `LOYALTY_CAMPAIGNS`, `LOYALTY_ENROLMENT` | on (seen from outside) |
| Server | Stamps, lifecycle, issue, redemption | on, inferred from the founder's test |
| Server | All other `LOYALTY_*` | not confirmed (O-9) |

No secret is recorded here.

## 4. Regression to run before any later Rewards change ships

- Backend: every `specs/loyalty-*.specs.mjs` and `specs/gym-activation.specs.mjs`.
- Portal: `playwright.loyalty-campaigns.config.ts`, with the switch on and off.
- App: `flutter test test/rewards_*`.
- On a phone: F-01 to F-11.
