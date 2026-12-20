# Gym Directory & Ownership Claiming — 07 Open questions and decisions

Phase 0. 2026-12-13. Each question has a recommended answer. **None is decided** until the owner says so in chat. "Blocks" = the phase that cannot start without it.

## A. Decisions needed before implementation

| Id | Question | Why it matters | Recommendation | Blocks |
|---|---|---|---|---|
| Q-01 | **May FitFlex publish a gym that has not consented?** | Today the website promises gyms appear "only after you've approved your listing" (`fitflex-website/src/pages/partners-gyms.html:70`) and the website README holds back a gym directory pending "each gym's written consent". Publishing without consent reverses that. Business-directory listing of public business facts is common, but this is a **legal question for Tanzanian counsel** (PDPA 2022, consumer protection, trademark use of gym names) | Ask counsel before any listing goes public. Meanwhile build Phases 1–2 (staff-only). Option: publish only gyms that gave verbal/written OK, recorded in `infoSource` | 3, 7 |
| Q-02 | What does the website/app copy say to gyms now? | The current promise contradicts the feature | Rewrite the For-gyms page once Q-01 is answered; add a "remove my listing" request route | 7 |
| Q-03 | Which images may be used for unclaimed listings? | Copyright and consent | No images until the owner claims, unless FitFlex took the photo with permission | 2, 3 |
| Q-04 | Where does initial data come from (field visits, phone calls, public web, partners)? Who enters it? | Data quality, `infoSource` values, import format | Field/phone verification by FitFlex staff; record source per listing; no scraping | 2, 8 |
| Q-05 | Which ownership evidence is enough? | Fraud risk vs friction | Phone code to the listing's public number **plus** one document (licence/TIN/lease) or a site visit | 4 |
| Q-06 | How often must listing information be re-verified? | Stale hours/closures mislead users | Flag after 6 months without verification (ASSUMPTION, owner to set) | 2 |
| Q-07 | One owner per gym, or co-owners/managers? What happens to a second claim? | Data model unique index; disputes | One principal owner; co-owners/managers added later by that owner (existing staff/owner tools). A second claim on a pending or claimed gym goes to `disputed` | 4 |
| Q-08 | Must every claimant pass KYC before activation, even accounts created before the KYC start date (2026-09-28)? | Today pre-start accounts are exempt (`partner-gate.mjs:57-62`) | Yes — claimed gyms always need an approved KYC case | 5 |
| Q-09 | Existing gyms with no owner account that are active today: keep active, or move to directory-only? | The migration report will list them; they are commercial today with no one to pay (`no_owner_account`) | Keep active at migration (no surprise), then decide gym by gym | 1 |
| Q-10 | Should claim approval need two people (like money actions)? Cool-off after rejection? Which profile fields may an approved-but-not-active owner edit? | Fraud vs speed | Single reviewer with mandatory evidence; second approver for gyms with demand above a threshold or any dispute; 7-day cool-off; owner may edit contact, hours, amenities, description, photos (reviewed) | 4 |
| Q-11 | During a dispute or suspension, does an **active** partner gym keep taking members? Does a suspended gym stay listed? | Members' paid passes vs fraud | Keep commerce for existing paid members, stop new sales; keep listed with no label change | 4 |
| Q-12 | Can unclaimed listings ever be promoted/featured? | Promotion honesty rules | No | 3 |
| Q-13 | Temporarily closed: block new sales and check-ins? Permanently closed: how long visible? | User trust | Block both; show "permanently closed" for 90 days, then unlist | 3 |
| Q-14 | Can people request a gym from the website without an account? Which interest options? | Personal data from anonymous users; spam | App/member sign-in only in v1; web form leads to app download. Interests: FitFlex Pass, gym's own plans, classes, personal training, corporate wellness | 6 |
| Q-15 | Can a gym owner see how many people requested their gym? See who? | Acquisition pitch vs member privacy | Counts only, before and after claiming; never identities | 6 |
| Q-16 | Website URLs and domain: `/gyms/<area>/<gym>/` on www.fitflex.africa? Scheduled rebuild allowed (CI change)? | SEO structure, CI approval (engineering rule 8) | Yes to URL shape; daily rebuild via a GitHub Action, approved separately | 7 |
| Q-17 | Map tiles: OpenStreetMap public servers have fair-use limits. Accept the risk for now? | Possible future cost | Yes for launch; revisit with traffic numbers | 3, 7 |
| Q-18 | Should KPI/analytics count listings as "gyms"? | Investor/partner reporting | No — report "directory listings" and "partner gyms" separately | 1 |
| Q-19 | The website lead form still posts to a Supabase function. Keep it, or move website requests to the backend? | CLAUDE.md says only the backend is used; directory requests should not split across two systems | Move directory requests to the backend; decide the existing lead form separately | 6, 7 |
| Q-20 | Who in FitFlex reviews claims (role, ACL scope)? Service-level target? | Staffing | New scope `directory`; target decision within 3 working days (ASSUMPTION) | 4 |

## B. Decisions recorded in this pack (recommended, need confirmation)

| Id | Decision |
|---|---|
| D-01 | Extend `Gym`; no separate listing table; no generic provider table yet (02 §1) |
| D-02 | Four separate state fields instead of one status (02 §2) |
| D-03 | Listings never appear in `GET /gyms` or default `/discover/gyms` (backward compatibility) |
| D-04 | One commerce gate for every transactional path; shadow before enforce; DB triggers last |
| D-05 | Claiming links through existing `User.gymIds` / `OrgMembership`; no dummy users ever |
| D-06 | Claim approval ≠ activation; activation needs KYC + onboarding |
| D-07 | Fix found integrity risks in Phase 1: id collisions (R-01), owner hard-delete (R-03), check-in ignoring status (R-05) |
| D-08 | Website directory generated at build time from a backend export |

## C. Missing information, repositories and services

| Item | Status |
|---|---|
| Public website repository | Not separate — `fitflex-website/` is a folder in the parent repo with its own build (CONFIRMED). Hosting target not stated in the repo (README lists options) |
| Hotel partnership code / contracts | None in code (CONFIRMED); requirements unknown |
| Insurance integrations | Only a B2B organisation type (CONFIRMED); no insurer system integration |
| Production data volumes (gyms, owners, ownerless active gyms) | Not queried on purpose (read-only, no production SQL). Needed before Phase 1 migration; owner to approve a read-only count or accept the migration report |
| Source data for listings (lists of gyms in Dar/Zanzibar) | Not provided |
| Legal opinion on listing without consent, data protection notice for demand requests | Not available; Legal pack is still draft pending counsel (memory: legal documents revision) |
| Swahili copy | To be drafted with placeholders and native review (engineering rule 11) |
| Mobile flag delivery for new screens (build define vs server flag) | Follow existing `gym_passes_flag.dart` pattern; confirm during Phase 3 design |
| BFast platform limits (memory per function, payload limits) | Not read; needed for the 5,000-listing performance check |

## D. Known gaps to keep in view (CLAUDE.md rule 8)

- Legal texts (partner terms, privacy) are still **drafts pending Tanzanian counsel** — a public directory and claim evidence collection add to that list.
- Many flags remain off in production (e.g. `GYM_PAYOUT_OWNER`, held-money flags); this feature adds five more, all off.
- Vendor and trainer settlement: weekly statements exist, payouts are still made by hand (memory: vendor/trainer payouts) — not changed by this feature.
