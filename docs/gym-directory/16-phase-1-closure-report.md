# Gym Directory & Ownership Claiming — 16 Phase 1 closure report

2026-12-13. Covers functions#412 and fitflex#166. The closure work was added to both on the owner's approval (2026-12-13).

## Recommendation

**Phase 1 is ready to merge into `release-candidate`**, when the owner approves. The closure review found nine defects in functions#412 as first pushed; the fixes are now in it.

Phase 2 can be planned. It should not put a directory listing in any shared environment until M8a (17) is built and tested.

## Result

| Check | Result |
|---|---|
| Full backend regression, final code, new database | 4473 of 4473 pass |
| Phase 1 tests | 68 of 68 pass |
| Migrations up, down, up | pass |
| Flutter 1.0.5 (web build) | pass |
| Current portal (admin, owner, public gym page) | pass |
| Payment scenarios with mocked AzamPay events | pass |
| AzamPay sandbox | blocked: not authorised |

## Defects found and fixed in closure

| # | Defect in functions#412 as first pushed | Fix | Test |
|---|---|---|---|
| 1 | A company or insurer benefit set by tier or "all gyms" could cover a visit at a gym that may not trade | Checked at the visit | p1c |
| 2 | The current admin portal would show directory listings as "Active" at TSh 0 | Left out of that list | p1f F-3, seen in the portal |
| 3 | Payment could be started for a custom pass or trainer session at a suspended gym | Refused before AzamPay is asked | p1e E-8 |
| 4 | A custom pass held after a suspension could start if the payment was applied again later | Stays held, recorded once | p1e E-9 |
| 5 | A trainer session was confirmed at a suspended gym when its payment arrived | Held, refund due recorded | p1e E-9 |
| 6 | Finance could not raise the refund for a held custom pass or trainer session | Allowed for held payments only | p1e E-9 |
| 7 | An admin removing the last owner, or the owner deleting their account, left the gym trading | Suspended, flagged, history kept | p1a R-03 |
| 8 | Rows written by older code got publication basis "none" for a trading gym | Set by the database from the gym's state | p1f F-6 |
| 9 | A shop order could name any gym for collection, a listing included | Refused at listings and gyms that are not trading | p1d T14 |

## A. Test counts

4374, 4407, 4405 and 4438 are all correct; they are two baselines, each with the same 33 new tests on top. The second baseline grew by 31 because another team's work was merged. Closure adds 35, giving 4473. No test was removed or skipped (13).

## B. Corporate and insurance

Seven tests cover employees and insurer members, benefits by gym, by tier and for all gyms, a gym suspended after the benefit was given, and a listing written into a benefit by mistake.

## C. Traceability

Every path T1–T13 is in 12, with thirteen further paths that Phase 0 did not name. Shop collection at a gym is recorded there as T14.

## D. Older apps and the current portal

| | Tested how | Result |
|---|---|---|
| Flutter 1.0.5: home, discovery, search, gym profile, prices, links to a suspended gym and to a listing, owner dashboard, edit and add gym | **Real app** (web build of the released version) on an isolated database | pass; only partner gyms appear |
| Flutter 1.0.5: check-in | **API only** | pass; phone camera not tested |
| Portal: admin gym list, create a gym, suspend and reactivate | **Real portal** (current `main`). The photo upload was replaced by a local stand-in so nothing left the machine | pass |
| Portal: owner gym page, owner members, public gym page for a partner and a suspended gym | **Real portal** | pass |
| Requests and answers the app and portal depend on | **API contract tests** (p1f) | 6 of 6 pass |

No iPhone or Android phone was used.

The app was run before defects 3 to 7 and 9 were fixed, and the portal before defect 9. Those fixes are covered by the automated tests, not by a second app run.

## E. Payments (mocked events)

Tested for plans, custom passes and trainer sessions: success, duplicate and simultaneous callbacks, payment after suspension, gym reactivated before a repeat, one refund per payment, and start refused. Earlier paid plans, visits and settlement survive a suspension.

A held payment is recorded once as refund due. Finance/Operations refunds it by hand within 2 working days. **There is no worklist or reminder yet**: held payments are found through the audit log.

Until staff act, a member whose trainer session or custom pass is held still sees it as waiting for payment, although they have paid. Finance should contact them.

## F. Migrations and M8

The three migrations are reversible and were rehearsed on rows shaped like live ones (14). The M8 plan is in 17. It recommends splitting M8, so the part that protects against listings ships first and cannot affect a real partner.

## Pull request review

| | functions#412 | fitflex#166 |
|---|---|---|
| Conflicts with `release-candidate` | none; base has not moved | none |
| Checks on the pushed version | pass | none configured |
| Review comments | none | none |
| Blockers | none once its checks pass | none |

For the owner's attention in functions#412: check-in logic, two changed endpoints and one new refusal on shop orders. Pricing constants, the payout engine and `src/auth` are unchanged.

## Not verified

- AzamPay sandbox and live payments.
- Real phones, camera scanning, and printed QR codes in gyms.
- Swahili wording by a native speaker (two refusal texts).
- Anything on production.

## Checks that need production (separate approval)

1. The read-only assessment: how many active gyms have no owner, unknown status values, and broken owner links.
2. Owner review of each gym it flags.
3. A backup, then the migrations, then the checks in 14.

## Remaining risks

| Risk | Effect | Handling |
|---|---|---|
| Number of ownerless gyms on production is unknown | Could be many to review | Run the assessment before release. Nothing is changed automatically |
| A path missed by the application | A listing could be sold | M8a before any listing exists |
| Suspending the last owner's gym stops members checking in | Support calls | Link the new owner before removing the old one; this is tested and has no interruption |
| Held payments have no worklist | A refund could be missed | Finance checks the audit log until a screen is built |
| Rolling back after listings exist | Older code could set a listing active by hand | Turn `GYM_DIRECTORY` off and remove listings first |

## Not changed by this work

All flags stay off. Legal texts are still drafts pending Tanzanian counsel. Trainer and vendor payouts are still made by hand.
