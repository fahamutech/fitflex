# Gym directory: read-only reconciliation plan (16 December 2026)

This is part 10 of the 16 December request. It is a **plan only**:

- **nothing in it has been run against production**;
- **nothing in it changes data**;
- it never assigns an owner, migrates, deletes, publishes or archives a gym.

Every query is a read inside a transaction the database itself makes read-only, and the transaction is rolled back at the end. Running any of it on the live database needs your separate go-ahead. The person who runs it must not change anything as a result without a decision from you for each gym.

## 1. Scope

| Group | Why it needs a person to decide | Known size |
|---|---|---|
| **A. The seven ownerless gyms** | They are active gyms with no owner account. They were found in the 13 December assessment (doc 11) and covered in detail in doc 18. | 7, by id, in `scripts/gym-ownerless-review.mjs` |
| **B. Gyms on "Nanyumbu Urban"** | This council does not exist. The NBS council is **Nanyamba Town**, in Mtwara District. Its row has been retired. A gym on it may really be in Nanyamba Town, or in **Nanyumbu District**, which is a different place. | Unknown: the live count has not been taken |
| **C. Gyms on "Zanzibar West"** | This is not an NBS unit, and it has been retired. A gym on it is in **Magharibi A** or **Magharibi B**. | Unknown: the live count has not been taken |

A gym is only ever linked to a retired district directly, through `Gym.adminDistrictId`. No older targeting-area link points to either retired district. This was checked on 16 December: `AdminAreaGeoLink` has no row for them. So the counts below are complete.

## 2. Read-only counts (groups B and C)

```sql
BEGIN TRANSACTION READ ONLY;
-- How many gyms, and of what kind, sit on each retired district. No names, phones or people.
SELECT g."adminDistrictId"                         AS district,
       g."commercialStatus"                        AS trading,
       g."listingVisibility"                       AS listing,
       (g."mergedIntoGymId" IS NOT NULL)           AS merged,
       (g."archivedAt" IS NOT NULL)                AS archived,
       count(*)                                    AS gyms
FROM "Gym" g
WHERE g."adminDistrictId" IN ('tzd-mtwara-nanyumbu-urban', 'tzd-mjini-magharibi-zanzibar-west')
GROUP BY 1, 2, 3, 4, 5
ORDER BY 1, 2, 3;
-- The levels and counts per zone (doc 38 §2), to confirm the live database matches the test one.
SELECT zone, level, count(*) FILTER (WHERE active) AS active, count(*) FILTER (WHERE NOT active) AS retired
FROM "AdminArea" GROUP BY 1, 2 ORDER BY 1, 2;
ROLLBACK;
```

If the first query returns **no rows**, groups B and C are empty and nothing more is needed. Otherwise, run §3 for those gyms.

## 3. Facts per gym, for deciding (groups B and C)

```sql
BEGIN TRANSACTION READ ONLY;
SELECT g.id,
       g.name,
       g."adminDistrictId"                                   AS district,
       g.neighbourhood                                       AS local_area,
       g.location                                            AS address_or_landmark,
       g.coordinates->>'lat'  AS lat,  g.coordinates->>'lng' AS lng,
       g."commercialStatus"   AS trading, g."ownershipStatus" AS ownership, g."listingVisibility" AS listing,
       g."infoVerifiedAt"     AS last_checked,
       g."createdAt"
FROM "Gym" g
WHERE g."adminDistrictId" IN ('tzd-mtwara-nanyumbu-urban', 'tzd-mjini-magharibi-zanzibar-west')
  AND g."mergedIntoGymId" IS NULL
ORDER BY 3, 2;
ROLLBACK;
```

The query prints the gym's own business details only. It prints no owner, staff or member names, and no phone numbers or emails.

### Decision criteria

| Evidence | Group B: Nanyumbu Urban | Group C: Zanzibar West |
|---|---|---|
| The map pin is inside the official boundary of one council | Choose that council: **Nanyamba Urban** (Nanyamba Town, near Mtwara town) or **Nanyumbu** (far west of Mtwara Region, along the Mozambique border) | Choose **Magharibi A** or **Magharibi B** |
| The local area or address names a known ward or shehia | Choose the council that ward is in. Mainland wards are not loaded, so check the ward against the NBS volume 1a ward list. | The shehia list is loaded on test databases (doc 38). Choose the council the shehia belongs to. |
| No pin and no clear address | **Do not guess.** Confirm with the gym by phone or a visit, then record the check ("Checked today", with how). | Same |
| A partner gym (trading) | The district affects only the directory and where it is counted. Settlement and pricing do not use it. A supervisor still confirms before changing anything. | Same |
| A merged or archived record | Leave it as it is. It keeps the retired district, which is shown as retired. | Same |

The change itself is an ordinary edit by a supervisor in the portal. The edit is audited and needs a reason, for example "District corrected after the NBS 2022 fix; checked by phone". **It is not a migration and not a bulk update.**

## 4. The seven ownerless gyms (group A)

The full plan is in **doc 18**. In short:

- **Script:** `node scripts/gym-ownerless-review.mjs` (add `--json` for the machine-readable form).
  - It runs as one read-only transaction that is rolled back.
  - It covers only the seven gyms.
  - It refuses a database whose name does not look like a test database unless `--i-have-approval` is given.
  - It never prints a person's name, account id, phone, email, document, payout detail or any amount.
- **What it returns for each gym:** name and location, tier and status, creation date and source, signs that it is a test record, active and expired memberships, check-ins, completed payments (count only), outstanding obligations (yes/no), corporate or insurance links, staff and trainers (counts), whether an earlier owner account still exists, whether a payout owner is set, and row counts in every table that names the gym.

### Decision criteria (from doc 18, unchanged)

| If the gym is | Then |
|---|---|
| A real partner | Link its owner account through the existing process. The review flag clears by itself. |
| A test or abandoned record with nothing outstanding | Suspend it. Its history is kept. |
| Either, with active plans or unsettled money | Settle what happens to those members and payments first. |
| Unclear | Leave it. Ask the business contact, and record what they said. |

**Not allowed by this plan:** assigning an owner, merging, deleting, publishing, archiving, or moving the gym to the directory. Each needs a decision from you for that gym.

## 5. How to run it, once approved

1. Approve the run, naming who runs it and when.
2. Run on the **live** database. The live database holds test data (memory note), but it is still production.
   - Groups B and C: the two SQL blocks above, in a read-only session.
   - Group A: the script with `--i-have-approval`.
3. Store the output in a private place, not in the repository.
4. For each gym, you decide. A supervisor then makes the change in the portal, with a reason.

## 6. Status

- No query in this plan has been run on production.
- The SQL was run on the 16 December **test** database:
  - `fitflex_e2e_gd_evidence_ci`;
  - 0 gyms on either retired district;
  - counts as in doc 38 §2.
