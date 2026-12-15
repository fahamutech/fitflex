# Gym directory: national coverage (regions, districts, wards and shehias)

15 December 2026. Owner approval item 2. Built in fahamutech/fitflex-functions#423 and fahamutech/fitflex-portal#331, both open into `release-candidate` and not merged. The directory switch stays off.

## 1. What changed

The directory had only the 12 targeting areas (`GeoArea`): Dar es Salaam, Zanzibar, Arusha, Dodoma and Mwanza with their cities. A gym anywhere else could not be placed. The directory now has its own place list covering all of Tanzania:

| Level | Mainland | Zanzibar | Loaded now |
|---|---|---|---|
| Region | 26 | 5 | All 31 |
| District | 183 | 10 | All 193 |
| Ward (mainland) or shehia (Zanzibar) | about 3,900 | about 390 | **None**: loaded from an official list with the import script (section 4) |
| Local area (street or neighbourhood) | free text, as before | free text | — |

Region IDs look like `tzr-kagera`, district IDs like `tzd-kagera-bukoba-city`, and imported wards or shehias like `tzw-…` / `tzs-…`.

## 2. Kept separate from everything commercial

The new list is a separate table, `AdminArea`. It does not touch:

- **promotion targeting** and **shop areas**, which keep using `GeoArea` unchanged (still 12 rows);
- **where FitFlex sells** (passes, subscriptions), which does not read either list;
- **partner onboarding**, which has no area rule;
- **whether a listing is shown**, which depends only on the owner's permission and the publishing checks.

Adding a region to the directory therefore opens nothing for sale, targets no promotion and publishes nothing. Spec N-01 checks that `GeoArea` gains none of the new areas. The 590 discovery, promotion, shop and gym specs pass unchanged.

The only link between the two lists is a small lookup table, `AdminAreaGeoLink`, which says for example that the targeting area "Arusha City" lies in the directory district "Arusha City". It is used to **read** existing gyms into the directory's counts and map. It never writes a gym's targeting area, and it never writes the directory area for gyms that have none.

## 3. Existing records

- Gyms keep their old `regionId` and `cityId` unchanged. The three new columns (`adminRegionId`, `adminDistrictId`, `adminWardId`) are added beside them.
- When the migration runs, gyms with a targeting area get the matching directory region (and district, where one is known). A gym in the whole of "Zanzibar" gets no region, because Zanzibar has five regions; staff choose one.
- The migration can be undone: down removes the new columns and tables and leaves everything else as it was.
- Owner responses leave out the new columns, as they already do for the other directory fields.

## 4. Loading wards and shehias

Wards and shehias are not made up. They are loaded from an authoritative list (NBS 2022 census administrative units, or the PO-RALG/TAMISEMI list) with:

```
node scripts/import-admin-areas.mjs <file.csv> --expect-db <database name>            # check only
node scripts/import-admin-areas.mjs <file.csv> --expect-db <database name> --apply    # load
```

The CSV columns are `level,name,districtId,officialCode,nameSw,source`. `level` is `ward` for a mainland district and `shehia` for a Zanzibar district. The script checks every row first and loads nothing if any row is wrong. Rows already present are skipped, so it can be run again safely. It refuses a database whose name differs from `--expect-db`, and a database that does not look like a test one unless `--i-have-approval` is also given. Loading into the live database needs your go-ahead, like any production change.

## 5. Data source and caveats

- Regions and districts come from the national list as published in the NBS 2016 tables and the 2021 TAMISEMI update, as collected on the Wikipedia page "Districts of Tanzania". Each row is marked `districts-of-tanzania-2021-unverified` so it can be found and corrected.
- **To check against the NBS 2022 census list before real use:** district names and any districts created since 2021; in Zanzibar, whether "Zanzibar West" is now split (Magharibi A and B). Corrections are a data change, not a code change.
- Swahili names are filled only where the official name is already Swahili (for example "Kaskazini Unguja"). The rest are blank, pending native review.

## 6. Screens

- The region list is grouped Tanzania Bara (26) and Zanzibar (5). The district list follows the region. The ward or shehia list appears once any are loaded for that district.
- Quick Add still needs only a region; the district is optional.
- The list's area filter, the map and the overview use the new areas. The overview lists every region, and only districts that have gyms.

## 7. Tests

- Backend: N-01 to N-04 (counts, independence from targeting areas, filters, the map, Quick Add in Pemba South, wards and shehias, existing partners placed through the lookup). All 126 directory specs pass locally on an isolated database, and the wider 590 pass.
- Portal: a new e2e test covers the grouped regions, districts following the region, what is saved, and clearing the district when the region changes. The directory suite passes locally apart from one timing failure, since fixed.
