# Gym directory: Zanzibar geography reconciliation (Scope C1)

15 December 2026. Owner approval of 15 December 2026, Scope C1. Built in fitflex-functions#432 and fitflex-portal#335, both **merged into `release-candidate`** on 15 December 2026 (38f2ff9 and d7884b0); not on `main`. Migration `20270305090000-gym-directory-zanzibar-official-areas.cjs`. Directory flags stay **off**. Nothing was run against the live database.

## 1. Sources

| Source | Used for | Reference |
|---|---|---|
| NBS / OCGS, *Administrative Units Population Distribution Report, Tanzania Zanzibar*, 2022 Population and Housing Census, Volume 1c (December 2023 / January 2024) | regions, districts (councils), **shehia** and their populations: the official list | https://www.nbs.go.tz/uploads/statistics/documents/en-1705484561-Administrative_units_Population_Distribution_Report_Tanzania_Zanzibar_volume1c.pdf (read 15 December 2026) |
| The earlier FitFlex list (`districts-of-tanzania-2021-unverified`) | what was in the database before | migration `20270303090000` |

The NBS report is the joint National Bureau of Statistics / Office of the Chief Government Statistician Zanzibar publication, and it lists shehia directly. No shehia were invented and none were taken from unofficial lists.

The text was extracted from the PDF with macOS PDFKit, read table by table, then checked: each council's shehia populations add up to the council total the report prints, and the councils add up to the Zanzibar total of **1,889,773**. Four printing slips in the PDF were read past ("46 MwembeMadema", "20, Pembeni", "24, Kojani", "3 Kijichi": stray punctuation or a missing space after the number), and are noted in `db/data/zanzibar-admin-areas-nbs-2022.json`.

## 2. Official result

5 regions, 11 district councils, **388 shehia**.

| Region | Council (district) | Shehia | FitFlex district id |
|---|---|---|---|
| Kaskazini Unguja (Unguja North) | Kaskazini A | 44 | `tzd-unguja-north-kaskazini-a` |
| | Kaskazini B | 31 | `tzd-unguja-north-kaskazini-b` |
| Kusini Unguja (Unguja South) | Kati | 42 | `tzd-unguja-south-kati` |
| | Kusini | 21 | `tzd-unguja-south-kusini` |
| Mjini Magharibi | Mjini (Zanzibar City) | 56 | `tzd-mjini-magharibi-zanzibar-city` |
| | Magharibi A | 31 | `tzd-mjini-magharibi-magharibi-a` (new) |
| | Magharibi B | 34 | `tzd-mjini-magharibi-magharibi-b` (new) |
| Kaskazini Pemba (Pemba North) | Wete | 36 | `tzd-pemba-north-wete` |
| | Micheweni | 25 | `tzd-pemba-north-micheweni` |
| Kusini Pemba (Pemba South) | Chake Chake | 32 | `tzd-pemba-south-chake-chake` |
| | Mkoani | 36 | `tzd-pemba-south-mkoani` |

## 3. Existing values against official values

| Existing in FitFlex | Official (NBS 2022) | Discrepancy | Correction applied |
|---|---|---|---|
| 5 Zanzibar regions | 5 regions, same names | none | marked with the NBS source |
| Kaskazini A, Kaskazini B, Kati, Kusini, Wete, Micheweni, Chake Chake, Mkoani | same 8 councils | none | marked with the NBS source |
| Zanzibar City | Mjini council | name only | `nameSw` set to "Mjini"; id, English name and links kept |
| **Zanzibar West** (one district) | **Magharibi A** and **Magharibi B** (two councils, since 2015) | the area is split in two | Magharibi A and B added. Zanzibar West **retired** (`active = false`), not deleted. No gym moved |
| no shehia | 388 shehia | missing | loaded from the NBS file by script (`scripts/import-admin-areas.mjs`), **on the test database only** |

## 4. What was kept, and what was not assigned

- **Ambiguous gyms are not reassigned.** A gym recorded under Zanzibar West could be in A or B. Choosing for it would be a guess, so the migration moves nothing. Such a gym keeps showing "Zanzibar West (retired)". Its saved record is never cleared on edit. Staff cannot pick Zanzibar West for a new or changed record (400 `retired_area`). The portal hides retired districts except a gym's own and explains why.
- **History.** Ids are not renamed or deleted. Old audit entries and old records still point to valid rows.
- **Commercial targeting.** The promotion and shop areas (`GeoArea`, `GeoLink`) are untouched. Zanzibar City's links (`tz-znz-city`, `tz-znz-stone-town`) are kept. Zanzibar West had no links, so nothing commercial pointed at it.
- **Down migration** refuses while any gym or shehia uses Magharibi A or B.

## 5. Unresolved records

- **Test database:** no gym on Zanzibar West, nothing unresolved.
- **Live database: not checked.** I have no access and running against it is not authorised. Before the shehia load and the migration go live, a read-only count is needed: gyms with `adminDistrictId = 'tzd-mjini-magharibi-zanzibar-west'`. Each one found gets a supervisor choice of A or B after someone confirms the gym's location. **Your decision** whether and when to run it.

## 6. The national "193 districts" figure

**Checked on 15 December 2026** against NBS, *Administrative Units Population Distribution Report, Tanzania, Volume 1a* (2022 PHC), downloaded with the owner's permission:

- URL: https://www.nbs.go.tz/uploads/statistics/documents/en-1705484562-Administrative_units_Population_Distribution_Report_Tanzania_volume1a.pdf
- 290 pages, 15,016,674 bytes, SHA-256 `6f41eee70eefd764efaea876e0b13546666a69c5b91c1f50e5d9b38c3f78d1b9`
- The council table at the start of each region's chapter (Table N.0) was read with macOS PDFKit, so no new software was installed. The list is in [`data/nbs-2022-councils.csv`](data/nbs-2022-councils.csv), with 195 rows.

### Totals

| | NBS 2022 (councils) | FitFlex list (migration `20270303090000` + Scope C1) |
|---|---|---|
| Regions | 31 (26 Mainland, 5 Zanzibar) | 31, matches |
| Mainland councils | **184** | **183** |
| Zanzibar councils | 11 | 11 active (Zanzibar West retired, Magharibi A and B added), matches |
| Total | **195** | **194 active** |

So the "193" was 183 Mainland + 10 Zanzibar. C1 corrected Zanzibar. The Mainland is still one council short, and one Mainland council has the wrong name.

### Real differences (need a fix)

| Region | FitFlex | NBS 2022 | What it means |
|---|---|---|---|
| Pwani | *(missing)* | **Kibiti District** | The FitFlex list has 8 Pwani councils and NBS has 9. Kibiti District Council (split from Rufiji) is not in our list, so a gym there can only be filed under Rufiji. |
| Mtwara | **Nanyumbu Urban** | **Nanyamba Town** | There is no "Nanyumbu Urban" council. The urban council is Nanyamba Town, which sits in Mtwara District, not in Nanyumbu. Nanyumbu District itself is correct. The row looks like a mix-up of two similar names. |

### Same council, different name (no count difference)

These match one-to-one. The names differ because of renaming or because the FitFlex list says "City" or "Urban" where NBS says "Municipal" or "Town".

| Region | FitFlex | NBS 2022 |
|---|---|---|
| Dar es Salaam | Ilala | Dar es Salaam City |
| Katavi | Mpanda | Tanganyika District |
| Lindi | Lindi | Mtama District |
| Morogoro | Kilombero | Mlimba District |
| Kigoma | Kigoma-Ujiji | Kigoma Municipal |
| Several | Iringa City, Bukoba City, Moshi City, Lindi City, Mtwara City, Musoma City, Songea City, Sumbawanga City, Shinyanga City, Kahama City | … Municipal |
| Several | "… Urban" (e.g. Kondoa Urban, Geita Urban, Ilemela Urban) | "… Town" or "… Municipal" |

I have **not** checked whether any of these councils were upgraded (for example to City) after the 2022 census. NBS 2022 is a census-date snapshot, so a "City" label may be newer and correct. The names need a decision; the counts do not depend on it.

### Fix: fahamutech/fitflex-functions#439, MERGED into release-candidate 15 December 2026 (457308f, after #432 at 38f2ff9; not main)

Approved by the owner on 15 December 2026. Migration `20270306090000`, data only, flags still off:

1. Adds **Pwani → Kibiti** (`source` = `nbs-2022-phc-admin-units-vol1a`).
2. Adds **Mtwara → Nanyamba Urban** (Nanyamba Town Council, named like the other town councils) and **retires "Nanyumbu Urban"**. No gym is moved. A gym that has it keeps it and still shows it; nobody can newly choose it.
3. The renamed councils (Ilala, Mpanda, Lindi, Kilombero, and "City" versus "Municipal") are **not** changed. **Owner decision, 15 December 2026: keep the current names for now.**

After #432 and #439: **195 districts in use**, the same as NBS. Spec `gym-directory-mainland-areas` checks every Mainland region's count against `db/data/mainland-councils-nbs-2022.csv`. The full backend regression passes: 4551 of 4551.

Still needed before live: a read-only count of gyms with `adminDistrictId = 'tzd-mtwara-nanyumbu-urban'`, which needs the owner's go-ahead.

What is known about the unit: NBS counts **councils**. The FitFlex list is also one row per council (city/municipal/town councils appear separately from the district council of the same name), so the two lists are directly comparable.
- Nationwide ward import stays deferred, as approved.

## 7. Tests

- `specs/gym-directory-zanzibar-areas.specs.mjs`, Z-00 to Z-04: the official counts; the retired district kept on edit but refused when newly chosen; the shehia file loads; the down migration is refused while the areas are in use.
- Import run on the test database: check, apply, then re-run adding 0.
- Full backend regression on an isolated CI database: 603/603.
- Portal e2e: 48 passed, 1 skipped.
