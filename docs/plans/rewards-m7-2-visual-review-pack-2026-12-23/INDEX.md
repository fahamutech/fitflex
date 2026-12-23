# FitFlex Rewards — M7-2 partner campaign builder: visual review pack (23 Dec 2026)

**Status: for founder review before merge.** PR fitflex-portal#369 (branch `feat/loyalty-m7-2-campaign-builder-1223`, commit 17f3147), not merged.

**How these were captured:**
- The 33 screenshots come from the automated e2e run (`PC_SHOTS`), not from hand-staged pages.
- Portal: local dev only, `NEXT_PUBLIC_LOYALTY_CAMPAIGNS=true`.
- Backend: functions release-candidate 8387f39 (M7-1A..1D), run locally on the isolated database `fitflex_e2e_m72_1223`.
- Data is synthetic: the gyms "Kariakoo Strength (e2e …)", "Msasani Fit Studio (e2e …)" and "Mbezi Not Yet (e2e …)", and the people "Faraji E2E Owner", "Neema E2E Manager", "Baraka E2E Desk" and the "Daudi"/"Rehema" E2E reviewers. No request left localhost.
- `en-*` screens are desktop 1280 px, full page. `sw-phone-*` are 390 px and `sw-tablet-*` are 768 px, in Swahili.

**Swahili:** every `pc.*` Swahili string is a draft awaiting native review (A3 precedent). Two pieces of text on these screens are not M7-2's:
- the dev banner's "[SW pending review]" marker, which comes from the existing portal;
- the bottom banner, which is dev-only.

| Brief item (Part E) | Screen(s) |
|---|---|
| Access: redeem-only staff on a direct URL | `en-00-redeem-only-no-access` |
| 2 First campaign empty state · 24 role line | `en-01-dashboard-empty` |
| 3 Objective · 4 Starter examples | `en-02-start` |
| 5 Basics (EN + SW side by side) | `en-03-basics`, `sw-*-step-2` |
| 6–9 Audience, Pass visits/window · 10 Welcome stamps | `en-04-who`, `sw-*-step-3` |
| 11–13 Stamps, reward, validity, terms | `en-05-reward`, `sw-*-step-4` |
| 14 Inventory and dates · 15 Cost planner | `en-06-dates-cost`, `sw-*-step-5` |
| 16 Member preview EN / SW, worked examples | `en-07-preview-en`, `en-08-preview-sw` |
| 19 Manager → owner handover | `en-09-manager-handover` |
| 23 Persistent notices · 1 Dashboard | `en-10-owner-dashboard-notice` |
| 20 Owner review and return for changes | `en-11-owner-review`, `en-12-manager-returned` |
| 21 Owner submission (confirmation) | `en-13-owner-submit-confirm`, `en-14-with-fitflex` |
| 22 Approval tracking: changes requested → approved, history | `en-15-changes-requested`, `en-16-approved-history`, `en-17-dashboard-approved` |
| Direct-only and Pass-only eligibility | `en-18-direct-only-preview`, `en-19-pass-only-preview` |
| 17 Draft recovery · 18 Conflict | `en-20-recovery`, `en-21-conflict` |
| API failure and retry | `en-22-api-failure` |
| Responsive (Swahili) | `sw-phone-dashboard`, `sw-tablet-dashboard`, `sw-{phone,tablet}-step-{2..5}` |

**Points to look at:**
- On phone the six step buttons wrap onto three rows. They stay readable and usable, but a tighter layout could be considered.
- The cost planner says plainly that it is not a FitFlex charge (D-R85). The redemption share it uses is not saved.
- No cancel button anywhere (D-R104). The detail page says to contact FitFlex support.
- Finding F-1 (backend): after FitFlex asks for changes, the same reviewer cannot approve the corrected campaign. See the PR and the progress log.
