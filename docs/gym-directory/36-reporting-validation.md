# Gym directory: reporting validation (16 December 2026)

Exact definitions and calculations for every directory figure, checked against the code in `release-candidate` (fitflex-functions d21cf33) and against the made-up data in doc 35. Part 4 of the 16 December request.

Code: `src/shared/gym-directory-team-report.mjs` (team report), `src/shared/gym-directory-completeness.mjs` (completeness), `src/shared/gym-directory-rules.mjs` (owner's answer, publishing, map kinds), `src/services/gym-directory-service.mjs` (overview, list, exports).

## 1. Dates

- All report dates are **Tanzania days** (Africa/Dar_es_Salaam, UTC+3, no daylight saving).
- `from` and `to` are inclusive. A Tanzania day runs from 00:00 EAT (21:00 UTC the day before) to the next 00:00 EAT.
- With no dates given, the range is the **30 days ending today** (Tanzania).
- The longest range is **366 days**. A range that ends before it starts is refused (`after_to`), and so is a longer one (`range_too_long`). Both answer 400.
- Times on screen and in exports are Tanzania time.

**Worked example: the edge of a day.** A gym added at 22:30 UTC on 15 December was added at 01:30 EAT on **16 December**. It counts in a report for 16–16 December and not in one for 15–15 December. Spec R-04 checks both edges.

## 2. Team report: figures for work done in the range

Each person is credited only for their own part of the work. The table below shows what counts for each figure and where it comes from.

| Figure (screen / CSV column) | Definition | Source |
|---|---|---|
| Added / `added` | Directory records this person created, with a creation time in the range | `Gym.createdBy`, `Gym.createdAt` |
| Later found duplicate / `duplicates_created` | Of those, records that are now merged into another gym. A merge that was later undone does not count. | `Gym.mergedIntoGymId` |
| Archived / `archived_of_added` | Of those, records that are now archived and not merged | `Gym.archivedAt` |
| Added with map pin / `added_with_gps` | Of those, records that have a valid latitude and longitude now | `Gym.coordinates` |
| Checks / `checks` | "Checked" actions this person made in the range. Every check counts, so the same gym checked twice counts 2. | Audit log `gym_directory_checked`, actor |
| Gyms checked / `gyms_checked` | Different gyms this person checked in the range | same, counted once per gym |
| Published / `published` | Different gyms this person published in the range | Audit log `gym_directory_published`, actor |
| Publish events / `publish_events` | Every publish action, so publishing, unpublishing and publishing again counts 2 | same |
| Of theirs published / `of_theirs_published` | Different gyms **this person added** that anyone published in the range | same, credited to `Gym.createdBy` |
| Owner agreed / declined / withdrew (`owner_*_recorded`) | Owner answers this person recorded in the range, by answer. Corrections count as new answers. | `GymPublicationPermission.recordedBy`, `recordedAt` |
| Days to publish (average) / `avg_days_to_publish` | For records added in the range that have ever been published: days from creation to the **first** publishing (which may fall after the range). Averaged and rounded to 0.1. Blank if there are none. | `Gym.createdAt`, first `gym_directory_published` |
| Average completeness / `avg_completeness` | Average completeness % of records added in the range that are still live (not merged, not archived). Rounded to 0.1. | §4 |
| Last activity / `last_activity_eat` | This person's newest directory action of any kind, at any time (not limited to the range) | Audit log, any `gym_directory_*` |

## 3. Team report: "now" figures (marked *)

These show where things stand today, whatever the range. They cover the person's **live** records, meaning those not merged and not archived.

| Figure | Definition |
|---|---|
| Drafts open* / `drafts_open_now` | Live records this person added that are still drafts. Unpublished records (taken down after publishing) are not drafts. |
| Owner answer pending* / `owner_answer_pending_now` | Live records this person added that have no owner answer at all, on the record or on any record merged into it. A conflict is not "pending": it has answers. |
| Checks overdue* / `checks_overdue_now` | Live records this person added whose last check is older than the re-check period (6 months by default) |

## 4. Rules that apply to every figure

- **Partner gyms are never counted.** The report covers directory listings only.
- **Unique records.** In the "All staff" row each gym is counted once, even when several people worked on it. For example, two people checking the same gym gives 2 checks but 1 gym checked.
- **Repeat activity.** Actions are counted every time they happen: checks, publish events and answers. Gyms are counted once per person: gyms checked, published, and of theirs published.
- **Merged records** still count for the work done on them (added, checked, answers recorded). They are left out of the "now" figures and of average completeness. Their creator is shown one "duplicate created".
- **Archived records** count the same way as merged ones, and are shown under "archived". A restored record counts as live again.
- **Rows shown.** A person appears only if they have at least one non-zero figure. A staff member with no user record is shown as "Not recorded".
- **Who can see it.** Supervisors (`directory_manage`) and super-admins only. The server refuses everyone else, which spec R-06 and doc 35 §4 confirm.

## 5. Worked examples (made-up data, doc 35)

### Attribution: creator, verifier, consent recorder and publisher

The example gym is Mfano Fitness Mikocheni. The history is shown in screen 15b.

| Step | Who | Credited as |
|---|---|---|
| Added, saved with "Checked today" | Asha (field representative) | Asha: Added +1, Checks +1, Gyms checked +1 |
| Owner said yes, recorded | Asha | Asha: Owner agreed +1 |
| Published | Neema (supervisor) | Neema: Published +1, Publish events +1. **Asha: Of theirs published +1.** |

The Lakeside gym in Mwanza was added by Baraka and checked by Neema. It counts once under Baraka's Added and once under Neema's Checks. Baraka's Checks stays at 0.

### Duplicates

| Pair | What happened | Effect on the figures |
|---|---|---|
| Power House (Asha) ← Powerhouse Gym (Baraka) | Merged | Baraka: duplicates created 1. The merged record leaves the "now" figures and the averages. Asha's kept gym is unchanged. |
| Unity Gym (Asha) ← Unity Fitness (Baraka) | Merged, which caused a conflict | Baraka: duplicates created +1 (total 2). Baraka's yes and withdrawal still count under his consent figures. |
| Twin Gym Mbezi ← Twin Gym Mbezi Beach | Merged, then the merge was undone | Not a duplicate. Mbezi Beach is live again, as "unpublished", so it is not a draft. It does count under "owner answer pending". |

### Archived

Closed Box Gym was added by Asha and archived. At the time of the report it counts as Asha: Added 1 and Archived 1. It is left out of her drafts open, owner answer pending and average completeness. After it was restored (screen 14) it became a live draft again.

### Date range

The report covers 17 November to 16 December 2026, in Tanzania days. The Mwanakwerekwe gym's creation was moved 3 days back. It is still inside the range, so it counts, and it gives 3 days to publish.

### Draft completion time

(3 + 0 + 0 + 0) / 4 = **0.8 days** for Asha. Baraka has no published records, so his figure is blank, not 0.

### Completeness

The 14 live records score 100, 95, 95, 95, 95, 80, 60, 45, 25, 25, 25, 25, 15 and 5. The total is 785, so the average is **56.1**. This is the same on the overview and in the "All staff" row. Per region, Arusha is (80 + 95) / 2 = **87.5**, as shown in `overview.json`.

## 6. Completeness model: implemented exactly?

**The weights are exactly the ones proposed**, with no change:

| Part | Weight | Counts when | Deviation from the proposal |
|---|---|---|---|
| Name | 5 | A name is present | None |
| Area | 10 | **Both** region and district are set | Interpretation: the proposal said "region and district" |
| Place | 10 | Local area/neighbourhood **or** address is filled in | Interpretation |
| GPS | 20 | A valid latitude and longitude | None |
| Contact | 10 | At least one public phone, email, website or social media link | Interpretation: social links count |
| Hours | 10 | Opening hours for at least one day | None |
| Amenities | 10 | At least one amenity | None |
| Description | 5 | A description | None |
| Photos | 5 | At least one photo that is **not withdrawn** | Interpretation: withdrawn photos do not count |
| Verified | 15 | The last check is current (ok or due soon) | **Deviation**: an **overdue** check scores 0. The proposal said "verification completed". The Arusha example in screen 7 shows 80 %. |

- **Each part is all or nothing.** There are no partial points inside a part.
- **Classes:** complete is 100; nearly complete is 80 to 99; partly complete is 50 to 79; little information is below 50.
- **Configurable** through `GYM_DIRECTORY_COMPLETENESS_WEIGHTS`, a JSON object with the same ten keys in whole numbers that total 100. If the setting is not usable, the defaults above are used and the reason is logged: `not_json`, `not_an_object`, `unknown_keys`, `not_whole_percentages` or `total_N_not_100`. The setting is **not set anywhere**.
- **Not built:** treating information that is legitimately unavailable as "not applicable", such as a gym with no website or no fixed hours. This is requirement A-09 and needs your decision. Until then, such gyms score lower.

## 7. Completeness cannot override consent or publishing

- `publicationCheck` (rules file, lines 175 to 191) **never reads completeness**. Publishing depends only on these:
  - not merged;
  - not archived;
  - not permanently closed;
  - the owner's combined answer is "granted", or another basis is named in `GYM_DIRECTORY_PUBLICATION_BASES`, which is not set.
- The owner's answer is **not a completeness part**. A gym at 100 % with no owner yes cannot be published; a gym at 5 % with an owner yes can be.
- The database trigger enforces the same publishing rule, whatever code asks (migration `20270304090000`).
- **Evidence:** Mfano Unity Gym is 95 %, has a conflict, and its Publish button is disabled (screen 9). Mfano Gym Kariakoo is 95 %, the owner said no, and it cannot be published (screen 10). Spec R-01 ("never decides publication") and the portal test "completeness shows…" cover the same ground.

## 8. Overview figures

| Tile | Definition | Example (doc 35) |
|---|---|---|
| Gyms on record | Partner gyms plus live listings, each counted once | 14 |
| All listings | Live directory listings (not merged, not archived) | 14 |
| Unclaimed / Claimed, not trading | Live listings by ownership | 14 / 0 |
| Draft / Published / Unpublished | Live listings by listing status | 9 / 3 / 2 |
| Archived / Merged | Records put away, shown apart from the totals | 1 / 2 |
| Needs checking | Never checked + overdue + due soon | 8 = 7 + 1 + 0 |
| No map pin | Live listings without a valid pin | 6 |
| Possible duplicates | Open likely-duplicate pairs not yet settled | 0 |
| Owner not asked | Live listings with no owner answer, with the other answers listed below the number | 8 (4 agreed, 1 said no, 1 conflicting) |
| Average completeness and classes | Across live listings | 56 %; 1 complete, 5 nearly, 1 partly, 7 little |
| Coverage | For each region and each district: listings, published, active partners. Listings with no area are counted under the table. | Dar es Salaam 5 listings, 1 published |

## 9. Not verified

- **Real-sized data.** These figures were checked on 17 made-up gyms, not on hundreds. Speed on a large directory was not measured.
- **Business acceptance.** Whether these definitions are what you want to measure people on is your call. Items to confirm:
  - **A-05:** "days to publish" stands in for "draft completion time";
  - **A-06:** an overdue check scores 0;
  - **A-09:** "not available" parts are not yet treated as not applicable.
