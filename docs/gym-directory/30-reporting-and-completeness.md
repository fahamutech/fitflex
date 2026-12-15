# Gym directory: reporting, profile completeness and exports (Scope A)

15 December 2026. Owner approval of 15 December 2026, Scope A. Built in fitflex-functions `feat/gym-directory-reporting-1215` and fitflex-portal `feat/gym-directory-reporting-1215`, both into `release-candidate`, both **stacked on Scope B** (consent safety, functions#427 and portal#334). Everything sits behind `GYM_DIRECTORY` / `NEXT_PUBLIC_GYM_DIRECTORY`, which stay **off**.

## 1. Profile completeness

A measure for staff, to see which listings need more work. It is **not** a publication rule:

- the publication check (`publicationCheck`) does not read it, so a listing at 100% with no owner's yes still cannot be published (tested in R-01 and in the e2e test);
- the owner's answer is not one of its parts. It is recorded and shown on its own.

### 1.1 Parts and weights

Every part is all or nothing. The weights are the ones approved; they add up to 100.

| Part (key) | Weight | Counts as present when | Field(s) on `Gym` |
|---|---|---|---|
| Gym name (`name`) | 5 | a name is written (always true: a listing cannot be saved without one) | `name` |
| Region and district (`area`) | 10 | **both** region and district are set (ward or shehia is optional) | `adminRegionId`, `adminDistrictId` |
| Address or local area (`place`) | 10 | a street address **or** a local area is written | `location`, `neighbourhood` |
| Map pin (`gps`) | 20 | a map pin with a valid latitude and longitude | `coordinates` |
| Public contact (`contact`) | 10 | at least one of public phone, public email, website, social link | `publicPhone`, `publicEmail`, `publicWebsite`, `socialLinks` |
| Opening hours (`hours`) | 10 | hours for at least one day | `operatingHours` |
| Facilities (`amenities`) | 10 | at least one facility | `amenities` |
| Description (`description`) | 5 | a description is written | `description` |
| Photo with permission (`photos`) | 5 | at least one photo whose permission is current (a withdrawn photo does not count) | `GymListingPhoto` (`withdrawnAt` empty) |
| Checked and not overdue (`verified`) | 15 | the check status is "checked" or "due soon"; "never checked" and "overdue" do not count | `infoVerifiedAt` and the re-check interval (`GYM_DIRECTORY_REVERIFY_MONTHS`, default 6) |

**All ten fields already exist.** No change to the gym data model was needed.

### 1.2 Classes

| Class | Score | Portal label |
|---|---|---|
| `complete` | 100 | Complete |
| `nearly` | 80–99 | Nearly complete |
| `partial` | 50–79 | Partly complete |
| `minimal` | below 50 | Little information |

The list can be filtered by class (`completeness=`), by a missing part (`missing=`), and has an **Incomplete** view (below 100). The dashboard shows the average for all listings, the count in each class, and the average per region and per district.

### 1.3 Examples

| Listing | Has | Score | Class | Missing (heaviest first) |
|---|---|---|---|---|
| A | Name only | 5 | Little information | map pin 20, checked 15, area 10, place 10, contact 10, hours 10, facilities 10, description 5, photo 5 |
| B | Name, address, pin, phone, description, one facility, Monday hours, checked today | 85 | Nearly complete | area 10, photo 5 |
| C | As B plus region and district and one photo | 100 | Complete | none |
| C, 7 months later, not re-checked | as C, but the check is overdue | 85 | Nearly complete | checked 15 |
| D | As C, but the only photo's permission was withdrawn | 95 | Nearly complete | photo 5 |
| E | Region set, district not | the area part counts 0 | — | area 10 |

### 1.4 Changing the weights

`GYM_DIRECTORY_COMPLETENESS_WEIGHTS` on the backend, a JSON object of whole percentages for some or all of the keys, for example `{"gps":15,"description":10}`. After merging with the defaults, every value must be a whole number 0–100 and the total must be exactly 100. Otherwise the default weights are used and the server log says why once (`not_json`, `unknown_keys:…`, `not_whole_percentages`, `total_N_not_100`). The weights in use are returned with the dashboard and with each listing, so the portal always shows the real ones. **Not set anywhere**; setting it is an environment change that needs your go-ahead.

### 1.5 Information that is legitimately unavailable: missing dependency, not built

Some gyms genuinely have no public phone, no website or no fixed hours. Today such a gym simply scores lower for that part; staff cannot mark it "not available". Recording that would need a **new field** (for example `completenessExemptions`, a list of parts a supervisor marked "not available", with who and why, audited) and a rule that an exempt part counts as present. As instructed, this is reported here rather than built. **Your decision**: build it, or keep the simple rule.

## 2. Team report

`GET /admin/gym-directory/reports/team?from=YYYY-MM-DD&to=YYYY-MM-DD`, supervisors (`directory_manage`) only; the portal's **Team report** tab is shown only to them.

### 2.1 Dates

- Tanzania days (Africa/Dar_es_Salaam, UTC+3, no daylight saving). `from` and `to` are inclusive: from 00:00 on `from` to the end of `to`, Tanzania time. A record added at 00:30 Tanzania time on 2 December (21:30 UTC on 1 December) counts on 2 December.
- Default: the 30 days ending today. At most 366 days. `from` after `to` → 400 `after_to`; longer → 400 `range_too_long`.

### 2.2 Who is credited for what

Four roles, from four sources:

| Role | Source |
|---|---|
| Creator | `Gym.createdBy` |
| Verifier | every `gym_directory_checked` audit row (its actor) |
| Consent recorder | `GymPublicationPermission.recordedBy` |
| Publisher | every `gym_directory_published` audit row (its actor) |

A supervisor who publishes a representative's record is credited with "Published"; the representative is credited with "Of theirs published". Neither takes the other's credit.

### 2.3 Metrics

"In the dates" counts what happened between `from` and `to`. "Now" is as things stand today, whatever the dates.

| Column | Kind | Counted as |
|---|---|---|
| Added | in the dates | records with `createdBy` = the person and `createdAt` in the dates, whatever happened to them after (merged and archived ones included) |
| Checks | in the dates | `gym_directory_checked` events by the person. Checking the same gym twice counts twice |
| Gyms checked | in the dates | different gyms the person checked. A gym checked twice counts once |
| Published | in the dates | different gyms the person published (`gym_directory_published` actor) |
| Publish actions | in the dates | publish events by the person (a gym published, unpublished and published again counts twice); CSV only |
| Of theirs published | in the dates | different gyms the person **added** that anyone published in the dates |
| Added with map pin | in the dates | records added in the dates that have a pin now |
| Later found duplicate | in the dates | records added in the dates that were later merged into another gym |
| Archived | in the dates | records added in the dates that are archived now (not merged); CSV only |
| Owner yes / no / withdrawal recorded | in the dates | owner answers the person recorded, by decision. Corrections are new answers and count again |
| Drafts open | now | records the person added that are drafts now; merged and archived left out |
| Owner not yet answered | now | records the person added with no owner answer now (combined across merged records); merged and archived left out |
| Checks overdue | now | records the person added whose check is overdue now |
| Days to publish (average) | in the dates | for records added in the dates and published since: days from adding to the **first** publishing, averaged, one decimal |
| Completeness (average) | in the dates | average completeness now of the records added in the dates; merged and archived left out |
| Last activity | any time | the person's newest directory audit event of any kind |

**All staff** row: the same rules over all records, so a gym published by two people counts once in "Published". It is not the sum of the rows.

Partner gyms (`commercialStatus` not `none`) are never counted. The figures come from the audit log and the answers table, so they cannot be edited by changing a listing.

## 3. Resolved duplicates

`GET /admin/gym-directory/duplicates/resolved`, supervisors only, newest first, 25 a page. It comes from the audit log: `gym_directory_merged` (with the reason), `gym_directory_separated` (merge undone, with the reason) and `gym_directory_not_duplicate`. Undoing a merge also records "not the same gym" for the pair, so it appears twice: once as "Merge undone" with the reason, once as "Not the same gym". A "not the same gym" answer given from the duplicate dialog has no free-text reason: the answer itself is the reason. In the portal it is the **Resolved** tab of the Duplicates dialog. The Duplicates button now shows for supervisors even when there are no open pairs, so Resolved can always be reached.

## 4. CSV exports

`GET /admin/gym-directory/exports/{directory|incomplete|team}`, supervisors only. The **server** refuses everyone else (403), whatever the portal shows (tested: R-06 and the e2e test).

| Export | Contains | Filters |
|---|---|---|
| `directory` | every listing matching the list filters, **all pages** | `q`, `view`, `area`, `operating`, `completeness`, `missing`, `addedBy`, `from`, `to`, `sort` (the same selection code as the list) |
| `incomplete` | the Incomplete view with the same filters | as above |
| `team` | the team report: one row per person and the All staff row | `from`, `to` |

The file:

- **Encoding.** UTF-8 with a byte-order mark, so Excel shows Swahili and accented names correctly. Lines end in CRLF, with RFC 4180 quoting.
- **Formula safety.** Any text cell starting with `=`, `+`, `-`, `@`, a tab or a CR gets a leading `'`, so a spreadsheet shows it as text and never runs it. Numbers stay numbers. This uses the shared `csv-export.mjs`, also used by the vendor reports.
- **About block.** Before the header: the kind of export, the time exported (Tanzania), who exported it, the filters and the **record count**.
- **Columns (`directory` and `incomplete`).** Gym ID, name, region, district, ward or shehia, local area, street address, latitude, longitude, the gym's public phone, email and website. Then listing, operating and ownership status, owner answer (granted, declined, withdrawn, conflict or none), last checked, check status, next check due, completeness percent, class, missing parts, number of photos shown, added by, added on.
- **Never included.** Internal notes; who gave the owner's answer, how, and any note on it (consent evidence); photo permission notes; any private contact; anything about a person other than the staff member's display name.
- **Audit.** Each export writes `gym_directory_exported` (actor, kind, filters, count).

The file name is `fitflex-gym-directory-{kind}-{YYYY-MM-DD}.csv`. The server sends `Access-Control-Expose-Headers: Content-Disposition, X-Export-Count`, so the portal (on another address) can read the name.

## 5. List filters added

`addedBy` (a person's id, or `me`), `from` / `to` (the Tanzania day the record was **added**, inclusive), `completeness`, `missing`, view `incomplete`, sort `completeness` (lowest first). Supervisors can pick a person from everyone who added records in the last year; representatives see "Anyone" and "Me".

## 6. Endpoint changes (for the PR call-out)

- New: `GET /reports/team`, `GET /duplicates/resolved`, `GET /exports/:kind`, all `directory_manage` only.
- Changed (additions only): `GET /records` has the new filters and gives each item `completeness`. `GET /records/:id` gives `listing.completeness` (score, class, missing, weights). `GET /overview` gives `completeness` and `coverage.*[].averageCompleteness`. Nothing is removed or renamed.
- New audit action: `gym_directory_exported`.
- No migration, no new table, no new dependency.

## 7. Tests

- Backend `specs/gym-directory-reporting.specs.mjs`: R-01 completeness rules, weights and fallback; publication not affected. R-02 list filters and the Incomplete view. R-03 team report attribution and range errors. R-04 pure counting rules: unique records against repeat actions, merged and archived records, the Tanzania day edges. R-05 resolved duplicates. R-06 exports: refused for representatives, all pages, BOM, about block, formula guard, nothing private, audited.
- Portal `tests/e2e/gym-directory-reports.spec.ts`: 4 browser tests against a real local backend on an isolated database.
