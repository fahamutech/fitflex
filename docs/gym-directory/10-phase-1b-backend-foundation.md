# Gym Directory & Ownership Claiming — 10 Phase 1B backend foundation

Phase 1B. 2026-12-13. Backend only, dormant. In functions#412 (merged into `release-candidate`, 70380cc), closure fixes included.

## 1. State model (D-02)

| Dimension | Values | Meaning |
|---|---|---|
| `ownershipStatus` | unclaimed · claim_pending · claimed · disputed | Who runs it on FitFlex. Follows owner accounts (`User.gymId/gymIds`); `claim_pending`/`disputed` belong to the claims process (Phase 2) |
| `commercialStatus` | none · onboarding · active · suspended | May FitFlex sell or admit there. `none` = directory listing, never signed |
| `listingVisibility` | draft · published · unlisted | May it be shown in a directory (Phase 2+). Not read by any older list |
| `operatingStatus` | open · temporarily_closed · permanently_closed | Is the business open |
| `publicationBasis` | none · partner_agreement · owner_consent · public_source · admin_decision | Why FitFlex may show it; recorded with note, time and person; independent of the rest |

Also new (private): `listingOrigin` (legacy · partner_signup · admin_partner · directory), `ownerReviewRequired`, `commercialStatusReason`, `stateChangedAt`, `publicPhone`, `publicEmail`, `publicWebsite`, `districtId` (GeoArea), `neighbourhood`, `description`, `slug` (unique), `infoSource`, `infoVerifiedAt`, `createdBy`, `mergedIntoGymId`.

## 2. Source of truth and the legacy `status`

The four dimensions are the source of truth. `Gym.status` stays for older code and app builds and is **derived** from them by a database trigger (`gym_state_sync`); a CHECK refuses any row where the two disagree.

| commercialStatus | operatingStatus | Gym.status |
|---|---|---|
| none | any | `listed` (never `active`) |
| onboarding | any | `pending_verification` |
| active | open | `active` |
| active | temporarily / permanently closed | `inactive` |
| suspended | any | `suspended` (or `inactive` if an older writer set that) |

Older writers that change only `status` are mapped the other way (active → active, inactive/suspended → suspended, pending_verification → onboarding), except: a listing can never become commercial through `status`; a partner can never be turned back into a listing; a permanently closed gym cannot be reopened through `status`. Those are refused (`P0001`), and the admin form answers `409 gym_state_conflict`.

Other database rules (CHECK): an active gym with no owner must be flagged `ownerReviewRequired` (the trigger sets it); a permanently closed gym is never `published`; a listing is never `published` without a publication basis; a merged record is never active/onboarding; any gym that is or was commercial must have tier, commission and prices — a listing has none.

`Gym.status` no longer defaults to `active`. Commission (12) and price (0) defaults moved into a trigger that applies them only to commercial rows, so older writers behave as before and a listing gets no placeholder terms.

## 3. Starting states (no blanket default)

| Flow | ownership | commercial | listing | origin |
|---|---|---|---|---|
| Owner sign-up / owner "add gym" | claimed | from the flow's status (active today) | published if active | partner_signup |
| Admin gym form (create) | unclaimed + review flag | from the form (active by default, as before) | published if active | admin_partner |
| KYC approval (pending → active) | unchanged | active | published | unchanged |
| Directory record (admin, `GYM_DIRECTORY`) | unclaimed | none | draft | directory |
| Existing gyms (backfill) | claimed if an owner account links it | from current status | published / draft / unlisted | legacy |

## 4. Commerce gate (D-04)

`createGymCommerceGate` → `check(gymOrId, purpose)`. Reads the gym from the database each time. Full matrix: 12. Flag `GYM_COMMERCE_GATE` = off (default) | shadow | enforce. Mandatory rules apply in every mode; only "ownerless active gym" is mode-dependent.

## 5. Admin tools (flag `GYM_DIRECTORY`, default off → 404)

- `POST /admin/gym-directory/records` — create a directory record (no tier, prices, commission or payment details).
- `POST /admin/gyms/:id/state` — change state with a reason; audited before/after; refuses invalid combinations; ownership only to `disputed`/`unclaimed`; activation of a directory-origin gym needs an owner with approved KYC.

No public directory endpoint, page or app screen exists.

## 6. Legacy compatibility

- `GET /gyms`, `/discover/gyms`, tier gym lists, trainer pass lists: unchanged queries (`status === 'active'`); listings have status `listed`, so they never appear. Public fields are an allow-list; no new column is added to it.
- `GET /gyms/:id`: R-04 rules (09).
- Flutter 1.0.5: refusal code `gym_not_available` already translated; extra detail in `gymEligibility` / `copy`, which older builds ignore.
- Admin form: cannot edit a listing (`409 directory_listing_not_editable_here`) — it would otherwise add placeholder prices and an active status.
- Caches: every awaited write to a gym re-reads the row, so the in-memory copy holds what the database derived; the gate reads the database itself.

## 7. Closure fixes (2026-12-13)

- `publicationBasis` no longer has a fixed default. A trigger sets `partner_agreement` for commercial gyms and `none` for listings, so rows written by older code are right.
- `GET /admin/gyms` leaves directory records out unless `?directory=include` is sent. The current portal would have shown them as "Active".
- Corporate and insurer visits, payment start for custom passes and trainer sessions, completion of trainer sessions, and shop orders collected at a gym now go through the gate.
- A held custom pass or trainer session stays held when a payment is applied again, is audited once, and Finance can raise its refund.

## 8. M8 — database enforcement (M8a built, M8b planned)

Full plan: 17. Summary:

Phase 1 enforcement is in the application (gate + trigger-derived status). M8 would add database triggers that refuse inserts of `Checkin`, `Subscription` (gym-bound), `GymPassPurchase`, `TrainerBooking` and gym-bound `PaymentRequest` rows for a gym whose `commercialStatus` is not `active` or that is closed, with history writes (settlement, refunds, voids, admin corrections) exempt by column whitelist. Order: run the gate in `shadow` in a shared environment, review the log with the owner, then ship M8 as its own release with a one-step rollback (drop the triggers). It must be implemented and tested **before the first listing is created in any shared environment** (owner decision 6). The mandatory rules are effective in the application in every mode today.
