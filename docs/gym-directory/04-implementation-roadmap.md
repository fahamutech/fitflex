# Gym Directory & Ownership Claiming — 04 Implementation roadmap

Phase 0. 2026-12-13. RECOMMENDATION. Each phase follows the standard FitFlex flow (CLAUDE.md): feature branches from `origin/release-candidate`, PRs into RC, reviews (contract, i18n/Swahili, security/privacy), RC build + test, Flutter web UAT on an isolated backend, **stop for the owner** at every gate. Nothing reaches `main` without the owner's go-ahead.

## 1. Phases at a glance

| Phase | What | Repos | Depends on | Owner decisions needed first |
|---|---|---|---|---|
| **0** | This assessment | parent docs | — | — |
| **1** | **Safety first**: commerce gate (shadow), state columns, fix the found integrity bugs | functions (+ tiny portal label) | 0 approved | Q-09, Q-11 |
| **2** | Admin directory: create/edit/draft/publish listings, sources, verified date, duplicates, history | functions, portal | 1 | Q-01–Q-04, Q-06 |
| **3** | Public discovery in the app and member web (listings beside partners) | functions, mobile, portal `/m` | 2 | Q-01, Q-12, Q-13 |
| **4** | Claims: owner search + claim + evidence; admin review, info requests, disputes, linking | functions, mobile (owner), portal (owner + admin) | 2 | Q-05, Q-07, Q-08, Q-10 |
| **5** | Activation: claimed → active partner through existing KYC and onboarding | functions, portal admin | 4 | Q-08 |
| **6** | Demand, suggested edits, reports, notifications, conversion report | functions, mobile, portal | 3 | Q-14, Q-15 |
| **7** | Public website directory (SEO pages, map, area pages) | website, functions export | 3 | Q-01–Q-03, Q-16, CI change approval |
| **8** | Bulk import (CSV/Excel) | functions, portal | 2 | Q-04, Q-06 |
| **9** | Enforcement: gate to `enforce`, then DB triggers | functions | 1 in shadow ≥ 2 weeks with clean log | owner go-ahead |

Phases 6, 7 and 8 can run in parallel once their dependencies are done. Phase 9 can happen any time after Phase 1's shadow period — **ideally before Phase 3 goes live**, so no listing is ever public while the gate is only logging.

## 2. Phases in detail

### Phase 1 — Safety first (backend)

Scope: M1 (columns + backfill), M2, M3 (ids, insert-only); `gym-commerce-gate.mjs` wired into T1–T13 (00 §5) in `shadow`; `GET /gyms`, `/gyms/:id`, `/discover/gyms` filter to active partners (no visible change); owner "delete gym" becomes an unlink/close that never hard-deletes history (00 R-03); check-in respects `status` (00 R-05) through the gate.
Flags: `GYM_COMMERCE_GATE=off|shadow|enforce` (default `off`).
Acceptance:
- Migration on CI DB: every existing gym `partnerStatus='active'`; `ownershipStatus` matches owners; counts logged.
- All existing specs pass unchanged; full backend suite green.
- New spec `gym-commerce-gate.specs.mjs`: for each purpose, an `active` gym passes; `none`, `onboarding`, `suspended`, `permanently_closed`, `disputed` fail with `gym_not_partner`; ownerless non-active fails; shadow mode never refuses but logs.
- `GET /gyms` output byte-identical for the existing fixtures.
- Owner remove on a gym with check-ins keeps every check-in and invoice.
- PR calls out check-in logic, endpoint behaviour and `partner-gate` change (CLAUDE.md rule 6).

### Phase 2 — Admin directory (backend + portal)

Scope: admin listing routes; editor **without prices, commission, tier or payout fields**; `listingStatus` draft/published/unlisted; `infoSource`, `infoVerifiedAt`; contacts, hours, amenities, description, district/neighbourhood, map pin (existing `location-picker.tsx`); duplicate warnings on save (same `nameKey` within ~300 m, same phone — exact rules in 06); merge (sets `mergedIntoId`, re-points claims/demand/favourites, never check-ins of two partners); history view from `AuditLog`. New ACL scope `directory`.
Flags: `GYM_DIRECTORY`, portal `NEXT_PUBLIC_GYM_DIRECTORY`.
Acceptance: an admin can create a draft, publish, unpublish; a listing never appears in `GET /gyms`; duplicate warning shown for a seeded near-duplicate; every change audited with actor and before/after; e2e in `tests/e2e`; all labels English + Swahili (Swahili marked for review).

### Phase 3 — Discovery in the app and member web

Scope: `GET /directory/gyms`, `/directory/gyms/:slug`, `/discover/gyms?include=listings`; app listing card and detail (directions, call, share, favourite, claim/request/edit buttons as placeholders until Phases 4/6); clear "Not on FitFlex yet" badge; map pins styled differently for listings vs partners (design-agent spec, within the design system — no new colours).
Flags: `GYM_DIRECTORY_PUBLIC`; mobile and portal switches.
Acceptance: listings visible only with flags on; an old app build (1.0.5) against the new backend shows exactly today's list; listing detail has no subscribe, plans, scan or check-in; direct API calls to subscribe/check-in/buy at a listing return `gym_not_partner` (once gate enforced); Flutter web UAT journey "find nearby gym → open listing → directions"; camera/GPS on device = "needs a real device".

### Phase 4 — Claims

Scope: `GET /owner/claimable-gyms`; `POST /gym-owner/register` optional `claimGymId` (registration without creating a gym); claim with role, relationship, phone/email verification code (existing SMS/email senders), evidence upload; claim status screen; admin queue with approve / reject (reason codes) / request info / mark disputed / resolve; approval writes `User.gymIds`, `OrgMembership(owner)`, `ownershipStatus='claimed'`; notifications bilingual.
Flags: `GYM_CLAIMS`, portal/mobile switches.
Acceptance: a claimant sees no owner data or route for the gym before approval (403 on every `/owner/gyms/:gymId/*`); two claims on one gym → second blocked or both routed to dispute per Q-07; reject keeps the gym `unclaimed` with history; evidence files never leave private storage; security & privacy review passes.

### Phase 5 — Activation

Scope: admin "activate" action: requires approved claim, approved KYC case for the claimant (even if their account is KYC-exempt — Q-08), gym profile complete (`gymProfileGaps`), tier vetted, rates and commission set by admin, partner agreements accepted. Sets `partnerStatus='active'` and legacy `status='active'`. Suspension and re-activation paths.
Acceptance: activation refused with a list of missing items; after activation the gym appears in `GET /gyms`, pass coverage and check-in work end to end on the CI DB (UAT with seed accounts); a **real gym QR scan** is "needs a real device".

### Phase 6 — Demand, edits, reports, conversion

Scope: request/withdraw with interests and notify opt-in; suggest edit / report incorrect / report closed / duplicate; admin queues; aggregated demand by gym and area; notify subscribers when a requested gym becomes a partner (consent-based, existing communications consent and kill switch); conversion report (listings → claimed → active, time in each state).
Acceptance: one request per member per gym; aggregates show counts only (no member identities) unless 07 Q-15 says otherwise; deletion of a member removes their demand rows; notifications sent once.

### Phase 7 — Website directory

Scope: `GET /directory/export`; `build.mjs` generates `/gyms/`, area pages, `/gyms/<slug>/` with `/sw/` twins, sitemap, schema.org data, canonical URLs, Open Graph; list/map page (Leaflet); "Directory listing" vs "FitFlex partner" labels; "Claim this business" and "Request" links into the app/portal; website copy on partners-gyms page updated per Q-02.
Acceptance: pages render with JS disabled; Lighthouse SEO ≥ 90 (ASSUMPTION target); unpublished/merged listings never exported; merged slugs redirect; Swahili pages exist with review markers. **Scheduled rebuild is a CI/CD change → owner approval.**

### Phase 8 — Bulk import

Scope: upload CSV/XLSX (XLSX parsing: check whether an existing dependency covers it; otherwise CSV only — no new dependency without approval), column mapping, dry run with per-row outcome (create / possible duplicate of X / error), commit as **drafts**, batch undo.
Acceptance: re-importing the same file creates nothing new; possible duplicates are never auto-created; ids insert-only; 1,000-row file validated within agreed time on CI DB.

### Phase 9 — Enforcement

Scope: `GYM_COMMERCE_GATE=enforce` in production (owner go-ahead), then M8 triggers.
Acceptance: two weeks of shadow logs with no unexplained disagreement; owner signs off; after enforce, regression pack (05) green; triggers tested on CI DB including admin correction paths.

## 3. Feature flags

| Flag | Repo | Controls | Default |
|---|---|---|---|
| `GYM_COMMERCE_GATE` | functions | `off` / `shadow` / `enforce` | `off` |
| `GYM_DIRECTORY` | functions | admin listing tools | off |
| `GYM_DIRECTORY_PUBLIC` | functions | public/member directory endpoints, `include=listings` | off |
| `GYM_CLAIMS` | functions | claim routes, register-with-claim | off |
| `GYM_DEMAND` | functions | requests, feedback | off |
| `NEXT_PUBLIC_GYM_DIRECTORY`, `NEXT_PUBLIC_GYM_CLAIMS` | portal | screens (build-time; wiring repo variables into the deploy workflow is a CI change → approval, as for earlier portal switches) | off |
| mobile directory / claims switches | mobile | screens (follow `lib/shared/gym_passes/gym_passes_flag.dart`) | off |
| `directory.enabled` in `site.config.json` | website | build the directory section | off |

Rollout order: gate shadow → admin tools (staff only, build data) → gate enforce → app/member web → claims → website → demand → import. Rollback: switch the flag off; data stays.

## 4. Stop points

After each phase: PRs merged into RC only, RC build + tests, UAT, then **stop** and report to the owner. Promotion RC → `main` only on explicit go-ahead, in order functions → portal → mobile, then the parent re-point.

## 5. Rough size (ASSUMPTION, for planning only)

| Phase | Relative size |
|---|---|
| 1 | M |
| 2 | L |
| 3 | M |
| 4 | L |
| 5 | S–M |
| 6 | M |
| 7 | M |
| 8 | M |
| 9 | S |
