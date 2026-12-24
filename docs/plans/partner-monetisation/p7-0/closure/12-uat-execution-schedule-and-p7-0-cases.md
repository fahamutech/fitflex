# §10 UAT execution schedule, P7.0 cases; §11 localisation

The 18 personas (`../../p6-1-uat/03-persona-matrix.md`) and 91 cases (`../../p6-1-uat/04-test-cases.md`) stay as they are. Only the P7.0 changes add cases (below). Reconciliation checklist: `../../p6-1-uat/05-checklists-and-templates.md`. Automated evidence stays separate. No case passes without a recorded run, and nothing is signed off without an authorised tester.

## 1. Execution status (24 Dec 2026)

| Surface | Status | Blocker |
|---|---|---|
| Web portal (owner, staff, trainer, vendor, finance, support) | Ready once the `p70` instance runs (doc 11 §2); no tester run | Authorised testers not named (E-22) |
| Android app | Blocked | UAT APK inputs (doc 11 §3) |
| iOS app | Blocked | App ID, profile, devices, UAT plist (doc 11 §4) |
| Physical devices | None used | E-21 |

**Human cases executed: 0. Signed off: 0.**

## 2. Schedule (relative; starts when the blockers above clear)

| Day | Surface | Personas | Cases | Who |
|---|---|---|---|---|
| D0 | Operator | — | Instance `p70` setup, seed, health, synthetic check; testers' links | Operator |
| D1 | Web portal | 1–5 owners, co-owner, staff; 16/17 finance | TC-01..TC-20, TC-P70-01..04 | Owner-side tester + finance tester |
| D2 | Web portal | 6–9 trainer, vendor; 10–15 money states | Add-ons, usage, payments, credit, unapplied, cancel | Partner-side tester |
| D3 | Web portal | 16 maker, 17 checker, 18 support | Maker-checker, enquiries, TC-P70-05..06, reconciliation checklist | Finance maker + checker (two people) + support |
| D4 | Android (UAT APK) | 1, 3, 4, 6, 9, 11, 13 | Parity subset + TC-P70-01..02 | Tester with an Android phone |
| D5 | iOS (signed UAT build) | same as D4 | same | Tester with a registered iPhone |
| D6 | All | — | Retests of fixed defects; reconciliation; sign-off by authorised testers | Testers + owner |

Each session starts with `uat.mjs links --session-starting` and ends with `uat.mjs revoke --all`.

## 3. P7.0 cases (added; status "Not run")

| ID | Change | Persona(s) | Surface | Steps | Expected | Auto evidence | Device? |
|---|---|---|---|---|---|---|---|
| TC-P70-01 | OD-1 usage scope | 3 (after finance ends the designation at one of the two gyms, two-person) | portal + mobile | Open Add-ons | "Where usage packs apply" names gym A (used at) and gym B (not covered, "no billing owner decided yet"); account-wide add-ons say so and cannot be ordered; usage packs can | backend p5a OD-1 spec; portal e2e "P7.0 OD-1"; mobile widget test | Parity on device |
| TC-P70-02 | OD-1 scope before confirm | 3 as above | portal + mobile | Choose a usage pack | Before confirming, the sheet says where it is used and not used, and that the plan and protected benefits do not change | same | Parity on device |
| TC-P70-03 | L-1 | 4 sends billing details; 16 reviews | portal | Finance approves | Refused, with the reason; the details stay "Being reviewed" | backend spec L-1; portal e2e L-1 | No |
| TC-P70-04 | L-2 | 1 + 16/17 | portal | Finance ends 1's designation while 1 has the plan preview open; 1 confirms | Refused ("billing owner not designated"); nothing bought | backend spec L-2 (lock race) | No |
| TC-P70-05 | L-3 | 16 (without commercial maker) approves a setup with a requested jurisdiction; 18 files it | portal | Revenue → Billing details → Tax filing missing → File | One request filed; repeating says "Already filed"; the invoice tax already issued is unchanged | backend spec L-3 (repeat, concurrent, linked) | No |
| TC-P70-06 | §6 targets | 13 (open payment enquiry); 18 | portal | Revenue → Partner enquiries | Target shown ("Paid, not applied", suggested by the category); 18 sets "Duplicate charge" with a reason; the partner's thread shows none of it | backend spec §6; portal e2e | No |
| TC-P70-07 | Currency label (option C) | 11 | portal + mobile | Open Plans & billing → Pay → "I have paid" | Amounts and the amount label show TSh on both surfaces | mobile currency tests; portal e2e | Device |

## 4. Localisation (§11)

- **Currency: owner decision 24 Dec 2026, option C.** D-8 stays: customer-facing displays say **TSh** on mobile and portal, including the partner commercial centre. **TZS** is used only for machine-readable codes, provider integrations and accounting records. Formal financial documents follow the approved fiscal requirements. This is not a platform-wide refactor: only the portal partner centre's display labels changed from TZS to TSh (portal#380). The mobile currency regression tests are kept.
- **New strings in the closure:**
  - mobile: 12 OD-1 keys, as `[SW-PENDING]` placeholders;
  - portal: OD-1, §6 and L-1/L-3 keys, as sw = en under `[SW-PENDING-NATIVE-REVIEW]`.

  They join the 867-key inventory at the next pack rebuild (`../kiswahili/build-kiswahili-pack.mjs`). They are P1 (payment/warning) strings: scope, refusal and filing text. The 141 P1 strings stay first.
- No translation was written or approved (rule 11). Placeholder validation (`15-placeholder-check.csv`) runs again when the reviewer's translations arrive. `{gyms}` and `{excluded}` are new placeholders and must be kept.
