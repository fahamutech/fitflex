# Gym directory: Zanzibar geography reconciliation (Scope C1)

15 December 2026. Owner approval of 15 December 2026, Scope C1. Built in fitflex-functions#432 and fitflex-portal#335 (`feat/gym-directory-zanzibar-official-1215`), both into `release-candidate` and **not merged**. Migration `20270305090000-gym-directory-zanzibar-official-areas.cjs`. Directory flags stay **off**. Nothing was run against the live database.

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

**Not verified.** The FitFlex list (from migration `20270303090000`) holds 193 districts, now 195 rows with 194 active after this change. The official comparison needs NBS Volume 1a (Tanzania) or 1b (Mainland):

- https://www.nbs.go.tz/uploads/statistics/documents/en-1705484562-Administrative_units_Population_Distribution_Report_Tanzania_volume1a.pdf
- https://www.nbs.go.tz/uploads/statistics/documents/en-1705484561-Administrative_units_Population_Distribution_Report_Tanzania_Mainland_volume1b.pdf

Both are over the 10 MB the web-reading tool accepts, so they need a direct download, which needs your permission.

What is known so far:

- The **Zanzibar** part was 10 districts and is now 11 councils. So any national total built on "Zanzibar West" as one district was one short for Zanzibar.
- NBS counts **councils**; some older lists count administrative districts, and the two are not the same thing on the Mainland. The 193 figure must be checked against the same unit (councils) before any mainland change. Mainland districts were not changed.
- Nationwide ward import stays deferred, as approved.

## 7. Tests

- `specs/gym-directory-zanzibar-areas.specs.mjs`, Z-00 to Z-04: the official counts; the retired district kept on edit but refused when newly chosen; the shehia file loads; the down migration is refused while the areas are in use.
- Import run on the test database: check, apply, then re-run adding 0.
- Full backend regression on an isolated CI database: 603/603.
- Portal e2e: 48 passed, 1 skipped.
