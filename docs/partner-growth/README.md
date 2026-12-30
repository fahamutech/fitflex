# Partner Growth & Commercial Operations

| Phase | Status | Read |
|---|---|---|
| P0 discovery | Approved with amendments, 30 December 2026 | Files 00 to 03, below |
| **P1 relationship core** | Conditional technical acceptance, 30 December 2026. **Ready for the founder's UAT on real phones.** Switched off, not merged, not deployed | [04-p1-design.md](04-p1-design.md), [05-p1-closure.md](05-p1-closure.md), [06-p1-founder-uat.md](06-p1-founder-uat.md) |
| P2 and later | Not authorised | [05-p1-closure.md](05-p1-closure.md) §10 |

Where file 02 and file 04 differ, file 04 wins.

## P0 discovery pack

30 December 2026. **Discovery and documentation only.** No application code, schema, flag, data, branch or pull request was changed. At that time nothing was approved for building.

| Deliverable asked for | Where |
|---|---|
| 1. Executive assessment, founder decisions | [00-executive-assessment.md](00-executive-assessment.md) |
| 2. Current-state architecture | [01-current-state.md](01-current-state.md) §1–4 |
| 3. Capability reuse matrix | [01-current-state.md](01-current-state.md) §5 |
| 4. Existing functionality and gap analysis | [01-current-state.md](01-current-state.md) §6–7 |
| 5. Target architecture (three options) | [02-target-design.md](02-target-design.md) §1–2 |
| 6. Unified data model | [02-target-design.md](02-target-design.md) §3 |
| 7. Lifecycle state-transition matrix | [02-target-design.md](02-target-design.md) §4 |
| 8. API and event integration requirements | [02-target-design.md](02-target-design.md) §6–7 |
| 9. Roles and permissions matrix | [02-target-design.md](02-target-design.md) §8 |
| 10. Migration and duplicate prevention | [03-delivery-plan.md](03-delivery-plan.md) §1 |
| 11. Phased roadmap | [03-delivery-plan.md](03-delivery-plan.md) §2 |
| 12. Risk and dependency register | [03-delivery-plan.md](03-delivery-plan.md) §3 |
| 13. Acceptance criteria for later phases | [03-delivery-plan.md](03-delivery-plan.md) §4 |

**Code baseline (release-candidate heads fetched on 30 December 2026):** functions `55ddf68d`, portal `385d1fb`, mobile `7a187ef8`, parent `22301c0b`. File and line references are to these commits. Prefixes: `fn/` = `fitflex-functions`, `po/` = `fitflex-portal`, `mo/` = `fitflexmobile`, `pa/` = the parent repository.

**How claims are marked.** FACT = read in the code or a named document. PROPOSED = a design choice in this pack. ASSUMPTION = not confirmed by anyone. NOT CHECKED = outside what this discovery could see.
