# Gym Directory & Ownership Claiming — 01 Impact analysis

Phase 0, read-only. 2026-12-13. Tags as in [00](00-current-state-assessment.md): CONFIRMED / ASSUMPTION / RECOMMENDATION.

The guiding fact (CONFIRMED, 00 §2.2): a gym already exists without an owner. So the work is **not** "make gyms ownerless"; it is **"stop ownerless or not-yet-active gyms from doing anything commercial, everywhere, and stop them leaking into lists that older apps treat as bookable."**

## 1. Impact by area

Rating: **High** = money or access can go wrong; **Medium** = wrong information shown or a stuck journey; **Low** = cosmetic or reporting noise.

| Area | Impact | What changes | Key files |
|---|---|---|---|
| **Mobile app (current and older builds)** | **High** | Older builds read `GET /gyms` once, derive pass coverage from `tier`, and show **Subscribe** from the gym's rates. If listings appear in `GET /gyms`, an old app would tell members their pass opens an unclaimed gym and offer to sell its plans. RECOMMENDATION: listings never appear in `GET /gyms` or the default `GET /discover/gyms`; new builds ask for them explicitly. New screens: listing detail (no commerce), claim, request, suggest-edit, report | `fitflexmobile/lib/screens/member/member_shell.dart:407`, `lib/shared/pass_gyms.dart`, `lib/screens/member/member_gym_detail_page.dart:57-75,330`, `lib/screens/member/member_gyms_tab.dart:61` |
| **Admin portal** | **High** | New listing editor (draft/publish, source, verified-on date, no prices), duplicate warnings, claims queue, disputes, requests/demand, suggested edits, import, conversion report. The existing gym form pre-fills prices and commission — must not be used for listings | `fitflex-portal/app/admin/gyms/page.tsx:31-38`, `app/admin/owners/page.tsx` |
| **Partner (owner) portal and owner app** | **High** | Registration must allow "claim an existing gym" instead of forcing a new one; a claimant with zero gyms needs a claim-status home; claimed-but-not-active gyms need a restricted owner view | `src/services/owner-gym-service.mjs:84-137`; `fitflexmobile/lib/screens/owner/owner_registration_page.dart`; `fitflex-portal/app/owner/*` |
| **Public website** | **Medium (legal: High)** | New directory pages (list, map, area pages, one page per gym). The site is static; per-gym pages need build-time generation or a server-rendered route. Current copy promises gyms appear "only after you've approved your listing" — must be changed or the policy decided first | `fitflex-website/README.md` (Phase 2 note), `src/pages/partners-gyms.html:70` |
| **Authentication / authorisation** | **High** | A claimant is a `gym_operator` with no gyms; they must not reach any owner route for the claimed gym until approval. Approval writes `User.gymIds` (today's source of truth). Changes touch `src/auth/*`-adjacent guards → must be called out in the PR (CLAUDE.md rule 6) | `src/auth/jwt.mjs`, `requireGymAcl` in `functions/owner-gyms.mjs` |
| **Subscriptions (direct gym plans, trainer member plans)** | **High** | Must refuse unless the gym is an active partner | `src/services/subscription-service.mjs:101-112`, `:234` |
| **FitFlex Pass coverage** | **High** | Server must exclude non-partner gyms from any "gyms your pass opens" answer; clients must stop computing it from the raw list (new builds) | `pass_gyms.dart`, `fitflex-portal/app/m/gyms/page.tsx` (`COVERS`) |
| **Payments** | **High** | No payment request may be created for a non-partner gym (covered by the subscription/pass gates) | `functions/mobile-money.mjs`, `gym-pass-service.mjs:318-320` |
| **QR check-ins / visits** | **High** | Check-in must refuse non-partner gyms **regardless of who owns them**; the current KYC gate says "no owner → allowed". Entrance-QR generation must refuse too. Check-in logic change → must be called out in the PR | `src/services/check-in-service.mjs:165-208`, `src/services/partner-gate.mjs:86-93`, `functions/checkins.mjs:32,43`, `src/services/web-checkin-service.mjs:54` |
| **Settlements / payouts / commission** | **Low** (if check-ins are closed) | No visits → no lines. Settlement and payout-owner code already tolerate no owner | `src/shared/settlement-engine.mjs`, `src/services/gym-payout-owner.mjs:43` |
| **Corporate wellness / insurers** | **High** | Tier-based `gym_access` benefits would include listings; must be filtered by partner status at check-in (the visit is the consumption point) and in any "covered gyms" list | `src/shared/b2b-programs.mjs:58` |
| **Hotel partnerships** | **None today** | No hotel code exists (CONFIRMED). The new commerce gate should be the single place a future hotel guest-pass flow asks "may this gym take this?" | — |
| **Trainers** | **Medium** | Trainers must not apply to, or buy trainer passes at, unclaimed gyms; a pending application would never be answered | `src/services/trainer-service.mjs:353-358`, `functions/trainer-engagements.mjs:125` |
| **Reviews** | **Low** | "Verified visit" reviews stay impossible once check-ins/subscriptions are closed. No public review on listings unless decided (07) | `src/services/gym-review-service.mjs:49-55` |
| **Promotions** | **Medium** | Listings must not be promotable (or only as a FitFlex decision) | `src/shared/promotion-rules.mjs:45`, `promotion-entities.mjs:14` |
| **Notifications** | **Low** | Owner notifications find no owner → nothing sent (fine). New: claim decisions to claimants, "your requested gym joined" to subscribers (bilingual) | `src/services/partner-notifier.mjs`, `src/shared/notification-texts.mjs` |
| **Communications** | **Low** | Gym-sent messages need an owner. Segments by location would include listings — must exclude | `src/services/segment-service.mjs:316` |
| **Reporting / analytics** | **Medium** | "Number of gyms", finance gym-usage rows, KPI targets must separate **listings** from **partners**, otherwise partner counts inflate | `src/services/finance-service.mjs:16,172`, `analytics-service.mjs:62`, `functions/admin-kpi-targets.mjs` |
| **KYC** | **Medium** | Claim verification is **about the gym** (is this person entitled to it?); KYC is **about the person/business** (are they who they say, can we pay them?). Keep separate; activation needs both | `src/services/partner-kyc-service.mjs` |
| **Moderation** | **Low** | Reuse for hide/suspend/restore of listings | `src/services/moderation-gate.mjs` |
| **Data store / performance** | **Medium** | Thousands of in-memory `Gym` rows with base64 photos; must not import photos as base64; `/gyms` payload must not grow | `src/infra/knex-store.mjs:202` |

## 2. Null-reference, integrity, reporting and access-control risks

| Id | Risk | Kind | Evidence | Mitigation (RECOMMENDATION) |
|---|---|---|---|---|
| IR-1 | Unclaimed gym treated as operational by the KYC gate → Pass check-in accepted | Access control | `partner-gate.mjs:90` CONFIRMED | Central `gymCommerce` gate: transacting needs `partnerState = active_partner` **and** an operational owner; ownerless = never |
| IR-2 | Check-in ignores `Gym.status` (affects suspended gyms today) | Access control | `check-in-service.mjs:168` CONFIRMED | Same gate checks operating and visibility state |
| IR-3 | Old apps show listings as pass gyms and sell their plans | Backward compatibility | `pass_gyms.dart`, `member_gym_detail_page.dart` CONFIRMED | Keep listings out of `GET /gyms` and default discovery; additive opt-in parameter |
| IR-4 | Admin-created listing inherits default prices/commission → direct subscription sellable | Data integrity | `app/admin/gyms/page.tsx:31-38` CONFIRMED | Listing editor has no price fields; gate refuses anyway |
| IR-5 | Duplicate gyms: owner registration always creates new rows; no matching | Data integrity | `owner-gym-service.mjs:108` CONFIRMED | Duplicate check at create/import/registration; claim-first registration; merge tool (admin) |
| IR-6 | 6-hex admin ids collide and overwrite on bulk import | Data integrity | `gym-service.mjs:196-199` CONFIRMED | Longer ids for new rows; import is insert-only and fails on conflict |
| IR-7 | Owner delete hard-deletes a gym and cascades history | Data integrity | `owner-gym-service.mjs:214-226`, init FKs CONFIRMED | Owner "remove" becomes unlink/close; only admin delete, only with no history (separate fix, see 04 Phase 1) |
| IR-8 | Code that does `owner.gymIds[0]` / `gymId` for a claimant with zero gyms | Null reference | `owner-gym-service.mjs:49` handles empty; mobile owner home with no gym: ASSUMPTION (not traced screen by screen) | Claimant state screen; owner routes return 403 `no_active_gym`; spec + widget tests |
| IR-9 | Two people claim the same gym; one already approved | Integrity | — | One open approved owner-claim per gym at a time unless dispute; DB partial unique index |
| IR-10 | Linking a KYC-exempt (pre-2026-09-28) owner to a claimed gym bypasses KYC | Access control | `partner-gate.mjs:57-62` CONFIRMED | Activation requires an **approved KYC case** for the claimant regardless of exemption (owner decision, 07 Q-08) |
| IR-11 | Partner counts inflated in dashboards/KPIs | Reporting | `finance-service.mjs:16` CONFIRMED | Report on `partnerState`; add listing counts separately |
| IR-12 | `GET /gyms/:id` serves inactive gyms | Information | `functions/gyms.mjs:40-48` CONFIRMED | Respect visibility; listings served through the new directory endpoint |
| IR-13 | Location segments include listings, so gym-area communications target areas with no partner | Reporting | `segment-service.mjs:316` CONFIRMED | Filter by partner state |
| IR-14 | Personal data in claims (IDs, letters) and demand requests (member contact) | Privacy (PDPA 2022) | — | Claim evidence in the existing private KYC storage; demand stored per member with consent; retention rule (07) |
| IR-15 | Publishing a business without its consent; scraped photos | Legal | Website promise CONFIRMED | Owner/counsel decision before publication (07 Q-01–Q-03); listings start without photos unless authorised |

## 3. What must not change (regression guard)

- Existing gyms keep their ids, rows, owners, subscriptions, check-ins, invoices, settlements, payout owners, KYC cases and reviews.
- Every existing gym is migrated to **active partner** (its current behaviour) — no existing partner loses anything when the flag turns on.
- `GET /gyms` and `GET /discover/gyms` return exactly what they return today for existing apps.
- KYC enforcement rules (exemption date, D4 badge) unchanged for existing partners.
