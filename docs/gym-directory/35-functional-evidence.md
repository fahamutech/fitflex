# Gym directory: functional evidence (16 December 2026)

Screenshots, sample exports and worked figures from a **made-up directory on an isolated test database**. No production data, no real gym, owner or person. Part 3 of the 16 December request.

## 1. How the evidence was made

| Item | Value |
|---|---|
| Code | `release-candidate`: fitflex-functions d21cf33, fitflex-portal ce75a72 (nothing on `main`) |
| Database | `fitflex_e2e_gd_evidence_ci`, a local Postgres database made for this run: 192 migrations, then the 388 Zanzibar shehia from the NBS file. Dropped and rebuilt before each run. |
| Backend | Local, `GYM_DIRECTORY=true`, `NODE_ENV=development`, no payment, SMS, push or email provider configured, KYC enforcement off. The flag is on **for this local test only**. |
| Portal | Local dev server, `NEXT_PUBLIC_GYM_DIRECTORY=true`, backend `localhost:4360`. Every page shows the environment strip at the bottom ("Development environment. Not the live FitFlex service. Backend: localhost:4360"). |
| Accounts | Asha (field representative, `directory`), Baraka (field representative, `directory`), Neema (supervisor, `directory_manage`). All made up, test tokens only, no Firebase. |
| Gyms | 17 made-up gyms named "Mfano …" with phone numbers 0712 000 1xx. |
| Browser | Chromium (Playwright). Desktop screens at 1280 px wide; the representative screens at 390 × 844 with touch, which is **phone size in Chromium, not a real phone**. |
| Script | A one-off Playwright script run from a scratch worktree and **not committed** (it seeds data straight into the test database). Result: 1 passed (1.1 min). |

### The made-up data

| Key | Gym | Added by | What happens to it |
|---|---|---|---|
| dar1 | Mfano Fitness Mikocheni (Kinondoni) | Asha | Full profile, owner yes, published; 2 photos, 1 withdrawn |
| dar2 | Mfano Gym Kariakoo (Ilala) | Asha | Full profile, owner said **no** |
| aru | Mfano Mountain Gym Arusha | Asha | Full profile, owner yes, published; check moved 8 months back (**overdue**) |
| mwz | Mfano Lakeside Fitness (Mwanza City) | Baraka | Map pin only; **checked by the supervisor** |
| dom | Mfano Capital Gym Dodoma | Baraka | Region only |
| znzA | Mfano Fitness Mwanakwerekwe (Magharibi A) | Asha | Full profile, owner yes; added date moved 3 days back, then published |
| znzCity | Mfano Stone Town Studio (Zanzibar City) | Baraka | Pin, no contact |
| pemba | Mfano Chake Gym (Chake Chake) | Baraka | District and area only |
| kibiti | Mfano Kibiti Fitness (Kibiti, new council) | Asha | District and area only |
| bare | Mfano Name Only Gym | Baraka | Name only |
| dupKeep / dupLose | Mfano Power House / Mfano Powerhouse Gym | Asha / Baraka | Same phone; dupLose **merged** into dupKeep |
| sepA / sepB | Mfano Twin Gym Mbezi / … Mbezi Beach | Asha / Baraka | Merged, then **merge undone** |
| archived | Mfano Closed Box Gym | Asha | **Archived**, later **restored** |
| conflictKeep / conflictDup | Mfano Unity Gym / Mfano Unity Fitness | Asha / Baraka | Kept: yes, published. Duplicate: yes then **withdrawn**. Merged → **conflict**, kept gym taken down |

## 2. Screens

All files are in [`evidence-2026-12-16/screens/`](evidence-2026-12-16/screens/). A "b" or "c" file is a close-up of a panel from the screen before it.

| # | File | Shows | Requirement |
|---|---|---|---|
| 1 | `01-directory-overview-national-coverage.png`, `01b-overview-full.png` | Overview: 14 gyms on record; listings and partners counted apart; needs-attention tiles; completeness classes; coverage by region and district | PC-06, PC-07, A-10 |
| 2 | `02-map-all.png` | Map with every made-up gym, kinds told apart | PC-08 |
| 3 | `03-map-filter-region-mjini-magharibi.png` | Map filtered to Mjini Magharibi | PC-08, C1-01 |
| 4 | `04-team-performance-dashboard.png`, `04b-team-table-and-definitions.png` | Team report for the last 30 days, with "How each figure is counted" open | A-01 to A-05 |
| 5 | `05-representative-detail-added-by.png` | All listings filtered by "Added by" Baraka | A-10, PC-01 |
| 6 | `06-incomplete-profiles-filter-minimal.png` | Completeness filter "Little information" | A-10 |
| 7 | `07-completeness-score-overdue-check.png`, `07b-completeness-card.png` | Arusha gym: 80 %, "verified" missing because the check is overdue | A-06, P2-06 |
| 8 | `08-duplicate-resolution-history.png` | Duplicates → Resolved: merged, merge undone, "not the same gym", with who and why | A-17, P2-08 |
| 9 | `09-consent-conflict-after-merge.png`, `09b-consent-conflict-panel.png`, `09c-merged-records.png` | Unity Gym after the merge: "Answers conflict", both answers side by side, Publish disabled, the merged record listed | B-01 to B-05 |
| 10 | `10-consent-declined.png`, `10b-consent-declined-panel.png` | Kariakoo: owner said no, cannot be published | PC-04 |
| 11 | `11-photo-permission-withdrawn.png`, `11b-photos-panel.png` | Photo 1 withdrawn (grey, who withdrew, when, why, "Put back"); photo 2 shown; "1 of 5" | B-06 |
| 12 | `12-verification-queue.png`, `12b-queue-full.png` | Needs checking: never checked, overdue, due soon | P2-06, PC-09 |
| 13 | `13-archived-listing.png` | An archived listing | PC-10 |
| 14 | `14-restored-listing-is-draft.png` | The same listing after Restore: a draft, not published | PC-10, B-04 |
| 15 | `15-listing-history.png`, `15b-history-full.png` | History tab of Mikocheni: added, checked, owner answer, published, photos, withdrawal | P2-09 |
| 16 | `16-supervisor-export-buttons.png` | Export buttons on the list (supervisor) | A-11 |
| 17 | `17-representative-no-reports-no-export.png` | Representative at phone size: no Team report tab, no export | A-16, PC-01 |
| 18 | `18-quick-add-filled.png` | Quick Add at phone size with name, region, area, phone and a note typed | PC-13, QR-01 |
| 19 | `19-quick-add-draft-recovered-after-refresh.png` | After a page refresh: "Your unsent gym … was brought back", without the phone or note | QR-01, QR-03 |

## 3. Team report worked example (30 days to 16 Dec 2026, Tanzania days)

From `evidence-2026-12-16/team-report.json` and the team CSV. Every figure was recounted by hand from the data in §1; all match.

| Person | Added | Dups created | Archived of added | With map pin | Checks | Gyms checked | Published | Of theirs published | Yes | No | Withdrawn | Drafts open* | No answer yet* | Overdue* | Days to publish | Avg completeness |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Asha | 9 | 0 | 1 | 6 | 6 | 6 | 0 | 4 | 5 | 1 | 0 | 4 | 2 | 1 | 0.8 | 76.3 |
| Baraka | 8 | 2 | 0 | 2 | 0 | 0 | 0 | 0 | 1 | 0 | 1 | 5 | 6 | 0 | — | 29.2 |
| Neema | 0 | 0 | 0 | 0 | 1 | 1 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — | — |
| **All (unique)** | **17** | **2** | **1** | **8** | **7** | **7** | **4** | **4** | **6** | **1** | **1** | **9** | **8** | **1** | **0.8** | **56.1** |

\* As things stand now, whatever the dates.

How the numbers come out:

- **Asha added 9**: dar1, dar2, aru, znzA, kibiti, dupKeep, sepA, archived, conflictKeep. **6 with a map pin** (the six full profiles). **6 checks**: each full profile was saved with "Checked today".
- **Baraka added 8**; **2 duplicates created**: dupLose and conflictDup were merged away. sepB was merged too, but the merge was undone, so it is not counted.
- **Neema published 4** (dar1, aru, znzA, conflictKeep), all added by Asha, so Asha's **"of theirs published" is 4** and her own "published" is 0. The supervisor gets the publishing; the representative gets the credit for the gym.
- conflictKeep is counted as published even though the merge later took it down: the report counts publishing **events** in the range, not today's state.
- **Days to publish 0.8**: znzA 3 days, the other three the same day → (3 + 0 + 0 + 0) / 4 = 0.75, shown 0.8.
- **Average completeness**: only records still live (not merged, not archived). Asha: 100 + 95 + 80 + 95 + 25 + 95 + 25 + 95 = 610 / 8 = **76.3**. Baraka: 60 + 15 + 45 + 25 + 5 + 25 = 175 / 6 = **29.2**. All: 785 / 14 = **56.1**, the same as the overview.
- **Drafts open now**: Asha 4 (dar2, kibiti, dupKeep, sepA; the archived gym is left out). Baraka 5 (mwz, dom, znzCity, pemba, bare; sepB came back from the undone merge as "unpublished", not as a draft).
- **No answer yet**: Asha 2 (kibiti, sepA). Baraka 6 (mwz, dom, znzCity, pemba, bare, sepB). Merged and archived records are left out.

## 4. Sample exports (made-up data)

| File | What it is |
|---|---|
| [`fitflex-gym-directory-directory-SAMPLE.csv`](evidence-2026-12-16/fitflex-gym-directory-directory-SAMPLE.csv) | Directory export, no filters, 14 records |
| [`fitflex-gym-directory-incomplete-SAMPLE.csv`](evidence-2026-12-16/fitflex-gym-directory-incomplete-SAMPLE.csv) | Incomplete profiles (below 100 %), 13 records |
| [`fitflex-gym-directory-team-SAMPLE.csv`](evidence-2026-12-16/fitflex-gym-directory-team-SAMPLE.csv) | Team performance, 30 days, 3 people + the all-staff row |
| `export-{directory,incomplete,team}-as-representative.txt` | The same requests by a representative: **HTTP 403 `acl_forbidden`, requiredScope `directory_manage`** for all three |

Each file starts with an "about" block (kind, export time in Tanzania time, who exported, filters, record count), then a blank line, then the table. UTF-8 with a byte-order mark so Excel opens Swahili characters correctly.

### Finding F-01: phone numbers start with an apostrophe

Public phone numbers are stored as `+2557…`. A cell that starts with `+` could be read as a formula, so the export writes `'+255712000101`. Excel and Google Sheets show the apostrophe as part of the text. This is the intended formula-injection protection, but it looks odd. **Your choice**: accept it, or export phones without the `+` (`255712000101`), which needs no guard. Not changed.

### Observation O-02: withdrawing a photo clears its permission fields on the photo row

Screen 15b shows the withdrawal as "Who allowed FitFlex to use it?: The gym supplied it → empty" and "Who said yes, and when: Manager (made up), 2 Dec → empty". The photo's original permission is therefore kept **only in the history (audit log)**, not on the photo itself, and putting the photo back needs a new permission. Nothing is lost, and this matches "Put back needs who allowed it again". Say if you want the original permission kept on the photo row as well.

### Observation O-03: undoing a merge also records "not the same gym"

Screen 8 shows "Merge undone" and "Not the same gym" for the same pair at the same minute. Undoing a merge also marks the pair as not duplicates, so the warning does not come back. This is intended.

## 5. Quick Add draft as stored on the phone

`evidence-2026-12-16/quick-add-draft-as-stored.json` is the browser's saved copy after the representative typed a name, region, area, **phone 0712 000 199 and the note "Gate is blue"**:

- kept: userId, savedAt, requestId, name, region/district/ward, local area, source, address, checked-today and the location time;
- **not kept: the phone number and the note** (also never kept: photo and owner's answer).

After a refresh the form came back with a notice saying exactly that (screen 19).

## 6. What this evidence does not show

- Nothing here ran on a **real phone**, in **Safari**, with a real **camera**, **GPS** or a **lost connection**. Those are UAT-GD cases for business testers.
- Map tiles came from the public OpenStreetMap service; with the network blocked the map shows markers on a blank background.
- Swahili screens were not captured: every Swahili label is still "[SW pending review]" + English.
- The script is not part of the CI suites; the CI suites cover the same behaviour with their own data (doc 34 lists them).
