# FitFlex Rewards M7-5: visual review pack and evidence index (D-R123)

**Date:** 2026-12-24. **Data:** synthetic people and gyms on isolated local databases only; no live partner or member data, no tokens or addresses in any image.

**What the images are.** `mobile/` = the mobile app's web build in a desktop browser at phone or tablet size (**Flutter web simulation**; not the iOS Simulator and not a phone). `portal/` = the partner and admin portal in a desktop browser (**Browser UI**), regenerated on 2026-12-24 from the portal test suite on the integrated release-candidate backend.

Swahili in every image is DRAFT pending native review. Layout quality is for the reviewer to judge: the automated run only confirms the screens rendered.

## Mobile app (88 images)

### A. Manager creates a campaign in the app (wizard) and hands it to the owner

| Image | What it shows |
|---|---|
| [A01-manager-dashboard-empty-en-390.png](mobile/A01-manager-dashboard-empty-en-390.png) | Manager: campaign area, nothing yet |
| [A02-wizard-step1-start-en-390.png](mobile/A02-wizard-step1-start-en-390.png) | Wizard step 1: objective and template |
| [A03-wizard-step2-basics-en-390.png](mobile/A03-wizard-step2-basics-en-390.png) | Wizard step 2: name and description, English and Swahili |
| [A04-wizard-step3-audience-en-390.png](mobile/A04-wizard-step3-audience-en-390.png) | Wizard step 3: who can join, welcome stamps |
| [A05b-wizard-step4-conditions-en-390.png](mobile/A05b-wizard-step4-conditions-en-390.png) | Wizard step 4: conditions, English and Swahili |
| [A05-wizard-step4-reward-en-390.png](mobile/A05-wizard-step4-reward-en-390.png) | Wizard step 4: stamps and reward |
| [A06-wizard-step5-stock-dates-en-390.png](mobile/A06-wizard-step5-stock-dates-en-390.png) | Wizard step 5: stock, dates, cost |
| [A07-wizard-step5-cost-plan-en-390.png](mobile/A07-wizard-step5-cost-plan-en-390.png) | Wizard step 5: cost planning aid |
| [A08-wizard-step6-preview-en-390.png](mobile/A08-wizard-step6-preview-en-390.png) | Wizard step 6: server check and member preview |
| [A09-wizard-step6-preview-sw-390.png](mobile/A09-wizard-step6-preview-sw-390.png) | Wizard step 6: member preview in Swahili |
| [A10-manager-draft-handover-en-390.png](mobile/A10-manager-draft-handover-en-390.png) | Manager: draft, can only send to the owner |
| [A11-manager-handover-sent-en-390.png](mobile/A11-manager-handover-sent-en-390.png) | Manager: waiting for the owner |

### B. Owner receives, returns; manager corrects; owner submits

| Image | What it shows |
|---|---|
| [B01-owner-dashboard-handover-waiting-en-390.png](mobile/B01-owner-dashboard-handover-waiting-en-390.png) | Owner: dashboard with a campaign waiting for them |
| [B02-owner-campaign-handover-en-390.png](mobile/B02-owner-campaign-handover-en-390.png) | Owner: handover from the manager, with the note |
| [B03-owner-returned-en-390.png](mobile/B03-owner-returned-en-390.png) | Owner: sent back to the manager |
| [B04-manager-sees-return-reason-en-390.png](mobile/B04-manager-sees-return-reason-en-390.png) | Manager: the owner sent it back, with the reason |
| [B05-manager-edit-draft-en-390.png](mobile/B05-manager-edit-draft-en-390.png) | Manager: correcting the draft |
| [B06-owner-submit-confirm-en-390.png](mobile/B06-owner-submit-confirm-en-390.png) | Owner: confirm sending to FitFlex |
| [B07-owner-with-fitflex-en-390.png](mobile/B07-owner-with-fitflex-en-390.png) | Owner: campaign is with FitFlex |

### C. FitFlex asks for changes; owner corrects; approved

| Image | What it shows |
|---|---|
| [C01-owner-rejected-with-reason-en-390.png](mobile/C01-owner-rejected-with-reason-en-390.png) | Owner: FitFlex sent it back, with the reason |
| [C02-owner-dashboard-approved-scheduled-en-390.png](mobile/C02-owner-dashboard-approved-scheduled-en-390.png) | Owner: approved, waiting for its first day |

### D. Campaign running

| Image | What it shows |
|---|---|
| [D01-owner-dashboard-running-en-390.png](mobile/D01-owner-dashboard-running-en-390.png) | Owner: a running campaign on the dashboard |

### E. Member joins (D-R121: the member app itself)

| Image | What it shows |
|---|---|
| [E01-member-rewards-home-en-390.png](mobile/E01-member-rewards-home-en-390.png) | Member: Rewards, a campaign they can join |
| [E02-member-campaign-before-joining-en-390.png](mobile/E02-member-campaign-before-joining-en-390.png) | Member: campaign page before joining |
| [E02b-member-campaign-terms-en-390.png](mobile/E02b-member-campaign-terms-en-390.png) | Member: rules and the join control |
| [E03-member-after-joining-en-390.png](mobile/E03-member-after-joining-en-390.png) | Member: straight after joining |
| [E04-member-card-en-390.png](mobile/E04-member-card-en-390.png) | Member: stamp card |

### F. Manager pauses; owner notice; owner resumes

| Image | What it shows |
|---|---|
| [F01-manager-running-campaign-en-390.png](mobile/F01-manager-running-campaign-en-390.png) | Manager: running campaign |
| [F02-manager-stock-and-actions-en-390.png](mobile/F02-manager-stock-and-actions-en-390.png) | Manager: reward stock counted once; only the owner can add stock |
| [F03-manager-pause-form-en-390.png](mobile/F03-manager-pause-form-en-390.png) | Manager: pause with a reason |
| [F04-manager-paused-en-390.png](mobile/F04-manager-paused-en-390.png) | Manager: paused; the owner is told |
| [F05-member-card-while-paused-en-390.png](mobile/F05-member-card-while-paused-en-390.png) | Member: card while the gym has paused |
| [F06-owner-dashboard-action-needed-en-390.png](mobile/F06-owner-dashboard-action-needed-en-390.png) | Owner: dashboard after the manager paused |
| [F07-owner-notices-en-390.png](mobile/F07-owner-notices-en-390.png) | Owner: notices, the manager paused the campaign |
| [F08-owner-paused-actions-en-390.png](mobile/F08-owner-paused-actions-en-390.png) | Owner: resume control |
| [F09-owner-resumed-en-390.png](mobile/F09-owner-resumed-en-390.png) | Owner: running again |

### G. Owner closes enrolment; member and new-member views (D-R127)

| Image | What it shows |
|---|---|
| [G01-owner-close-impact-en-390.png](mobile/G01-owner-close-impact-en-390.png) | Owner: what closing would do, before confirming |
| [G01b-owner-close-confirm-en-390.png](mobile/G01b-owner-close-confirm-en-390.png) | Owner: reason and the permanent-change acknowledgement |
| [G02-owner-closed-to-new-members-en-390.png](mobile/G02-owner-closed-to-new-members-en-390.png) | Owner: closed to new members |
| [G03-member-card-enrolment-closed-en-390.png](mobile/G03-member-card-enrolment-closed-en-390.png) | Member (en): card after enrolment closed, still collecting |
| [G03-member-card-enrolment-closed-sw-390.png](mobile/G03-member-card-enrolment-closed-sw-390.png) | Member (sw): card after enrolment closed, still collecting |
| [G04-new-member-refused-en-390.png](mobile/G04-new-member-refused-en-390.png) | A member who had not joined: no way to join |
| [G05-new-member-rewards-home-en-390.png](mobile/G05-new-member-rewards-home-en-390.png) | A member who had not joined: Rewards home after closure |

### H. Separate staff permissions (D-R119)

| Image | What it shows |
|---|---|
| [H01-desk-staff-campaigns-refused-en-390.png](mobile/H01-desk-staff-campaigns-refused-en-390.png) | Redeem-only staff opening the campaign area |
| [H02-desk-staff-rewards-home-en-390.png](mobile/H02-desk-staff-rewards-home-en-390.png) | Redeem-only staff: Rewards home (give a reward, no campaign entry) |
| [H03-manager-rewards-home-en-390.png](mobile/H03-manager-rewards-home-en-390.png) | Manage-only staff: Rewards home (campaigns, no give-a-reward) |
| [H04-manager-redeem-refused-en-390.png](mobile/H04-manager-redeem-refused-en-390.png) | Manage-only staff opening the redeem screen |

### I. Emergency termination states (D-R127)

| Image | What it shows |
|---|---|
| [I01-member-card-under-review-en-390.png](mobile/I01-member-card-under-review-en-390.png) | Member: card while FitFlex reviews the campaign |
| [I02-owner-campaign-under-review-en-390.png](mobile/I02-owner-campaign-under-review-en-390.png) | Owner: campaign while FitFlex reviews it |
| [I03-member-card-terminated-en-390.png](mobile/I03-member-card-terminated-en-390.png) | Member (en): card after FitFlex ended the campaign |
| [I03-member-card-terminated-sw-390.png](mobile/I03-member-card-terminated-sw-390.png) | Member (sw): card after FitFlex ended the campaign |
| [I04-owner-campaign-terminated-en-390.png](mobile/I04-owner-campaign-terminated-en-390.png) | Owner: campaign ended by FitFlex |

### X. Sizes, light/dark, English/Swahili

| Image | What it shows |
|---|---|
| [X-owner-dashboard-en-320.png](mobile/X-owner-dashboard-en-320.png) | owner dashboard (en-320) |
| [X-owner-dashboard-sw-390.png](mobile/X-owner-dashboard-sw-390.png) | owner dashboard (sw-390) |
| [X-owner-dashboard-en-390-dark.png](mobile/X-owner-dashboard-en-390-dark.png) | owner dashboard (en-390-dark) |
| [X-owner-dashboard-sw-320-dark.png](mobile/X-owner-dashboard-sw-320-dark.png) | owner dashboard (sw-320-dark) |
| [X-owner-dashboard-en-tablet-820.png](mobile/X-owner-dashboard-en-tablet-820.png) | owner dashboard (en-tablet-820) |
| [X-owner-dashboard-sw-430.png](mobile/X-owner-dashboard-sw-430.png) | owner dashboard (sw-430) |
| [X-owner-campaign-en-320.png](mobile/X-owner-campaign-en-320.png) | owner campaign (en-320) |
| [X-owner-campaign-sw-390.png](mobile/X-owner-campaign-sw-390.png) | owner campaign (sw-390) |
| [X-owner-campaign-en-390-dark.png](mobile/X-owner-campaign-en-390-dark.png) | owner campaign (en-390-dark) |
| [X-owner-campaign-sw-320-dark.png](mobile/X-owner-campaign-sw-320-dark.png) | owner campaign (sw-320-dark) |
| [X-owner-campaign-en-tablet-820.png](mobile/X-owner-campaign-en-tablet-820.png) | owner campaign (en-tablet-820) |
| [X-owner-campaign-sw-430.png](mobile/X-owner-campaign-sw-430.png) | owner campaign (sw-430) |
| [X-manager-wizard-en-320.png](mobile/X-manager-wizard-en-320.png) | manager wizard (en-320) |
| [X-manager-wizard-sw-390.png](mobile/X-manager-wizard-sw-390.png) | manager wizard (sw-390) |
| [X-manager-wizard-en-390-dark.png](mobile/X-manager-wizard-en-390-dark.png) | manager wizard (en-390-dark) |
| [X-manager-wizard-sw-320-dark.png](mobile/X-manager-wizard-sw-320-dark.png) | manager wizard (sw-320-dark) |
| [X-manager-wizard-en-tablet-820.png](mobile/X-manager-wizard-en-tablet-820.png) | manager wizard (en-tablet-820) |
| [X-manager-wizard-sw-430.png](mobile/X-manager-wizard-sw-430.png) | manager wizard (sw-430) |
| [X-owner-notices-en-320.png](mobile/X-owner-notices-en-320.png) | owner notices (en-320) |
| [X-owner-notices-sw-390.png](mobile/X-owner-notices-sw-390.png) | owner notices (sw-390) |
| [X-owner-notices-en-390-dark.png](mobile/X-owner-notices-en-390-dark.png) | owner notices (en-390-dark) |
| [X-owner-notices-sw-320-dark.png](mobile/X-owner-notices-sw-320-dark.png) | owner notices (sw-320-dark) |
| [X-owner-notices-en-tablet-820.png](mobile/X-owner-notices-en-tablet-820.png) | owner notices (en-tablet-820) |
| [X-owner-notices-sw-430.png](mobile/X-owner-notices-sw-430.png) | owner notices (sw-430) |
| [X-member-card-en-320.png](mobile/X-member-card-en-320.png) | member card (en-320) |
| [X-member-card-sw-390.png](mobile/X-member-card-sw-390.png) | member card (sw-390) |
| [X-member-card-en-390-dark.png](mobile/X-member-card-en-390-dark.png) | member card (en-390-dark) |
| [X-member-card-sw-320-dark.png](mobile/X-member-card-sw-320-dark.png) | member card (sw-320-dark) |
| [X-member-card-en-tablet-820.png](mobile/X-member-card-en-tablet-820.png) | member card (en-tablet-820) |
| [X-member-card-sw-430.png](mobile/X-member-card-sw-430.png) | member card (sw-430) |
| [X-member-rewards-home-en-320.png](mobile/X-member-rewards-home-en-320.png) | member rewards home (en-320) |
| [X-member-rewards-home-sw-390.png](mobile/X-member-rewards-home-sw-390.png) | member rewards home (sw-390) |
| [X-member-rewards-home-en-390-dark.png](mobile/X-member-rewards-home-en-390-dark.png) | member rewards home (en-390-dark) |
| [X-member-rewards-home-sw-320-dark.png](mobile/X-member-rewards-home-sw-320-dark.png) | member rewards home (sw-320-dark) |
| [X-member-rewards-home-en-tablet-820.png](mobile/X-member-rewards-home-en-tablet-820.png) | member rewards home (en-tablet-820) |
| [X-member-rewards-home-sw-430.png](mobile/X-member-rewards-home-sw-430.png) | member rewards home (sw-430) |

## Portal (118 images)

### M7-2 campaign builder, handover and approval (English, desktop)

| Image | What it shows |
|---|---|
| [en-00-redeem-only-no-access.png](portal/en-00-redeem-only-no-access.png) | 00 redeem only no access (English, desktop) |
| [en-01-dashboard-empty.png](portal/en-01-dashboard-empty.png) | 01 dashboard empty (English, desktop) |
| [en-02-start.png](portal/en-02-start.png) | 02 start (English, desktop) |
| [en-03-basics.png](portal/en-03-basics.png) | 03 basics (English, desktop) |
| [en-04-who.png](portal/en-04-who.png) | 04 who (English, desktop) |
| [en-05-reward.png](portal/en-05-reward.png) | 05 reward (English, desktop) |
| [en-06-dates-cost.png](portal/en-06-dates-cost.png) | 06 dates cost (English, desktop) |
| [en-07-preview-en.png](portal/en-07-preview-en.png) | 07 preview en (English, desktop) |
| [en-08-preview-sw.png](portal/en-08-preview-sw.png) | 08 preview sw (English, desktop) |
| [en-09-manager-handover.png](portal/en-09-manager-handover.png) | 09 manager handover (English, desktop) |
| [en-10-owner-dashboard-notice.png](portal/en-10-owner-dashboard-notice.png) | 10 owner dashboard notice (English, desktop) |
| [en-11-owner-review.png](portal/en-11-owner-review.png) | 11 owner review (English, desktop) |
| [en-12-manager-returned.png](portal/en-12-manager-returned.png) | 12 manager returned (English, desktop) |
| [en-13-owner-submit-confirm.png](portal/en-13-owner-submit-confirm.png) | 13 owner submit confirm (English, desktop) |
| [en-14-with-fitflex.png](portal/en-14-with-fitflex.png) | 14 with fitflex (English, desktop) |
| [en-15-changes-requested.png](portal/en-15-changes-requested.png) | 15 changes requested (English, desktop) |
| [en-16-approved-history.png](portal/en-16-approved-history.png) | 16 approved history (English, desktop) |
| [en-17-dashboard-approved.png](portal/en-17-dashboard-approved.png) | 17 dashboard approved (English, desktop) |
| [en-18-direct-only-preview.png](portal/en-18-direct-only-preview.png) | 18 direct only preview (English, desktop) |
| [en-19-pass-only-preview.png](portal/en-19-pass-only-preview.png) | 19 pass only preview (English, desktop) |
| [en-20-permission-grant.png](portal/en-20-permission-grant.png) | 20 permission grant (English, desktop) |
| [en-20-recovery.png](portal/en-20-recovery.png) | 20 recovery (English, desktop) |
| [en-21-conflict.png](portal/en-21-conflict.png) | 21 conflict (English, desktop) |
| [en-21-permission-removed.png](portal/en-21-permission-removed.png) | 21 permission removed (English, desktop) |
| [en-22-api-failure.png](portal/en-22-api-failure.png) | 22 api failure (English, desktop) |

### Builder in Swahili at 320, 360, 390, 430 and 768 px, incl. 200 % text

| Image | What it shows |
|---|---|
| [sw-320-dashboard.png](portal/sw-320-dashboard.png) | dashboard (Swahili, 320 px) |
| [sw-320-step-1.png](portal/sw-320-step-1.png) | step 1 (Swahili, 320 px) |
| [sw-320-step-2.png](portal/sw-320-step-2.png) | step 2 (Swahili, 320 px) |
| [sw-320-step-3.png](portal/sw-320-step-3.png) | step 3 (Swahili, 320 px) |
| [sw-320-step-4.png](portal/sw-320-step-4.png) | step 4 (Swahili, 320 px) |
| [sw-320-step-5.png](portal/sw-320-step-5.png) | step 5 (Swahili, 320 px) |
| [sw-320-text-200.png](portal/sw-320-text-200.png) | text 200 (Swahili, 320 px) |
| [sw-360-dashboard.png](portal/sw-360-dashboard.png) | dashboard (Swahili, 360 px) |
| [sw-360-save-and-exit.png](portal/sw-360-save-and-exit.png) | save and exit (Swahili, 360 px) |
| [sw-360-step-1.png](portal/sw-360-step-1.png) | step 1 (Swahili, 360 px) |
| [sw-360-step-2.png](portal/sw-360-step-2.png) | step 2 (Swahili, 360 px) |
| [sw-360-step-3.png](portal/sw-360-step-3.png) | step 3 (Swahili, 360 px) |
| [sw-360-step-4.png](portal/sw-360-step-4.png) | step 4 (Swahili, 360 px) |
| [sw-360-step-5.png](portal/sw-360-step-5.png) | step 5 (Swahili, 360 px) |
| [sw-360-text-200.png](portal/sw-360-text-200.png) | text 200 (Swahili, 360 px) |
| [sw-390-dashboard.png](portal/sw-390-dashboard.png) | dashboard (Swahili, 390 px) |
| [sw-390-step-1.png](portal/sw-390-step-1.png) | step 1 (Swahili, 390 px) |
| [sw-390-step-2.png](portal/sw-390-step-2.png) | step 2 (Swahili, 390 px) |
| [sw-390-step-3.png](portal/sw-390-step-3.png) | step 3 (Swahili, 390 px) |
| [sw-390-step-4.png](portal/sw-390-step-4.png) | step 4 (Swahili, 390 px) |
| [sw-390-step-5.png](portal/sw-390-step-5.png) | step 5 (Swahili, 390 px) |
| [sw-390-text-200.png](portal/sw-390-text-200.png) | text 200 (Swahili, 390 px) |
| [sw-430-dashboard.png](portal/sw-430-dashboard.png) | dashboard (Swahili, 430 px) |
| [sw-430-step-1.png](portal/sw-430-step-1.png) | step 1 (Swahili, 430 px) |
| [sw-430-step-2.png](portal/sw-430-step-2.png) | step 2 (Swahili, 430 px) |
| [sw-430-step-3.png](portal/sw-430-step-3.png) | step 3 (Swahili, 430 px) |
| [sw-430-step-4.png](portal/sw-430-step-4.png) | step 4 (Swahili, 430 px) |
| [sw-430-step-5.png](portal/sw-430-step-5.png) | step 5 (Swahili, 430 px) |
| [sw-430-text-200.png](portal/sw-430-text-200.png) | text 200 (Swahili, 430 px) |
| [sw-768-dashboard.png](portal/sw-768-dashboard.png) | dashboard (Swahili, 768 px) |
| [sw-768-step-1.png](portal/sw-768-step-1.png) | step 1 (Swahili, 768 px) |
| [sw-768-step-2.png](portal/sw-768-step-2.png) | step 2 (Swahili, 768 px) |
| [sw-768-step-3.png](portal/sw-768-step-3.png) | step 3 (Swahili, 768 px) |
| [sw-768-step-4.png](portal/sw-768-step-4.png) | step 4 (Swahili, 768 px) |
| [sw-768-step-5.png](portal/sw-768-step-5.png) | step 5 (Swahili, 768 px) |
| [sw-768-text-200.png](portal/sw-768-text-200.png) | text 200 (Swahili, 768 px) |

### M7-3 lifecycle: status, change requests, comparison

| Image | What it shows |
|---|---|
| [l-en-change-sent-back.png](portal/l-en-change-sent-back.png) | change sent back (English, desktop) |
| [l-en-compare-pending.png](portal/l-en-compare-pending.png) | compare pending (English, desktop) |
| [l-en-prepare-change.png](portal/l-en-prepare-change.png) | prepare change (English, desktop) |
| [l-en-status-active.png](portal/l-en-status-active.png) | status active (English, desktop) |
| [l-en-status-cancelled.png](portal/l-en-status-cancelled.png) | status cancelled (English, desktop) |
| [l-en-status-closed.png](portal/l-en-status-closed.png) | status closed (English, desktop) |
| [l-en-status-scheduled.png](portal/l-en-status-scheduled.png) | status scheduled (English, desktop) |
| [l-en-status-suspended.png](portal/l-en-status-suspended.png) | status suspended (English, desktop) |
| [l-en-withdraw-confirm.png](portal/l-en-withdraw-confirm.png) | withdraw confirm (English, desktop) |
| [l-sw-360-compare.png](portal/l-sw-360-compare.png) | compare (Swahili, 360 px) |
| [l-sw-768-compare.png](portal/l-sw-768-compare.png) | compare (Swahili, 768 px) |

### M7-3 operations: stock, pause, close, cancel

| Image | What it shows |
|---|---|
| [o-en-add-stock-preview.png](portal/o-en-add-stock-preview.png) | add stock preview (English, desktop) |
| [o-en-after-close.png](portal/o-en-after-close.png) | after close (English, desktop) |
| [o-en-cancel-confirm.png](portal/o-en-cancel-confirm.png) | cancel confirm (English, desktop) |
| [o-en-cancel-refused.png](portal/o-en-cancel-refused.png) | cancel refused (English, desktop) |
| [o-en-close-confirm.png](portal/o-en-close-confirm.png) | close confirm (English, desktop) |
| [o-en-ended-list.png](portal/o-en-ended-list.png) | ended list (English, desktop) |
| [o-en-pass-review-needed.png](portal/o-en-pass-review-needed.png) | pass review needed (English, desktop) |
| [o-en-pause-form.png](portal/o-en-pause-form.png) | pause form (English, desktop) |
| [o-en-stock.png](portal/o-en-stock.png) | stock (English, desktop) |
| [o-sw-360-manage.png](portal/o-sw-360-manage.png) | manage (Swahili, 360 px) |
| [o-sw-768-manage.png](portal/o-sw-768-manage.png) | manage (Swahili, 768 px) |

### M7-4 FitFlex admin governance: queue, review, reject, termination (portal only)

| Image | What it shows |
|---|---|
| [ac-en-1280-affiliated-refused.png](portal/ac-en-1280-affiliated-refused.png) | affiliated refused (English, 1280 px) |
| [ac-en-1280-after-retry.png](portal/ac-en-1280-after-retry.png) | after retry (English, 1280 px) |
| [ac-en-1280-all-paused.png](portal/ac-en-1280-all-paused.png) | all paused (English, 1280 px) |
| [ac-en-1280-compare.png](portal/ac-en-1280-compare.png) | compare (English, 1280 px) |
| [ac-en-1280-empty.png](portal/ac-en-1280-empty.png) | empty (English, 1280 px) |
| [ac-en-1280-failure.png](portal/ac-en-1280-failure.png) | failure (English, 1280 px) |
| [ac-en-1280-held.png](portal/ac-en-1280-held.png) | held (English, 1280 px) |
| [ac-en-1280-loading.png](portal/ac-en-1280-loading.png) | loading (English, 1280 px) |
| [ac-en-1280-pass-approve.png](portal/ac-en-1280-pass-approve.png) | pass approve (English, 1280 px) |
| [ac-en-1280-queue.png](portal/ac-en-1280-queue.png) | queue (English, 1280 px) |
| [ac-en-1280-reject-form.png](portal/ac-en-1280-reject-form.png) | reject form (English, 1280 px) |
| [ac-en-1280-review-first.png](portal/ac-en-1280-review-first.png) | review first (English, 1280 px) |
| [ac-en-1280-term-confirm.png](portal/ac-en-1280-term-confirm.png) | term confirm (English, 1280 px) |
| [ac-en-1280-term-done.png](portal/ac-en-1280-term-done.png) | term done (English, 1280 px) |
| [ac-en-1280-term-impact.png](portal/ac-en-1280-term-impact.png) | term impact (English, 1280 px) |
| [ac-en-1280-term-stale.png](portal/ac-en-1280-term-stale.png) | term stale (English, 1280 px) |
| [ac-en-1280-term-yours.png](portal/ac-en-1280-term-yours.png) | term yours (English, 1280 px) |
| [ac-en-360-compare.png](portal/ac-en-360-compare.png) | compare (English, 360 px) |
| [ac-en-360-queue.png](portal/ac-en-360-queue.png) | queue (English, 360 px) |
| [ac-en-768-queue.png](portal/ac-en-768-queue.png) | queue (English, 768 px) |
| [ac-sw-360-queue.png](portal/ac-sw-360-queue.png) | queue (Swahili, 360 px) |
| [ac-sw-360-term.png](portal/ac-sw-360-term.png) | term (Swahili, 360 px) |
| [ac-sw-768-queue.png](portal/ac-sw-768-queue.png) | queue (Swahili, 768 px) |
| [ac-sw-768-term.png](portal/ac-sw-768-term.png) | term (Swahili, 768 px) |

### Part F acceptance: revoked permission, network failure, stale page, other gym

| Image | What it shows |
|---|---|
| [f-en-1280-j25-revoked-refused.png](portal/f-en-1280-j25-revoked-refused.png) | j25 revoked refused (English, 1280 px) |
| [f-en-1280-j27-network.png](portal/f-en-1280-j27-network.png) | j27 network (English, 1280 px) |
| [f-en-1280-j27-stale.png](portal/f-en-1280-j27-stale.png) | j27 stale (English, 1280 px) |
| [f-en-1280-j29-other-gym.png](portal/f-en-1280-j29-other-gym.png) | j29 other gym (English, 1280 px) |

### D-R120 reviewer attribution on the integrated backend

| Image | What it shows |
|---|---|
| [r120-1-owner-submitted.png](portal/r120-1-owner-submitted.png) | 1 owner submitted (English, desktop) |
| [r120-2-reviewer-a-sent-back.png](portal/r120-2-reviewer-a-sent-back.png) | 2 reviewer a sent back (English, desktop) |
| [r120-3-owner-resubmitted.png](portal/r120-3-owner-resubmitted.png) | 3 owner resubmitted (English, desktop) |
| [r120-4-reviewer-a-approve.png](portal/r120-4-reviewer-a-approve.png) | 4 reviewer a approve (English, desktop) |
| [r120-5-active.png](portal/r120-5-active.png) | 5 active (English, desktop) |
| [r120-6-7-reviewer-a-proposed-cannot-approve.png](portal/r120-6-7-reviewer-a-proposed-cannot-approve.png) | 6 7 reviewer a proposed cannot approve (English, desktop) |
| [r120-8-reviewer-b-decided.png](portal/r120-8-reviewer-b-decided.png) | 8 reviewer b decided (English, desktop) |

## Coverage against D-R123

| Asked for | Where |
|---|---|
| M7-3 screens | portal `l-*`, `o-*` |
| M7-4 screens | portal `ac-*`, `r120-*` |
| Mobile | `mobile/*` (Flutter web simulation) |
| English and Swahili | portal `sw-*`, `*-sw-*`; mobile `*-sw-*` |
| Desktop / tablet / phone | portal 1280 / 768 / 320–430; mobile 320, 390, 430, tablet 820 |
| Light and dark | mobile `X-*` (dark ones end `-dark`); portal light only |

**Not covered:** portal dark mode (the portal has none); real phones; iOS Simulator images for the M7-5 screens.
