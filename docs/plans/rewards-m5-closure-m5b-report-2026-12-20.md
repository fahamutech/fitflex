# FitFlex Rewards: M5 closure, refinements, M5B and the M6 blueprint (2026-12-20)

The answer to "M5 review, merge and M6 preparation" and the "M5B eligibility expansion" addendum.

- **Nothing is on `main`.** Nothing was deployed, no production flag or schedule was touched, and no live data or staff permissions were changed.
- **Every Rewards switch is still off.**

## 1. M5 backend merge
- fahamutech/fitflex-functions#466 merged into `release-candidate` as **`dae2e99ebbe962a091eb7c7cd3e3c3aa600b332e`** (20:01 UTC).
- Head `62b9c9c` = M5 + Part A fix + merge of the then-current RC `15f92b6`.
- Before merging I confirmed RC hadn't moved since, and merged with `--match-head-commit`.
- PR CI on that head: **4945/4945**.

## 2. M5 app merge
- fahamutech/fitflex-mobile#354 merged into `release-candidate` as **`7ae7b6beeb539fa50d33f781fcf21c0657ce49ad`** (20:06 UTC), head `e4e3bfd`. RC was confirmed unchanged at `14e4ecb`; CI passed (Build Android APK).
- **Contract check against the merged backend:** the exact app head (`e4e3bfd`, web build) ran end-to-end against the merged backend (`dae2e99`) on an isolated database, 12/12.
  - The first run reported 11/12. The miss was my script reading the page before it loaded. A re-check showed the campaign offered again after leaving, and the API agreed (`eligible`).
- No workflow sets `LOYALTY_REWARDS`, so the merged app keeps Rewards hidden.

## 3. Post-merge regression
| Where | Result |
|---|---|
| Backend, RC `dae2e99`, fresh isolated DB `fitflex_ci_rc_m5_merged_1220` (203 migrations) | **4945/4945** |
| App, RC `7ae7b6b` | analyzer clean; **4984 passed, 1 skipped**, 0 failed |

## 4. Missing-stamp investigation (Part A)
- **The gap was real.** A member's missing-stamp request could be saved with no campaign, so the finalisation guard ("no open items for this campaign") didn't see it. A campaign could finalise with a member's claim still open.
- **Confirmed by tests:** 4 new tests failed on the old code.
- Also found and fixed:
  - when availability was uncertain, the item went to the first campaign, not the one the visit qualified for
  - a later stamp didn't answer the member's request
  - a claim filed after finalisation had nowhere to go

## 5. Fixes
**Part A, in #466 (commit `59fa5ec`):**
- Every member claim belongs to the campaign it is about and holds up that campaign's finalisation only.
- `report()` runs in one transaction with the advisory lock and the campaign row lock; concurrency is tested with the finaliser holding `FOR UPDATE`.
- A later stamp answers the request (`stamp_allocated`), while any fraud item stays open.
- After finalisation, a claim becomes a `post_final_correction`.
- A member previously **removed** by staff and later cleared stays out of *that* campaign until M8's admin re-admission. They can join others. This is documented as an M8 dependency in `docs/loyalty-m5-member-support.md`.
- M5B's migration adds a database check that a member's missing-stamp request always names its campaign.

## 6. Refinement and M5B PRs (all into `release-candidate`, **none merged**)
| PR | What | CI |
|---|---|---|
| fahamutech/fitflex-functions#468 | M5 refinements (backend): gym photo, card eligibility, request answers, paging | **4947/4947** |
| fahamutech/fitflex-mobile#355 | M5 refinements (app): items 1–8 below | APK build ✓; rewards tests 53/53 |
| fahamutech/fitflex-functions#469 | M5B backend (contains #468's commit; merge #468 first). Migration `20270327090000` | **4957/4957**; Loyalty specs 200/200 locally |
| fahamutech/fitflex-mobile#356 | M5B app (contains #355's commit; merge #355 first) | APK build ✓; rewards tests 58/58; full suite 4995 passed, 1 skipped |

**The eight refinements:**
1. Home invites an eligible member who has no card, before joining and after leaving.
2. Activity: an opened gym visit links to that gym's stamp card.
3. The gym's public photo stands in when a reward has no picture, with the gift icon as the last fallback.
   - **Partner logos are not used:** they were consented for the partner's own home only (partner-hero-media plan D-1). Using them is a founder decision.
4. Expired membership is shown on Home and on the card from the card itself, saving a call.
5. Why a visit can be reported only an hour after it.
6. The member's request status and answer (stamp added / agreed / doesn't count / closed). The reviewer's note is never sent.
7. **Swahili:** a second pass over the M5 strings (~24 lines changed). All 161 Rewards keys (the original 142, 10 added by the refinements, 9 by M5B) exist in both languages and are listed in `docs/design/rewards-m5-swahili-review.md`. **Still drafts for a native speaker.**
8. "Show more" paging for cards (50, max 100) and visits (30), with no gaps or repeats.

**M5B (D-R37 to D-R43), dormant.** Details are in `docs/loyalty-m5b-eligibility-expansion.md`.
- Audiences reuse each campaign's existing allowed categories (direct / FitFlex Pass / both), capped by FitFlex's gym ceiling and the platform switch. Existing campaigns stay direct-only.
- Joining on ≥ N (1–10, default 1) valid, verified pass visits at the gym within 7/14/30/60/90 days (default 30); the pass may have expired. New answer: "Visit with your FitFlex Pass to join". Joining never grants access or creates a subscription.
- One enrolment and one reservation however the member qualifies. Progress is kept across membership changes and when visits age out.
- Welcome credits: separate switch `LOYALTY_WELCOME_CREDITS` (off), 0–3 and below target, on FitFlex-approved terms. Never twice, never completes a card, reversible.
- How each member qualified is recorded. A read-only attribution report gives counts per category, visits before/after joining, conversion to a direct membership, completions and the partner's estimated reward cost. No payout amounts. Dashboards are M8.
- After a visit, an invitation for a member who could join. Never auto-joins.
- **Tests:** all the addendum's cases are covered (10 backend tests, 5 app tests).

## 7. Screenshot pack
- Folder: `docs/plans/rewards-m5-screenshot-pack-2026-12-20/`, with a ZIP alongside (20 MB). See its `README.md` for the screen-by-screen index.
- **104 real screenshots** of the M5 + refinements build: EN/SW × dark/light. Each run is also a test: 48/48 checks passed (one Swahili-light run repeated after a fake-camera timeout).
- Synthetic data only; no outside host was contacted.
- **Not in the pack:** M5B pass-visitor screens (the seed has no pass visitor; covered by widget tests) and the one-hour wait (seeded visits are days old; covered by widget tests).

## 8. Device UAT readiness
`docs/plans/rewards-m5-device-uat-readiness-2026-12-20.md`
- **Tested:** Flutter web only (phone viewport, fake camera). The APK is built by CI.
- **Not tested:** any physical phone, real camera, reception scanning a member, real slow networks, system large font, screen readers. Nothing was installed on your iPhone.
- **Blocker:** the existing Android/iOS Firebase config comes from the CI secret `GOOGLE_SERVICES_JSON`, which is the production project's. The tester workflow also defaults to the live server and has no Rewards switch.
  - I prepared, but did not apply, a workflow change.
  - Recommended: a separate Firebase UAT app and secret (D-UAT-1), plus a decision on http-debug vs an HTTPS tunnel (D-UAT-2).
- Scenarios D1–D11 are written up for small and large Android and iPhone, EN/SW, large text and screen reader.

## 9. Known limitations
- The parent repo's submodule pointers have not been moved to the new RC commits.
- These reports are in an uncommitted docs worktree.
- `release-candidate` is ahead of `main` by all of Rewards M1–M5.
- The attribution report counts settlement visit rows but does not attribute payout amounts, by design.
- Partner screens for choosing an audience and window are M7.

**Still open from before:**
- Swahili needs native review.
- Legal texts (Rewards terms and consent) are drafts pending Tanzanian counsel.
- Vendor and trainer payouts are still made by hand.
- All Rewards flags are off: `LOYALTY*`, `LOYALTY_PLATFORM_MEMBERS`, `LOYALTY_WELCOME_CREDITS`, and the app's `LOYALTY_REWARDS`.

## 10. M6 blueprint
`docs/plans/rewards-m6-blueprint-2026-12-20.md`
- M1–M4 already hold the reward entitlement, completions waiting for issuance, holds, the attempt log, interruptions, expiry adjustments, the `LOYALTY_REDEEM` switch and the `loyalty_redeem` staff scope.
- M6 adds three tables: credentials, redemptions and corrections. It also adds one review kind.
- It covers issuance (validity from issuance), QR + 6-digit code (5 minutes, hashed, single active), validation separate from an atomic confirmation with a reference, the 15-minute partner undo, member disputes decided by FitFlex, expiry protection, screens for member/partner/portal/admin, permissions, tests and milestones M6a–M6f.
- **Not implemented.**

**App full suite on the M5B branch (`bd5c21c`):** analyzer clean; **4995 passed, 1 skipped**, 0 failed.

## 11. Founder decisions needed
- **F-M6-1 … F-M6-7** (blueprint §9). Key ones:
  - Does an expired reward free its stock slot?
  - Must a member still hold a membership/pass to redeem? (This matters for M5B pass visitors.)
  - What do staff see about the member?
  - The code-hashing secret.
- **D-UAT-1 / D-UAT-2:** Firebase UAT app vs existing config; http debug build vs HTTPS tunnel. Also approval for the workflow change.
- **Partner logos** on member-facing Rewards screens (re-consent needed).
- **Merge order** when you approve: functions#468 → functions#469 → mobile#355 → mobile#356.
