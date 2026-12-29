# FitFlex Rewards — M7-6 integrated UAT preparation (D-R128)

> **Update, 30 December 2026.** The founder accepted core M0 to M7 (D-R141) without this full round. It stays **not run**; what the founder's own test covers is in [the closure workbook](rewards-closure-2026-12-30/rewards-uat-closure-workbook-2026-12-30.xlsx).

Date: 2026-12-24. **This is preparation only. M7-6 has not been run and is not accepted.** Physical-device testing remains outstanding. No Apple registration, signing profile, Firebase resource or distribution build was created.

Contents: 1 traceability · 2 parity checklist · 3 UAT workbook · 4 device matrix · 5 entry and exit criteria · 6 defect register · 7 regression suite · 8 evidence requirements · 9 pilot readiness checklist.

## 1. Requirements traceability matrix

| Requirement | Decision | Built in | Automated check | M7-6 UAT case |
|---|---|---|---|---|
| Manage and redeem are independent permissions | D-R119 | functions#494; mobile#379 | `loyalty-permission-independence` spec (6); app staff tests | U-28, U-29 |
| Reviewer attribution (a reviewer cannot approve what they started) | D-R112, D-R120 | functions#490 (RC); portal#377 | portal `loyalty-reviewer-attribution.spec.ts` | U-06..U-08, U-26 |
| Member screens inventory and M7 states | D-R121, D-R127 | mobile#380 | `rewards_member_lifecycle_test.dart` | U-10..U-16, U-22..U-27 |
| Campaign-enabled UAT profile | D-R122 | functions#497 | `uat-operator.specs.mjs` | entry criterion E-4 |
| Evidence pack | D-R123 | parent#223 | — | evidence rule V-1..V-6 |
| Partner parity in the app: navigation and dashboard | D-R126 (5A) | mobile#375 | `rewards_partner_campaigns_test.dart` | U-01, U-17 |
| … creation wizard | D-R126 (5B) | mobile#376 | `rewards_partner_campaign_wizard_test.dart` | U-01, U-04 |
| … handover and approval | D-R126 (5C) | mobile#377 | `rewards_partner_campaign_approval_test.dart` | U-02..U-07 |
| … operations | D-R126 (5D) | mobile#378 | `rewards_partner_campaign_operations_test.dart` | U-17..U-25 |
| … staff and notices | D-R126 (5E) | mobile#379 | `rewards_partner_staff_notices_test.dart` | U-20, U-28..U-30 |
| Member lifecycle presentation | D-R127 (5F) | mobile#380 | `rewards_member_lifecycle_test.dart` | U-22..U-27 |
| Core journey accepted by the founder | D-R141 | M1–M7 on main | suites in §7 | F-01..F-11 (closure workbook), passed 2026-12-30 |
| Rewards opens at every approved partner; backfill; exclusions; module only | D-R142, D-R143 | functions#536 | `loyalty-auto-enable.specs.mjs` (10), `gym-activation.specs.mjs` AC-08 | not run on live |
| First-campaign step in onboarding | D-R144 | portal#414, mobile#403 | `loyalty-first-campaign.spec.ts` (6), `rewards_first_campaign_test.dart` | not run on a phone |
| Rewards in production builds | D-R145 | mobile#403 | `rewards_switches_workflows_test.dart` | not run on a phone |
| Earlier decisions D-R01..D-R118 | register | M1–M7-4 | existing suites | regression suite §7 |

## 2. Portal / mobile functional parity checklist

Use `rewards-m7-5-mobile-parity-matrix-2026-12-24.md` §1 (33 rows). For M7-6 each row is ticked twice: once on the portal, once in the app, on the same campaign, by the same role. A row passes only when both tick and the second device shows what the first one did without a manual refresh beyond reopening the screen.

## 3. Integrated UAT workbook

One run = one synthetic gym ("Demo Gym A"), people: owner, manager (`loyalty_manage`), counter staff (`loyalty_redeem`), a person with both, a person with neither, former staff; members: direct member, Pass visitor with enough visits, Pass visitor with an ended Pass and enough historical visits, Pass visitor with too few visits; FitFlex reviewers A and B. Columns to record per case: date, tester, build (commit), device, language, result (pass / fail / blocked), evidence file, defect id.

| Case | Steps (summary) | Expected | Category to record |
|---|---|---|---|
| U-01 | Manager creates a campaign in the app (template, both audiences, welcome stamps) | Draft saved; preview matches | native device / Simulator |
| U-02 | Owner opens it on the portal | Same draft, handover note visible | browser |
| U-03 | Owner returns it with a reason | Manager sees the reason in the app | browser + device |
| U-04 | Manager corrects in the app and hands over again | Owner sees new handover | device |
| U-05 | Owner submits from the app | "With FitFlex" on both | device |
| U-06 | Reviewer A rejects with required changes | Reasons shown to owner in the app | browser + device |
| U-07 | Owner corrects and resubmits | Pending again | device or browser |
| U-08 | Reviewer A approves | Scheduled / active | browser |
| U-09 | Campaign activates on its start day | Visible to members | device |
| U-10 | Direct member joins in the app | Card created; welcome stamps as configured | device |
| U-11 | Pass visitor with enough visits joins | Card created | device |
| U-12 | Ended-Pass visitor with historical visits joins | Card created | device |
| U-13 | Too few visits | Clear explanation, no card | device |
| U-14 | Welcome stamps show on the card | Count matches terms | device |
| U-15 | Leave and rejoin | No second welcome stamps | device |
| U-16 | Approved revision | Existing member keeps original terms | device + browser |
| U-17 | Stock at 80 / 95 / 100 % | Same warning in app and portal | device + browser |
| U-18 | Large stock increase | Refused pending commercial review | device |
| U-19 | Manager pauses in the app | Paused everywhere | device |
| U-20 | Owner gets the action item | Notice unread for owner only | device |
| U-21 | Owner resumes | Active | device |
| U-22 | Owner closes enrolment | Irreversible confirmation; last earning day shown | device |
| U-23 | Existing member completes the card | Reward issued | device (real QR check-in) |
| U-24 | New member tries to join | Refused with plain words; no join control | device |
| U-25 | Reward redeemed after closure | Redeemed at counter | two devices |
| U-26 | Reviewer A proposes termination; B decides | A cannot approve own proposal | browser |
| U-27 | Earned reward after termination | Still redeemable; member sees protection | device |
| U-28 | Manage-only tries to redeem; redeem-only tries to manage | Both refused; no control shown | device |
| U-29 | Owner removes a permission while staff is mid-screen | Next action refused; screen closes | two devices |
| U-30 | Notice read by manager | Still unread for owner | two devices |
| U-31 | Owner and manager act at the same moment | One succeeds; the other is told and refreshed | two devices |
| U-32 | Each switch off in turn | Area hidden; server answers "not available" | build matrix |
| U-33 | Financial tables before / after | No row added or changed | database check |
| U-34 | Swahili pass of U-01, U-10, U-19, U-22 | No English, no clipped text | device |
| U-35 | 200 % text, dark mode, small phone | Usable | device |
| U-36 | Interruptions: call, lock, lose network, kill app mid-wizard | Draft offered back | device |
| U-37 | TalkBack and VoiceOver pass of dashboard, wizard, closure | Every control named; order sensible | device |

A spreadsheet version is generated from this table at M7-6 start (same recipe as the M6f workbook).

## 4. Device matrix

| Class | Example | OS | Language | Needed for | Status |
|---|---|---|---|---|---|
| Low-cost Android, small screen (≤ 5.5", 360 dp) | Tecno / Itel / Infinix entry model | Android 11–13 | SW | U-01..U-37 core | **not available yet** |
| Mid Android | Samsung A-series | Android 14–15 | EN | core | **not tested** |
| Android tablet | any 10" | Android 13+ | EN | layout | **not tested** |
| iPhone (current) | iPhone 15–18 | iOS 18–27 | EN | core | **outstanding (D-R128)**; Simulator only so far |
| iPhone small | iPhone SE | iOS 18+ | SW | layout, 200 % text | **outstanding** |
| Portal desktop | Chrome, Safari | current | EN / SW | browser cases | automated only |
| Portal on a phone browser | Chrome Android, Safari iOS | current | SW | browser cases | **not tested on a device** |

Camera QR scanning, push, step counting and native payments need a real device by standing rule.

## 5. Entry and exit criteria

**Entry (all required):**
- E-1 All M7-5 PRs reviewed and merged into release-candidate in the recommended order; builds green.
- E-2 functions#494 merged into release-candidate (independent permissions).
- E-3 Full suites green on release-candidate: backend, portal e2e, mobile.
- E-4 Isolated UAT environment up with the campaign profile (functions#497), `/health` proving isolation; synthetic data reset.
- E-5 UAT app builds with all four Rewards app switches, amber UAT ribbon; Android build route decided by the founder (workflow not triggered so far); iOS route decided (D-R128 options A / B / C).
- E-6 Swahili: founder accepts testing on DRAFT Swahili, or native review done.
- E-7 Testers named for each role; two FitFlex reviewers.

**Exit (all required for acceptance):**
- X-1 Every workbook case run on at least one Android phone and, if approved, one iPhone; category recorded truthfully.
- X-2 No open Critical or High defect; Medium defects have an agreed plan.
- X-3 Parity checklist complete on both surfaces.
- X-4 Financial isolation check clean (§7 R-9).
- X-5 Evidence stored per §8.
- X-6 Founder sign-off recorded in the decision register.

**Suspension:** any sign of live data, a real payment prompt, or a message leaving the UAT environment stops the round.

## 6. Defect register (template and opening entries)

Severity: Critical (money, data, privacy, wrong reward), High (journey blocked), Medium (workaround exists), Low (cosmetic).

| Id | Found | Where | Summary | Severity | Status |
|---|---|---|---|---|---|
| M75-D1 | 2026-12-24 | portal RC, campaign preview | "What needs fixing" list builds its label key from the field path; a few fields (for example reward validity) have no such label and would show a raw key | Low | open; not fixed here (portal behaviour unchanged); the app maps fields explicitly |
| M75-D2 | 2026-12-24 | mobile CI | First M7-5A/B pushes failed the repository rule "no string shows TZS" (app says TSh) | Medium | fixed in the M7-5 stack before review |
| M75-D3 | 2026-12-24 | portal RC e2e | A campaign assertion still expected the pre-F-1 answer | Low | fixed in portal#377 |
| M75-D4 | 2026-12-24 | member app | Gym pause and FitFlex hold can both show a note on the same card (two messages) | Low | open; wording review at M7-6 |
| M75-D5 | 2026-12-24 | API + portal + app | FitFlex can reject with a free-text reason and no structured required change; that reason is not shown to the partner anywhere | Medium | open; founder decision (show the reason, or make a required change mandatory) |
| M75-D6 | 2026-12-24 | app, redeem screen | Manage-only staff can open the redeem screen by direct address (no menu entry); every redeem action is refused by the server | Low | open |
| M75-D7 | 2026-12-24 | app, owner campaign screen + dashboard | After FitFlex ends a campaign: "Ending" and "Ended" shown together; listed under "Current campaigns"; "1 members" | Low | open; wording |
| M75-D8 | 2026-12-24 | app, owner campaign screen | Termination under review: the member is told, the owner's screen shows nothing | Decision | open; founder decision |

## 7. Regression suite

| Id | Suite | Command | Last result |
|---|---|---|---|
| R-1 | Backend loyalty specs | `npm test` with isolated `fitflex_ci_*` DB | see final report §10 |
| R-2 | Backend permission independence | `specs/loyalty-permission-independence…` | 6 / 6 |
| R-3 | UAT operator | `node --test specs/uat-operator.specs.mjs` | 12 / 12 |
| R-4 | Portal campaign e2e incl. reviewer attribution | Playwright campaign project vs real backend | 45 pass, 2 skipped |
| R-5 | Portal type-check | `tsc --noEmit` | clean |
| R-6 | Mobile analyze | `flutter analyze` | clean |
| R-7 | Mobile full suite | `flutter test` | see final report §10 |
| R-8 | Mobile Rewards suites only | `flutter test test/rewards_*` | see final report §10 |
| R-9 | Financial isolation | row counts and checksums of payment, payout, settlement, invoice and ledger tables before / after a full campaign run | see final report §11 |
| R-10 | Switch-off safety | every Rewards switch off → area hidden, 404 `feature_disabled` | automated per surface |

## 8. Evidence requirements

- V-1 Every workbook case: one screenshot or short recording per surface involved, named `U-xx-<surface>-<lang>.png`.
- V-2 Category stated on each item (service, API, browser, Flutter web, Simulator, physical device). A lower category never stands in for a higher one.
- V-3 Synthetic data only; no real names, phones, emails or tokens in any image. Session links and tokens cropped or never captured.
- V-4 Build identity on each run: commit hashes of the three repositories and the UAT build manifest.
- V-5 Device runs: device model, OS version, language, text size.
- V-6 Index page with direct links, stored in the parent repository under `docs/plans/` and mirrored where the founder can open it without GitHub.

## 9. Pilot readiness checklist (not started)

- [ ] M7-6 accepted (exit criteria above).
- [ ] F-1 (functions#490), M7-4 (portal#374) and the M7-5 stack promoted to main before any campaign switch is turned on.
- [ ] Legal: Rewards terms and member consent text reviewed by Tanzanian counsel (still draft).
- [ ] Swahili native review of Rewards strings (still draft; register in `docs/i18n`).
- [ ] Production code-signing key for reward codes created and stored by the founder (never by an agent).
- [ ] Pilot gyms chosen; each enabled by FitFlex with allowed categories.
- [ ] Two FitFlex reviewers named and trained (attribution rule).
- [ ] Support playbook for disputes and emergency suspension.
- [ ] Switch plan: order, owner, rollback (all switches off restores today's behaviour).
- [ ] Monitoring: reconciliation job and stock alerts watched daily during pilot.
- [ ] Reminder: vendor and trainer payouts remain manual; Rewards moves no money.
