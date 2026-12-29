# P7.0 §10 — Kiswahili preparation pack (Partner Commercial Centre)

**Nothing here is approved.** No Kiswahili text was written: every proposal cell reads `[PROPOSAL NEEDED — native reviewer]`, and every status reads "Not reviewed — pending native approval". The "Commercial glossary" shows the project's **existing** working-glossary candidates (`docs/localization/fitflex-terminology-glossary.md` in the owner's checkout, untracked) with their recorded status. Those are candidates, not native approvals.

Source: `../../p6-1-uat/09-kiswahili-review-workbook.csv` — **921 rows: 431 mobile, 490 portal** (the original 867 P6.1 rows plus 54 P7.0 closure strings, rebuilt 24 Dec 2026).
Rebuild:
```
node build-kiswahili-pack.mjs ../../p6-1-uat/09-kiswahili-review-workbook.csv \
  --glossary=<glossary.md> --mobile-i18n=<fitflexmobile>/lib/shared/i18n.dart --portal-i18n=<fitflex-portal>/src/lib/i18n-partner-centre.ts
```

| File | What | Count |
|---|---|---|
| `10-unique-inventory.csv` | One row per distinct English text, with every mobile and portal key, every screen/context, and the tightest length limit kept | **454** unique texts (from 921 rows) |
| `11-commercial-glossary.csv` | 32 commercial terms with occurrence counts, example keys, and the existing glossary candidate where one exists (11 have one) | 32 |
| `12-financial-legal-subset.csv` | Strings about money, invoices, credit, tax, terms or disputes; legal wording flagged "review with counsel" | 358 rows |
| `13-priority-strings.csv` | All rows ordered for review | P1 payment / warning **147**; P2 financial 229; P2 warning 65; P3 other 480 |
| `14-consistency-report.csv` | Same key with different English on mobile and portal; keys on one platform only; term variants | **0 real differences** (the TSh/TZS amount label is resolved: owner option C, TSh for display). 69 keys on one platform only (admin screens are portal-only by design). No term-variant conflicts. |
| `15-placeholder-check.csv` | Every string with a placeholder: placeholders, length limit, and the Swahili slot in the code | 95 rows. Refreshed 30 Dec 2026 after the release-candidate sync: mobile Plans & billing now carries Swahili **drafts pending native review** (43 rows with placeholders, all matching; none approved), 1 `[SW-PENDING]` placeholder, 2 language-neutral; portal sw table = English; **0 format issues, 0 mismatches** |
| `p7-0-kiswahili-reviewer-workbook.xlsx` | All of the above as sheets with a Read-me sheet, frozen headers and filters | 7 sheets |

Currency (owner, 24 Dec 2026, option C): customer-facing text says **TSh**; TZS is only the data code.

Reviewer process:
1. Give the native reviewer the xlsx.
2. They fill "Proposed Kiswahili" and "Reviewer comments", starting with "Priority order" P1.
3. FitFlex records approval per row.
4. Then a code PR replaces the `[SW-PENDING]` / placeholder entries.
5. Legal and financial rows marked "review with counsel" wait for counsel's English text first.
