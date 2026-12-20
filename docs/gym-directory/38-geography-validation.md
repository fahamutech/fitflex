# Gym directory: geography validation (16 December 2026)

This covers part 6 of the 16 December request. Every figure below was checked again on 16 December against the code in `release-candidate` (fitflex-functions d21cf33) and against a test database built from scratch: `fitflex_e2e_gd_evidence_ci`, with 192 migrations and then the shehia import.

No production database was used. **No gym was moved.**

## 1. Districts and councils in the data model

`AdminArea` has four levels: `region`, `district`, `ward` and `shehia`. A database check enforces this. A region has no parent, and every other level has a parent.

**A FitFlex "district" is one council.** City, municipal and town councils are separate rows from the district council of the same name. For example, Arusha City and Arusha are two rows. So:

- **the 195 FitFlex districts are the 195 NBS 2022 councils**. On the Mainland, councils stand in for districts. In Zanzibar the 11 districts and the 11 councils are the same units.
- a gym records `adminRegionId`, `adminDistrictId` (the council), and optionally `adminWardId`. `adminWardId` points to a `ward` or a `shehia` row.
- coverage, filters and exports count by council. A report "by district" is therefore by council.

The **census district** level, where one district contains several councils, is not stored. If you want reports by census district, for example Mtwara District = Mtwara DC + Nanyamba Town, that needs a new grouping. It is not needed for anything built so far.

## 2. Counts per level

These were counted on the test database on 16 December, using the counting query in doc 42 §2.

| Zone | Regions | Districts (councils), active | Retired | Wards / shehia |
|---|---|---|---|---|
| Mainland | 26 | 184 | 1 (Nanyumbu Urban) | **0**: Mainland wards not loaded (deferred, as approved) |
| Zanzibar | 5 | 11 | 1 (Zanzibar West) | **388 shehia**, only after the import script runs |
| **Total** | **31** | **195** | 2 | 388 |

These match NBS 2022: 31 regions, 195 councils (184 Mainland, 11 Zanzibar), and 388 Zanzibar shehia.

## 3. The Zanzibar hierarchy in full

Source: NBS / OCGS, *Administrative Units Population Distribution Report, Tanzania Zanzibar*, Volume 1c, 2022 Population and Housing Census. Listed 17 December 2022 and published December 2023 / January 2024 (https://www.nbs.go.tz/uploads/statistics/documents/en-1705484561-Administrative_units_Population_Distribution_Report_Tanzania_Zanzibar_volume1c.pdf, read 15 December 2026). Stored as `db/data/zanzibar-admin-areas-nbs-2022.json` (councils) and `db/data/zanzibar-shehia-nbs-2022.csv` (388 shehia).

| Region (FitFlex name / NBS name) | District = council (FitFlex) | NBS council type | FitFlex id | Shehia |
|---|---|---|---|---|
| Unguja North / Kaskazini Unguja | Kaskazini A | Town | `tzd-unguja-north-kaskazini-a` | 44 |
| | Kaskazini B | Town | `tzd-unguja-north-kaskazini-b` | 31 |
| Unguja South / Kusini Unguja | Kati | Town | `tzd-unguja-south-kati` | 42 |
| | Kusini | District | `tzd-unguja-south-kusini` | 21 |
| Mjini Magharibi | Zanzibar City (NBS: Mjini) | Municipal (Zanzibar City Council) | `tzd-mjini-magharibi-zanzibar-city` | 56 |
| | **Magharibi A** | Municipal | `tzd-mjini-magharibi-magharibi-a` | **31** |
| | **Magharibi B** | Municipal | `tzd-mjini-magharibi-magharibi-b` | **34** |
| | *Zanzibar West (retired)* | — (not an NBS unit) | `tzd-mjini-magharibi-zanzibar-west` | 0 |
| Pemba North / Kaskazini Pemba | Wete | Town | `tzd-pemba-north-wete` | 36 |
| | Micheweni | District | `tzd-pemba-north-micheweni` | 25 |
| Pemba South / Kusini Pemba | Chake Chake | Town | `tzd-pemba-south-chake-chake` | 32 |
| | Mkoani | Town | `tzd-pemba-south-mkoani` | 36 |
| **5 regions** | **11 councils** (+1 retired) | | | **388** |

Each council's shehia populations add up to the council total that NBS prints. The 11 councils add up to the Zanzibar total of **1,889,773** (spec Z-01).

### Confirmations asked for

- **Magharibi A and Magharibi B are represented** as two separate districts under Mjini Magharibi, with 31 and 34 shehia. They are in the evidence data: one test gym is in Magharibi A (doc 35, screen 3). Specs Z-01 and Z-02 cover this, as does the portal test "Zanzibar: Magharibi A and B…".
- **Official shehia are NOT loaded by the migrations.** They are loaded only by `node scripts/import-admin-areas.mjs --file=db/data/zanzibar-shehia-nbs-2022.csv --expect-db=<database> --apply`. On 16 December this was run on the evidence test database only, and it added 388. **No shared, UAT or live database has them.**

### Remediation plan for shehia (needs your go-ahead at each step)

1. **UAT database.** Run the import on the UAT database when it is set up (doc 40). The script checks only unless `--apply` is given, and it only adds rows. `--expect-db` must name the database it is connected to. It refuses a database whose name does not look like a test database (`ci`, `test`, `local`, `dev` or `uat` in the name) unless `--i-have-approval` is passed.
2. **Live, with the release.** When the directory is promoted, run the same script against the live database:
   - as a separate, approved step;
   - after a read-only check that no gym uses `tzd-mjini-magharibi-zanzibar-west` (doc 42 §3);
   - with a dry run first;
   - then `--apply --i-have-approval`, which adds 388 rows and changes no existing row. The flag exists for exactly this approved step.
3. **Optionally, later:** make it a migration so every database gets the shehia automatically. That is a data migration and needs approval like any other.

### Missing units and ambiguous mappings

| Item | What it is | Handling |
|---|---|---|
| Zanzibar West | Not an NBS unit. It looks like an older name covering Magharibi A + B. | Retired, not deleted. A gym already on it keeps it and shows it as retired. Nobody can newly choose it (400 `retired_area`). Each such gym needs a person to choose A or B after confirming the location (doc 42). |
| Zanzibar City vs "Mjini" | The FitFlex name is Zanzibar City. NBS lists the council as Mjini (Zanzibar City Council). | Same unit. `nameSw` = "Mjini". No change. |
| Region names | FitFlex uses English names (Unguja North, Pemba South). NBS uses Swahili names (Kaskazini Unguja, Kusini Pemba). | Same units. The Swahili names are kept in `nameSw`. |
| Shehia codes | The NBS report prints no official shehia codes. | `officialCode` is empty for all 388 rows. |
| Shehia Swahili names | Shehia names are already Swahili. | `nameSw` is empty, which means "same as the name". |
| Printing slips in the NBS PDF | "46 MwembeMadema", "20, Pembeni", "24, Kojani", "3 Kijichi" | These were read past and noted in the JSON file. |
| Missing units | None. All 5 regions, 11 councils and 388 shehia in the report are present. | — |

## 4. Mainland

- **184 councils, matching NBS 2022** (spec `gym-directory-mainland-areas`, MA-N-01 to MA-N-03, region by region against `db/data/mainland-councils-nbs-2022.csv`).
- **Kibiti** was added under Pwani; it was missing before. A test gym is in Kibiti (doc 35).
- **Nanyumbu Urban** was **retired**. There is no such council. **Nanyamba Urban** (NBS: Nanyamba Town Council, Mtwara) was added.
  - **No gym is moved automatically.** A gym on Nanyumbu Urban keeps it, shows it as retired, and cannot newly choose it.
  - Moving any such gym to Nanyamba Urban, or to Nanyumbu District, is a supervisor decision for each gym after someone confirms where it is (doc 42).
- **Renamed councils kept as they are** (owner decision, 15 December): Ilala, Mpanda, Lindi, Kilombero, and "City" versus "Municipal".
- **Wards:** none loaded on the Mainland. A Mainland gym cannot record a ward yet. The nationwide ward import stays deferred.

## 5. Tests

| Spec | What it checks |
|---|---|
| `gym-directory-zanzibar-areas` Z-00 to Z-04 | Shehia import, which only adds and adds nothing on a second run. The official file is complete. The database matches the census. The retired district is kept and cannot be chosen. A shehia can be chosen and fills the district and region. |
| `gym-directory-mainland-areas` MA-N-01 to MA-N-03 | Mainland council counts per region. Kibiti exists. Nanyumbu Urban is retired and kept. |
| `gym-directory-national-areas` NA-N-01 to NA-N-04 | All 31 regions and their districts. A district sets its region, and counts, filters and the map follow. Wards and shehia sit under a district. An older gym with only a targeting area is placed by the link and nothing on it changes. |
| Portal `gym-directory-corrections.spec` | Zanzibar choices on screen (Magharibi A/B; Zanzibar West not offered). |

## 6. Not verified

- **Live counts.** How many live gyms are on Zanzibar West or Nanyumbu Urban is unknown. There was no access, and a count was not authorised. Doc 42 gives the read-only query.
- **Councils renamed or upgraded after the 2022 census** were not checked.
- **The shehia list against the current OCGS register.** It was checked against the 2022 census only. Shehia created after 2022 would be missing.
