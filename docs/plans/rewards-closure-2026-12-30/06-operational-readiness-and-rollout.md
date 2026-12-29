# Operational readiness, rollout and rollback

## 1. Outstanding

| Id | Item | Who | Blocks |
|---|---|---|---|
| O-1 | Go-ahead for each production step in §2 | Founder | Production availability |
| O-2 | Expired rewards and stamp repair have no schedule. An expired reward cannot be used, but its record and its stock are only tidied when someone runs the job | Founder decides; then engineering | A busy rollout |
| O-3 | Rewards terms and member consent text are still drafts | Tanzanian counsel | Wider commercial rollout |
| O-4 | Swahili is a draft | Native reviewer | Wider commercial rollout |
| O-5 | Google Play Data safety answers checked for Rewards data | Founder | Store release |
| O-6 | iPhone never tested | Founder or tester | App Store release |
| O-7 | Two FitFlex reviewers named; every new partner's first campaign needs one | Founder | Volume of approvals |
| O-8 | Support steps for disputes and emergency suspension | FitFlex operations | Wider commercial rollout |
| O-9 | Confirm the live server's remaining `LOYALTY_*` values. From outside only `LOYALTY`, `LOYALTY_CAMPAIGNS` and `LOYALTY_ENROLMENT` can be seen to be on | Founder, BFast console | Baseline record |
| O-10 | Which visitor groups the already-open gyms were given is not recorded here; automatic opening does not change them | Founder | Nothing |

Standing reminders: payments still run on the AzamPay sandbox as last recorded; vendor and trainer payouts are made by hand. Rewards moves no money.

## 2. Rollout. Nothing here has been done

**Founder, 30 December 2026 (D-R147): Rewards is not released on its own.** In the app it goes out together with the new look, the gym directory and the feature tour, through mobile#402. mobile#404 (Rewards alone) must not be merged. functions#537 and portal#415 wait as drafts for the same release.

| Step | Action | Effect |
|---|---|---|
| 1 | Merge mobile#402 into release-candidate | Releases nothing. Google Play builds will then carry all four parts, unless a variable holds one back |
| 2 | Release the backend, then the portal, to main | New code, automatic opening still off. The live portal shows the first-campaign step at open gyms |
| 3 | Count the gyms: `node scripts/loyalty-rollout.mjs` (read only) | Shows how many are ready to open |
| 4 | BFast: `LOYALTY_AUTO_ENABLE=true` | New partners open on approval; **the backfill runs at the next :40** |
| 5 | Decide on the web app and iPhone: they show Rewards only if `LOYALTY_REWARDS`, `LOYALTY_REDEMPTION`, `LOYALTY_PARTNER_REDEMPTION` and `LOYALTY_PARTNER_CAMPAIGNS` are `true` in the mobile repository | #402 turns them on by default for Google Play only |
| 6 | Promote the app's release-candidate to main | **Starts by itself:** live web app, TestFlight, tester build |
| 7 | Play: internal track, phone check, then production | Members and owners get all four parts on Android |
| 8 | Re-point the parent repository | Record only |

Each production step still needs the founder's go-ahead. Google Play still has version 1.0.5 of 7 December, so the next release brings everything merged since.

**Automatic opening lets in** gym members, and FitFlex Pass visitors while `LOYALTY_PLATFORM_MEMBERS` is on. A campaign that includes Pass visitors still needs FitFlex's review of the exposure.

## 3. Checks after rollout

1. Count again: "Ready to open" should be 0. Turned-off, unapproved and directory-only gyms must be unchanged.
2. No campaign was created: the number of campaigns is the same before and after.
3. One newly opened gym: the owner sees the first-campaign step; the Rewards history shows `system:loyalty-auto-enable`.
4. The accepted journey F-01 to F-11 still works on the new app.

## 4. Rollback

| Undo | How | Result |
|---|---|---|
| Automatic opening | `LOYALTY_AUTO_ENABLE=false` | No further gym opens; open ones stay open |
| One gym | Admin Rewards page, or `--close=<gymId>` | Closed, and never reopened by itself |
| All gyms opened by the backfill | They are marked `system:loyalty-auto-enable`; close them one by one | Gyms opened by a person are not touched |
| Portal | Portal variable `NEXT_PUBLIC_LOYALTY_CAMPAIGNS=false`, redeploy | Campaign area hidden |
| Web app | The four mobile variables to `false`, redeploy web | Rewards hidden |
| Android app | Halt the rollout in Play Console, or set the four variables to `false` (leaving them unset means on, after mobile#402) and release again | **Phones already updated keep the screens** until the next update |
| Everything, at once | BFast: `LOYALTY=false` | Every Rewards route answers "not available"; records are kept |

Before the last one, remember that members may hold earned rewards: they could not be redeemed while it is off.
