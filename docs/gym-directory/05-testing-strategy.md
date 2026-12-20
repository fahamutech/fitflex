# Gym Directory & Ownership Claiming — 05 Testing strategy

Phase 0. 2026-12-13. RECOMMENDATION. Follows CLAUDE.md: backend specs only on the isolated CI database (`FITFLEX_USE_CI_DB=1`, `DATABASE_URL_CI`, DB name checked before any write); a dedicated CI DB per schema-changing branch (memory note "Local CI database"); `npm ci` in worktrees; Flutter web UAT against an isolated backend with seed accounts; camera, push, GPS and native payments marked "needs a real device"; failures reported with real output.

## 1. Test layers

| Layer | Tool / place | Covers |
|---|---|---|
| Backend unit + integration | `node --test` specs in `fitflex-functions/specs/` (CI: `.github/workflows/backend-tests.yml`) | gate, services, routes, migrations, triggers |
| Migration tests | spec that runs up → checks → down → up on the CI DB | backfill correctness, reversibility |
| Contract | `contract-checker` review | new routes vs portal/mobile calls; old routes unchanged |
| Portal e2e | Playwright `fitflex-portal/tests/e2e` (new flag specs need `testIgnore` + suite line, memory note "CI on release-candidate") | admin directory, claims queue, owner claim, member web |
| Mobile | `flutter test` (`fitflexmobile/test/`) widget + model tests; Flutter web UAT | listing card/detail, claim flow, old-vs-new response parsing |
| Website | build check (`node build.mjs` fails on unresolved tokens), HTML validation, link check | directory pages |
| Security & privacy | `security-and-privacy-reviewer` + targeted specs | claim access, evidence storage, PDPA |
| i18n | `i18n-swahili-auditor` | every new string has Swahili (marked for native review) |

## 2. Regression pack (existing behaviour must not change)

Run on every phase before merge to RC. Fixture: today's seed gyms, owners, members, passes, check-ins, B2B programmes.

| Id | Journey / check | Expected |
|---|---|---|
| RG-01 | `GET /gyms` with flags off and on (no listings) | identical JSON to the pre-change snapshot |
| RG-02 | `GET /discover/gyms` default | identical ranking/output |
| RG-03 | Pass member check-in at a verified partner (scan + operator + web) | succeeds, settlement line created |
| RG-04 | Check-in at a partner whose owner KYC is pending (post-enforcement owner) | still `gym_not_verified` for pass members, own members allowed |
| RG-05 | KYC-exempt legacy partner | unchanged |
| RG-06 | Direct subscription (daily/weekly/monthly) at a partner | payment request created, AzamPay sandbox flow unchanged |
| RG-07 | Gym custom pass purchase | unchanged |
| RG-08 | Trainer apply, approve; trainer pass; member plan | unchanged |
| RG-09 | B2B gym access by gymIds and by gymTiers | unchanged |
| RG-10 | Settlement run, statements, payout owner | unchanged figures |
| RG-11 | Owner registration with gyms (old body) | still creates gyms |
| RG-12 | Admin gym create/edit/delete | unchanged (delete guard intact) |
| RG-13 | Reviews (can-review, post) | unchanged |
| RG-14 | Favourites, sharing, communications segments | unchanged for partners |
| RG-15 | Promotions & moderation hide/suspend | unchanged |
| RG-16 | Mobile app 1.0.5 build against new backend (Flutter web) | gym tab, pass gyms, detail, subscribe identical |
| RG-17 | Portal `/g` QR page and web check-in | unchanged |
| RG-18 | Finance gym usage, analytics | partner numbers unchanged |

## 3. New-feature tests

### Commerce gate (Phase 1 / 9) — the most important block

For **every** purpose (check-in scan, operator check-in, web check-in, entrance QR, direct plan, gym pass purchase, trainer pass, trainer member plan, trainer apply, B2B access, promotion, review) × gym state (`unclaimed`, `claim_pending`, `claimed+none`, `onboarding`, `active`, `suspended`, `temporarily_closed`, `permanently_closed`, `disputed`, moderation-hidden, ownerless-active-legacy):

- `enforce`: only `active` (+ allowed closures) passes; others return 409 `gym_not_partner`, **no row written** (Checkin, Subscription, PaymentRequest, GymPassPurchase, TrainerProfile.pendingGymIds).
- `shadow`: everything behaves as `off`; a disagreement log line is written.
- Direct API calls with a hand-made body (bypassing the app) are refused.
- After M8: a raw SQL insert into `Checkin` for a listing fails with `gym_not_partner`.

### Listings (Phase 2–3)

- Create draft → not visible anywhere public; publish → visible in `/directory/gyms`, never in `/gyms`.
- Listing response contains no prices, commission, payout, TIN, trainer pass.
- Hidden/unlisted/merged/permanently closed rules from 06.
- Duplicate detection: same name key within radius; same phone; accents/case/"Gym"/"Fitness" variants; no false merge.
- Ids: 10,000 generated ids, no collision; insert of an existing id fails (no overwrite).
- Audit row for every change with actor, before, after.
- Distance and area search; listings without coordinates excluded from "near me" but searchable by name/area.

### Claims (Phase 4–5)

- Claimant cannot read or write any owner route for the gym before approval.
- Verification code to the listing's public phone: right code passes, wrong/expired fails, rate-limited.
- Evidence: file type/size limits, stored privately, streamed only to the claimant and reviewers.
- Approve → `User.gymIds`, `OrgMembership`, `ownershipStatus` updated atomically; reject → nothing linked, reason shown to claimant (partner-safe text).
- Second claim / dispute paths per Q-07 and Q-11.
- Activation refused until KYC approved (including exempt accounts per Q-08), profile complete, rates set.
- Existing gym id unchanged through the whole lifecycle; favourites and demand rows still attached.

### Demand / feedback (Phase 6)

- One open request per member per gym; withdraw; notify opt-in records consent time.
- Aggregates count correctly; no personal data in aggregate endpoints.
- Account deletion removes or anonymises rows.
- "Gym joined" notification sent once, only to opted-in members, bilingual.

### Website (Phase 7)

- Export contains published listings + active partners only; slugs unique; merged slugs redirect.
- Each page: title, description, canonical, `hreflang` en/sw, schema.org, label "Directory listing" vs "FitFlex partner".
- Pages work without JavaScript; map degrades to list.

### Import (Phase 8)

- Dry run writes nothing; commit creates drafts only; re-run is idempotent; duplicates flagged not created; malformed rows reported with row numbers; batch undo.

## 4. Performance checks

- `GET /gyms` payload size unchanged.
- `/directory/gyms` with 5,000 seeded listings: response time and memory of one function instance measured on the CI DB (target set with owner; ASSUMPTION ≤ 500 ms p95 on the CI machine).
- Primed `Gym` cache memory with 5,000 rows without base64 photos.

## 5. Security and privacy checks

- Public endpoints: rate limits, no enumeration of draft/unlisted ids, no personal data.
- Claim evidence and demand rows covered by account deletion and audit redaction (`src/shared/audit-redact.mjs`).
- ACL scope `directory` required for every admin route; staff without it get 403.
- Changes to check-in logic, `partner-gate`, auth guards and endpoint behaviour listed in each PR.

## 6. What cannot be verified in this environment

Real gym QR scans on a phone, GPS accuracy, push delivery, native payments, search-engine indexing of website pages, and production data volumes. These are listed in each phase report as "not verified".
