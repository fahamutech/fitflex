# Gym directory: functional and operational gap assessment

15 December 2026. Checked in the code on `release-candidate` after functions#421, portal#329 and fitflex#180 were merged, plus the open national coverage PRs (functions#423, portal#331). A screen or a database column on its own was not counted as support: each line says what the code does, and which test proves it.

**Status:** Supported, Partial or Missing. **Phase:** where the fix fits in the approved roadmap (04): "2-fix" means a small follow-up to Phase 2 before any real listing; 3 = public discovery, 4 = claims, 5 = activation, 6 = demand and reports, 8 = bulk import.

Test names: `D-` and `E-` are backend specs (`specs/gym-directory-p2-admin.specs.mjs`, `specs/gym-directory-p2-corrections.specs.mjs`), `N-` is `specs/gym-directory-national-areas.specs.mjs`, and "e2e" means the portal Playwright files `tests/e2e/gym-directory*.spec.ts`.

## Summary

| Area | Supported | Partial | Missing |
|---|---|---|---|
| A. Consent and privacy | 3 | 2 | 0 |
| B. Directory to partner | 2 | 2 | 0 |
| C. Field data collection | 2 | 2 | 1 |
| D. Reporting and accountability | 0 | 3 | 4 |
| E. Duplicate merging | 2 | 2 | 1 |

Nothing in this list is reachable by the public today: no public directory route exists (Phase 3 is not built) and every directory switch is off. The gaps matter before staff collect real data (C, D) and before Phase 3 shows anything (A, E).

## A. Consent and privacy

| # | Scenario | Status | Evidence in the code | Tests | Risk | Recommended fix | Phase |
|---|---|---|---|---|---|---|---|
| A1 | Withdrawing consent at once stops public access to the listing and its photos | **Partial** | The listing: recording "declined" or "withdrawn" unpublishes it in the same transaction (`recordPermission` in `gym-directory-service.mjs`), and the database trigger `gym_publication_permission` refuses to publish it again. The photos: nothing public serves them (`/records/:id/photos/:photoId/file` needs a directory permission), but no rule yet says "the owner's withdrawal also hides the photos" for when Phase 3 shows them. | E-09, E-10, D-15 | Business: high once Phase 3 exists, nil today. Technical: low. | Phase 3 public routes must return a listing's photos only while the listing is published and each photo's own permission is still valid; add a spec that a withdrawal hides both. | 3 |
| A2 | An archived listing cannot come back published without meeting today's rules | **Supported** | `restore` always returns it unpublished; publishing then goes through the same `publicationCheck` and trigger as any listing. | E-16, E-08, e2e "archive takes a listing away…" | Low | None. | — |
| A3 | Internal notes, private contacts and consent evidence never appear in public responses | **Supported** | Public gym routes copy only the allow-list `PUBLIC_GYM_FIELDS` (`gym-service.mjs`). Owner responses remove `DIRECTORY_FIELDS` (`gym-state.mjs`), which now also lists the new area columns (functions#423). Consent records live in `GymPublicationPermission` and are read only by directory routes. The preview leaves out notes and permission. | E-17, D-17, e2e "…a preview without anything internal" | Medium if a Phase 3 route forgets the allow-list | Phase 3 must reuse the allow-list and add a spec that lists every forbidden field. | 3 |
| A4 | Photo consent can be withdrawn on its own | **Partial** | Each photo stores who allowed it (`permission`, `permissionNote`), and a photo can be removed with a reason (audited, file deleted). There is no "withdrawn" state: the only way to act on a withdrawal is to delete the photo, which loses the photo's record apart from the audit entry. | D-14, D-15 | Business: medium (a gym asks to take down one photo but keep the listing). Technical: low. | Add `withdrawn` to the photo permission, which hides the photo, keeps the row and audits who recorded it. | 2-fix |
| A5 | Consent history stays auditable | **Partial** | Every answer is a new row in `GymPublicationPermission` (who said it, how, when, who recorded it), shown newest first, plus an audit entry. No route edits or deletes a row, but the database does not forbid it either. | E-11, E-15 (history) | Medium: a later code change or a manual SQL edit could rewrite consent evidence unnoticed. | A trigger that refuses UPDATE and DELETE on `GymPublicationPermission`, except when an account deletion anonymises the "said by" name (decide with counsel). | 2-fix |

## B. Directory listing to partner gym

| # | Scenario | Status | Evidence in the code | Tests | Risk | Recommended fix | Phase |
|---|---|---|---|---|---|---|---|
| B1 | A listing becomes a partner without a second gym record | **Partial** | The same `Gym` row changes state: an owner link makes it claimed, and an admin with `gyms` moves it to onboarding and then active (`gym-state-service.mjs`). No duplicate is made. But the steps are spread over the Owners and Gyms pages with no guided flow. The claims process (Phase 4) and the activation screen (Phase 5) are not built. | M8A specs, E-05, E-06 | Medium: staff may instead create a new partner gym and end up with two records. Duplicate warnings do flag the same name or phone. | Phase 4 claims and the Phase 5 "activate" action. Until then, a short runbook: "link the owner to the listing; never create a new gym". | 4, 5 |
| B2 | Its ID, photos, checking history and other history are kept | **Partial** | The ID, checking fields, consent rows and audit history all stay on the row. Directory photos stay in `GymListingPhoto` and are not used by the partner app, which reads `Gym.images`, so the gym would appear in the app without them. | — | Low to medium | Phase 5: copy or link the directory photos whose permission allows it into the partner gallery, with the owner's agreement. | 5 |
| B3 | Starting to trade still needs the usual partner onboarding and approval | **Supported** | `activation_needs_approved_owner` (the owner's KYC must be approved), `onboarding_needs_owner`, and only `gyms` can change trading state. A directory supervisor cannot start it. | E-05, M8A lifecycle specs | Low | None. | — |
| B4 | Directory consent is not commercial consent | **Supported** | The owner's permission to be shown (`GymPublicationPermission`) is separate from the partner agreements and KYC. Trading needs the latter, and a listing's permission never enables trading. | E-05, E-08 | Low | Keep the two separate in the Phase 4–5 copy and screens. | — |

## C. Field data collection

| # | Scenario | Status | Evidence in the code | Tests | Risk | Recommended fix | Phase |
|---|---|---|---|---|---|---|---|
| C1 | An interrupted submission can be recovered | **Supported** while the page stays open | Quick Add keeps everything typed when a send fails ("nothing you typed is lost"). Sending again reuses the same `requestId`, so the server returns the listing it already made. A photo that fails is sent again without being added twice. | E-19, e2e "the answer to save is lost…", "the connection drops while the photo is sent…" | Low | None. | — |
| C2 | A browser refresh or accidental closing is handled | **Partial** | The browser asks before leaving a form with unsaved changes (`beforeunload`). Nothing is kept after a refresh, a closed tab or the phone killing the browser in the background. | e2e "leaving with unsaved changes asks first" | Medium in the field (phones close background tabs) | Keep an unsent Quick Add in the browser's session storage. Text only, no photo, never the owner's answer, cleared on save and on sign-out (see C5). | 2-fix |
| C3 | A long loss of connection is handled | **Missing** | No offline queue: the representative must keep the page open and send when the signal returns. | — | Medium where signal is weak | Either accept this (staff send when they reach signal), or build an offline outbox later. An outbox brings questions about storing personal data on the phone (C5), so it needs your decision first. | Decision |
| C4 | Sending twice does not create two records | **Supported** | `requestId` gives a fixed ID, a second request at the same moment is caught (`gym_id_taken`), and duplicate warnings run before saving. | E-19, e2e on three phone sizes | Low | None. | — |
| C5 | Sensitive information kept on the device is protected and cleared | **Partial** (nothing is kept) | Nothing is written to local storage, session storage or IndexedDB (checked in the portal code). A photo exists only in memory until it is sent. Safe, but it is also why C2 and C3 are open. | — | Low today; rises if C2 or C3 is built | If C2 or C3 is built: text only, session storage rather than permanent storage, cleared on save, sign-out and after 24 hours; never photos or the owner's name. | 2-fix with C2 |

## D. Reporting and accountability

| # | Scenario | Status | Evidence in the code | Tests | Risk | Recommended fix | Phase |
|---|---|---|---|---|---|---|---|
| D1 | Listings created per representative | **Partial** | Each listing stores `createdBy` and shows "Added by"; a representative sees their own under "My drafts". There is no count per representative for a supervisor. | E-18 | Business: high for managing field staff | A "Team" report: per person, listings added, checked and published, with a date range. | 2-fix |
| D2 | Listings checked per representative | **Partial** | `infoVerifiedBy` holds only the latest checker; every check is in the audit log (`gym_directory_checked`), but nothing adds them up. | E-15 | High (same as D1) | Count from the audit log in the same Team report. | 2-fix |
| D3 | Incomplete gym profiles | **Partial** | Each listing lists what is missing (district, pin, contact, hours, description, photos, check, owner's answer). The overview counts missing pins, never-checked listings and owners not asked. No "incomplete" list view exists. | E-13, E-18 | Medium | An "Incomplete" view and a filter for each missing item. | 2-fix |
| D4 | Data completeness indicators | **Missing** | No score or percentage. | — | Low to medium | A completeness percentage per listing and an average per region and per representative, from the same `missing` list. | 2-fix |
| D5 | Duplicates and how they were resolved | **Missing** as a report | Merges, separations and "not a duplicate" answers are all audited and shown in each listing's history, but there is no list of resolved pairs. | D-11, D-12 | Low to medium | Add a "Resolved" tab to Duplicates, read from the audit log. | 2-fix |
| D6 | Authorised CSV or Excel export | **Missing** | No export. | — | Medium. An export is also a privacy risk: it must be limited to `directory_manage`, audited, and leave out internal notes and the owner's personal details unless that is chosen deliberately. | CSV only (no new dependency; Excel opens CSV), supervisor only, audited, with the columns listed in the export. | 2-fix |
| D7 | Filter by date, place, status and representative | **Missing** (date, representative); place and status are supported | Area, operating and view (status) filters exist. Date and representative filters do not. | D-08, N-02 | Medium | Add `addedBy`, `from` and `to` filters to the list and the export. | 2-fix |

## E. Duplicate merging

| # | Scenario | Status | Evidence in the code | Tests | Risk | Recommended fix | Phase |
|---|---|---|---|---|---|---|---|
| E1 | Consent history is kept | **Supported** (kept, not combined) | Merging deletes nothing: the merged record keeps its own consent rows, and both records get an audit entry naming the other. The kept gym's page does not show the merged record's consent history. | D-12 | Low | Show "Consent on merged records" on the kept gym's page (read only). | 2-fix |
| E2 | Checking history is kept | **Supported** (kept, not combined) | The same: the merged record keeps its checks and audit entries. | D-12 | Low | Show them on the kept gym's page next to E1. | 2-fix |
| E3 | Conflicting answers are handled cautiously | **Partial** | The kept gym's publishing depends only on its own consent. If the merged record had "declined" or "withdrawn" and the kept one "granted", the kept one stays publishable, so a "no" given on the duplicate is not considered. | — | Business: high once anything is public (an owner who said no could still be shown) | When the merged record's latest answer is a no, the merge asks the supervisor to record that answer on the kept gym too, or refuses until they do. Add a spec. | 2-fix, before Phase 3 |
| E4 | Merging cannot get round the publishing rules | **Supported** | A merge never publishes anything, unpublishes the merged record, and changes nothing on the kept gym (whose publishing keeps its own checks and trigger). | D-12, E-08 | Low (but see E3) | None beyond E3. | — |
| E5 | Old references can still be traced | **Missing** in part | `mergedIntoGymId` is kept and followed (a chain is shortened to the live gym), favourites are moved, and "Undo merge" exists with the two remembered as different gyms. Missing: links to the merged record's ID from other tables (photos, consent) are not followed to the kept gym, and Phase 3 will need a redirect from the old slug. | D-12, D-13 | Medium for Phase 3 | Phase 3: redirect merged slugs and IDs. Reports (D) should count a merged record under the kept gym. | 3 |

## Suggested order

1. **Before staff collect real data (2-fix):** D1–D7 (team report, incomplete view, CSV export), C2 with C5, A4, A5, and E1–E3. Roughly one backend and one portal pull request each for "reporting" and "consent and merge safety".
2. **Your decision:** C3, an offline outbox: yes, or "send when you reach signal".
3. **Phase 3** must include A1 and A3 (allow-list and photo rules) and E5 (redirects).
4. **Phases 4–5** cover B1 and B2.
