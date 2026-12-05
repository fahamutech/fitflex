# Partner Monetisation — P2 Completion Report (Commercial Management Centre)

Date: 2026-11-30
Backend: `fitflex-functions`, branch `feat/partner-commercial-p2-1130`, worktree `/Users/chollo/FitFlex/.wt-fn-partner-commercial-p2-1130` (from release-candidate 411f3fb)
Portal: `fitflex-portal`, branch `feat/partner-commercial-centre-1130`, worktree `/Users/chollo/FitFlex/.wt-portal-partner-commercial-p2-1130` (from release-candidate 2c29c9f)

**State: built and tested locally. Nothing is committed, pushed, merged or deployed. No production database or server was touched. Nothing charges a partner and nothing restricts one.**

Labels: **[EXISTING]** was there before P2 · **[NEW]** built in P2 · **[FUTURE]** proposed, not built.

---

## 1. P1 pre-merge verification and pull request

Your instruction said "before committing P1". **P1 was already committed, merged and promoted before this instruction arrived:** `fitflex-functions#388` merged into release-candidate on 2026-11-29 (your "Merge when green"), and release-candidate was promoted to `main` on 2026-11-30 06:36Z by `fitflex-functions#390` (another session, citing your go-ahead "All three"). So the checks below were run on the merged baseline, and the two gaps found are fixed in P2.

| Check | Result |
|---|---|
| Diff against approved scope | 9 files, +1,413 lines: migration, 2 new source files, routes, spec, doc; 3 existing files with additive edits only. Nothing unrelated. |
| Secrets, credentials, local environment files | None in the diff (checked file names and added lines). |
| Reconciled with latest release-candidate | P1 is in it. P2 branches from the current head (411f3fb). |
| Migration timestamp | `20270220090000` is unique on release-candidate. |
| **Future-dated migration ids** | The ids are sequence numbers, not calendar dates. The repo began at `20260805…` and each new migration takes the next free day-slot after the highest existing id, so migrations always apply in one fixed order whatever day a branch merges. They ran ahead of the calendar months ago (the id before P1's was `20270219…`, committed 2026-11-24). P2 uses `20270221090000`. |
| Migrations additive | Yes: P1 adds five tables; P2 adds eight tables, four columns and rules on P1 tables. No existing non-partner table is altered. |
| Tests re-run after reconciliation | Full backend suite on the P2 branch: 4277 / 4277 (section 9). |
| Default plan can never be missing | **Gap in P1** (only "one default per type" was enforced). **Fixed in P2:** a deferred database constraint requires, for gym, trainer and vendor, an active default plan with an approved version in force and an open-ended one; a default plan cannot be retired or deleted. Tested. |
| Approved versions cannot overlap | **Gap in P1** (not enforced). **Fixed in P2:** database trigger refuses two approved versions of a plan in force at once; publishing closes the previous version at the same instant. Tested, including two approvers at once. |
| Co-owned gym billing rule | Accepted by you as temporary; replaced by a designated billing owner in P2 (section 3). |
| Multi-gym staff | **Fixed in P2:** no gym is picked; explicit context required (section 3). |
| CI on release-candidate after merge | Backend Tests green on the commit that included P1 (0aa268a) and on `main` (fda0939). |

Not verified by me: whether the P1 migration has run on the production database (it runs on deploy; I have no production access and ran no production SQL).

---

## 2. P2 implementation summary [NEW]

**Backend**

- Feature registry of 25 existing capabilities, each `implemented` and `included`; new entries start `planned` and `excluded`.
- Plans with any key; draft versions with price, period, trial, grace and entitlements checked against the registry; compare; publish and retire by approved request; approved versions immutable.
- A single approval engine: 14 kinds of request, each validated when made and again inside the approval transaction; nobody decides their own request.
- Complimentary, promotional and grandfathered subscriptions with start and end dates that are honoured by the resolver itself (no job needed).
- Cohorts with dated membership and history; commercial arrangements for an account or a cohort (plan grant, grandfather, feature grant, fee exemption, discount) with periods relative to a date, onboarding or commercial launch.
- Entitlement overrides: request, approve, schedule, expire, revoke; conflicts refused; reductions below a protected commitment flagged.
- Deterministic resolution with the source of every entitlement; simulator with "as of" date and draft preview.
- Gym billing owner separate from payout owner, with history; explicit gym context for staff.
- Append-only `PartnerSubscriptionEvent` plus `AuditLog` row for every approved change, in the same transaction.

**Portal** — `/admin/commercial`, ten sections: Overview, Plans, Feature registry, Partner subscriptions, Cohorts, Arrangements, Overrides, Approvals, Simulator, Audit history. A permanent banner on every section says charging and enforcement are off. Three permissions added to the Portal Users page.

**Not built (as instructed):** charging, invoices, `PaymentRequest` changes, AzamPay changes, add-on purchases, usage billing, any feature lock, partner-facing screens, any change to commissions, settlements or payout ownership.

---

## 3. Architecture and data model

Full detail: assessment §8B and `fitflex-functions/docs/partner-commercial-api.md`.

| Table | Status | Purpose |
|---|---|---|
| `PartnerPlan`, `PartnerPlanVersion`, `PartnerBillingAccount`, `PartnerSubscription`, `PartnerEntitlementOverride` | [EXISTING] P1 | + immutability, no-overlap and default-plan rules; + `retiredAt/By`, `requestId` columns |
| `PartnerFeature` | [NEW] | Feature registry |
| `PartnerCommercialRequest` | [NEW] | Maker-checker requests |
| `PartnerSubscriptionEvent` | [NEW] | Append-only history |
| `PartnerCohort`, `PartnerCohortMember` | [NEW] | Cohorts and dated membership |
| `PartnerCommercialArrangement` | [NEW] | Approved commercial terms |
| `PartnerGymBillingOwner` | [NEW] | Billing owner per gym, with history |
| `PartnerCommercialSetting` | [NEW] | Commercial launch date |
| `PartnerAddOn…`, `PartnerCharge`, `PartnerInvoice`, `PartnerEnforcementRule` | [FUTURE] | Add-ons, charges, invoices, enforcement rules |

**Resolution order (deterministic):** plan = highest-ranked of own subscription and live plan-granting arrangements (ties: subscription → account arrangement → cohort priority → earliest approval), else the default plan → feature grants add (limit = larger value) → overrides replace. More than one plan applying, two overrides for a key, and an override below a protected commitment are reported as conflicts.

**Dates decide, not jobs:** a granted subscription, an arrangement, a cohort membership and an override each apply only inside their approved dates.

**Wildcard:** a plan's "everything" covers only registry features marked `included`. A feature registered later must be named to be granted.

---

## 4. Files

**Backend — created (6)**

| File | Lines |
|---|---|
| `db/migrations/20270221090000-partner-commercial-management.cjs` | 397 |
| `src/shared/partner-commercial.mjs` | 314 |
| `src/services/partner-commercial-service.mjs` | 1,216 |
| `functions/partner-commercial.mjs` | 126 |
| `specs/partner-commercial.specs.mjs` | 910 |
| `docs/partner-commercial-api.md` | 177 |

**Backend — modified (5):** `src/services/partner-plan-service.mjs` (resolver now date-aware with arrangements and cohorts; designated billing owner; staff gym context), `src/shared/feature-flags.mjs` (+`partnerCommercialOn`), `src/bootstrap/services.mjs` (wiring), `src/services/portal-user-service.mjs` (+2 scopes), `docs/partner-plans-api.md`.

**Portal — created (8):** `app/admin/commercial/page.tsx`, `src/components/commercial-centre.tsx`, `src/components/commercial/common.tsx`, `…/sections-config.tsx`, `…/sections-partners.tsx`, `src/lib/partner-commercial.ts`, `src/lib/i18n-partner-commercial.ts`, `tests/e2e/partner-commercial.spec.ts`, plus `playwright.partner-commercial.config.ts`.

**Portal — modified (5):** `src/components/Shell.tsx` (nav item behind the flag), `src/lib/flags.ts`, `src/lib/i18n.ts`, `app/admin/users/page.tsx` (three permissions), `playwright.config.ts` (new spec excluded from the main suite).

**Parent repo (untracked documents):** this report, assessment §8B, 16 screenshots in `docs/plans/partner-monetisation/screens/`. `.claude/launch.json` gained two local server entries (`pc-backend`, `pc-portal`).

**Rule-6 call-outs:** no change to pricing constants, payout or settlement code, check-in logic, `src/auth/*` or any existing endpoint signature. One existing endpoint's answer changes: `GET /me/partner-plan` (dormant, P1) now returns `409 gym_context_required` for staff of gyms with different billing owners instead of answering for the first gym. 24 new admin routes.

---

## 5. Migration

`20270221090000-partner-commercial-management.cjs`. Additive. Creates the eight tables, seeds 25 registry rows and the unset launch date, adds four columns and five database rules (immutable approved versions, no overlapping versions, default plan required, decided requests immutable, events append-only). Applied, rolled back and re-applied cleanly on an isolated database.

`down` exists for isolated databases only. **It must not be run on a database holding real commercial records** (it drops approvals and history). Stated in the migration and the API doc.

---

## 6. API

24 routes under `/admin/partner-commercial`, documented in `docs/partner-commercial-api.md` §8, with the request kinds in §3. All answer `404 feature_disabled` before sign-in unless both `PARTNER_PLANS` and `PARTNER_COMMERCIAL` are set.

---

## 7. Permissions matrix

| Action | `partner_plans` | `partner_commercial` | `partner_commercial_approve` | `audit` | Super-admin |
|---|---|---|---|---|---|
| Read every section | Yes | Yes | Yes | No | Yes |
| Read commercial history | Yes | Yes | Yes | Yes | Yes |
| Registry, plan shells, drafts, cohort definitions | No | Yes | No | No | Yes |
| Ask for a change (request) | No | Yes | No | No | Yes |
| Withdraw own request | No | Yes | No | No | Yes |
| Approve or reject **someone else's** request | No | No | Yes | No | Yes |
| Approve or reject **own** request | No | No | **No** | No | **No** |
| Partners, members, other staff | No access (403) | | | | |

---

## 8. Screenshots

`docs/plans/partner-monetisation/screens/` (captured by the automated run against the local backend, test accounts only):

| Section | File |
|---|---|
| 1 Overview | `01-overview.png` |
| 2 Plans | `02-plans.png` |
| 3 Feature registry | `03-feature-registry.png` |
| 4 Partner subscriptions | `04-partner-subscriptions.png`, `04-partner-default-plan.png` |
| 5 Cohorts | `05-cohorts.png` |
| 6 Arrangements | `06-arrangements.png` |
| 7 Overrides | `07-overrides.png` |
| 8 Approvals | `08-approvals-maker.png` (own request, no approve button), `08-approvals-checker.png` |
| 9 Simulator | `09-simulator.png`, `09-simulator-with-override.png`, `09-billing-owner.png` |
| 10 Audit history | `10-audit-history.png` |
| Permissions | `11-user-permissions.png` |
| Phone width | `12-phone-approvals.png` |

---

## 9. Test results

| Run | Result |
|---|---|
| Backend: new `specs/partner-commercial.specs.mjs` | 17 / 17 |
| Backend: P1 `specs/partner-plans.specs.mjs` on the changed resolver | 20 / 20 |
| **Backend: full suite on a fresh isolated database** | **4277 / 4277, 0 failed, 0 skipped** |
| Backend: first full run | 4276 / 4277: one existing lint spec rejected how I declared the admin guard; fixed, then the full run above |
| Portal: type-check | Pass |
| Portal: build, flag off and flag on | Pass (both) |
| Portal: commercial centre, flag on, against the real local backend | 12 / 12 |
| Portal: commercial centre, flag off | 1 / 1 |
| **Portal: main suite (existing tests), fresh isolated database, P2 backend** | **937 passed, 68 skipped (existing skips), 0 failed** |

Isolated databases used: `fitflex_ci_partnercommercial_1130`, `…_1130b`, `fitflex_ci_pc_uat_1130`, `fitflex_e2e_portal_pc_1130`. The shared `fitflex_ci` was not used.

Acceptance criteria:

| Criterion | Evidence |
|---|---|
| Arbitrary plans | Backend test "plans: any key…"; portal test "plans" |
| Registry supports features and limits | Backend "feature registry", "entitlements are checked" |
| Drafts submitted and independently approved | Backend "plans…"; portal "approvals" |
| Approved versions cannot be silently modified | API 409 and database trigger, both tested |
| Maker-checker enforced by the backend | `own_request` for holder of both scopes and for a super-admin; database constraint tested |
| Invalid or conflicting configurations rejected | Unknown/wrong-type/other-partner features, missing dependency, planned feature, overlap, later version, price without period |
| Complimentary access starts and expires | Backend "complimentary subscription…" (1 second before and after the end date); portal "As of" date |
| Cohort and arrangement conflicts deterministic | Backend "the order between sources is fixed" (order of input does not matter) |
| Overrides approved, applied, revoked, expired | Backend "overrides"; portal "overrides" |
| Simulation without changing access | Backend "simulator" (row counts unchanged); portal preview |
| Cross-partner and cross-gym isolation | Backend "nobody else", "gym staff at gyms billed to different owners", P1 isolation tests |
| Permissions assignable in the portal | Portal "three commercial permissions" |
| Sensitive actions audited | Backend: one event and one audit row per approved request, two different people, reason |
| Existing regression tests pass | Backend 4277 / 4277; portal main suite 937 passed, 0 failed |
| Portal tests and design QA | 13 / 13 new; design QA by screenshot review (section 12) |
| No charge generated | Backend "nothing was charged": `PaymentRequest` count unchanged, no invoice/charge table exists |
| No partner functionality restricted | Untouched partners still resolve to every feature in every enforcement mode |
| No production deployment | Nothing committed or pushed |

---

## 10. Security and isolation evidence

- Every route 404 with either flag off; 401 signed out; 403 for partners, members and staff without a commercial scope (all 24 routes × roles, tested).
- Guards are route-exact; the existing guard-lockout and ACL-scope lint specs pass.
- Own-request decisions refused in the service and by a database constraint, and the attempt is audited.
- Two approvers at once: one decision, one event (row lock).
- A request cannot be edited after submission; a decided request cannot be changed; events cannot be updated or deleted (database triggers; deletion allowed only on isolated CI databases for test clean-up, the rule the audit log already uses).
- Partner routes accept no subject parameter; staff must name a gym that is theirs; another owner's gym reads as not found.
- Entitlements are read from the database on each request; nothing was added to the session token; `src/auth/*` untouched.
- A refused approval rolls back completely: request still pending, no event, no audit row (tested).

---

## 11. Workflow demonstrations (from the automated browser run, flag on)

1. **Plan:** maker creates plan `e2e_plus_…`, drafts a version (server refuses a price without a period), sends it for approval with a reason. The draft is locked while with an approver.
2. **Approval:** the maker's Approvals screen shows "You asked for this. Someone else must decide it." and no Approve button. The checker approves; version 1 is in force.
3. **Access:** the test gym owner starts on Free with every feature. The maker previews the new plan (partner unchanged), then requests promotional access (the form insists on an end date). Nothing changes until the checker approves. "As of" 61 days later shows the partner back on Free.
4. **Cohort and arrangement:** a protected founding cohort; a member added with a supporting record; a fee exemption for 365 days from onboarding. Both approved by the checker.
5. **Override:** a limit reduced for 30 days; the approver sees "This gives the partner less than they have now"; after approval the simulator shows the value and "Override" as its source.
6. **Billing owner:** a co-owned gym shows the temporary rule; a named billing owner is requested and approved; the payout owner is untouched.
7. **History:** every step appears with who asked, who approved and why.

All names, prices and limits in the run are test configuration on an isolated database.

---

## 12. Defects and limitations

| # | Item |
|---|---|
| L-1 | The portal's 14 other build-flag suites (events, partner photos, web check-in and so on) were not re-run locally; P2 changes none of their code. CI runs them on the pull request. |
| L-2 | The new portal spec is **not in CI**. Its flag-on run needs the P2 backend, and CI builds the backend from release-candidate. Adding it means editing `.github/workflows/portal-checks.yml`, which needs your approval; I did not change CI. |
| L-3 | Design QA was done by reviewing screenshots against the portal design system, not by a separate design-QA pass on every state. |
| L-4 | Swahili: admin texts show in English (marked NOT TRANSLATED in code, the portal's convention since 2026-11-26); registry names carry `[SW-PENDING]`. No translation was written. |
| L-5 | Arrangement form: features and limits to grant are typed as keys, not picked from a list. The server validates them. |
| L-6 | The Approvals "Details" panel shows the request payload as raw data. |
| L-7 | No screen changes which plan is a partner type's default, and there is no cohort edit screen (API exists for cohort edits). |
| L-8 | Registry edits and cohort definitions are single-person (audited). They affect no partner until a request is approved, except `defaultAccess`, which changes what "everything" covers: a reason is required, but not a second person. Worth making a request before P3. |
| L-9 | No per-request cache yet; a partner plan read is about ten small queries. Fine for admin use; P3 needs the cache. |
| L-10 | "Onboarding date" is the partner account's creation date. If onboarding should mean KYC approval or first activation, that is a decision. |
| L-11 | Not tested: the portal against a deployed backend, real devices, or Flutter (no mobile change). |

Portal main suite result: 937 passed, 68 skipped, 0 failed (24.6 minutes).

---

## 13. Risk register

| # | Risk | Status |
|---|---|---|
| R-1 | Taking away features partners have | Mitigated: nothing enforced; default = everything; protected commitments flagged |
| R-2 | Shared payment path | Unchanged: P2 touches no payment code |
| R-3 | AzamPay sandbox only | Open; not relevant until P4/P5 |
| R-4 | Stale access after a lapse | Mitigated for granted access (dates decide); cache design still due in P3 |
| R-5 | VAT and fiscal receipts | Open; counsel/accountant before P4 |
| R-6 | Subscription terms not drafted | Open |
| R-7 | No trainer business entity | Open; billing account model allows it later |
| R-8 | Gym authority mid-migration | Mitigated: works in off, shadow and enforce |
| R-9 | Migration id clashes on a busy release-candidate | Re-check before merge |
| R-10 [NEW] | Wildcard default plans | Flagged on Overview; replacement strategy in assessment §8B.6; must be done before P3 enforcement |
| R-11 [NEW] | Owner-level subscription when an owner leaves one of several gyms | Decision needed before enforcement (§8B.2) |
| R-12 [NEW] | Someone classifies real partners as founding without records | Mitigated: approval required, warning without a supporting record; no partner classified by me |
| R-13 [NEW] | P1 is already on `main`; P2 changes its resolver | P2 keeps P1's answers for every partner without commercial records (P1 spec 20/20) |
| R-14 [NEW] | Running `migrate:down` on real records | Documented prohibition; prefer switching the module off |

Standing gaps, unchanged: AzamPay is sandbox-only; trainer and vendor payouts are made by hand; partner legal texts are drafts pending Tanzanian counsel; Swahili awaits native review; these flags are off.

---

## 14. Roll-back and keeping records

1. Leave `PARTNER_COMMERCIAL` unset (it is). If set later: unset and restart; the routes are 404 and nothing reads the tables.
2. Portal: leave `NEXT_PUBLIC_PARTNER_COMMERCIAL` unset; the page is the not-found page and the nav item is absent.
3. Revert the application change if needed. Records stay.
4. Do not drop the tables where real commercial records exist.
5. Local clean-up when you say so: the four isolated databases above, the two worktrees, the two `launch.json` entries, `.env.local` in the portal worktree.

---

## 15. Estimates

Remaining programme ≈ 38–46 working days (assessment §8B.7): P3 6–8, P4 8–10, add-ons 5–6, usage 4–5, AzamPay 3, partner screens 9–10, enforce + UAT 3–4.

---

## 16. Recommended P3 scope

Shadow mode only: still no charge and no refusal.

1. Replace `"*"` in the default plans with explicit lists (version 2 of each), verified with the simulator to give every partner the same access.
2. `requireEntitlement(key)` guard and in-transaction limit checks, wired to registry keys on the routes you choose (D-2), in **shadow**: log what would be refused, refuse nothing. A test asserts every guard key exists in the registry.
3. Enforcement rules by partner type, feature and cohort (`PartnerEnforcementRule`), approved by two people, with the environment setting as a ceiling.
4. Short-lived entitlement cache with invalidation on every approved change.
5. Shadow report in the Commercial Centre: who would be affected, by feature.
6. Second-person approval for registry `defaultAccess` changes (L-8).

Needed from you before P3: the feature catalogue per plan (D-2), which routes each feature key covers, the ruling on R-11, and what "onboarding date" means (L-10).

**Stopped after P2. Awaiting your approval to commit and open pull requests into release-candidate (backend first, then portal), and your authorisation before any P3 work.**
