# FitFlex Rewards · M5 refinements, M5B closure and M6a — completion report (2026-12-21)

Instruction: "FITFLEX REWARDS — M5 REFINEMENTS, M5B CLOSURE AND M6A IMPLEMENTATION" (owner, 2026-12-21).

Nothing went to `main`; nothing was deployed. No production flag, secret, schedule, or live customer or partner data was touched.

## 1. Merge commits (release-candidate only, in the required order)

| Order | PR | Head merged | RC merge commit | CI before merge |
|---|---|---|---|---|
| 1 | fitflex-functions#468 (M5 refinements) | — | `e6b90a1` | Run Backend Unit Tests ✓ |
| 2 | fitflex-functions#469 (M5B + D-R44/45) | `6ce6475` | `2132095` | Run Backend Unit Tests ✓ |
| 3 | fitflex-mobile#355 (M5 refinements) | — | `2375814` | Build Android APK ✓ |
| 4 | fitflex-mobile#356 (M5B app + D-R44 copy) | `c80911b` | `c7c373f` | Build Android APK ✓ |

Before each merge:
- RC head re-read.
- 0 comments or reviews.
- Stacked branches refreshed without duplicated commits.
- Merged with `--match-head-commit`.
- Expanded-eligibility switches (`LOYALTY_PLATFORM_MEMBERS`, `LOYALTY_WELCOME_CREDITS`) stay off.

The M5B migration is additive, and its `down` fails closed while M5B data exists (spec-proven).

## 2. Post-merge results

| Check | Target | Result |
|---|---|---|
| Full backend suite | functions RC `2132095`, fresh isolated DB `fitflex_ci_rc_m5b_post_1221` (204 migrations) | **4962 / 4962 pass**, 0 fail |
| `flutter analyze` | mobile RC `c7c373f` | **No issues found** |
| `flutter test` | mobile RC `c7c373f` | **4995 passed, 1 skipped**, 0 failed |
| Contract journey (web build of mobile RC ↔ backend RC, isolated DB) | trees byte-identical to RC (`9199884` / `3f2da3c`) | **12 / 12** M5 checks; **6 / 6** M5B checks in EN and in SW |

## 3. D-R44 / D-R45 evidence (`specs/loyalty-m5b-eligibility.specs.mjs`, 15/15, real DB)

- **D-R44:**
  - First enrolment gets up to N credits; leaving and rejoining starts at zero.
  - Switching credits on (or approving them later) never credits anyone retrospectively.
  - Two simultaneous first enrolments → one enrolment, one set of credits.
  - Credits earned as a pass visitor stay after a direct membership; later stamps add to them.
- **D-R45:**
  - Credits come only from visits inside the look-back window, the campaign period, the gym's Rewards-enabled period and the running periods; shutdowns and pauses are excluded.
  - No credit for a visit before official activation.
  - Uncertain availability opens an `uncertain_availability` investigation item instead of a credit.
  - At most 3 credits; credits never complete a card.
- **D-R46:**
  - Attribution aggregates are recorded.
  - The financial-isolation spec proves no money, membership or settlement row changes.
  - Partner payout exposure remains an **M8 requirement**.

## 4. Revised blueprint
`rewards-m6-blueprint-v2-2026-12-21.md` records F-M6-1..F-M6-7, D-R44..D-R51, the revised milestone table and the M6b plan. The 2026-12-20 blueprint is kept for history.

## 5. M6a summary
fitflex-functions#470 (`feat/loyalty-m6a-issuance-redemption-1221`, commit `b2df8ca` on RC `2132095`): **open for review, not merged.**

It covers:
- issuance (immediate hook, plus an admin run)
- QR + 6-digit credentials, hashed, with regeneration
- validate-then-confirm with `FFR-XXXXXX` references
- protected expiry and interruption handling
- inventory release
- the M6b correction schema, with a service but no route

Full description: `fitflex-functions/docs/loyalty-m6a-issuance-redemption.md`.

## 6. Database changes and rollback
Migration `20270404090000-loyalty-redemption.cjs`:
- New tables: `LoyaltyRedemptionCredential`, `LoyaltyRedemptionValidation`, `LoyaltyRedemption`, `LoyaltyRedemptionCorrection`.
- Reward graph gains `redeemed → issued`, allowed only with an approved correction.
- A deferred check enforces `redeemed` ⇔ exactly one effective redemption.
- Wider check lists for attempts, reviews and events.
- Evidence tables are immutable and undeletable through triggers.

Rollback:
- `down` refuses while any M6a row or value exists, so redemption history is never dropped.
- On empty data it restores the M1 graph.
- Spec-proven both ways; the whole Loyalty stack also passes down → up.

## 7. State diagrams
```
Reward:      reserved → issued → redeemed ;  issued → under_review → issued|voided ;  issued → expired (slot freed)
             redeemed → issued (only via an approved correction, M6b) ;  reserved → released
Credential:  active → consumed | superseded | expired | locked     (all final)
Redemption:  effective → corrected                                  (final; evidence kept)
Correction:  requested → approved → applied ;  requested → rejected
Journey:     member code → staff validate (no change, 120 s) → staff confirm (one transaction) → FFR reference
```

## 8. Endpoints (all new, all dormant)
| Method & path | Who | Switches |
|---|---|---|
| `GET /me/loyalty/rewards`, `GET /me/loyalty/rewards/:rewardId`, `POST /me/loyalty/rewards/:rewardId/code` | member (own) | `LOYALTY` + `LOYALTY_REDEEM` |
| `POST /owner/loyalty/gyms/:gymId/redemptions/validate`, `…/confirm`, `GET …/redemptions` | owner; staff with `loyalty_redeem` at that gym | same |
| `POST /admin/loyalty/rewards/issue-run` | admin `loyalty` | `LOYALTY` + `LOYALTY_ISSUANCE` |
| `POST /admin/loyalty/rewards/expiry-run`, `GET /admin/loyalty/redemptions`, `GET /admin/loyalty/rewards/:rewardId/redemption-history` | admin `loyalty` | `LOYALTY` |

## 9. Permission matrix
| Action | Member | Owner | Staff `loyalty_redeem` | Staff `loyalty_manage` only | Admin `loyalty` | Admin `loyalty_redemption_admin` |
|---|---|---|---|---|---|---|
| Own rewards, make a code | ✓ | — | — | — | — | — |
| Validate / confirm at own gym | — | ✓ | ✓ | ✗ | ✗ | ✗ |
| Recent redemptions at own gym | — | ✓ | ✓ | ✗ | — | — |
| Issuance/expiry runs, evidence | — | — | — | — | ✓ | — |
| Apply an approved correction (M6b) | — | — | — | — | ✗ | ✓, unless the requester or linked to the issuing gym |

Confirmation must be done by the same person who validated. Their account, role, permission and gym are re-read at confirm time.

## 10. Switch dependencies (D-R49)
| Switch | Depends on |
|---|---|
| `LOYALTY_ISSUANCE` | `LOYALTY` |
| `LOYALTY_REDEEM` | `LOYALTY` |
| `LOYALTY_REDEMPTION_CORRECTIONS` | `LOYALTY_REDEEM` |
| `LOYALTY_NOTIFICATIONS` | `LOYALTY` |

All are off by default; the spec checks this.

**Issuance on, redemption off:**
- Rewards are issued, and a global `redeem_switch_off` interruption opens.
- Nothing expires while it is open.
- When it closes, the member gets the time they had left, and never less than 7 days.

## 11. Inventory evidence (F-M6-1)
Spec-proven:
- An expired, unredeemed reward frees its slot (`committedCount` falls by 1).
- `issued`, `redeemed` and `under_review` stay committed.
- A slot freed while the campaign is open is taken by a new member.
- An ended campaign refuses joining, so it never reopens.
- After an approved correction, the same reward row is redeemed again: two redemption rows (`corrected`, `effective`), one slot throughout (D-R47).

## 12. Expiry examples (validity 30 days, issued day 0)
| Situation | Result |
|---|---|
| Gym restriction day 24–27 overlapping a campaign hold day 26–29 | one period, 24–29; 6 days were left → 7-day minimum → **day 36** |
| Issued on day 1 while redemption is off until day 45 | full 30 days after → **day 75** |
| Issued during a gym restriction that ends day 20 | **day 50** |
| Review open from day 10, still open | never expires while open |
| Interruption starting day 40 on a reward that expired day 30 | stays expired |
| Expiry run repeated | no second extension (adjustment unique per basis) |

## 13. Financial isolation
The spec snapshots payments, payouts, subscriptions, gym access, check-ins, settlement and corporate-benefit tables (row counts + md5 content hash). It does this before and after issuance, codes, validation, confirmation, expiry and correction: **unchanged**.

Untouched: pricing constants, payout engine, payments and check-in logic. The stamp processor only gains an after-commit hook that cannot affect the stamp.

## 14. Tests and CI
- M6a spec: **26 tests** (Part F list).
- Loyalty + ACL/route-guard specs on an isolated DB: **275 / 275**.
- Full backend suite, first run on head `b2df8ca`: **4986 / 4988**.
  - The 2 failures were `fbs-1-0-authz-coverage` (routes still on JWT-only authorisation). That sweep turns flagged routes on before probing them, but its list did not include `LOYALTY_REDEEM`, so the three new partner routes answered 404 before auth.
  - Remote CI on `b2df8ca` failed on the same 2 tests.
  - Fix (`a4c7c0d`, spec only): add `LOYALTY_REDEEM` to the sweep's switch list. The routes already use `requireGymAccess(loyalty_redeem)`.
- Full backend suite on head `a4c7c0d`, fresh isolated DB `fitflex_ci_m6a_full2_1221`: **4988 / 4988 pass**, 0 fail.
- Remote CI "Run Backend Unit Tests" on `a4c7c0d` (run 50687592356): **success**.

## 15. Screenshot ZIP
`docs/plans/rewards-m5-screenshot-pack-2026-12-20.zip` (in this PR):
- 145 files
- 104 M5 screens, 12 M5 sheets
- **20 new M5B screens** (EN + SW) + 4 M5B sheets, and README

Unzipped copy: `docs/plans/rewards-m5-screenshot-pack-2026-12-20/`.

**Browser simulation only:** Chromium's fake camera plays the gym QR. This is not device testing.

Observation **O-1** (not fixed): once a Pass has ended, the card shows no "membership ended" notice.

## 16. Device readiness
- Proposal: fitflex-mobile#357 (open, **not merged**).
  - A manual-only "UAT Rewards APK" workflow.
  - Uses a separate Firebase UAT config (`GOOGLE_SERVICES_JSON_UAT`).
  - Refuses the live server and production Firebase project (guard dry-run on 5 synthetic cases).
- Guide `docs/uat/rewards-device-uat.md`:
  - Android: private LAN.
  - iPhone: restricted local-CA HTTPS.
  - Tailnet only as a fallback.
- No external resource created.
- **Owner actions:** create the Firebase UAT project/app, and add the secret.
- Device scenarios D1–D11: `rewards-m5-device-uat-readiness-2026-12-20.md`.

## 17. Limitations and risks
- **M6a**
  - Backend only; no app or portal screens.
  - No schedule.
  - Production HMAC key not provisioned (owner).
  - Per-process HTTP limiter (invalid tries are DB-backed).
  - Small modulo bias in references (identifiers, not secrets).
- **Open across Rewards**
  - Partner payout exposure for rewards (M8).
  - Swahili native review.
  - Rewards terms and legal texts still draft pending Tanzanian counsel.
  - No physical-device test.
  - Observation O-1.
  - Parent submodule pointers not re-pointed (see `rewards-submodule-pointer-proposal-2026-12-21.md`).
- Vendor and trainer settlement still paid by hand. All Rewards switches remain off.

## 18. M6a PR
https://github.com/fahamutech/fitflex-functions/pull/470: branch `feat/loyalty-m6a-issuance-redemption-1221`. Commits: `b2df8ca` (M6a) and `a4c7c0d` (authz-sweep switch list). Base: RC `2132095`.

## 19. M6b plan
See `rewards-m6-blueprint-v2-2026-12-21.md` §5. It lists four owner decisions needed first:
- dispute window
- immediate apply on approval
- first holders of `loyalty_redemption_admin`
- re-filing rejected requests

## 20. Final verification

M6a head `a4c7c0d`: local full suite 4988/4988 and remote CI green.

Not merged. Nothing on `main`, nothing deployed, every switch off, no schedule, no production secret.
