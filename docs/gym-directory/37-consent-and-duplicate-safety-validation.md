# Gym directory: consent and duplicate safety, validation (16 December 2026)

Part 5 of the 16 December request. The design is in doc 29. This document re-checks it against the code in `release-candidate` (fitflex-functions d21cf33, fitflex-portal ce75a72) and against the made-up data in doc 35. It shows each case and names the automated test for it.

Terms used here:

- **Yes**: the owner agreed (`granted`).
- **No**: the owner said no (`declined`).
- **Withdrawn**: the owner changed their mind after a yes.
- **Unknown**: no answer has been recorded.
- **K**: the kept listing.
- **D**: the duplicate merged into it.

## 1. Decision matrix

The rule is in `effectiveConsent` (`src/shared/gym-directory-rules.mjs:163`). The database has the same rule in `gym_effective_permission`, and spec C-02 checks the two agree. The rule works from the newest answer on each record:

1. If every answer is Yes, the result is **Yes**.
2. If there is no Yes at all, the result is **the newest No or Withdrawn**.
3. If the answers are mixed, the result is **Conflict**. The only exception is when K's own answer is the newest of all and was recorded after the last merge. Then K's own answer decides.
4. If nobody has answered, the result is **Unknown**.

Only **Yes** allows publishing.

The table below assumes D's answer is newer than K's, and that nothing has been recorded since the merge.

| K \ D | Unknown | Yes | No | Withdrawn |
|---|---|---|---|---|
| **Unknown** | Unknown: cannot publish | Yes: can publish | No: taken down, cannot publish | Withdrawn: taken down, cannot publish |
| **Yes** | Yes: can publish | Yes: can publish | **Conflict**: taken down, cannot publish | **Conflict**: taken down, cannot publish |
| **No** | No | **Conflict** | No (newest) | Withdrawn (newest) |
| **Withdrawn** | Withdrawn | **Conflict** | No (newest) | Withdrawn (newest) |

"Taken down" means a listing that was published before the merge is unpublished in the same database transaction.

Spec **C-01** runs all 16 cells through the real routes. For each cell it checks the status, that publishing is refused, and that a published listing comes down.

**Settling a conflict.** A conflict ends only with a new answer recorded on K **after** the merge. A new Yes on K makes it publishable. A new No on K keeps it down.

**What can still be recorded on D after the merge.** A Yes is refused (409 `listing_merged`, service line 564). A No or a Withdrawn is accepted, and it counts against K immediately (C-03).

**One point to decide.** In the second cell of the first row, K had no answer and D had a Yes, so K becomes publishable on D's Yes. That is the rule as approved: one gym, one owner's answer. **Confirm that you are happy for a yes given on a duplicate to count for the kept listing.** The alternative would be to require a fresh answer on K.

## 2. Scenarios demonstrated

| Scenario | What happens | Shown in | Automated test |
|---|---|---|---|
| **Merge** with conflicting answers | Unity Gym (K: Yes, published) and Unity Fitness (D: Yes, then Withdrawn) were merged. K shows "Answers conflict", lists both answers side by side, is taken down, and Publish is disabled. | Doc 35, screens 9, 9b and 9c | C-01, C-03, portal "a yes on one record and a no on a record merged into it conflict…" |
| **Merge reversal** | The Twin Gym Mbezi merge was undone. Both records were re-checked, and neither was published. The pair is marked "not the same gym" so the warning does not return. | Screen 8, doc 35 O-03 | C-04, D-13 |
| **Archive / restore** | Closed Box Gym was archived (unpublished, gone from lists, counts and the map), then restored as a **draft**, not published. | Screens 13 and 14 | C-04, E-16 |
| **Conflicting consent** | See the merge scenario above. A later No recorded on the merged record takes K down again. | Screen 9b | C-03 |
| **Concurrent updates** | A merge and an answer at the same moment never leave K published without a Yes. A withdrawal racing a publish never leaves it published. Two edits of the same listing: the second is refused (409) and the typed text is kept. | Not screenshotted (timing) | C-07, E-10, D-03 |
| **Individual photo withdrawal** | Mikocheni photo 1 was withdrawn by a field representative, with who asked, how and why. It is grey on screen, out of the count ("1 of 5"), out of the preview and completeness, and its file answers **410 `photo_withdrawn`** to everyone. Only a supervisor can put it back, with a new permission. Undo and restore never put it back. | Screens 11, 11b and 15b | C-09, C-10, portal "photo permission withdrawn…" |
| **Previously published listings** | A listing published before a No, a Withdrawn, or a conflicting merge is unpublished in the same transaction as the change. Unity Gym was published, then unpublished by the merge. | Screen 9 | C-01, E-09, C-04b |
| **Unauthorised consent modification** | Answers are append-only. Any UPDATE or DELETE on `GymPublicationPermission` is refused by the database, whatever code asks. A correction is a new answer that names the earlier one and needs a note. Staff without a directory permission get 403 on every route. | — | C-05, C-06, E-02, E-03; portal "a correction is a new answer…" |
| **Previously accessible photo URLs** | Photos have no public address. They are served only through `/admin/gym-directory/records/:id/photos/:photoId/file` to directory staff, with `Cache-Control: private, no-store`. Once withdrawn, the same address answers 410 for everyone. | — | C-09, C-10 |

## 3. What the made-up data showed (16 December run)

- **Unity Gym (K).** Before the merge: Yes from Asha, published. After merging Unity Fitness (Yes, then Withdrawn by Baraka): status `conflict` and `listingVisibility: unlisted`. The screen shows both answers, who recorded each and when, and "It cannot be published yet".
- **Kariakoo.** The owner said No. It is 95 % complete and still cannot be published.
- **Overview.** "Owner not asked 8 (4 agreed, 1 said no, 1 conflicting)" matches the data.
- **Exports.** No owner-answer evidence appears in any export: no "said by", no method, no note. Only the status word (`owner_answer`) is included.

## 4. Remaining limitations

### Legal (needs Tanzanian counsel; all legal text is still draft)

1. **Publishing on the owner's word alone.** Is a recorded verbal or message Yes a sufficient basis to publish a gym's name, place and photos? This is counsel question Q-01. Nothing is public yet; Phase 3 decides that.
2. **Retention and erasure of answers.** Answers are kept forever. Lawful erasure is possible only through `SET LOCAL fitflex.consent_erasure = 'approved'`, and that has no procedure and no owner yet.
3. **Names of people in answers.** "Said by" is a person's name, which is personal data under PDPA 2022. Counsel to confirm the basis and the retention period.
4. **Photos of people.** Staff must confirm there are no identifiable people in a photo, but the server cannot check this. Counsel and policy item.

### Architectural

5. **No consent from the owner directly.** Staff record what the owner said. There is no owner-signed record until ownership claims (Phase 4).
6. **Old database backups** still hold withdrawn photos until those backups expire.
7. **Original photo permission** is kept only in the audit history after a withdrawal (doc 35 O-02).
8. **Route description text** for the photo file still says "404 photo_not_found". The code answers 410 for a withdrawn photo. This is a wording mismatch only.
9. **Duplicate matching** is exact on phone and address and uses a 300 m name rule. Spelling variants further apart are not flagged.

### Operational

10. **Supervisors settle conflicts.** A conflict stays until someone asks the owner again. Nothing reminds them except the "Answers conflict" view.
11. **Who is a supervisor.** Who holds `directory_manage`, and so can merge, undo and put photos back, is your decision. No real staff have the permission yet.
12. **No physical-device test** of any of this yet (UAT-GD-22 to 27 and 37 to 43).
